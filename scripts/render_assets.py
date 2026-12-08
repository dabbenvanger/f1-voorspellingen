"""
Maakt de PNG's (social card en icons) uit assets/src met Microsoft Edge (headless).
Gebruik: python scripts/render_assets.py
"""
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"


def shot(src, out, w, h):
    subprocess.run([
        EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
        f"--window-size={w},{h}", "--virtual-time-budget=8000",
        f"--screenshot={out}", (ASSETS / "src" / src).as_uri(),
    ], check=True, capture_output=True)


shot("social-card.html", ASSETS / "social-card.png", 1200, 630)
shot("icon.html", ASSETS / "icon-512.png", 512, 512)

big = Image.open(ASSETS / "icon-512.png").convert("RGB")
for size, name in [(192, "icon-192.png"), (180, "apple-touch-icon.png"), (32, "favicon-32.png")]:
    big.resize((size, size), Image.LANCZOS).save(ASSETS / name, optimize=True)
Image.open(ASSETS / "social-card.png").convert("RGB").save(ASSETS / "social-card.png", optimize=True)
print("Klaar.")
