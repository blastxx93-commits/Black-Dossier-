#!/usr/bin/env python3
"""AI33.pro TTS client (ElevenLabs-compatible v3 async API).
Key is injected by the environment proxy for api.ai33.pro (header xi-api-key); a dummy value is sent.
usage: ai33_tts.py VOICE_ID TEXT_FILE OUT_FILE [model_id] [speed]"""
import json, sys, time, urllib.request

API = "https://api.ai33.pro"

def _req(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method,
                               headers={"xi-api-key": "x", "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=120) as f:
        return json.load(f)

def tts(voice, text, out, model="eleven_multilingual_v2", speed=1.0, stability=0.5, similarity=0.8, style=0.15):
    vid = voice if "_" in voice.split("|")[0][:12] else "elevenlabs_" + voice
    body = {"text": text, "model_id": model, "voice_id": vid,
            "voice_settings": {"stability": stability, "similarity_boost": similarity, "style": style,
                               "use_speaker_boost": True, "speed": speed}}
    t = _req("POST", "/v3/text-to-speech", body)
    if not t.get("success"):
        raise SystemExit("submit failed: %s" % t)
    tid = t["task_id"]
    for _ in range(600):
        time.sleep(3)
        d = _req("GET", "/v3/task/" + tid)["data"]
        if d["status"] in ("done", "success", "completed"):
            url = d["metadata"].get("audio_url") or d.get("audio_url")
            rq = urllib.request.Request(url, headers={"User-Agent": "curl/8"})
            with urllib.request.urlopen(rq, timeout=300) as f, open(out, "wb") as o:
                o.write(f.read())
            return d.get("credit_cost")
        if d["status"] in ("error", "failed"):
            raise SystemExit("task failed: %s" % json.dumps(d)[:500])
    raise SystemExit("timeout " + tid)

if __name__ == "__main__":
    v, tf, out = sys.argv[1:4]
    model = sys.argv[4] if len(sys.argv) > 4 else "eleven_multilingual_v2"
    speed = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
    print(tts(v, open(tf).read().strip(), out, model, speed))
