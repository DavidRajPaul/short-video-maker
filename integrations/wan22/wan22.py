#!/usr/bin/env python3
"""Explicit, local-first Wan2.2 rendering for a coding agent; never publishes."""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import time
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler

SPACE = "multimodalart/wan-2-2-first-last-frame"
HOST = "multimodalart-wan-2-2-first-last-frame.hf.space"
URL = "https://" + HOST
MIB = 1024 ** 2

class Blocked(RuntimeError):
    pass

def image(path):
    p = path.resolve(strict=True)
    if not p.is_file() or p.stat().st_size > 16*MIB:
        raise Blocked("Use a regular PNG/JPEG no larger than 16 MiB.")
    with p.open("rb") as f:
        sig = f.read(8)
    if p.suffix.lower() == ".png" and sig == b"\x89PNG\r\n\x1a\n":
        return p
    if p.suffix.lower() in (".jpg", ".jpeg") and sig.startswith(b"\xff\xd8\xff"):
        return p
    raise Blocked("Use a PNG or JPEG with matching file signature.")

def probe():
    smi = shutil.which("nvidia-smi")
    rows = []
    if smi:
        p = subprocess.run([smi,"--query-gpu=name,memory.total","--format=csv,noheader,nounits"],
                           text=True, capture_output=True, timeout=10)
        if not p.returncode:
            for row in p.stdout.splitlines():
                name, _, mem = row.rpartition(",")
                if mem.strip().isdigit():
                    rows.append({"name":name,"memory_mib":int(mem)})
    return {"gpu":rows,"local_24gb_class_detected":any(x["memory_mib"] >= 23000 for x in rows),
            "ffprobe":bool(shutil.which("ffprobe"))}

def local_command(a, target, capabilities):
    if not capabilities["local_24gb_class_detected"]:
        raise Blocked("No 24 GB-class NVIDIA GPU detected; no render was submitted.")
    repo, ckpt = [p.resolve(strict=True) for p in (a.repo,a.checkpoint)]
    # Do not resolve symlinks here: a venv's bin/python links to the base
    # interpreter, and following it would silently lose the venv's packages.
    python = a.python.absolute()
    if not (repo/"generate.py").is_file() or not ckpt.is_dir() or not python.is_file():
        raise Blocked("Point to an audited official checkout, installed Python environment, and existing TI2V-5B checkpoint.")
    required_weights = {"Wan2.2_VAE.pth": 2818839170,
                        "models_t5_umt5-xxl-enc-bf16.pth": 11361920418,
                        "diffusion_pytorch_model-00001-of-00003.safetensors": 9825014472,
                        "diffusion_pytorch_model-00002-of-00003.safetensors": 9995661736,
                        "diffusion_pytorch_model-00003-of-00003.safetensors": 178558176}
    if not all((ckpt/name).is_file() and (ckpt/name).stat().st_size == size
               for name,size in required_weights.items()) or not all((ckpt/name).is_file() for name in
               ("config.json", "diffusion_pytorch_model.safetensors.index.json",
                "google/umt5-xxl/tokenizer.json", "google/umt5-xxl/tokenizer_config.json",
                "google/umt5-xxl/special_tokens_map.json", "google/umt5-xxl/spiece.model")):
        raise Blocked("Expected official TI2V-5B model, VAE, encoder and tokenizer files are not present.")
    argv = [str(python),str(repo/"generate.py"),"--task","ti2v-5B","--size",a.size,
            "--frame_num",str(a.frames),"--ckpt_dir",str(ckpt),"--offload_model","True",
            "--t5_cpu","--convert_model_dtype","--base_seed",str(a.seed),"--prompt",a.prompt,
            "--save_file",str(target)]
    if a.image:
        argv += ["--image",str(a.image)]
    return argv, repo

