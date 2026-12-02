import os
import sys
import shutil
import uuid
import asyncio
import torch
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from huggingface_hub import hf_hub_download

# クローンした Irodori-TTS をインポートパスに追加
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(BASE_DIR, "Irodori-TTS"))

from irodori_tts.inference_runtime import (
    RuntimeKey,
    SamplingRequest,
    download_hf_checkpoint,
    get_cached_runtime,
    save_wav,
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = os.path.join(BASE_DIR, "temp_audio")
SPEAKER_DIR = os.path.join(BASE_DIR, "speaker_data")
os.makedirs(TEMP_DIR, exist_ok=True)
os.makedirs(SPEAKER_DIR, exist_ok=True)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"使用デバイス: {DEVICE}")

# ---------------------------------------------------------
# 1. Speaker Inversion ファイルの取得と拡張子調整
# ---------------------------------------------------------
SPEAKER_REPO_ID = "AbeShinzo0708/AbeShinzo-Irodori-TTS-500M-v3-Speaker-Inversion"
raw_st_path = hf_hub_download(repo_id=SPEAKER_REPO_ID, filename="20260610.safetensors")

# Irodori-TTS 側は末尾が ".speaker.safetensors" のパスを要求するためコピー
SPEAKER_EMBED_PATH = os.path.join(SPEAKER_DIR, "20260610.speaker.safetensors")
if not os.path.exists(SPEAKER_EMBED_PATH):
    shutil.copyfile(raw_st_path, SPEAKER_EMBED_PATH)

# ---------------------------------------------------------
# 2. Irodori-TTS 500M v3 ベースモデルのロード
# ---------------------------------------------------------
print("ベースモデル (Aratako/Irodori-TTS-500M-v3) を準備中...")
CHECKPOINT_PATH = download_hf_checkpoint("Aratako/Irodori-TTS-500M-v3")

runtime_key = RuntimeKey(
    checkpoint=CHECKPOINT_PATH,
    model_device=DEVICE,
    codec_device=DEVICE,
    model_precision="fp32",
    codec_precision="fp32",
)
runtime, _ = get_cached_runtime(runtime_key)
print("Irodori-TTS ランタイムの準備が完了しました。")


class TtsRequest(BaseModel):
    text: str
    speed: float = 1.0


def _cleanup_file(path: str) -> None:
    if os.path.exists(path):
        os.remove(path)


@app.post("/api/tts")
async def generate_tts(req: TtsRequest, background_tasks: BackgroundTasks):
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="テキストが空です")

    # 話速倍率 (speed: 0.6〜1.5) を duration_scale (長さ倍率) に変換
    clamped_speed = max(0.5, min(2.0, float(req.speed)))
    duration_scale = 1.0 / clamped_speed

    job_id = str(uuid.uuid4())
    out_wav_path = os.path.join(TEMP_DIR, f"{job_id}.wav")

    try:
        sample_req = SamplingRequest(
            text=text,
            ref_embed=SPEAKER_EMBED_PATH,
            duration_scale=duration_scale,
        )
        # 推論を別スレッドで実行してサーバーの応答性を維持
        result = await asyncio.to_thread(runtime.synthesize, sample_req)
        save_wav(out_wav_path, result.audio, result.sample_rate)

        # 送信完了後に一時ファイルを削除してディスク容量を節約
        background_tasks.add_task(_cleanup_file, out_wav_path)

        return FileResponse(
            out_wav_path,
            media_type="audio/wav",
            filename="output.wav",
        )
    except Exception as e:
        _cleanup_file(out_wav_path)
        raise HTTPException(status_code=500, detail=f"音声生成エラー: {str(e)}")