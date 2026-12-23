"""Build the offline game with Python 3, no dependencies."""
from base64 import b64encode
from pathlib import Path

root = Path(__file__).resolve().parent
assets = {'NEWFACES': '0148', 'FIGHTER0': 'a1f1', 'FIGHTER1': '3888', 'FIGHTER2': '5eae', 'FIGHTER3': 'ad48', 'FIGHTER4': '7eaf', 'FIGHTER5': 'ccd9'} | {
    "FACEBOARD_A": "division-0",
    "FACEBOARD_B": "division-1",
    "KEYART": "c758",
    "LINKS": "e7cd",
    "KICKART": "79f7",
    "RUNART": "84b3",
    "SPRITES": "3d29",
    "BACKDROP": "cc7c",
    "EXTRAFRAMES": "f6bf",
    "FOUNDRY": "9a5c",
    "ROSTERONE": "e0c0",
    "ROSTERTWO": "25dd",
    "NEWSCENES": "1e1a",
}
for i in range(5):
    assets[f"ASCENT_ART_{i}"] = f"ascent-art-{i}"
for name in "kite anvil mantis halo cobra bison nova wraith thorn volt".split():
    assets["POSE_" + name.upper()] = name
html = (root / "game.html.in").read_text(encoding="utf-8")
import json
for module in ("circuit","versus","modes","network","polish","ascension"):
    html = html.replace("/*"+module.upper()+"*/", (root / (module+".js")).read_text())
audio = root / "audio"
def encoded(path):
    return b64encode(path.read_bytes()).decode("ascii")
mixer = (root / "mixer.js").read_text().replace("__CLIPS__", (audio / "bank.json").read_text())
mixer = mixer.replace("__BANK__", encoded(audio / "bank.pcm"))
mixer = mixer.replace("__BACKING__", json.dumps({f.stem: encoded(f) for f in sorted(audio.glob("*.mp3"))}))
html = html.replace("/*MIXER*/", mixer)
prefix = "data:image/webp;base64,"
for label, filename in assets.items():
    token = prefix + label
    assert html.count(token) == 1, label
    content = (root / "assets" / (filename + ".webp")).read_bytes()
    html = html.replace(token, prefix + b64encode(content).decode("ascii"))
(root / "Rainfall-Resonance.html").write_text(html, encoding="utf-8")