def provenance(repo, ckpt):
    """Record which code and weights ran; None means unknown, never guessed."""
    git = shutil.which("git")
    commit = None
    if git and (repo/".git").exists():
        p = subprocess.run([git,"-C",str(repo),"rev-parse","HEAD"],text=True,capture_output=True,timeout=10)
        commit = p.stdout.strip() if not p.returncode else None
    # `hf download --local-dir` stores the source commit on line 1 of each file's metadata.
    revisions = set()
    for name in ("Wan2.2_VAE.pth","models_t5_umt5-xxl-enc-bf16.pth",
                 *(f"diffusion_pytorch_model-0000{i}-of-00003.safetensors" for i in (1,2,3))):
        meta = ckpt/".cache/huggingface/download"/(name+".metadata")
        line = meta.read_text().splitlines()[:1] if meta.is_file() else []
        revisions.add(line[0].strip() if line and re.fullmatch(r"[0-9a-f]{40}",line[0].strip()) else None)
    return {"upstream_commit":commit,"model_revision":revisions.pop() if len(revisions) == 1 else None}

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def same_origin_mp4(url):
    u = urlsplit(url)
    if (u.scheme != "https" or u.netloc != HOST or u.fragment
            or not re.fullmatch(r"/(?:gradio_api/)?file=[^\r\n]+\.mp4",u.path)):
        raise Blocked("Demo returned an unexpected video URL; nothing downloaded.")
    return url

def download(url, target):
    with build_opener(NoRedirect()).open(same_origin_mp4(url), timeout=30) as r, target.open("xb") as f:
        count = 0
        for chunk in iter(lambda: r.read(MIB), b""):
            count += len(chunk)
            if count > 200*MIB:
                raise Blocked("Demo output exceeded 200 MiB.")
            f.write(chunk)

def public_demo(a, target, client_factory=None, file_helper=None, fetch=download):
    if not a.allow_public_demo:
        raise Blocked("Public demo disabled. Explicit --allow-public-demo required; use only shareable assets.")
    if client_factory is None:
        from gradio_client import Client, handle_file
        client_factory, file_helper = Client, handle_file
    client = client_factory(URL, download_files=False, verbose=False)
    job = client.submit(file_helper(str(a.start)), file_helper(str(a.end)), a.prompt, "",
                        a.seconds, 8, 1., 1., a.seed, False, api_name="/generate_video")
    result = job.result(timeout=600)
    if not isinstance(result, (list,tuple)) or len(result) != 2:
        raise Blocked("Public demo returned an unexpected result (no automatic retries).")
    video, _ = result
    if isinstance(video,dict):
        video = video.get("video", video)
    if isinstance(video,dict):
        video = video.get("url")
    if not isinstance(video,str):
        raise Blocked("Public demo did not return a video (no automatic retries).")
    fetch(same_origin_mp4(video), target)

def media(path):
    p = subprocess.run(["ffprobe","-v","error","-count_frames",
                        "-show_entries","stream=codec_type,codec_name,width,height,nb_read_frames,r_frame_rate:format=duration,format_name",
                        "-of","json",str(path)], text=True,capture_output=True,check=True,timeout=120)
    info = json.loads(p.stdout)
    f = info["format"]; streams = info["streams"]
    if len(streams) != 1 or streams[0].get("codec_type") != "video":
        raise Blocked("Expected exactly one silent video stream; no audio or other streams allowed.")
    s = streams[0]
    if ("mp4" not in f["format_name"].split(",") or not s["codec_name"] or
            int(s["width"]) < 1 or int(s["height"]) < 1 or int(s["nb_read_frames"]) < 1 or
            not 0 < float(f["duration"]) <= 15):
        raise Blocked("Output failed MP4 validation.")
    return {"duration_seconds":float(f["duration"]), **s}

