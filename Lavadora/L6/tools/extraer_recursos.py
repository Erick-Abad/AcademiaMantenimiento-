"""Extrae figuras de los PDF de Lavadora sin cambiar los originales."""
from pathlib import Path
import json

import pymupdf

ROOT = Path(__file__).resolve().parents[1]
SOURCES = json.loads((ROOT / "fuentes.json").read_text(encoding="utf-8"))
PAGES = {
    6: ("LOT-209", 2, "Elementos de protección agrupados por riesgo"),
    7: ("SOP-217", 11, "Controles e inspecciones en producción"),
    8: ("SOP-217", 8, "Guías y transportador de la lavadora"),
    9: ("SOP-217", 12, "Tabla de temperaturas y controles de producción"),
    10: ("SOP-217", 6, "Referencias visuales de los suministros"),
    11: ("SWI-1081", 8, "Servomotor y sujeción a la base"),
    12: ("SWI-093", 4, "Cepillo y fijaciones del extractor"),
    13: ("SWI-068", 3, "Figuras de calibración de las duchas"),
    14: ("SOP-217", 16, "Guías y mandos de cambio de formato"),
    15: ("SWI-1080", 31, "Comprobación de interferencias en carga y descarga"),
    16: ("SWI-214", 2, "Esquema del sistema de lubricación centralizado"),
    17: ("SWI-214", 3, "Ubicación de los reductores principales"),
    18: ("SOP-217", 10, "Referencia visual de la comprobación de bombas"),
    19: ("SWI-214", 5, "Puntos de lubricación en el conjunto de descarga"),
    20: ("SWI-093", 3, "Fijaciones del conjunto extractor"),
    21: ("SWI-896", 3, "Figuras del montaje de insertos"),
    22: ("SWI-1081", 6, "Conexión del encoder del servomotor"),
    23: ("SOP-217", 22, "Renglones del plan de reacción ante novedades"),
}

assets = ROOT / "recursos"
assets.mkdir(exist_ok=True)
index = {}
for lesson, (suffix, number, description) in PAGES.items():
    code = "GYE-ENV-" + suffix
    with pymupdf.open(ROOT / "documentos" / SOURCES[code]["filename"]) as document:
        page = document[number - 1]
        figures = [
            box for image in page.get_image_info()
            if (box := pymupdf.Rect(image["bbox"])).get_area() >= 2000
            and box.y0 > 55 and not box.is_empty and not box.is_infinite
        ]
        target = assets / f"{lesson}.jpg"
        if lesson in {9, 23}:
            # Recorta la tabla o los renglones estudiados.
            region = pymupdf.Rect(49, 188, 452, 371) if lesson == 9 else pymupdf.Rect(73, 65, 497, 220)
            page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=region, alpha=False).save(target, jpg_quality=87)
        else:
            # Monta fotografías separadas para evitar fragmentos de texto entre ellas.
            width = 520
            height = 390
            columns = min(len(figures), 2)
            rows = (len(figures) + columns - 1) // columns
            with pymupdf.open() as output:
                sheet = output.new_page(width=columns * width, height=rows * height)
                for i, figure in enumerate(sorted(figures, key=lambda area: (area.y0, area.x0))):
                    x, y = (i % columns) * width, (i // columns) * height
                    sheet.show_pdf_page(pymupdf.Rect(x + 10, y + 10, x + width - 10, y + height - 10),
                                        document, number - 1, clip=figure)
                sheet.get_pixmap(alpha=False).save(target, jpg_quality=87)
        index[lesson] = {"code": code, "page": number, "description": description}

(ROOT / "recursos.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
