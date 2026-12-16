"""Package a plain JavaScript plugin with an optional stylesheet."""
from hashlib import sha256
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
dist.mkdir(exist_ok=True)
names = ["main.js", "manifest.json"]
if (root / "styles.css").is_file():
    names.append("styles.css")

checksums = []
for name in names:
    content = (root / name).read_bytes()
    (dist / name).write_bytes(content)
    checksums.append(f"{sha256(content).hexdigest()}  {name}\n")
(dist / "SHA256SUMS.txt").write_text("".join(checksums), encoding="ascii", newline="\n")