def run(a):
    caps = probe()
    if a.cmd == "probe":
        return caps
    if a.cmd == "demo" and not a.allow_public_demo:
        raise Blocked("Public demo disabled. Explicit --allow-public-demo required; use only shareable assets.")
    if not a.prompt.strip() or len(a.prompt) > 4000 or not 0 <= a.seed <= 2147483647:
        raise Blocked("Use a 1–4000 character prompt and seed 0–2147483647.")
    if a.cmd == "local":
        if not 5 <= a.frames <= 121 or a.frames % 4 != 1:
            raise Blocked("Frame count must be 4n+1, from 5 through 121.")
        if a.image:
            a.image = image(a.image)
    else:
        if not .5 <= a.seconds <= 5.1:
            raise Blocked("Public demo duration must be 0.5–5.1 seconds.")
        a.start, a.end = image(a.start), image(a.end)
    if not caps["ffprobe"]:
        raise Blocked("ffprobe is required to verify output.")
    out = a.output.absolute()
    manifest = out.with_suffix(".manifest.json")
    if out.suffix.lower() != ".mp4" or any(p.exists() or p.is_symlink() for p in (out, manifest)):
        raise Blocked("Choose an unused .mp4 filename (and unused corresponding manifest).")
    with tempfile.TemporaryDirectory(prefix=".wan22-",dir=out.parent) as tmp:
        target = Path(tmp)/"render.mp4"
        if a.cmd == "local":
            argv, cwd = local_command(a, target, caps)
            env = dict(os.environ, HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
            check = subprocess.run([argv[0], "-c", "import torch; assert torch.cuda.is_available() and torch.cuda.get_device_properties(0).total_memory >= 23000 * 1024**2; print(torch.cuda.get_device_name(0))"], cwd=cwd, env=env, text=True, capture_output=True, timeout=60)
            if check.returncode:
                raise Blocked("Selected Python environment does not expose a 24 GB-class CUDA GPU at device 0.")
            # Upstream imports every pipeline and requires flash_attn; fail before loading ~31 GB of weights.
            check_imports = subprocess.run([argv[0], "-c", "import flash_attn, wan"], cwd=cwd, env=env, capture_output=True, timeout=300)
            if check_imports.returncode:
                raise Blocked("Selected Python environment cannot import flash_attn and the official wan package.")
            started = time.monotonic()
            subprocess.run(argv,cwd=cwd,env=env,check=True,timeout=7200)
            elapsed = round(time.monotonic()-started,1)
        else:
            public_demo(a,target)
        info = media(target)
        if a.cmd == "local" and int(info["nb_read_frames"]) != a.frames:
            raise Blocked("Rendered frame count differs from request.")
        if a.cmd == "local" and not a.image and (int(info["width"]), int(info["height"])) != tuple(map(int,a.size.split("*"))):
            raise Blocked("Rendered text-to-video dimensions differ from request.")
        with target.open("rb") as f:
            digest = hashlib.file_digest(f,"sha256").hexdigest()
        result = {"schema":1,"backend":a.cmd,"model":("Wan2.2-TI2V-5B" if a.cmd == "local"
                 else "Wan2.2-I2V-A14B (public accelerated Space)"),"seed":a.seed,
                 "created_utc":dt.datetime.now(dt.timezone.utc).isoformat(),"video":out.name,
                 "sha256":digest,"media":info,"published":False}
        if a.cmd == "local":
            result.update(requested_size=a.size,requested_frames=a.frames,
                          gpu=check.stdout.strip().splitlines()[-1] if check.stdout.strip() else None,
                          render_wall_seconds=elapsed,  # whole process, including model loading
                          **provenance(cwd,a.checkpoint.resolve()))
        else:
            result.update(space=SPACE,requested_seconds=a.seconds)
        with manifest.open("x") as f:
            try:
                json.dump(result,f,indent=2); f.write("\n")
                # Hard link is atomic and fails if the destination exists.
                out.hardlink_to(target)
            except BaseException:
                manifest.unlink(missing_ok=True)
                raise
    return result

def main():
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("probe")
    local = sub.add_parser("local")
    demo = sub.add_parser("demo")
    for command in (local,demo):
        command.add_argument("--prompt",required=True)
        command.add_argument("--seed",type=int,default=42)
        command.add_argument("--output",type=Path,required=True)
    for opt in ("repo","checkpoint","python"):
        local.add_argument("--"+opt,type=Path,required=True)
    local.add_argument("--size",choices=("704*1280","1280*704"),default="704*1280")
    local.add_argument("--frames",type=int,default=121)
    local.add_argument("--image",type=Path)
    demo.add_argument("--start",type=Path,required=True)
    demo.add_argument("--end",type=Path,required=True)
    demo.add_argument("--seconds",type=float,default=2.1)
    demo.add_argument("--allow-public-demo",action="store_true")
    a = p.parse_args()
    try:
        print(json.dumps(run(a),indent=2))
        return 0
    except Blocked as exc:
        p.exit(2,f"{exc}\n")
    except Exception as exc:
        # Public API errors may include remote payloads; do not echo those.
        if a.cmd == "demo":
            p.exit(2,f"Public demo unavailable or failed ({type(exc).__name__}); no retry.\n")
        p.exit(2,f"Local operation failed ({type(exc).__name__}): {exc}\n")

if __name__ == "__main__":
    raise SystemExit(main())
