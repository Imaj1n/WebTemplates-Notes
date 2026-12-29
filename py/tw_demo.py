"""Contoh modul Python bersama untuk Science Wiki Static (Pyodide WASM).

Letakkan file .py lain di folder `py/` (boleh memakai sub-folder seperti `py/fisika/`).
Jalankan `python3 build_index.py` (atau push ke branch `main`) agar daftar modul di
`data/py-modules.json` diperbarui otomatis, lalu panggil dari blok Python di artikel:

    import tw_demo
    tw_demo.energi_sumur(1, L=1.0)
"""

from __future__ import annotations

import math


def energi_sumur(n: int, L: float = 1.0, m: float = 1.0, hbar: float = 1.0) -> float:
    """Energi tingkat ke-n pada sumur potensial tak hingga 1D."""
    if n < 1:
        raise ValueError("Bilangan kuantum n harus >= 1")
    return (n ** 2) * (math.pi ** 2) * (hbar ** 2) / (2.0 * m * (L ** 2))


def integral_polinom(pangkat: int = 2):
    """Contoh helper SymPy: mengembalikan ekspresi simbolik integral x^n dx."""
    import sympy as sp

    x = sp.symbols("x")
    return sp.integrate(x ** pangkat, x)


def info_modul() -> str:
    """Mengembalikan pesan singkat untuk memastikan modul bersama berhasil di-import."""
    return "Modul bersama tw_demo berhasil dimuat dari /tw_py."
