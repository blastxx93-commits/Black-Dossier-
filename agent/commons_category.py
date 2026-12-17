#!/usr/bin/env python3
"""Download files from Wikimedia Commons categories into <out>/<shot>/ with a credits.csv row each.
usage: commons_category.py OUT_DIR SHOT "Category:Name"|"search:terms" [max]"""
import csv, json, os, re, sys, time, urllib.parse, urllib.request
UA = {"User-Agent": "BlackDossierBot/1.0 (research; contact via repo)"}
API = "https://commons.wikimedia.org/w/api.php?"
def get(params):
    rq = urllib.request.Request(API + urllib.parse.urlencode(params), headers=UA)
    for i in range(5):
        try:
            with urllib.request.urlopen(rq, timeout=60) as f: return json.load(f)
        except Exception as e:
            time.sleep(5 * (i + 1))
    return {}
def main(out, shot, cat, mx=14):
    gen = ({"generator": "search", "gsrsearch": cat[7:], "gsrnamespace": 6, "gsrlimit": 50} if cat.startswith("search:")
           else {"generator": "categorymembers", "gcmtitle": cat, "gcmtype": "file", "gcmlimit": 50})
    d = get({"action": "query", **gen,
             "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": 1920, "format": "json"})
    pages = list((d.get("query") or {}).get("pages", {}).values())
    os.makedirs(os.path.join(out, shot), exist_ok=True)
    cf = os.path.join(out, "credits.csv"); new = not os.path.exists(cf)
    w = csv.writer(open(cf, "a", newline=""))
    if new: w.writerow(["file","shot","source","license","author","title","page","url","query"])
    n = len([x for x in os.listdir(os.path.join(out, shot))])
    for p in pages:
        if n >= mx: break
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") not in ("image/jpeg", "image/png") or ii.get("width", 0) < 640: continue
        m = ii.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", "")
        if not lic or "fair use" in lic.lower(): continue
        author = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:80]
        url = ii.get("thumburl") or ii["url"]
        n += 1; fn = f"{shot}/{n}_cat.jpg"
        try:
            rq = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(rq, timeout=120) as f, open(os.path.join(out, fn), "wb") as o: o.write(f.read())
        except Exception as e:
            n -= 1; continue
        w.writerow([fn, shot, "commons", lic, author, p["title"], ii.get("descriptionurl", ""), url, cat])
        time.sleep(1.5)
    print(shot, cat, n)
def cats(cat):
    d = get({"action": "query", "list": "categorymembers", "cmtitle": cat, "cmtype": "subcat", "cmlimit": 50, "format": "json"})
    return [c["title"] for c in (d.get("query") or {}).get("categorymembers", [])]

if __name__ == "__main__":
    if len(sys.argv) > 5 and sys.argv[5] == "deep":
        for sc in [sys.argv[3]] + cats(sys.argv[3]):
            main(sys.argv[1], sys.argv[2], sc, int(sys.argv[4]))
        sys.exit()
    main(sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 14)
