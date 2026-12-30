import json, urllib.parse, urllib.request
H = {"User-Agent": "CareersCloudEduBot/1.8 (https://careerscloud.in)"}
p = {"action": "query", "format": "json", "list": "categorymembers", "cmtitle": "Category:Maps of Sikkim", "cmtype": "file", "cmlimit": "25"}
u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)
d = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=20).read())
for x in d.get("query", {}).get("categorymembers", []):
    print(x["title"])
