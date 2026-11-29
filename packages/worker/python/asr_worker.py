"""Persistent JSON-lines CPU transcription worker using faster-whisper."""

import json
import os
import sys
import time
import traceback


def emit(payload):
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main():
    from faster_whisper import WhisperModel

    model_name = os.environ.get("ASR_MODEL", "base")
    device = os.environ.get("ASR_DEVICE", "cpu")
    compute_type = os.environ.get("ASR_COMPUTE_TYPE", "int8" if device == "cpu" else "float16")
    cpu_threads = int(os.environ.get("ASR_CPU_THREADS", str(min(os.cpu_count() or 4, 4))))
    model = WhisperModel(model_name, device=device, compute_type=compute_type, cpu_threads=cpu_threads)
    emit({"type": "ready", "model": model_name, "device": device, "computeType": compute_type})

    for line in sys.stdin:
        request = {}
        try:
            request = json.loads(line)
            started = time.perf_counter()
            segments, info = model.transcribe(
                request["audioPath"],
                language=request.get("language") or None,
                beam_size=int(os.environ.get("ASR_BEAM_SIZE", "1")),
                vad_filter=True,
            )
            output_segments = [
                {"start": round(segment.start, 3), "end": round(segment.end, 3), "text": segment.text.strip()}
                for segment in segments
            ]
            elapsed = time.perf_counter() - started
            duration = float(info.duration)
            emit({
                "id": request["id"],
                "transcript": " ".join(segment["text"] for segment in output_segments).strip(),
                "audioMs": round(duration * 1000),
                "durationSeconds": round(duration, 3),
                "realTimeFactor": round(elapsed / duration, 4) if duration else None,
                "language": info.language,
                "segments": output_segments,
            })
        except Exception as error:
            emit({"id": request.get("id"), "error": str(error)})


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        emit({"type": "startup_error", "error": str(error)})
        traceback.print_exc(file=sys.stderr)
        sys.exit(1)
