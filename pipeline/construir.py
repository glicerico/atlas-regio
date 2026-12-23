# SPDX-License-Identifier: GPL-3.0-or-later
"""Construye los datos: uv run construir.py monterrey [paso ...]"""
import importlib
import sys
import time

from comun import cargar_area

PASOS = ["terreno", "imagen", "calles", "poblacion", "ciudad", "lejos", "paseo", "movilidad", "entorno", "servicios", "aire", "senderos"]

if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    area = cargar_area(sys.argv[1])
    for paso in sys.argv[2:] or PASOS:
        inicio = time.time()
        print(f"{paso}: {importlib.import_module(paso).procesar(area)} ({time.time() - inicio:.1f} s)", flush=True)
