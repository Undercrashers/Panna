"""Save the font files used by the original invitation for offline rendering."""
from pathlib import Path
import re
import urllib.request

font_url = (
    "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700"
    "&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600"
    "&family=Kalam:wght@400;700&family=Pinyon+Script"
    "&family=Tiro+Devanagari+Hindi&display=swap"
)
css = urllib.request.urlopen(
    urllib.request.Request(font_url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30
).read().decode()
destination = Path("public/panna/fonts")
destination.mkdir(parents=True, exist_ok=True)

for index, match in enumerate(re.finditer(r"@font-face\s*\{([^}]+)\}", css)):
    block = match.group(1)
    url = re.search(r"url\((https://[^)]+)\)", block).group(1)
    name = f"font-{index}.ttf"
    with urllib.request.urlopen(url, timeout=30) as response:
        (destination / name).write_bytes(response.read())

print(f"Collected {index + 1} font files")
