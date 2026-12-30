import json
import urllib.parse
import urllib.request

H = {"User-Agent": "CareersCloudEduBot/1.5 (https://careerscloud.in; team@careerscloud.in)"}

def cat_members(cat, limit=15):
    p = {"action": "query", "format": "json", "list": "categorymembers", "cmtitle": f"Category:{cat}", "cmtype": "file", "cmlimit": str(limit)}
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
    d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=20).read())
    return [x["title"] for x in d.get("query", {}).get("categorymembers", [])]

for cat in ["Lepcha people", "Bhutia", "Culture of Sikkim", "Education in Sikkim", "Schools in Sikkim", "Cham dance"]:
    print(f"=== Category:{cat} ===")
    for t in cat_members(cat, 10):
        print(" ", t)
