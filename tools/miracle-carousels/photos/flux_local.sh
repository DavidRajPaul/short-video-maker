#!/usr/bin/env bash
# David chose open FLUX (Dec 24): generate story pictures on the runner's CPU with FLUX.1-schnell
# (Apache 2.0 open weights) through stable-diffusion.cpp (MIT). No real people's faces.
# Args: <story json> <shard index> <shard count>. Writes photos-out/<slug>/slide-NN.png
set -euo pipefail
spec=$1; shard=$2; shards=$3
M=$HOME/models; mkdir -p $M
get(){ out=$1; shift; [ -s "$M/$out" ] && return 0; for u in "$@"; do echo "get $out from $u"; if curl -fL --retry 3 -o "$M/$out.part" "$u"; then mv "$M/$out.part" "$M/$out"; return 0; fi; done; echo "FAILED $out"; return 1; }
get flux.gguf https://huggingface.co/city96/FLUX.1-schnell-gguf/resolve/main/flux1-schnell-Q4_K_S.gguf https://huggingface.co/second-state/FLUX.1-schnell-GGUF/resolve/main/flux1-schnell-Q4_0.gguf
get t5.gguf https://huggingface.co/city96/t5-v1_1-xxl-encoder-gguf/resolve/main/t5-v1_1-xxl-encoder-Q4_K_M.gguf https://huggingface.co/second-state/FLUX.1-schnell-GGUF/resolve/main/t5xxl-Q8_0.gguf
get clip_l.safetensors https://huggingface.co/comfyanonymous/flux_text_encoders/resolve/main/clip_l.safetensors https://huggingface.co/second-state/FLUX.1-schnell-GGUF/resolve/main/clip_l.safetensors
get ae.safetensors https://huggingface.co/second-state/FLUX.1-schnell-GGUF/resolve/main/ae.safetensors https://huggingface.co/black-forest-labs/FLUX.1-schnell/resolve/main/ae.safetensors
ls -la $M
SD=$(find $HOME/sdcpp/build -type f \( -name sd -o -name sd-cli \) -perm -u+x | head -1); echo "binary $SD"
slug=$(python3 -c "import json;print(json.load(open('$spec'))['slug'])"); mkdir -p photos-out/$slug
STYLE=$(python3 -c "import json;print(json.load(open('$spec')).get('style',''))")
python3 -c "import json;[print(p) for p in json.load(open('$spec'))['prompts']]" | nl -nln -w1 -s$'\t' | while IFS=$'\t' read -r i p; do
  [ $(( (i-1) % shards )) -eq $shard ] || continue
  n=$(printf %02d $i); t0=$(date +%s)
  "$SD" --diffusion-model $M/flux.gguf --vae $M/ae.safetensors --clip_l $M/clip_l.safetensors --t5xxl $M/t5.gguf \
    -p "$p$STYLE" --cfg-scale 1.0 --sampling-method euler --steps 4 -W 832 -H 1040 --seed $((1000+i)) -t $(nproc) \
    -o photos-out/$slug/slide-$n.png > /tmp/sd-$n.log 2>&1 || { tail -30 /tmp/sd-$n.log; exit 1; }
  echo "ok $n $(( $(date +%s)-t0 ))s"
done
