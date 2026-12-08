"""Download the public invitation artwork listed by the live demo bundle."""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import re
import urllib.request

source = Path("app/invitation-data.json")
destination = Path("public/panna")
destination.mkdir(parents=True, exist_ok=True)
invitation_data = source.read_text(encoding="utf-8")
names = sorted(set(re.findall(r"[\w-]+\.(?:webp|png|jpg|mp3|svg)", invitation_data)))
base = "https://invifest.in/demo/vivaan-kavya/"


def download(name: str) -> tuple[str, int]:
    target = destination / name
    if target.exists() and target.stat().st_size:
        return name, target.stat().st_size
    directory = "/lib/audio/songs/" if name.endswith(".mp3") else (
        "" if name.endswith(".jpg") else "assets/"
    )
    request = urllib.request.Request(
        ("https://invifest.in" + directory if directory.startswith("/") else base + directory) + name,
        headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(request, timeout=45) as response:
        data = response.read()
    target.write_bytes(data)
    return name, len(data)


with ThreadPoolExecutor(max_workers=8) as pool:
    results = []
    for future in as_completed([pool.submit(download, name) for name in names]):
        try:
            results.append(future.result())
        except Exception as error:
            print(f"Failed: {error}")

print(f"Collected {len(results)} assets, {sum(size for _, size in results):,} bytes")
