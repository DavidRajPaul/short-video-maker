import subprocess
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock
import shutil
import tempfile
import wan22

class Bridge(unittest.TestCase):
    def cli(self, *args):
        import sys
        return subprocess.run([sys.executable, str(Path(wan22.__file__).resolve()), *args],
                              text=True,capture_output=True)

    def test_probe(self):
        import json
        result = self.cli("probe")
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertIn("gpu",json.loads(result.stdout))

    def test_invalid_local_frames(self):
        result = self.cli("local","--frames","120","--repo",".","--checkpoint",".","--python","python",
                          "--prompt","test","--output","nothing.mp4")
        self.assertEqual(result.returncode,2)
        self.assertIn("4n+1",result.stderr)

    def test_cpu_blocked(self):
        with self.assertRaisesRegex(wan22.Blocked,"No 24 GB"):
            wan22.local_command(None, None, {"local_24gb_class_detected":False})

    def test_public_denied_before_client(self):
        client = Mock()
        with self.assertRaisesRegex(wan22.Blocked,"disabled"):
            wan22.public_demo(SimpleNamespace(allow_public_demo=False),None,client,Mock())
        client.assert_not_called()

    def test_stubbed_public_api(self):
        factory, handle, fetch = Mock(), str, Mock()
        url = wan22.URL+"/gradio_api/file=/tmp/test.mp4"
        factory.return_value.submit.return_value.result.return_value = ({"video":{"url":url}},42)
        a = SimpleNamespace(allow_public_demo=True,start=Path("start.png"),end=Path("end.png"),
                            seconds=2.1,prompt="test",seed=42)
        wan22.public_demo(a,Path("test.mp4"),factory,handle,fetch)
        factory.assert_called_once_with(wan22.URL,download_files=False,verbose=False)
        factory.return_value.submit.assert_called_once_with("start.png","end.png","test","",2.1,8,1.,1.,42,
                                                            False,api_name="/generate_video")
        fetch.assert_called_once_with(url,Path("test.mp4"))

    def test_reject_cross_origin(self):
        for url in ["https://other.invalid/file=take.mp4",wan22.URL+":443/file=take.mp4",
                    wan22.URL+"/file=take.html",wan22.URL+"/redirect?file=take.mp4"]:
            with self.assertRaises(wan22.Blocked):
                wan22.same_origin_mp4(url)

    def fake_checkout(self, root):
        """Correctly sized sparse placeholder weights; never real model data."""
        repo, ckpt = root/"Wan2.2", root/"ckpt"
        repo.mkdir(); (repo/"generate.py").write_text("")
        (ckpt/"google/umt5-xxl").mkdir(parents=True)
        for name, size in {"Wan2.2_VAE.pth":2818839170,"models_t5_umt5-xxl-enc-bf16.pth":11361920418,
                           "diffusion_pytorch_model-00001-of-00003.safetensors":9825014472,
                           "diffusion_pytorch_model-00002-of-00003.safetensors":9995661736,
                           "diffusion_pytorch_model-00003-of-00003.safetensors":178558176}.items():
            with (ckpt/name).open("wb") as f:
                f.truncate(size)
        for name in ("config.json","diffusion_pytorch_model.safetensors.index.json",
                     *("google/umt5-xxl/"+n for n in ("tokenizer.json","tokenizer_config.json",
                                                      "special_tokens_map.json","spiece.model"))):
            (ckpt/name).write_text("{}")
        return repo, ckpt

    def test_venv_python_and_tokenizer(self):
        import os, sys
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            repo, ckpt = self.fake_checkout(root)
            (root/"venv/bin").mkdir(parents=True)
            link = root/"venv/bin/python"
            os.symlink(sys.executable, link)
            a = SimpleNamespace(repo=repo,checkpoint=ckpt,python=link,size="1280*704",frames=49,
                                seed=7,prompt="x",image=None)
            argv, _ = wan22.local_command(a, root/"o.mp4", {"local_24gb_class_detected":True})
            self.assertEqual(argv[0], str(link))  # symlink kept, so the venv's packages are used
            (ckpt/"google/umt5-xxl/tokenizer.json").unlink()
            with self.assertRaisesRegex(wan22.Blocked,"tokenizer"):
                wan22.local_command(a, root/"o.mp4", {"local_24gb_class_detected":True})

    def test_provenance_unknown_is_none(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            repo, ckpt = self.fake_checkout(root)
            self.assertEqual(wan22.provenance(repo, ckpt),{"upstream_commit":None,"model_revision":None})
            meta = ckpt/".cache/huggingface/download"
            meta.mkdir(parents=True)
            for f in [*ckpt.glob("*.pth"),*ckpt.glob("*.safetensors")]:
                (meta/(f.name+".metadata")).write_text("a"*40+"\netag\n0\n")
            self.assertEqual(wan22.provenance(repo, ckpt)["model_revision"],"a"*40)
            (meta/"Wan2.2_VAE.pth.metadata").write_text("b"*40+"\n")
            self.assertIsNone(wan22.provenance(repo, ckpt)["model_revision"])

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"ffmpeg required")
    def test_video_probe(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)/"fixture.mp4"
            subprocess.run(["ffmpeg","-loglevel","error","-f","lavfi","-i","color=black:s=32x32:r=5",
                            "-t","1","-c:v","libx264",str(p)],check=True)
            self.assertEqual(wan22.media(p)["nb_read_frames"],"5")

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"ffmpeg required")
    def test_stubbed_local_run(self):
        """Wiring only: a shell stub stands in for Python/CUDA. This is NOT a Wan2.2 render."""
        import hashlib
        from unittest.mock import patch
        stub = """#!/bin/sh
if [ "$1" = "-c" ]; then
  case "$2" in *flash_attn*) exit ${STUB_IMPORT_RC:-0};; *) echo "Stub GPU"; exit 0;; esac
fi
for last; do :; done
exec ffmpeg -loglevel error -f lavfi -i color=black:s=1280x704:r=24 -frames:v 5 -c:v libx264 "$last"
"""
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            repo, ckpt = self.fake_checkout(root)
            python = root/"python"; python.write_text(stub); python.chmod(0o755)
            a = SimpleNamespace(cmd="local",repo=repo,checkpoint=ckpt,python=python,size="1280*704",
                                frames=5,seed=7,prompt="x",image=None,output=root/"o.mp4")
            caps = {"gpu":[],"local_24gb_class_detected":True,"ffprobe":True}
            with patch.object(wan22,"probe",return_value=caps):
                with patch.dict("os.environ",STUB_IMPORT_RC="1"):
                    with self.assertRaisesRegex(wan22.Blocked,"flash_attn"):
                        wan22.run(a)
                self.assertFalse(a.output.exists())
                result = wan22.run(a)
            self.assertEqual(result["gpu"],"Stub GPU")
            self.assertGreaterEqual(result["render_wall_seconds"],0)
            self.assertIsNone(result["model_revision"])
            self.assertEqual(result["sha256"],hashlib.sha256(a.output.read_bytes()).hexdigest())
            self.assertTrue((root/"o.manifest.json").is_file())

if __name__ == "__main__":
    unittest.main()
