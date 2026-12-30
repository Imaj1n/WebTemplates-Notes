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

## 4. Sinkronisasi Repo dari Template (`sync-template.yml`)

Setiap repo catatan yang dibuat dari template ini otomatis membawa workflow `.github/workflows/sync-template.yml` untuk memperbarui **file mesin** dari `Imaj1n/WebTemplates-Notes` dalam **1 klik (tanpa PAT)**:

1. Buka repo catatan Anda di GitHub → tab **Actions**.
2. Pilih workflow **Sync dari WebTemplates-Notes** → klik **Run workflow**.
3. Pipeline otomatis menjalankan 3 tahap berurutan:
   - **`sync`**: menarik update **hanya** untuk `index.html`, `style/`, `script/`, dan `build_index.py` (tidak menyentuh `docs/`, `data/vaults.json`, atau `py/`), lalu commit & push bila ada perubahan.
   - **`build`**: checkout commit hasil `sync`, menjalankan `python3 build_index.py`, dan merakit `_site/` (**mengecualikan `editor/`**).
   - **`deploy`**: men-deploy `_site/` langsung ke GitHub Pages.

> Pastikan di repo catatan Anda **Settings → Actions → General → Workflow permissions** mengizinkan *Read and write permissions* bila diperlukan oleh kebijakan akun/organisasi.

---

## 5. Edit Langsung ke GitHub via Web Editor (GitHub Contents API)

Selain ekspor/upload manual, `editor/index.html` mendukung koneksi langsung ke repo GitHub menggunakan **Fine-Grained Personal Access Token (PAT)** tanpa backend:

1. Di GitHub, buat **Fine-Grained PAT** (**Settings → Developer settings → Personal access tokens → Fine-grained tokens**):
   - **Repository access**: pilih hanya repo catatan Anda.
   - **Repository permissions**: `Contents` → **Read and write**.
2. Di Web Editor (`editor/index.html`), klik tombol **`GitHub`** di header atas.
3. Isi **Repo** (`owner/repo`), **Branch** (default: `main`), dan **Fine-Grained PAT**, lalu klik **Simpan Koneksi**.
4. Operasi yang tersedia langsung dari modal:
   - **Muat dari GitHub**: memuat daftar `docs/**/*.md` dari repo, lalu membuka file dengan decode Base64 UTF-8 (aman untuk simbol LaTeX & Unicode).
   - **Simpan ke GitHub**: melakukan commit (`PUT /contents/...`) lengkap dengan YAML frontmatter & pembaruan `sha` otomatis (menangani konflik `409` dengan aman).
   - **Upload Gambar → assets**: mengunggah gambar langsung ke `docs/assets/...` dan menyisipkan tautan Markdown ke editor.
   - **Hapus dari GitHub**: menghapus file di repo (`DELETE /contents/...`) dengan konfirmasi, sambil tetap menjaga salinan lokal di editor.

> **Keamanan:** Repo, branch, dan token **hanya disimpan di `localStorage` browser** Anda dan tidak pernah ditulis ke kode atau log konsol. **Jangan simpan token di komputer umum**, dan gunakan tombol **Hapus Token** bila sudah selesai.

---

## 6. Menjalankan Secara Lokal

```bash
python3 build_index.py
python3 -m http.server 8000
```

Buka `http://localhost:8000/` di browser.

---

## 7. Link Online

- [link editor online](https://imaj1n.github.io/WebTemplates-Notes/editor/index.html)
- [link notes](https://imaj1n.github.io/WebTemplates-Notes/index.html)
