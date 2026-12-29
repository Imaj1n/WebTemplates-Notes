---
id: contoh-catatan
vaultId: catatan
folderPath: catatan
title: Contoh Catatan
tags: [contoh, latex, python, sympy]
updatedAt: "2026-12-29T00:00:00Z"
---

# Contoh Catatan

Ini adalah catatan contoh bawaan dari template **WebTemplates-Notes**. Anda dapat menghapus atau mengganti file ini dengan catatan Anda sendiri di folder `docs/`.

## 1. Rumus Matematika (LaTeX)

Persamaan inline seperti $E = mc^2$ dan persamaan blok dirender langsung dengan **KaTeX**:

$$i\hbar \frac{\partial}{\partial t}\psi(x, t) = -\frac{\hbar^2}{2m}\frac{\partial^2}{\partial x^2}\psi(x, t) + V(x)\psi(x, t)$$

## 2. Gambar dari `docs/assets/`

Simpan gambar di `docs/assets/` (boleh pakai sub-folder per topik), lalu panggil dengan path relatif:

![Contoh Diagram Lokal](docs/assets/contoh-diagram.svg)

## 3. Python `echo=False` & Modul Bersama (`py/tw_demo.py`)

Blok berikut menyembunyikan kode sumbernya dan langsung menampilkan output plot menggunakan modul bersama `tw_demo` dari folder `py/`:

```python echo=False
import numpy as np
import matplotlib.pyplot as plt
import tw_demo

levels = np.arange(1, 5)
energies = [tw_demo.energi_sumur(int(n), L=1.0) for n in levels]

plt.figure(figsize=(6.2, 3.0))
plt.bar(levels, energies, color="#B8321F", alpha=0.85, width=0.55)
plt.xticks(levels, [f"n={n}" for n in levels])
plt.ylabel("Energi (satuan relatif)")
plt.title("Tingkat Energi Sumur Potensial 1D (tw_demo)")
plt.grid(True, axis="y", alpha=0.25)
plt.show()
```

## 4. Output SymPy (LaTeX)

Ekspresi SymPy terakhir pada blok Python otomatis dirender sebagai rumus LaTeX:

```python sympyScale=0.95
import tw_demo

tw_demo.integral_polinom(2)
```
