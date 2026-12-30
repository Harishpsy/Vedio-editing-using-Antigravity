import json
import os
import urllib.parse
import urllib.request

H = {"User-Agent": "CareersCloudEduBot/1.4 (https://careerscloud.in; team@careerscloud.in)"}
OUT = os.path.join("public", "assets", "images", "sthdr")

def api_get(params):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=25).read())

def get_file(title, dest):
    d = api_get({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|size", "iiurlwidth": "1400"})
    pg = next(iter(d["query"]["pages"].values()))
    info = pg["imageinfo"][0]
    url = info.get("thumburl") or info["url"]
    data = urllib.request.urlopen(urllib.request.Request(url, headers=H), timeout=30).read()
    with open(dest, "wb") as f:
        f.write(data)
    print(f"[OK] {dest} ({len(data)//1024} KB, {info['width']}x{info['height']}) <- {title}")

get_file("File:India Habitat Centre, Delhi.jpg", os.path.join(OUT, "ihd_new_delhi.jpg"))

for label, q in [
    ("LEPCHA", "Lepcha Sikkim"),
    ("BHUTIA", "Bhutia Sikkim"),
    ("CHAM", "Cham dance Sikkim"),
    ("SIKKIM_SCHOOL", "Sikkim school students"),
    ("NE_CLASSROOM", "school classroom Northeast India"),
]:
    d = api_get({"action": "query", "format": "json", "list": "search", "srnamespace": "6", "srlimit": "8", "srsearch": f"{q} filetype:bitmap"})
    print(f"\n=== {label} ({q}) ===")
    for x in d.get("query", {}).get("search", []):
        print(" ", x["title"])
