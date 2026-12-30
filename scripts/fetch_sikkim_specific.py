import json
import os
import urllib.parse
import urllib.request

H = {"User-Agent": "CareersCloudEduBot/1.6 (https://careerscloud.in; team@careerscloud.in)"}
OUT = os.path.join("public", "assets", "images", "sthdr")

FILES = [
    ("File:Classroom in East Sikkim, India (3848315549).jpg", "education_sikkim_classroom.jpg"),
    ("File:Chukey Dance Sikkim.jpg", "sikkim_chukey_dance.jpg"),
    ("File:Bhutia Lady - Sikkim.jpg", "sikkim_bhutia_lady.jpg"),
    ("File:A Bhotia lady weaving a Dann carpet.jpg", "sikkim_bhutia_weaving.jpg"),
]

for title, fname in FILES:
    try:
        p = {"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|size", "iiurlwidth": "1400"}
        u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
        d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=25).read())
        pg = next(iter(d["query"]["pages"].values()))
        info = pg["imageinfo"][0]
        url = info.get("thumburl") or info["url"]
        data = urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=30).read()
        dest = os.path.join(OUT, fname)
        with open(dest, "wb") as f:
            f.write(data)
        print(f"[OK] {fname} ({len(data)//1024} KB, {info['width']}x{info['height']})")
    except Exception as e:
        print(f"[ERR] {fname}: {e}")
