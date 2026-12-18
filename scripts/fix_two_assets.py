import re
import ssl
import urllib.parse
import urllib.request

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
HDR = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36"}

urls = [
    "https://www.moci.gov.qa/en/minister-of-foreign-trade-affairs",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGlxYDKgfmg6-QRzQhCpBtnZn8RCkOsvPzAv_CmvbAFIOORS8FsguA5_EhnV4gdMgkL7BrYqrEX2i-AtncEH_IaySMmIZElY0M7SSB3TVaIseXNBl7lnnrrTwzbDGtN-A_23ld5d90hrBXPd_-F",
    "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEGVITzHC-zrnsgwxR49GQR8R1ZJVBzOBdUzcY-8BkCfJA9bfcr8skHCKUbZePfswp5vSC-8iBtXABVRTVX2Cih8Rs0pUlx4Jy-I_Qo1siGDixQRUOZ8cLpkoeHCEL3qeF9oNgVKtiCrg==",
]
for pu in urls:
    try:
        resp = urllib.request.urlopen(urllib.request.Request(pu, headers=HDR), timeout=20, context=ctx)
        final_u = resp.geturl()
        html = resp.read().decode("utf-8", "ignore")
        imgs = re.findall(r'src=["\']([^"\']+\.(?:jpg|jpeg|png|webp)[^"\']*)["\']', html, re.I)
        print("PAGE:", final_u)
        for im in imgs:
            if not any(b in im.lower() for b in ("icon", "logo", "favicon", "svg")):
                print("  IMG:", urllib.parse.urljoin(final_u, im))
    except Exception as e:
        print("ERR:", pu[:50], e)
