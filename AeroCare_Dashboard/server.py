"""AeroCare prototype: local-first web UI and Whisper transcription API.

Runs on 127.0.0.1 to avoid exposing demo patient data to the local network.
No recordings or transcripts are retained by the server after requests finish.
"""
from __future__ import annotations

import os
import shutil
import tempfile
from functools import lru_cache
from pathlib import Path
from threading import Lock, Timer
import webbrowser

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
MAX_AUDIO_SIZE = 30 * 1024 * 1024
ALLOWED_SUFFIXES = {".webm", ".wav", ".mp3", ".mp4", ".m4a", ".ogg", ".flac", ".aac", ".mpeg", ".oga"}
ALLOWED_LANGUAGES = {"ko", "en", "ja", "zh", "es", "fr", "auto"}
MODEL_NAME = os.environ.get("AEROCARE_WHISPER_MODEL", "base")
_model_lock = Lock()

app = FastAPI(title="AeroCare Web Prototype", docs_url=None, redoc_url=None)
app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.get("/")
async def home():
    return FileResponse(STATIC / "index.html", headers={"Cache-Control": "no-store"})


@app.get("/api/health")
async def health():
    return {"status": "ok", "ffmpeg": shutil.which("ffmpeg") is not None, "model": MODEL_NAME,
            "mode": "local_only", "transcription_available": True}


@lru_cache(maxsize=1)
def get_model():
    import whisper  # Delay heavyweight imports until the first conversion.
    return whisper.load_model(MODEL_NAME)


def transcribe_saved_audio(path: str, language: str) -> str:
    with _model_lock:  # A single local inference job at a time.
        model = get_model()
        options = {"fp16": False, "task": "transcribe", "verbose": False}
        if language != "auto":
            options["language"] = language
        result = model.transcribe(path, **options)
    return (result.get("text") or "").strip()


@app.post("/api/transcribe")
async def transcribe(audio: UploadFile = File(...), language: str = Form("ko")):
    if language not in ALLOWED_LANGUAGES:
        raise HTTPException(status_code=400, detail="지원하지 않는 언어입니다.")
    suffix = Path(audio.filename or "audio.webm").suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        raise HTTPException(status_code=400, detail="지원하지 않는 오디오 형식입니다. WAV, MP3, M4A, WEBM 등을 사용하세요.")
    if shutil.which("ffmpeg") is None:
        raise HTTPException(status_code=503, detail="FFmpeg를 찾지 못했습니다. 설치 후 터미널을 다시 열어주세요.")

    path = None
    try:
        with tempfile.NamedTemporaryFile(prefix="aerocare_", suffix=suffix, delete=False) as temp:
            path = temp.name
            bytes_read = 0
            while True:
                chunk = await audio.read(1024 * 1024)
                if not chunk:
                    break
                bytes_read += len(chunk)
                if bytes_read > MAX_AUDIO_SIZE:
                    raise HTTPException(status_code=413, detail="파일 크기는 30MB 이하로 제한됩니다.")
                temp.write(chunk)
        if bytes_read == 0:
            raise HTTPException(status_code=400, detail="비어 있는 음성 파일입니다.")
        text = await run_in_threadpool(transcribe_saved_audio, path, language)
        return {"text": text, "language": language, "model": MODEL_NAME}
    except HTTPException:
        raise
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=f"실행 파일을 찾지 못했습니다: {exc.filename or 'FFmpeg'}") from exc
    except Exception as exc:
        # Avoid logging or returning paths/contents of potentially sensitive recordings.
        raise HTTPException(status_code=500, detail=f"음성 변환에 실패했습니다. FFmpeg 및 Whisper 설치 상태를 확인하세요. ({type(exc).__name__})") from exc
    finally:
        await audio.close()
        if path:
            try:
                os.unlink(path)
            except OSError:
                pass


if __name__ == "__main__":
    import uvicorn
    if os.environ.get("AEROCARE_NO_BROWSER") != "1":
        Timer(2.0, lambda: webbrowser.open("http://127.0.0.1:8501")).start()
    uvicorn.run(app, host="127.0.0.1", port=8501, log_level="warning")
