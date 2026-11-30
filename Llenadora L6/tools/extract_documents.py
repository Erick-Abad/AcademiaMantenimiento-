"""Genera el contenido visual y textual local. Requiere PyMuPDF."""
from pathlib import Path
from collections import Counter
from urllib.parse import quote
import argparse
import hashlib
import json
import re

import pymupdf as pdf

DEFAULT_ROOT = Path(__file__).resolve().parents[1]


def clean(value):
    value = re.sub(r"‐\s*\n\s*", "", value)
    return re.sub(r"[ \t]+", " ", value).strip()


def write_data(path, name, value):
    path.write_text(
        f"(function (root) {{\n  const data = {json.dumps(value, ensure_ascii=False, indent=2)};\n"
        f"  if (typeof module === 'object' && module.exports) module.exports = data;\n"
        f"  else root.{name} = data;\n"
        "})(globalThis);\n", encoding="utf-8"
    )


def main(root):
    sources = root / "documentos"
    output = root / "assets" / "procedimientos"
    content = root / "content"
    content.mkdir(parents=True, exist_ok=True)
    records = []
    for source in sorted(sources.glob("*.pdf")):
        with pdf.open(source) as document:
            first = clean(document[0].get_text())
            title, code = re.search(r"^([\s\S]*?)\nDocumento:\s*(GYE-[\w-]+)", first).groups()
            folder = output / code
            folder.mkdir(parents=True, exist_ok=True)
            record = {
                "code": code, "title": " ".join(title.split()),
                "pdf": "documentos/" + quote(source.name),
                "filename": source.name,
                "sha256": hashlib.file_digest(source.open("rb"), "sha256").hexdigest(),
                "reviewed": re.search(r"Revisado:\s*([^\n]+)", first).group(1),
                "validity": re.search(r"Vigente:\s*([^\n]+)", first).group(1),
                "pages": []
            }
            for page in document:
                number = page.number + 1
                preview = folder / f"pagina-{number:02}.jpg"
                page.get_pixmap(matrix=pdf.Matrix(1.45, 1.45), alpha=False, annots=True).save(preview, jpg_quality=86)
                figures = []
                thumbnails = []
                image_blocks = (block for block in page.get_text("dict")["blocks"] if block["type"] == 1)
                for index, block in enumerate(image_blocks, 1):
                    if block["mask"] is not None:
                        image = pdf.Pixmap(pdf.Pixmap(block["image"]), pdf.Pixmap(block["mask"]))
                        filename = folder / f"p{number:02}-imagen-{index:02}.png"
                        image.save(filename)
                    else:
                        filename = folder / f"p{number:02}-imagen-{index:02}.{block['ext']}"
                        filename.write_bytes(block["image"])
                    original = filename.relative_to(root).as_posix()
                    figures.append(original)
                    if max(block["width"], block["height"]) > 720:
                        pixels = pdf.Pixmap(filename)
                        ratio = 720 / max(pixels.width, pixels.height)
                        thumbnail = pdf.Pixmap(
                            pixels, max(1, round(pixels.width * ratio)), max(1, round(pixels.height * ratio))
                        )
                        extension = "png" if thumbnail.alpha else "jpg"
                        thumb_path = folder / f"p{number:02}-vista-{index:02}.{extension}"
                        thumbnail.save(thumb_path, jpg_quality=83)
                        thumbnails.append(thumb_path.relative_to(root).as_posix())
                    else:
                        thumbnails.append(original)
                raw = clean(page.get_text())
                raw = re.sub(r"Copia impresa solo como referencia[^\n]*(?:\n[^\n]*acadia[^\n]*)?", "", raw, flags=re.I)
                raw = re.sub(r"\n\d{1,2}/\d{1,2}/\d{2},[^\n]*\n.+?\| Acadia\s*\nhttps://[^\n]+\n\d+/\d+\s*$", "", raw, flags=re.S)
                links = [link["uri"] for link in page.get_links() if "uri" in link]
                record["pages"].append({
                    "number": number, "text": raw.strip(),
                    "preview": preview.relative_to(root).as_posix(),
                    "figures": figures, "thumbnails": thumbnails, "links": list(dict.fromkeys(links))
                })
            records.append(record)
            print(code, len(document), sum(len(page["figures"]) for page in record["pages"]))
    duplicates = [key for key, count in Counter(record["sha256"] for record in records).items() if count > 1]
    if duplicates:
        print("PDF con huella duplicada:", ", ".join(duplicates))
    write_data(content / "sources.js", "AcademiaSources", records)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("line_folder", nargs="?", type=Path, default=DEFAULT_ROOT)
    main(parser.parse_args().line_folder.resolve())
