import json, re

p = r"e:\Vedio editing using Antigravity\src\data\pinakaAudioManifest.json"
m = json.load(open(p, "r", encoding="utf-8"))
FPS = m["fps"]
s5 = m["scenes"]["scene5"]
base = s5["startSec"] + 0.20

CYAN = {"120","kilometres","120-kilometre","60-kilometre","60","4.8","metres","300-millimetre","300","535","kilograms","110","30","under","1958","2025","2026","29","november","december","july"}
ORG = {"drdo","odisha","chandipur","pune","hyderabad","delhi","new","india's","armament","integrated","range","proof","experimental","establishment","careerscloud","lord","shiva's","defence","research","development","organisation"}
GOLD = {"pinaka","long","guided","rocket","balasya","mulam","vigyanam","multi-barrel","launcher","warhead","accuracy","flight-tested","successfully","divine","bow"}

def tag(w):
    c = re.sub(r"[^a-z0-9\-']", "", w.lower())
    if c in CYAN or any(ch.isdigit() for ch in c):
        return "cyan"
    if c in ORG:
        return "org"
    if c in GOLD:
        return "gold"
    return "normal"

def chunk(words, max_c=34, max_w=5):
    out, cur, cl = [], [], 0
    for w in words:
        al = len(w) + (1 if cur else 0)
        if cur and (len(cur) >= max_w or cl + al > max_c):
            out.append(cur)
            cur, cl = [w], len(w)
        else:
            cur.append(w)
            cl += al
    if cur:
        out.append(cur)
    return out

def build_chunks(text, t0, t1):
    ws = text.split()
    tot = max(1, sum(len(w) for w in ws))
    cur = t0
    wobjs = []
    for w in ws:
        d = (t1 - t0) * (len(w) / tot)
        wobjs.append({
            "word": w,
            "tag": tag(w),
            "startSec": round(cur, 3),
            "endSec": round(cur + d, 3),
            "startFrame": int(round(cur * FPS)),
            "endFrame": int(round((cur + d) * FPS)),
        })
        cur += d
    grps = chunk(ws)
    res, i = [], 0
    for g in grps:
        sub = wobjs[i : i + len(g)]
        i += len(g)
        res.append({
            "sceneId": "scene5",
            "startSec": sub[0]["startSec"],
            "endSec": sub[-1]["endSec"],
            "startFrame": sub[0]["startFrame"],
            "endFrame": sub[-1]["endFrame"],
            "words": sub,
        })
    return res

new_s5 = build_chunks(
    "The rocket measures 4.8 metres in length, with a 300-millimetre calibre and a total weight of 535 kilograms.",
    base + 0.0,
    base + 8.20,
)
new_s5 += build_chunks(
    "Its warhead weighs 110 kilograms, with an expected accuracy of under 30 metres.",
    base + 8.56,
    base + 14.64,
)

other = [c for c in m["subtitleChunks"] if c["sceneId"] != "scene5"]
merged = sorted(other + new_s5, key=lambda c: c["startSec"])
for i in range(1, len(merged)):
    if merged[i]["startSec"] < merged[i - 1]["endSec"]:
        mid = round(max(merged[i - 1]["startSec"] + 0.05, merged[i]["startSec"] - 0.02), 3)
        merged[i - 1]["endSec"] = mid
        merged[i - 1]["endFrame"] = int(round(mid * FPS))

m["subtitleChunks"] = merged
with open(p, "w", encoding="utf-8") as f:
    json.dump(m, f, indent=2)

def fmt(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    mn, ms = divmod(ms, 60000)
    sc, ms = divmod(ms, 1000)
    return f"{h:02d}:{mn:02d}:{sc:02d},{ms:03d}"

srt = r"e:\Vedio editing using Antigravity\output\pinaka-lrgr-2026\subtitles.srt"
with open(srt, "w", encoding="utf-8") as f:
    for i, c in enumerate(merged, 1):
        f.write(f"{i}\n{fmt(c['startSec'])} --> {fmt(c['endSec'])}\n" + " ".join(w["word"] for w in c["words"]) + "\n\n")

print(f"Fixed scene5 ({len(new_s5)} chunks) -> total {len(merged)} chunks, SRT updated!")
for c in new_s5:
    print(f"  {c['startSec']:.2f}->{c['endSec']:.2f}: {' '.join(w['word'] for w in c['words'])}")
