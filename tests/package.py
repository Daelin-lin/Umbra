"""Construye y comprueba el ZIP estático desde la raíz del proyecto."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

files = [Path("index.html"), Path("customHttp.yml")]
for name in ("src", "public"):
    for path in Path(name).rglob("*"):
        if path.is_file() and path.suffix in {".js", ".json", ".woff2", ".png", ".txt"}:
            assert not path.is_symlink() and path.resolve().is_relative_to(
                Path(name).resolve()
            )
            assert not any(part.startswith(".") for part in path.parts)
            files.append(path)
out = Path("UMBRA-web.zip")
with ZipFile(out, "w") as z:
    for path in sorted(files):
        z.writestr(
            ZipInfo(path.as_posix()), path.read_bytes(), compress_type=ZIP_DEFLATED
        )
with ZipFile(out) as z:
    assert z.testzip() is None
    names = set(z.namelist())
    assert {
        "index.html",
        "customHttp.yml",
        "public/lib/phaser.min.js",
        "src/main.js",
        "public/assets/fonts/press-start-2p-latin-400-normal.woff2",
    } <= names
    manifest = json.loads(z.read("public/assets/manifest.json"))
    for group in ("sprites", "backgrounds"):
        for item in manifest[group].values():
            if item["enabled"]:
                assert "public/assets/" + item["file"] in names
    print(len(names), "archivos,", out.stat().st_size, "bytes")
