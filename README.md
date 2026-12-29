# WebTemplates-Notes

Template web catatan statis **read-only** untuk **GitHub Pages** tanpa database (tanpa Supabase) dan tanpa backend. Mendukung Markdown, LaTeX (KaTeX), grafik interaktif, diagram alir, glosarium, gambar lokal (`docs/assets/`), modul Python bersama (`py/`), serta eksekusi **Python / NumPy / Matplotlib / SymPy** langsung di browser via Pyodide WASM.

---

## 1. Menjadikan Repo Ini sebagai Template

Pada repositori `Imaj1n/WebTemplates-Notes`:
1. Buka **Settings → General**.
2. Centang **Template repository**.

---

## 2. Membuat Web Catatan Baru dari Template

1. Klik tombol **Use this template → Create a new repository** di halaman repo ini.
2. Beri nama repositori catatan baru Anda, lalu buat repositori.
3. Di repositori baru tersebut, buka **Settings → Pages**.
4. Pada bagian **Build and deployment → Source**, pilih **GitHub Actions**.
5. Selesai — setiap `push` ke branch `main`, workflow `.github/workflows/deploy.yml` otomatis:
   - Menjalankan `python3 build_index.py` untuk memperbarui `data/articles.json` dan `data/py-modules.json`.
   - Menyalin **hanya** `index.html`, `style/`, `script/`, `data/`, `docs/`, `py/`, dan `.nojekyll` ke `_site/`.
   - Men-deploy `_site/` ke GitHub Pages (**folder `editor/` tidak ikut di-deploy**).

> Semua path di repo ini menggunakan **path relatif** (`./data/...`, `./docs/...`, `./py/...`, `./style/...`, `./script/...`), sehingga langsung berjalan di URL GitHub Pages mana pun.

---

## 3. Alur Menulis & Publikasi (dengan Web Editor Terpisah)

Gunakan **1 Web Editor online terpisah** (file mandiri `editor/index.html`, dapat di-deploy di repo/Vercel terpisah atau dibuka lokal di browser):

**Tulis di editor → Ekspor `.md` → taruh di `docs/<folder>/<slug>.md` (via `git push` atau upload langsung di web GitHub)**

Ringkasan folder konten:
- `data/vaults.json` — daftar vault/kategori yang tampil di halaman depan.
- `docs/<folder>/<slug>.md` — artikel Markdown ber-frontmatter YAML (`id`, `vaultId`, `folderPath`, `title`, `tags`, `updatedAt`).
- `docs/assets/` — gambar artikel (mendukung subfolder per topik), dipanggil dengan `![Alt](docs/assets/...)`.
- `py/` — modul Python bersama (contoh: `py/tw_demo.py`), otomatis di-mount ke `/tw_py/` agar bisa langsung di-`import` dari blok ```` ```python ```` mana pun.

---

## 4. Menjalankan Secara Lokal

```bash
python3 build_index.py
python3 -m http.server 8000
```

Buka `http://localhost:8000/` di browser.

### 5. Link Online Editor

- [link editor online](https://imaj1n.github.io/WebTemplates-Notes/editor/index.html)

- [link notes](https://imaj1n.github.io/WebTemplates-Notes/index.html)
