/* ==========================================================================
    1. STATE & DATA CONTOH (FALLBACK STATIS)
    ========================================================================== */
const SEED_VAULTS = [
  {
    id: "kuantum",
    title: "Kuantum & Komputasi Kuantum",
    tag: "Fisika Modern",
    posterUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80",
    description: "Persamaan Schrödinger, qubit, entanglement kuantum, dan gerbang logika kuantum.",
    gradient: "from-blue-600 via-indigo-900 to-slate-950"
  },
  {
    id: "mekanika",
    title: "Mekanika Klasik & Analitis",
    tag: "Fisika Teoretis",
    posterUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80",
    description: "Formulasi Lagrangian, Hamiltonian, dinamika benda tegar, dan osilasi teratur.",
    gradient: "from-amber-700 via-red-950 to-slate-950"
  }
];

const SEED_ARTICLES = [
  {
    id: "persamaan-schrodinger",
    vaultId: "kuantum",
    folderPath: "kuantum/mekanika-gelombang",
    tags: ["kuantum", "pde", "simulasi", "matematika"],
    title: "Persamaan Schrödinger & Sumur Potensial",
    content: `# Persamaan Schrödinger & Sumur Potensial\n\n**Persamaan Schrödinger** adalah persamaan diferensial parsial yang mendeskripsikan keadaan kuantum.\n\n## Formulasi Matematika\n\n$$i\\hbar \\frac{\\partial}{\\partial t} \\Psi(\\mathbf{r}, t) = \\hat{H} \\Psi(\\mathbf{r}, t)$$\n\n---\n\n## Simulasi Numerik Kuantum (Python & Matplotlib)\n\n\`\`\`python\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nL = 1.0\nx = np.linspace(0, L, 200)\npsi_1 = np.sqrt(2/L) * np.sin(1 * np.pi * x / L)\n\nplt.figure(figsize=(6, 3))\nplt.plot(x, psi_1**2, label='$|\\\\Psi_1|^2$', color='gold')\nplt.title('Kerapatan Probabilitas Kuantum')\nplt.grid(True, alpha=0.3)\nplt.show()\n\`\`\``
  }
];

{
  const demo = {
    id: "parabola-interaktif", vaultId: "mekanika", folderPath: "mekanika/eksplorasi",
    tags: ["interaktif", "kalkulus", "grafik"], title: "Parabola & Garis: Eksplorasi Interaktif",
    content: `# Parabola & Garis: Eksplorasi Interaktif

Huruf bergaris titik-titik biru pada rumus bisa **ditarik ke kiri/kanan**, dan grafik berubah seketika. Arahkan kursor ke hurufnya untuk melihat nilainya saat ini.

$$f(x) = \\htmlData{param=a}{a}\\, x^2 + \\htmlData{param=c}{c}$$

$$g(x) = \\htmlData{param=m}{m}\\, x - 2$$

\`\`\`graph
a = 1 [-3, 3]
c = 0 [-5, 5]
m = 0.5 [-3, 3]
f(x) = a*x^2 + c
g(x) = m*x - 2
\`\`\`

## Apa yang terjadi?

Parameter $\\htmlData{param=a}{a}$ mengatur kelengkungan, $\\htmlData{param=c}{c}$ menggeser puncak ke atas-bawah, dan $\\htmlData{param=m}{m}$ memutar garis. Cari nilai di mana kedua kurva berpotongan.

> Tahan Ctrl dan scroll pada grafik untuk zoom, seret untuk menggeser.

## Slide Rumus: Penurunan Rumus abc

Klik **bagian kiri** rumus untuk mundur, **bagian kanan** untuk maju (atau pakai tombol ← → setelah diklik).

\`\`\`steps
title: Rumus abc
ax^2+bx+c=0 | Persamaan kuadrat
x^2+\\frac{b}{a}x+\\frac{c}{a}=0 | Jadikan koefisien utama 1.
x^2+\\frac{b}{a}x=-\\frac{c}{a} | Pindahkan konstanta ke ruas kanan.
x^2+\\frac{b}{a}x+\\frac{b^2}{4a^2}=\\frac{b^2}{4a^2}-\\frac{c}{a} | Lengkapi kuadrat: tambahkan (b/2a)² di kedua ruas.
\\left(x+\\frac{b}{2a}\\right)^2=\\frac{b^2-4ac}{4a^2} | Ruas kiri menjadi kuadrat sempurna.
x+\\frac{b}{2a}=\\pm\\frac{\\sqrt{b^2-4ac}}{2a} | Tarik akar kuadrat kedua ruas.
x=-\\frac{b}{2a}\\pm\\frac{\\sqrt{b^2-4ac}}{2a} | Pindahkan b/2a ke ruas kanan.
x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}
\`\`\``
  };
  SEED_ARTICLES.push(demo);
}

let vaults = [];
let articles = [];
let activeVaultId = null;
let currentArticleId = null;
let activeTagFilter = 'All';

let pyodideInstance = null;
let isPyodideLoading = false;

/* ==========================================================================
    2. LIFECYCLE & PEMUATAN DATA STATIS (data/vaults.json & data/articles.json)
    ========================================================================== */
window.addEventListener('DOMContentLoaded', async () => {
  if (window.hljs) hljs.highlightAll();
  initTagFilterUi();
  initReaderScrollTracking();
  await loadData();
});

function showGridMessage(html) {
  document.getElementById('vault-filter-tags').innerHTML = '';
  document.getElementById('vaults-card-grid').innerHTML = `<div class="col-span-full max-w-xl">${html}</div>`;
}

async function fetchStaticJson(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status} saat memuat ${path}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error(`Format ${path} bukan array JSON`);
  return data;
}

const AUTO_VAULT_GRADIENTS = [
  'linear-gradient(135deg, #1e293b 0%, #334155 55%, #0f172a 100%)',
  'linear-gradient(135deg, #7c2d12 0%, #991b1b 55%, #1e293b 100%)',
  'linear-gradient(135deg, #1e3a8a 0%, #3730a3 55%, #0f172a 100%)',
  'linear-gradient(135deg, #065f46 0%, #0f766e 55%, #0f172a 100%)',
  'linear-gradient(135deg, #581c87 0%, #6b21a8 55%, #1e1b4b 100%)',
  'linear-gradient(135deg, #92400e 0%, #b45309 55%, #1f2937 100%)'
];

function normalizeVaultId(raw) {
  return String(raw || '').trim().toLowerCase() || 'umum';
}

function formatVaultLabel(id) {
  return String(id || 'Umum')
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || 'Umum';
}

function pickVaultGradient(id) {
  let h = 0;
  const s = String(id || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AUTO_VAULT_GRADIENTS[h % AUTO_VAULT_GRADIENTS.length];
}

async function loadData() {
  showGridMessage('<p class="text-sm text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-1.5"></i>Memuat data statis...</p>');
  const dot = document.getElementById('static-status-dot');

  const [vRes, aRes] = await Promise.allSettled([
    fetchStaticJson('./data/vaults.json'),
    fetchStaticJson('./data/articles.json')
  ]);

  const loadedVaults = vRes.status === 'fulfilled' && vRes.value.length ? vRes.value : null;
  const loadedArticles = aRes.status === 'fulfilled' && aRes.value.length ? aRes.value : null;
  const usedFallback = !loadedVaults || !loadedArticles;

  if (vRes.status === 'rejected') console.warn('[StaticWiki] Fallback ke SEED_VAULTS:', vRes.reason);
  if (aRes.status === 'rejected') console.warn('[StaticWiki] Fallback ke SEED_ARTICLES:', aRes.reason);

  const baseVaults = (loadedVaults || SEED_VAULTS).map(v => ({
    ...v,
    id: normalizeVaultId(v.id)
  }));
  const vaultMap = new Map();
  baseVaults.forEach(v => {
    if (!vaultMap.has(v.id)) vaultMap.set(v.id, v);
  });

  articles = (loadedArticles || SEED_ARTICLES).map(a => ({
    ...a,
    vaultId: normalizeVaultId(a.vaultId || (a.folderPath ? String(a.folderPath).split('/')[0] : 'umum'))
  }));

  articles.forEach(a => {
    if (!vaultMap.has(a.vaultId)) {
      const label = formatVaultLabel(a.vaultId);
      vaultMap.set(a.vaultId, {
        id: a.vaultId,
        title: label,
        tag: label,
        posterUrl: '',
        description: `Kumpulan catatan otomatis pada folder docs/${a.vaultId}/.`,
        gradient: pickVaultGradient(a.vaultId)
      });
    }
  });

  vaults = Array.from(vaultMap.values());

  if (dot) {
    dot.className = `w-2 h-2 rounded-full inline-block ${usedFallback ? 'bg-amber-500' : 'bg-emerald-500'}`;
    dot.title = usedFallback ? 'Menggunakan data fallback lokal' : 'Data dimuat dari JSON statis';
  }

  if (!vaults.some(v => v.id === activeVaultId)) activeVaultId = vaults[0]?.id || null;
  currentArticleId = (articles.find(a => a.vaultId === activeVaultId) || articles[0])?.id || null;

  updateActiveVaultTag(activeVaultId);
  renderVaultsGrid();
  renderVaultSelectOptions();
  renderSidebarTagChips();
  renderFolderTreeNav();
  // Hanya buka artikel spesifik JIKA ada hash di URL
  if (window.location.hash && window.location.hash.startsWith('#/a/')) {
    routeFromHash();
  } else {
    showVaultsGrid(); // Tampilkan halaman depan (Grid Vaults)
  }
}

/* ==========================================================================
    3. PYODIDE WASM ENGINE
    ========================================================================== */
/* PYODIDE_ENGINE_START */
let _pyQueue = Promise.resolve();
let _pySessionRoot = null;
let _pySessionDirty = true;

function renderPythonLoading(outputEl, stageText, isEchoFalse) {
  if (!outputEl) return;
  if (isEchoFalse) {
    outputEl.innerHTML =
      `<div class="cb-skeleton" role="status" aria-live="polite">` +
        `<div class="cb-skeleton-status"><i class="fa-solid fa-circle-notch fa-spin"></i><span>${escapeHtml(stageText)}</span></div>` +
        `<div class="cb-skeleton-sub">Menyiapkan lingkungan eksekusi Python di browser</div>` +
      `</div>`;
  } else {
    outputEl.innerHTML = `<span class="cb-loading"><i class="fa-solid fa-spinner fa-spin mr-1.5"></i>${escapeHtml(stageText)}</span>`;
  }
}

async function loadSharedPythonModules(py) {
  let modules = [];
  try {
    const res = await fetch('./data/py-modules.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data) || !data.length) return;
    modules = data;
  } catch (_) {
    return;
  }

  try {
    py.FS.mkdirTree('/tw_py');
  } catch (_) {
    return;
  }

  for (const rawRel of modules) {
    const rel = String(rawRel || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (!rel || rel.split('/').some(seg => !seg || seg === '.' || seg === '..')) continue;
    try {
      const url = './py/' + rel.split('/').map(encodeURIComponent).join('/');
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) continue;
      const codeText = await r.text();
      const targetPath = '/tw_py/' + rel;
      const parentDir = targetPath.slice(0, targetPath.lastIndexOf('/'));
      if (parentDir) py.FS.mkdirTree(parentDir);
      py.FS.writeFile(targetPath, codeText, { encoding: 'utf8' });
    } catch (_) {
      // Abaikan satu modul yang gagal dimuat agar modul lain tetap jalan
    }
  }

  try {
    await py.runPythonAsync("import sys\nif '/tw_py' not in sys.path:\n    sys.path.insert(0, '/tw_py')\n");
  } catch (_) {}
}

async function initPyodideEngine() {
  if (pyodideInstance) return pyodideInstance;
  if (isPyodideLoading) {
    while (isPyodideLoading) {
      await new Promise(r => setTimeout(r, 200));
    }
    return pyodideInstance;
  }

  isPyodideLoading = true;
  try {
    if (!window.loadPyodide) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = "https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    const py = await loadPyodide();
    await py.loadPackage(["numpy", "matplotlib", "sympy"]);
    await loadSharedPythonModules(py);

    await py.runPythonAsync([
      "import matplotlib",
      "matplotlib.use('Agg')",
      "import matplotlib.pyplot as plt",
      "import io, base64, sys, ast, json",
      "import sympy as _tw_sp",
      "_tw_ns = {}",
      "def _tw_reset_ns():",
      "    global _tw_ns",
      "    _tw_ns = {}",
      "def _tw_is_sympy(obj):",
      "    if isinstance(obj, (_tw_sp.Basic, _tw_sp.MatrixBase)):",
      "        return True",
      "    if hasattr(obj, '_latex') and callable(obj._latex):",
      "        return True",
      "    if isinstance(obj, (list, tuple)) and len(obj) > 0 and all(isinstance(x, (_tw_sp.Basic, _tw_sp.MatrixBase)) for x in obj):",
      "        return True",
      "    if isinstance(obj, dict) and len(obj) > 0 and all(isinstance(k, _tw_sp.Basic) or isinstance(v, (_tw_sp.Basic, _tw_sp.MatrixBase)) for k, v in obj.items()):",
      "        return True",
      "    return False",
      "def _tw_is_mpl_artist(obj):",
      "    try:",
      "        from matplotlib.artist import Artist",
      "        if isinstance(obj, Artist): return True",
      "        if isinstance(obj, (list, tuple)) and len(obj) > 0 and all(isinstance(x, Artist) for x in obj): return True",
      "    except Exception:",
      "        pass",
      "    return False",
      "def _tw_exec_cell(code_str, use_shared=True):",
      "    global _tw_ns",
      "    ns = _tw_ns if use_shared else {}",
      "    _tw_latex = []",
      "    def _display(*objs):",
      "        for o in objs:",
      "            if _tw_is_sympy(o):",
      "                _tw_latex.append(_tw_sp.latex(o))",
      "            else:",
      "                print(o)",
      "    ns['display'] = _display",
      "    old_stdout = sys.stdout",
      "    buf_out = io.StringIO()",
      "    sys.stdout = buf_out",
      "    plt.close('all')",
      "    repr_val = ''",
      "    try:",
      "        tree = ast.parse(code_str, mode='exec')",
      "        last_val = None",
      "        if tree.body and isinstance(tree.body[-1], ast.Expr):",
      "            if len(tree.body) > 1:",
      "                exec(compile(ast.Module(body=tree.body[:-1], type_ignores=[]), '<cell>', 'exec'), ns)",
      "            expr_node = ast.Expression(body=tree.body[-1].value)",
      "            last_val = eval(compile(expr_node, '<cell>', 'eval'), ns)",
      "        else:",
      "            exec(compile(tree, '<cell>', 'exec'), ns)",
      "        if last_val is not None:",
      "            if _tw_is_sympy(last_val):",
      "                _tw_latex.append(_tw_sp.latex(last_val))",
      "            elif not _tw_is_mpl_artist(last_val):",
      "                repr_val = repr(last_val)",
      "        plots = []",
      "        for fn in plt.get_fignums():",
      "            fig = plt.figure(fn)",
      "            b = io.BytesIO()",
      "            fig.savefig(b, format='png', bbox_inches='tight', dpi=120)",
      "            b.seek(0)",
      "            plots.append(base64.b64encode(b.read()).decode('utf-8'))",
      "        plt.close('all')",
      "        return json.dumps({ 'stdout': buf_out.getvalue(), 'latex': _tw_latex, 'plots': plots, 'reprVal': repr_val })",
      "    finally:",
      "        sys.stdout = old_stdout"
    ].join('\n'));

    pyodideInstance = py;
    return pyodideInstance;
  } finally {
    isPyodideLoading = false;
  }
}

function resetPythonSession(root) {
  _pySessionRoot = root || null;
  _pySessionDirty = true;
}

function renderPythonOutput(outputEl, res, opts) {
  if (!outputEl) return;
  const stdout = res.stdout || '';
  const latexList = Array.isArray(res.latex) ? res.latex : [];
  const plots = Array.isArray(res.plots) ? res.plots : [];
  const reprVal = res.reprVal || '';

  const hasAny = !!(stdout || latexList.length || plots.length || reprVal);
  if (!hasAny) {
    outputEl.innerHTML = (opts && opts.silentEmpty) ? '' : '<span class="cb-empty">[Kode berhasil dieksekusi tanpa output]</span>';
    return;
  }

  outputEl.innerHTML = '';
  if (stdout) {
    const pre = document.createElement('pre');
    pre.className = 'cb-stdout';
    pre.textContent = stdout.replace(/\n$/, '');
    outputEl.appendChild(pre);
  }
  latexList.forEach(tex => {
    const div = document.createElement('div');
    div.className = 'cb-latex';
    if (window.katex && typeof katex.render === 'function') {
      try {
        katex.render(tex, div, { displayMode: true, throwOnError: false, trust: true });
      } catch (_) {
        div.textContent = tex;
      }
    } else {
      div.textContent = '$$' + tex + '$$';
    }
    outputEl.appendChild(div);
  });
  plots.forEach(b64 => {
    const img = document.createElement('img');
    img.className = 'cb-plot';
    img.alt = 'Plot Matplotlib';
    img.src = 'data:image/png;base64,' + b64;
    outputEl.appendChild(img);
  });
  if (reprVal) {
    const pre = document.createElement('pre');
    pre.className = 'cb-stdout cb-repr';
    pre.textContent = reprVal;
    outputEl.appendChild(pre);
  }
}

async function _runPythonDirect(code, outputElementId, opts) {
  const outputEl = document.getElementById(outputElementId);
  if (!outputEl) return;
  const silent = !!(opts && opts.silentEmpty);
  const isEchoFalse = !!(opts && opts.isEchoFalse);

  try {
    if (!pyodideInstance) {
      renderPythonLoading(outputEl, 'Memuat Pyodide WASM & SymPy...', isEchoFalse);
    }
    const pyodide = await initPyodideEngine();
    const midEl = document.getElementById(outputElementId);
    if (midEl) renderPythonLoading(midEl, 'Menjalankan kode & merender output...', isEchoFalse);

    if (typeof pyodide.loadPackagesFromImports === 'function') {
      try { await pyodide.loadPackagesFromImports(code); } catch (_) {}
    }
    if (opts && opts.resetNs) {
      pyodide.runPython('_tw_reset_ns()');
    }
    const useShared = !(opts && opts.shared === false);
    pyodide.globals.set('_tw_code_input', code);
    const jsonStr = await pyodide.runPythonAsync(`_tw_exec_cell(_tw_code_input, ${useShared ? 'True' : 'False'})`);
    const res = JSON.parse(jsonStr);
    const liveEl = document.getElementById(outputElementId);
    if (liveEl) renderPythonOutput(liveEl, res, { silentEmpty: silent });
  } catch (err) {
    const liveEl = document.getElementById(outputElementId);
    if (liveEl) liveEl.innerHTML = `<pre class="${isEchoFalse ? 'cb-error-box' : 'cb-err'}">[Error]: ${escapeHtml(err.message)}</pre>`;
  }
}

function executePythonCode(code, outputElementId, opts) {
  const task = _pyQueue.then(() => _runPythonDirect(code, outputElementId, opts));
  _pyQueue = task.catch(() => {});
  return task;
}

function runPythonCell(root, cellIndex, forceCurrent) {
  const task = _pyQueue.then(async () => {
    if (!root || !root.isConnected || !Array.isArray(root._pyCells)) return;
    const cells = root._pyCells;
    if (cellIndex < 0 || cellIndex >= cells.length) return;

    const targetCell = cells[cellIndex];
    if (!document.getElementById(targetCell.outId)) return;

    const needReset = (_pySessionRoot !== root) || _pySessionDirty;
    if (needReset) {
      const targetEl = document.getElementById(targetCell.outId);
      if (targetEl) renderPythonLoading(targetEl, 'Memuat Pyodide WASM & SymPy...', !!targetCell.echoFalse);
      try {
        const pyodide = await initPyodideEngine();
        pyodide.runPython('_tw_reset_ns()');
        _pySessionRoot = root;
        _pySessionDirty = false;
      } catch (err) {
        if (targetEl) targetEl.innerHTML = `<pre class="${targetCell.echoFalse ? 'cb-error-box' : 'cb-err'}">[Error]: ${escapeHtml(err.message)}</pre>`;
        return;
      }
    }

    // Run earlier un-executed cells first so variables carry over cleanly across blocks
    for (let i = 0; i < cellIndex; i++) {
      const prev = cells[i];
      if (!prev.executed && document.getElementById(prev.outId)) {
        await _runPythonDirect(prev.code, prev.outId, { silentEmpty: prev.echoFalse, isEchoFalse: prev.echoFalse, shared: true });
        prev.executed = true;
      }
    }

    if ((forceCurrent || !targetCell.executed) && document.getElementById(targetCell.outId)) {
      await _runPythonDirect(targetCell.code, targetCell.outId, { silentEmpty: targetCell.echoFalse, isEchoFalse: targetCell.echoFalse, shared: true });
      targetCell.executed = true;
    }
  });
  _pyQueue = task.catch(() => {});
  return task;
}
/* PYODIDE_ENGINE_END */

/* ==========================================================================
    6. NAVIGATION & VAULTS RENDERING
    ========================================================================== */
const mq = q => window.matchMedia ? window.matchMedia(q) : { matches: true, addEventListener() {} };
const desktopMQ = mq('(min-width:1024px)');

// Desktop: sidebar bisa disembunyikan. HP/tablet: sidebar menjadi laci (drawer) di atas konten.
function toggleSidebar() {
  const side = document.getElementById('wiki-sidebar');
  if (desktopMQ.matches) { side.classList.toggle('collapsed'); return; }
  const open = side.classList.toggle('open');
  document.getElementById('sidebar-backdrop').classList.toggle('show', open);
}

function closeSidebarMobile() {
  if (desktopMQ.matches) return;
  document.getElementById('wiki-sidebar').classList.remove('open');
  document.getElementById('sidebar-backdrop').classList.remove('show');
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
  const activeTab = document.getElementById(`view-${tabId}`);
  if (activeTab) activeTab.classList.remove('hidden');

  closeSidebarMobile();
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.scrollTop = 0;
  window.scrollTo(0, 0);
  if (typeof scheduleReaderScrollSync === 'function') scheduleReaderScrollSync();
}

function showVaultsGrid() {
  renderVaultsGrid();
  switchTab('vaults-grid');
}

function renderVaultsGrid(filterTag = 'All') {
  const grid = document.getElementById('vaults-card-grid');
  const tagsContainer = document.getElementById('vault-filter-tags');
  grid.innerHTML = '';
  tagsContainer.innerHTML = '';

  const tags = ['All', ...new Set(vaults.map(v => v.tag))];
  tags.forEach(tag => {
    const btn = document.createElement('button');
    btn.onclick = () => renderVaultsGrid(tag);
    const isActive = filterTag === tag;
    btn.className = `pb-1 text-xs tracking-wide uppercase font-semibold border-b-2 transition ${
      isActive ? 'text-slate-100 border-amber-400' : 'text-slate-400 border-transparent hover:text-slate-100'
    }`;
    btn.textContent = tag;
    tagsContainer.appendChild(btn);
  });

  if (!vaults.length) {
    grid.innerHTML = '<div class="col-span-full text-sm text-slate-400">Belum ada vault tersedia.</div>';
    return;
  }

  const filteredVaults = filterTag === 'All' ? vaults : vaults.filter(v => v.tag === filterTag);

  filteredVaults.forEach(vault => {
    const count = articles.filter(a => a.vaultId === vault.id).length;
    const card = document.createElement('div');
    card.className = "poster-card group cursor-pointer";
    card.onclick = () => openVault(vault.id);
    const hasPoster = !!(vault.posterUrl && String(vault.posterUrl).trim());
    const bgStyle = (vault.gradient && String(vault.gradient).includes('gradient('))
      ? vault.gradient
      : pickVaultGradient(vault.id);
    const coverHtml = hasPoster
      ? `<img src="${escapeHtml(vault.posterUrl)}" loading="lazy" class="w-full h-full object-cover group-hover:scale-[1.03] transition duration-700" alt="${escapeHtml(vault.title)}">`
      : `<div class="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none group-hover:scale-[1.03] transition duration-700" style="background:${escapeHtml(bgStyle)}">
           <i class="fa-regular fa-folder-open text-amber-300/90 text-3xl mb-2.5"></i>
           <span class="font-display font-bold text-white text-2xl tracking-tight leading-snug">${escapeHtml(vault.title)}</span>
         </div>`;
    card.innerHTML = `
      <div class="relative overflow-hidden bg-slate-800 aspect-[4/3]">
        ${coverHtml}
      </div>
      <div class="mt-4 text-[11px] font-semibold tracking-[0.16em] uppercase text-amber-400">${escapeHtml(vault.tag)}</div>
      <h3 class="mt-1.5 text-2xl font-display font-semibold leading-snug text-slate-100 group-hover:text-amber-400 transition">${escapeHtml(vault.title)}</h3>
      <p class="mt-2 text-[15px] font-display text-slate-400 leading-relaxed line-clamp-3">${escapeHtml(vault.description)}</p>
      <div class="mt-3 text-xs font-mono text-slate-500">${count} artikel</div>
    `;
    grid.appendChild(card);
  });
}

function updateActiveVaultTag(vaultId) {
  const tagEl = document.getElementById('sidebar-current-vault-tag');
  if (!tagEl) return;
  const v = vaults.find(x => x.id === vaultId);
  tagEl.textContent = v ? (v.tag || v.id) : '-';
}

function openVault(vaultId) {
  activeVaultId = vaultId;
  document.getElementById('sidebar-vault-select').value = vaultId;
  updateActiveVaultTag(vaultId);
  const firstArticle = articles.find(a => a.vaultId === vaultId);
  if (firstArticle) displayArticle(firstArticle.id);
  renderFolderTreeNav();
  switchTab('reader');
}

function switchVault(vaultId) {
  activeVaultId = vaultId;
  updateActiveVaultTag(vaultId);
  renderFolderTreeNav();
  const firstArticle = articles.find(a => a.vaultId === vaultId);
  if (firstArticle) displayArticle(firstArticle.id);
}

function renderVaultSelectOptions() {
  const select = document.getElementById('sidebar-vault-select');
  select.innerHTML = '';

  vaults.forEach(v => {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.title;
    select.appendChild(opt);
  });

  select.value = activeVaultId;
}

function renderSidebarTagChips() {
  const container = document.getElementById('sidebar-tag-chips');
  container.innerHTML = '';

  const all = [...new Set(articles.flatMap(a => a.tags || []))];
  const q = ((document.getElementById('tagfilter-search') || {}).value || '').trim().toLowerCase();
  const cnt = document.getElementById('tagfilter-count'); if (cnt) cnt.textContent = '(' + all.length + ')';
  ['All', ...all.filter(t => !q || t.toLowerCase().includes(q) || t === activeTagFilter)].forEach(tag => {
    const chip = document.createElement('button');
    const isActive = activeTagFilter === tag;
    chip.onclick = () => {
      activeTagFilter = tag;
      renderSidebarTagChips();
      renderFolderTreeNav();
    };
    chip.className = `text-[10px] px-2 py-0.5 rounded-full border font-mono transition ${
      isActive 
        ? 'bg-amber-500 text-slate-950 font-bold border-amber-400' 
        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
    }`;
    chip.textContent = tag === 'All' ? 'Semua Tag' : `#${tag}`;
    container.appendChild(chip);
  });
  updateTagFilterSummary();
}

function renderFolderTreeNav(searchQuery = '') {
  const container = document.getElementById('folder-tree-nav');
  container.innerHTML = '';

  let vaultArticles = articles.filter(a => a.vaultId === activeVaultId);
  
  if (activeTagFilter !== 'All') {
    vaultArticles = vaultArticles.filter(a => a.tags && a.tags.includes(activeTagFilter));
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    vaultArticles = vaultArticles.filter(a => 
      a.title.toLowerCase().includes(q) ||
      a.content.toLowerCase().includes(q) ||
      (a.folderPath && a.folderPath.toLowerCase().includes(q)) ||
      (a.tags && a.tags.some(t => t.toLowerCase().includes(q)))
    );
  }

  if (vaultArticles.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-500 italic p-2">Tidak ada artikel ditemukan.</p>';
    return;
  }

  const tree = {};
  vaultArticles.forEach(art => {
    const folder = art.folderPath || 'root';
    if (!tree[folder]) tree[folder] = [];
    tree[folder].push(art);
  });

  Object.keys(tree).forEach(folderPath => {
    const folderHeader = document.createElement('div');
    folderHeader.className = "text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-2 mb-1 px-1";
    folderHeader.innerHTML = `<i class="fa-regular fa-folder text-amber-500"></i><span>docs/${escapeHtml(folderPath)}</span>`;
    container.appendChild(folderHeader);

    tree[folderPath].forEach(art => {
      const isActive = art.id === currentArticleId;
      const btn = document.createElement('button');
      btn.onclick = () => {
        displayArticle(art.id);
        switchTab('reader');
      };
      btn.className = `w-full text-left pl-4 pr-2 py-1.5 rounded text-xs transition flex items-center justify-between ${
        isActive 
          ? 'bg-amber-500/10 text-amber-400 font-semibold border-l-2 border-amber-500' 
          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
      }`;
      
      btn.innerHTML = `<span class="truncate"><i class="fa-regular fa-file-lines mr-1.5 opacity-60"></i>${escapeHtml(art.title)}</span>`;
      container.appendChild(btn);
    });
  });
}

/* ==========================================================================
    7. MARKDOWN & LATEX RENDERER
    ========================================================================== */
/* ===== INTERACTIVE MATH: blok ```graph + parameter yang bisa di-drag ===== */
const MP_COLORS=['#2563eb','#d9480f','#0f9d6b','#9333ea','#b7791f'];
const mpNice=r=>{const p=Math.pow(10,Math.floor(Math.log10(r))),f=r/p;return(f<1.5?1:f<3.5?2:f<7.5?5:10)*p;};
const mpFmt=v=>Math.abs(v)<1e-9?'0':String(+v.toFixed(4));

function mpParse(src,mem){
  let tf=null;
  const params={},curves=[],vectors=[],num='(-?\\d*\\.?\\d+)';
  const pRe=new RegExp('^([A-Za-z_]\\w*)\\s*=\\s*'+num+'\\s*(?:\\[\\s*'+num+'\\s*,\\s*'+num+'\\s*\\])?$');
  src.split('\n').forEach(raw=>{
    const l=raw.trim(); if(!l||l[0]==='#')return;
    let m=l.match(/^transform\s*:\s*([A-Za-z_]\w*)\s*$/i); if(m){tf={name:m[1]};return;}              // transformasi linear matriks A
    m=l.match(/^vector\s*:\s*(.+?)\s*,\s*(.+)$/i);                                                      // vector: x, y  (ekspresi boleh memakai parameter/variabel)
    if(m){let fx=null,fy=null;try{fx=math.compile(m[1]);fy=math.compile(m[2]);}catch(e){}
      vectors.push({fx,fy,label:vectors.length?'v'+(vectors.length+1):'v'});return;}
    m=l.match(pRe);
    if(m){const def=+m[2],k=mem[m[1]];
      params[m[1]]={def,val:(k&&k.def===def)?k.val:def,min:m[3]!==undefined?+m[3]:Math.min(-5,def*2),max:m[4]!==undefined?+m[4]:Math.max(5,def*2)};return;}
    m=l.match(/^([A-Za-z_]\w*)\s*\(\s*x\s*\)\s*=\s*(.+)$/);
    if(m){let fn=null;try{fn=math.compile(m[2]);}catch(e){}
      curves.push({name:m[1]+'(x)',fn,color:MP_COLORS[curves.length%MP_COLORS.length]});}
  });
  return {params,curves,tf,vectors};
}

function mpSet(root,n,v){
  const p=root._mp.params[n]; if(!p)return;
  p.val=Math.min(p.max,Math.max(p.min,Math.round(v*100)/100));
  root._mpMem[n]={def:p.def,val:p.val};
  mpSync(root);
}
function mpSync(root){
  const sc=root._mp;
  for(const n in sc.params){
    const v=sc.params[n].val;
    if(mpTipEl&&mpTipEl.dataset.param===n&&mpTipEl._root===root)mpTipShow(mpTipEl);
  }
  if(!sc.raf)sc.raf=requestAnimationFrame(()=>{sc.raf=0;sc.widgets.forEach(mpDraw);});
}
function mpZoom(w,f,px,py){
  const r=w.canvas.getBoundingClientRect(),v=w.view;
  px=px??r.width/2; py=py??r.height/2;
  const ns=Math.min(2000,Math.max(3,v.s*f)); f=ns/v.s;
  const cx=r.width/2+v.ox,cy=r.height/2+v.oy;
  v.ox=px-(px-cx)*f-r.width/2; v.oy=py-(py-cy)*f-r.height/2; v.s=ns;
}

/* ===== transform: A  — visualisasi transformasi linear 2×2 (grid, persegi satuan, vektor basis, vektor v) =====
   Matriks A berasal dari \mat{A = [...]} di teks atau baris `A = [..;..]` di blok graph (sistem variabel reaktif).
   Titik ujung Ae₁ dan Ae₂ bisa diseret langsung di grafik: mengubah entri A, dan angka di teks ikut berubah. */
function mpArrow(ctx,x0,y0,x1,y1,color,lw,dash){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
  ctx.save();ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=lw||2.5;ctx.setLineDash(dash||[]);
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.setLineDash([]);
  if(len>8){const a=Math.atan2(dy,dx),L=10;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-L*Math.cos(a-.4),y1-L*Math.sin(a-.4));ctx.lineTo(x1-L*Math.cos(a+.4),y1-L*Math.sin(a+.4));ctx.closePath();ctx.fill();}
  ctx.restore();
}
function mpDrawTF(w,ctx,SX,SY,W,H,base){
  w.handles=[];w.tfM=null;w.tfInfo=null;
  const R=w.root._rx,M=R&&R.mats[w.tf.name];
  ctx.save();ctx.font='12px "Fira Code",monospace';
  if(!M||M.rows<2||M.cols<2){
    ctx.fillStyle='#b42318';
    ctx.fillText(M?'transform: butuh matriks minimal 2×2':'transform: matriks "'+w.tf.name+'" belum didefinisikan (pakai \\mat{'+w.tf.name+' = [...]} atau tulis di blok ini)',10,18);
    ctx.restore();return;
  }
  const m=M.ents.map(r=>r.map(V=>V.val)),a=m[0][0],b=m[0][1],c=m[1][0],d=m[1][1],det=a*d-b*c;
  w.tfM=M;
  const P=(x,y)=>[SX(a*x+b*y),SY(c*x+d*y)];
  const N=12,L=60;
  for(let i=-N;i<=N;i++){
    ctx.strokeStyle=i===0?'rgba(37,99,235,.6)':'rgba(37,99,235,.22)';ctx.lineWidth=i===0?1.6:1;
    let p=P(i,-L),q=P(i,L);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
    p=P(-L,i);q=P(L,i);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke();
  }
  const sq=[P(0,0),P(1,0),P(1,1),P(0,1)];
  ctx.beginPath();sq.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  ctx.fillStyle=det<0?'rgba(147,51,234,.16)':'rgba(217,72,15,.16)';ctx.fill();ctx.strokeStyle=det<0?'#9333ea':'#d9480f';ctx.lineWidth=1.8;ctx.stroke();
  const o=P(0,0),e1=P(1,0),e2=P(0,1);
  mpArrow(ctx,o[0],o[1],e1[0],e1[1],'#2563eb',2.8);mpArrow(ctx,o[0],o[1],e2[0],e2[1],'#0f9d6b',2.8);
  ctx.fillStyle='#2563eb';ctx.fillText('Ae₁',e1[0]+10,e1[1]-8);ctx.fillStyle='#0f9d6b';ctx.fillText('Ae₂',e2[0]+10,e2[1]-8);
  const sc=Object.assign({},R.scope,base);
  w.vectors.forEach(vv=>{
    if(!vv.fx)return; let x,y; try{x=vv.fx.evaluate(sc);y=vv.fy.evaluate(sc);}catch(_){return;}
    if(typeof x!=='number'||typeof y!=='number'||!isFinite(x+y))return;
    const v0=[SX(x),SY(y)],v1=P(x,y);
    mpArrow(ctx,o[0],o[1],v0[0],v0[1],'#6b665d',2,[5,4]);mpArrow(ctx,o[0],o[1],v1[0],v1[1],'#9333ea',2.5);
    ctx.fillStyle='#6b665d';ctx.fillText(vv.label,v0[0]+8,v0[1]+14);ctx.fillStyle='#9333ea';ctx.fillText('A'+vv.label,v1[0]+8,v1[1]-8);
  });
  w.handles=[{sx:e1[0],sy:e1[1],color:'#2563eb'},{sx:e2[0],sy:e2[1],color:'#0f9d6b'}];
  w.handles.forEach((h,i)=>{
    const hot=(w.hover&&Math.hypot(h.sx-w.hover.x,h.sy-w.hover.y)<=11)||w.hdrag===i;
    ctx.beginPath();ctx.arc(h.sx,h.sy,hot?9:7,0,7);ctx.fillStyle=h.color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  });
  ctx.fillStyle='rgba(27,26,23,.75)';
  ctx.fillText('det A = '+mpFmt(det)+(Math.abs(det)<1e-9?'  (singular)':det<0?'  (orientasi terbalik)':''),10,H-10);
  w.tfInfo={m,det,handles:w.handles.map(h=>({sx:h.sx,sy:h.sy}))};
  ctx.restore();
}
function mpHandleAt(w,px,py){return (w.handles||[]).findIndex(h=>Math.hypot(h.sx-px,h.sy-py)<=11);}
function mpHandleDrag(w,px,py){
  const R=w.root._rx,M=w.tfM,j=w.hdrag; if(!R||!M||j<0)return;
  const r=w.canvas.getBoundingClientRect(),v=w.view,wx=(px-(r.width/2+v.ox))/v.s,wy=((r.height/2+v.oy)-py)/v.s;
  rxSet(R,M.ents[0][j],wx);rxSet(R,M.ents[1][j],wy);
}

function mpDraw(w){
  const c=w.canvas,dpr=window.devicePixelRatio||1,r=c.getBoundingClientRect();
  if(!r.width)return;
  const pw=Math.round(r.width*dpr),ph=Math.round(r.height*dpr);
  if(c.width!==pw||c.height!==ph){c.width=pw;c.height=ph;}
  const ctx=c.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0);
  const W=r.width,H=r.height,v=w.view,cx=W/2+v.ox,cy=H/2+v.oy;
  const X=px=>(px-cx)/v.s,Y=py=>(cy-py)/v.s,SX=x=>cx+x*v.s,SY=y=>cy-y*v.s;
  ctx.clearRect(0,0,W,H);
  const st=mpNice(70/v.s);
  ctx.font='11px "Fira Code",monospace'; ctx.lineWidth=1;
  for(let i=Math.ceil(X(0)/st);i<=Math.floor(X(W)/st);i++){
    const sx=SX(i*st); ctx.strokeStyle='rgba(27,26,23,.07)';
    ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,H);ctx.stroke();
    if(i){ctx.fillStyle='#8a847a';ctx.fillText(mpFmt(i*st),sx+3,Math.min(H-4,Math.max(12,cy+14)));}
  }
  for(let i=Math.ceil(Y(H)/st);i<=Math.floor(Y(0)/st);i++){
    const sy=SY(i*st); ctx.strokeStyle='rgba(27,26,23,.07)';
    ctx.beginPath();ctx.moveTo(0,sy);ctx.lineTo(W,sy);ctx.stroke();
    if(i){ctx.fillStyle='#8a847a';ctx.fillText(mpFmt(i*st),Math.min(W-34,Math.max(4,cx+6)),sy-4);}
  }
  ctx.strokeStyle='rgba(27,26,23,.55)'; ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(W,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,H);ctx.stroke();

  const base={}; for(const n in w.sc.params)base[n]=w.sc.params[n].val;
  if(w.tf)mpDrawTF(w,ctx,SX,SY,W,H,base);
  const ev=(cv,x)=>{try{base.x=x;const y=cv.fn.evaluate(base);return(typeof y==='number'&&isFinite(y))?y:NaN;}catch(e){return NaN;}};
  w.curves.forEach(cv=>{
    if(!cv.fn)return;
    ctx.beginPath();ctx.strokeStyle=cv.color;ctx.lineWidth=2.5;ctx.lineJoin='round';
    let on=false,p0=0;
    for(let px=0;px<=W;px+=1.5){
      const y=ev(cv,X(px)); if(isNaN(y)){on=false;continue;}
      const py=SY(y); if(on&&Math.abs(py-p0)>H*3)on=false;
      on?ctx.lineTo(px,py):ctx.moveTo(px,py); on=true;p0=py;
    }
    ctx.stroke();
  });
  let info='';
  if(w.hover){
    const hx=X(w.hover.x);
    ctx.strokeStyle='rgba(27,26,23,.35)';ctx.setLineDash([4,4]);
    ctx.beginPath();ctx.moveTo(w.hover.x,0);ctx.lineTo(w.hover.x,H);ctx.stroke();ctx.setLineDash([]);
    info='x='+hx.toFixed(2);
    w.curves.forEach(cv=>{
      if(!cv.fn)return; const y=ev(cv,hx); if(isNaN(y))return;
      ctx.fillStyle=cv.color;ctx.beginPath();ctx.arc(w.hover.x,SY(y),4.5,0,7);ctx.fill();
      info+=' · '+cv.name.replace('(x)','')+'='+y.toFixed(2);
    });
  }
  w.coord.textContent=info;
}

let mpTipEl=null;
function mpTipShow(el){
  mpTipEl=el; let t=document.getElementById('mp-tip');
  if(!t){t=document.createElement('div');t.id='mp-tip';document.body.appendChild(t);}
  const p=el._root._mp.params[el.dataset.param], r=el.getBoundingClientRect();
  t.innerHTML='<i>'+el.dataset.param+'</i> = '+p.val.toFixed(2);
  t.style.display='block'; t.style.left=(r.left+r.width/2)+'px'; t.style.top=(r.top-8)+'px';
}
function mpTipHide(){mpTipEl=null;const t=document.getElementById('mp-tip');if(t)t.style.display='none';}

function setupInteractiveMath(root){
  mpTipHide();
  const mem=root._mpMem=root._mpMem||{}, sc=root._mp={params:{},widgets:[],raf:0};
  root.querySelectorAll('pre > code.language-graph').forEach(code=>{
    const {params,curves,tf,vectors}=mpParse(code.textContent,mem);
    Object.assign(sc.params,params);
    const fig=document.createElement('figure'); fig.className='mp-fig';
    fig.innerHTML='<div class="mp-bar"></div><canvas class="mp-canvas" title="Seret untuk menggeser · Ctrl+scroll untuk zoom"></canvas><div class="mp-foot"><div class="mp-legend"></div><span class="mp-coord"></span><div class="mp-btns"><button type="button" data-a="in">+</button><button type="button" data-a="out">−</button><button type="button" data-a="reset">Reset</button></div></div>';
    code.parentElement.replaceWith(fig);
    const c=fig.querySelector('canvas');
    const w={sc,root,canvas:c,curves,tf,vectors,hdrag:-1,handles:[],view:{s:40,ox:0,oy:0},hover:null,drag:null,coord:fig.querySelector('.mp-coord')};
    w.names=Object.keys(params); w.bar=fig.querySelector('.mp-bar');
    fig.querySelector('.mp-legend').innerHTML=curves.map(cv=>'<span><em style="background:'+cv.color+'"></em>'+cv.name+'</span>').join('')+(tf?'<span><em style="background:#2563eb"></em>Ae₁</span><span><em style="background:#0f9d6b"></em>Ae₂</span>':'');
    fig.querySelector('.mp-btns').addEventListener('click',e=>{
      const a=e.target.dataset.a; if(!a)return;
      if(a==='reset')w.view={s:40,ox:0,oy:0}; else mpZoom(w,a==='in'?1.25:1/1.25);
      mpDraw(w);
    });
    c.addEventListener('pointerdown',e=>{
      const r=c.getBoundingClientRect(),hh=mpHandleAt(w,e.clientX-r.left,e.clientY-r.top);
      c.setPointerCapture(e.pointerId);c.classList.add('grab');
      if(hh>=0){w.hdrag=hh;return;}                                  // seret ujung Ae₁/Ae₂ = ubah entri matriks
      w.drag={x:e.clientX,y:e.clientY};
    });
    c.addEventListener('pointerup',()=>{w.drag=null;w.hdrag=-1;c.classList.remove('grab');mpDraw(w);});
    c.addEventListener('pointercancel',()=>{w.drag=null;w.hdrag=-1;c.classList.remove('grab');});
    c.addEventListener('pointermove',e=>{
      const r=c.getBoundingClientRect(); w.hover={x:e.clientX-r.left,y:e.clientY-r.top};
      if(w.hdrag>=0)mpHandleDrag(w,w.hover.x,w.hover.y);
      else{c.style.cursor=mpHandleAt(w,w.hover.x,w.hover.y)>=0?'grab':'';
        if(w.drag){w.view.ox+=e.clientX-w.drag.x;w.view.oy+=e.clientY-w.drag.y;w.drag={x:e.clientX,y:e.clientY};}}
      mpDraw(w);
    });
    c.addEventListener('pointerleave',()=>{w.hover=null;mpDraw(w);});
    c.addEventListener('wheel',e=>{
      if(!(e.ctrlKey||e.metaKey))return; e.preventDefault();
      const r=c.getBoundingClientRect(); mpZoom(w,e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top); mpDraw(w);
    },{passive:false});
    if(window.ResizeObserver)new ResizeObserver(()=>mpDraw(w)).observe(c);
    sc.widgets.push(w);
    if(tf&&root._rx)root._rx.listeners.push(()=>mpDraw(w));          // matriks berubah -> gambar ulang
  });
  // parameter yang tidak muncul di rumus tampil sebagai huruf scrub di atas grafik
  sc.widgets.forEach(w=>w.names.forEach(n=>{
    if(root.querySelector('[data-param="'+n+'"]'))return;
    const sp=document.createElement('span'); sp.className='mp-scrub mp-chip-s'; sp.dataset.param=n; sp.textContent=n; w.bar.appendChild(sp);
  }));
  // huruf di rumus: \htmlData{param=a}{a} -> drag untuk ubah, hover untuk lihat nilai
  root.querySelectorAll('[data-param]').forEach(el=>{
    const n=el.dataset.param; if(!sc.params[n])return;
    el._root=root; el.classList.add('mp-scrub');
    el.addEventListener('pointerenter',()=>mpTipShow(el));
    el.addEventListener('pointerleave',()=>{if(!el._drag)mpTipHide();});
    el.addEventListener('pointerdown',e=>{
      e.preventDefault(); el.setPointerCapture(e.pointerId); el._drag=true; mpTipShow(el);
      const x0=e.clientX,v0=sc.params[n].val;
      const mv=ev=>{const q=sc.params[n];mpSet(root,n,v0+(ev.clientX-x0)*(q.max-q.min)/300);};
      const up=()=>{el._drag=false;el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);if(!el.matches(':hover'))mpTipHide();};
      el.addEventListener('pointermove',mv); el.addEventListener('pointerup',up);
    });
  });
  mpSync(root);
}


/* ===== SLIDE RUMUS: blok ```steps — morph antar langkah, klik kiri/kanan rumus untuk mundur/maju ===== */
function stParse(src){
  const o={title:'',steps:[]};
  src.split('\n').forEach(raw=>{
    const l=raw.trim(); if(!l||l[0]==='#')return;
    const t=l.match(/^title\s*:\s*(.+)$/i); if(t){o.title=t[1];return;}
    const i=l.lastIndexOf(' | ');
    o.steps.push(i>0?{tex:l.slice(0,i).trim(),cap:l.slice(i+3).trim()}:{tex:l,cap:''});
  });
  return o;
}
function stLayer(tex,boxed){
  const layer=document.createElement('div'); layer.className='st-layer';
  const eq=document.createElement('div'); eq.className='st-eq';
  try{katex.render('\\displaystyle '+tex,eq,{throwOnError:false,trust:true});}catch(e){eq.textContent=tex;}
  // glyph dibuat inline-block supaya bisa digeser (transform) saat morph
  eq.querySelectorAll('.katex-html *').forEach(n=>{
    if(!n.children.length&&n.textContent.replace(/[\u200b\s]/g,''))n.style.display='inline-block';
  });
  if(boxed){const b=document.createElement('div');b.className='st-box';eq.prepend(b);}
  layer.appendChild(eq); return layer;
}
function stItems(layer){
  const out=[];
  layer.querySelectorAll('.katex-html *').forEach(n=>{
    let key=null;
    if(n.classList.contains('frac-line'))key='«frac»';
    else if(n.classList.contains('sqrt-line'))key='«sqrt»';
    else if(n.tagName.toLowerCase()==='svg')key='«svg»';
    else if(!n.children.length&&!n.closest('svg')){const t=n.textContent.replace(/[\u200b\s]/g,'');if(t)key=t;}
    if(key!==null)out.push({el:n,key,bar:key[0]==='«',rect:n.getBoundingClientRect()});
  });
  return out;
}
function stLCS(a,b){
  const n=a.length,m=b.length,d=Array.from({length:n+1},()=>new Int16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)
    d[i][j]=a[i].key===b[j].key?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
  const pairs=[];let i=0,j=0;
  while(i<n&&j<m){
    if(a[i].key===b[j].key){pairs.push([i,j]);i++;j++;}
    else if(d[i+1][j]>=d[i][j+1])i++; else j++;
  }
  return pairs;
}
function stMeasure(st){
  const n=st.steps.length,probe=document.createElement('div');
  probe.className='st-main'; probe.style.cssText='position:absolute;left:0;right:0;visibility:hidden;min-height:0';
  st.stage.appendChild(probe); let h=0;
  st.steps.forEach((s,k)=>{probe.replaceChildren(stLayer(s.tex,n>1&&k===n-1));h=Math.max(h,probe.offsetHeight);});
  probe.remove(); if(h)st.main.style.minHeight=Math.ceil(h)+'px';
}
function stShowGhost(st){
  st.ghost.replaceChildren();
  if(st.i>0)st.ghost.appendChild(stLayer(st.steps[st.i-1].tex,false));
}
function stUpdateUI(st){
  st.count.textContent=(st.i+1)+' / '+st.steps.length;
  st.fig.toggleAttribute('data-first',st.i===0);
  st.fig.toggleAttribute('data-last',st.i===st.steps.length-1);
  st.cap.textContent=st.steps[st.i].cap;
}
function stGo(st,to){
  if(to<0||to>=st.steps.length||to===st.i)return;
  if(st.finish)st.finish();
  st.i=to; st.mem[st.k]=to;
  const S=st.steps[to],n=st.steps.length;
  const quick=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  const oldLayer=st.main.querySelector('.st-layer');
  const oi=oldLayer?stItems(oldLayer):[];            // ukur posisi lama sebelum layer baru dipasang
  const newLayer=stLayer(S.tex,n>1&&to===n-1);
  st.main.appendChild(newLayer);
  stUpdateUI(st); stShowGhost(st);
  if(quick||!oldLayer){if(oldLayer)oldLayer.remove();return;}
  const ni=stItems(newLayer),pairs=stLCS(oi,ni),anims=[],usedN=new Set(),D=650;
  pairs.forEach(([a,b])=>{
    const o=oi[a],q=ni[b]; usedN.add(b);
    const dx=o.rect.left-q.rect.left,dy=o.rect.top-q.rect.top;
    let sx=1,sy=1;
    if(q.bar){sx=q.rect.width?o.rect.width/q.rect.width:1;sy=q.rect.height?o.rect.height/q.rect.height:1;}
    else if(q.rect.width>1){sx=sy=Math.min(2.5,Math.max(.4,o.rect.width/q.rect.width));}
    o.el.style.visibility='hidden';
    anims.push(q.el.animate(
      [{transformOrigin:'0 0',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},
        {transformOrigin:'0 0',transform:'translate(0,0) scale(1,1)'}],
      {duration:D,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'}));
  });
  ni.forEach((q,b)=>{if(!usedN.has(b))anims.push(q.el.animate([{opacity:0},{opacity:1}],{duration:380,delay:300,easing:'ease-out',fill:'backwards'}));});
  const nb=newLayer.querySelector('.st-box');
  if(nb)anims.push(nb.animate([{opacity:0},{opacity:1}],{duration:380,delay:300,fill:'backwards'}));
  anims.push(oldLayer.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'}));
  anims.push(st.cap.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380,delay:250,fill:'backwards'}));
  anims.push(st.ghost.animate([{opacity:0},{opacity:1}],{duration:380,delay:200,fill:'backwards'}));
  const fin=()=>{anims.forEach(a=>{try{a.finish();}catch(e){}});oldLayer.remove();if(st.finish===fin)st.finish=null;};
  st.finish=fin;
  Promise.all(anims.map(a=>a.finished.catch(()=>{}))).then(()=>{if(st.finish===fin)fin();});
}
function setupSteps(root){
  const mem=root._stMem=root._stMem||[]; let k=0;
  root.querySelectorAll('pre > code.language-steps').forEach(code=>{
    const {title,steps}=stParse(code.textContent); if(!steps.length)return;
    const fig=document.createElement('figure'); fig.className='st-fig'; fig.tabIndex=0;
    fig.innerHTML=(title?'<div class="st-title"></div>':'')+
      '<div class="st-stage"><div class="st-ghost"></div><div class="st-main"></div><div class="st-cap"></div>'+
      '<span class="st-arrow l">‹</span><span class="st-arrow r">›</span></div>'+
      '<div class="st-foot"><span class="st-count"></span><span>Klik kiri/kanan rumus untuk mundur/maju · tombol ← → saat aktif</span></div>';
    if(title)fig.querySelector('.st-title').textContent=title;
    code.parentElement.replaceWith(fig);
    const st={fig,steps,k:k++,mem,i:Math.min(steps.length-1,Math.max(0,mem[k-1]||0)),finish:null,
      stage:fig.querySelector('.st-stage'),ghost:fig.querySelector('.st-ghost'),main:fig.querySelector('.st-main'),
      cap:fig.querySelector('.st-cap'),count:fig.querySelector('.st-count')};
    st.main.appendChild(stLayer(steps[st.i].tex,steps.length>1&&st.i===steps.length-1));
    stShowGhost(st); stUpdateUI(st);
    stMeasure(st); if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>stMeasure(st));
    const side=e=>{const r=st.stage.getBoundingClientRect();return (e.clientX-r.left)<r.width/2?-1:1;};
    st.stage.addEventListener('pointermove',e=>{fig.dataset.side=side(e)<0?'l':'r';});
    st.stage.addEventListener('pointerleave',()=>{delete fig.dataset.side;});
    st.stage.addEventListener('click',e=>{fig.focus({preventScroll:true});stGo(st,st.i+side(e));});
    fig.addEventListener('keydown',e=>{
      const to=e.key==='ArrowRight'?st.i+1:e.key==='ArrowLeft'?st.i-1:e.key==='Home'?0:e.key==='End'?steps.length-1:null;
      if(to===null)return; e.preventDefault(); stGo(st,to);
    });
  });
}

/* ===== LINDUNGI RUMUS DARI marked =====
   marked memperlakukan rumus sebagai teks biasa: \\ -> \ (baris matriks hilang), \{ \, \; -> { , ; (backslash dihapus),
   dan * _ di dalam rumus bisa menjadi cetak miring. Solusi: sebelum marked, rumus ($..$, $$..$$, \(..\), \[..\]) diganti
   penanda lalu dikembalikan apa adanya sesudahnya. Blok kode berpagar dan kode inline tidak disentuh.
   Kompatibilitas: rumus lama yang memakai trik backslash ganda (\\\\ , \\, , \\{ ...) dibiarkan diproses marked seperti dulu.
   TW_PROTECT_MATH = false mengembalikan perilaku lama sepenuhnya. */
const TW_PROTECT_MATH = true;
const TW_MATH_LEGACY = /\\{4}|\\\\[,;!:{}|%&#_$]/;
function protectMath(src) {
  const store = [], out = [], n = src.length, lineMap = [0];
  let i = 0, srcLine = 0, lineStart = true, fence = null;
  const copy = seg => { out.push(seg); for (let k = seg.indexOf('\n'); k >= 0; k = seg.indexOf('\n', k + 1)) lineMap.push(++srcLine); };
  const stash = (from, to) => {
    let raw = src.slice(from, to);
    if (TW_MATH_LEGACY.test(raw)) copy(raw);                    // gaya lama: biarkan seperti sebelumnya
    else {
      if (raw.includes('\n')) {
        const ls = src.lastIndexOf('\n', from - 1) + 1;
        const lead = src.slice(ls, from);
        if (/^[ \t]*(?:>[ \t]?)+$/.test(lead)) {
          const depth = (lead.match(/>/g) || []).length;
          const bqRe = new RegExp('^[ \\t]*(?:>[ \\t]?){1,' + depth + '}', 'gm');
          raw = raw.replace(/\n([^\n]*)/g, (_, rest) => '\n' + rest.replace(bqRe, ''));
        }
      }
      out.push('\u27E6tw' + store.length + '\u27E7'); store.push(raw); for (let k = src.slice(from, to).indexOf('\n'); k >= 0; k = src.slice(from, to).indexOf('\n', k + 1)) srcLine++;
    }
    i = to;
  };
  const lineEnd = from => { const e = src.indexOf('\n', from); return e < 0 ? n : e; };
  const blockOK = raw => !/\n {0,3}(`{3,}|~{3,})/.test(raw) && raw.split('\n').length <= 60;   // jangan melintasi pagar kode / paragraf kebanyakan
  while (i < n) {
    if (lineStart) {
      const e = lineEnd(i), line = src.slice(i, e), fm = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(line);
      if (fence) {
        if (fm && fm[2][0] === fence.ch && fm[2].length >= fence.len && /^\s*$/.test(fm[3])) fence = null;
        const to = Math.min(n, e + 1); copy(src.slice(i, to)); i = to; continue;
      }
      if (fm && !(fm[2][0] === '`' && fm[3].includes('`'))) {
        fence = { ch: fm[2][0], len: fm[2].length };
        const to = Math.min(n, e + 1); copy(src.slice(i, to)); i = to; continue;
      }
      lineStart = false;
    }
    const c = src[i];
    if (c === '\n') { copy('\n'); i++; lineStart = true; continue; }
    if (c === '\\') {
      const d = src[i + 1];
      if (d === '(' || d === '[') {
        const j = src.indexOf(d === '(' ? '\\)' : '\\]', i + 2);
        if (j > 0 && blockOK(src.slice(i, j + 2))) { stash(i, j + 2); continue; }
      }
      if (d === undefined || d === '\n') { copy('\\'); i++; continue; }
      copy(src.slice(i, i + 2)); i += 2; continue;              // lewati karakter yang di-escape, mis. \$
    }
    if (c === '`') {
      let L = 1; while (src[i + L] === '`') L++;
      let j = i + L, found = -1; const e = lineEnd(i);
      while (j < e) { if (src[j] === '`') { let K = 1; while (src[j + K] === '`') K++; if (K === L) { found = j; break; } j += K; } else j++; }
      if (found >= 0) { copy(src.slice(i, found + L)); i = found + L; } else { copy(src.slice(i, i + L)); i += L; }
      continue;
    }
    if (c === '$') {
      if (src[i + 1] === '$') {
        const j = src.indexOf('$$', i + 2);
        if (j > i + 2 && blockOK(src.slice(i, j + 2))) { stash(i, j + 2); continue; }
        copy('$$'); i += 2; continue;
      }
      const e = lineEnd(i); let ok = -1;
      if (i + 1 < e && !/\s/.test(src[i + 1])) {
        for (let j = i + 1; j < e; j++) {
          if (src[j] === '\\') { j++; continue; }
          if (src[j] === '$') { if (!/\s/.test(src[j - 1]) && !/\d/.test(src[j + 1] || '') && src[j + 1] !== '$') ok = j; break; }
        }
      }
      if (ok > 0) { stash(i, ok + 1); continue; }
      copy('$'); i++; continue;
    }
    copy(c); i++;
  }
  return { text: out.join(''), store, lineMap };
}
const unprotectMath = (html, store) => (store.length ? html.replace(/\u27E6tw(\d+)\u27E7/g, (m, k) => store[+k].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')) : html);

function renderMarkdownAndMath(targetElement, markdownContent) {
  const pre0 = preprocessMarkdown(markdownContent);                                // extras.js: ::: callout + opsi fence
  const P = TW_PROTECT_MATH ? protectMath(pre0) : { text: pre0, store: [], lineMap: null };
  targetElement.innerHTML = unprotectMath(marked.parse(P.text), P.store);
  targetElement.querySelectorAll('img').forEach(img => { img.loading = 'lazy'; img.decoding = 'async'; });

  setupCallouts(targetElement);                       // > [!theorem] ... -> kotak (sebelum KaTeX agar judul bisa memuat rumus)

  if (window.renderMathInElement) {
    renderMathInElement(targetElement, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false},
        {left: '\\(', right: '\\)', display: false},
        {left: '\\[', right: '\\]', display: true}
      ],
      throwOnError: false,
      trust: true,
      macros: Object.assign({}, TW_KATEX_MACROS)
    });
  }
  setupReactiveMath(targetElement);                   // \var \sym \fn \val \calc: variabel reaktif di dalam rumus
  setupInteractiveMath(targetElement);
  setupSteps(targetElement);
  setupFlowDiagrams(targetElement);                   // flow-engine.js: ```flow -> diagram alir interaktif
  setupCodeBlocks(targetElement);                     // Python (jalankan + sembunyikan) & listing statis LaTeX/Julia/C++/JS
  linkifyInline(targetElement, targetElement.id === 'reader-markdown');   // #tag dan [[artikel]]
  setupGlossary(targetElement);                       // glossary.js: istilah asing + widget hover
}

function displayArticle(articleId) {
  const article = articles.find(a => a.id === articleId) || articles[0];
  if (!article) return;

  currentArticleId = article.id;
  activeVaultId = article.vaultId;
  document.getElementById('sidebar-vault-select').value = activeVaultId;
  updateActiveVaultTag(activeVaultId);

  const vaultObj = vaults.find(v => v.id === article.vaultId);

  document.getElementById('reader-title').textContent = article.title;
  document.getElementById('reader-vault-badge').textContent = `Vault: ${vaultObj?.title || 'Umum'}`;
  document.getElementById('reader-path-breadcrumb').textContent = `docs/${article.folderPath || 'root'}/${article.id}.md`;
  document.getElementById('reader-updated-at').textContent = article.updatedAt ? new Date(article.updatedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

  const tagsContainer = document.getElementById('reader-tags-container');
  tagsContainer.innerHTML = '';
  if (article.tags) {
    article.tags.forEach(t => {
      const span = document.createElement('button');
      span.type = 'button';
      span.title = 'Buka dokumen bertag #' + t;
      span.onclick = () => openTagTarget(t, span);
      span.className = "reader-tag text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-slate-700";
      span.textContent = `#${t}`;
      tagsContainer.appendChild(span);
    });
  }

  const readerEl = document.getElementById('reader-markdown');
  readerEl._mpMem = {};
  readerEl._rxMem = {};
  renderMarkdownAndMath(readerEl, article.content);

  const readTimeEl = document.getElementById('reader-read-time');
  if (readTimeEl) {
    const mins = estimateReadingTime(article.content);
    readTimeEl.innerHTML = `<i class="fa-regular fa-clock"></i>~${mins} menit baca`;
    readTimeEl.classList.remove('hidden');
  }

  setupHeadingAnchors(readerEl);
  generateTOC();
  renderBacklinks(article);
  renderPrevNextNav(article);
  renderFolderTreeNav();
  syncArticleHash(article.id);
  applyPendingAnchor();
  scheduleReaderScrollSync();
}

let _toastTimer = null;
function showToast(msg) {
  let el = document.getElementById('tw-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'tw-toast';
    el.className = 'tw-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-show');
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('is-show'), 1800);
}

function getCleanHeadingText(h) {
  const clone = h.cloneNode(true);
  clone.querySelectorAll('.katex-mathml, .heading-anchor').forEach(n => n.remove());
  return clone.textContent.trim();
}

function estimateReadingTime(md) {
  const cleaned = String(md || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/`[^`\n]+`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*_>|~=-]/g, ' ');
  const words = cleaned.trim() ? cleaned.trim().split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 200));
}

function setupHeadingAnchors(readerEl) {
  if (!readerEl) return;
  const used = new Map();
  const heads = Array.from(readerEl.querySelectorAll('h1, h2, h3'))
    .filter(h => window.getComputedStyle(h).display !== 'none');

  heads.forEach((h, idx) => {
    const rawText = getCleanHeadingText(h);
    const base = slugify(rawText) || `bagian-${idx + 1}`;
    const n = (used.get(base) || 0) + 1;
    used.set(base, n);
    h.id = n === 1 ? base : `${base}-${n}`;

    if (h.tagName === 'H2' || h.tagName === 'H3') {
      h.querySelectorAll('.heading-anchor').forEach(b => b.remove());
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'heading-anchor';
      btn.textContent = '#';
      btn.title = 'Salin link bagian';
      btn.setAttribute('aria-label', 'Salin link bagian');
      btn.addEventListener('click', async ev => {
        ev.preventDefault();
        ev.stopPropagation();
        const hash = `#/a/${encodeURIComponent(currentArticleId)}#${encodeURIComponent(h.id)}`;
        const url = `${location.origin}${location.pathname}${hash}`;
        try {
          if (location.hash !== hash) history.replaceState(null, '', hash);
        } catch (_) {}
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try { await navigator.clipboard.writeText(url); copied = true; } catch (_) {}
        }
        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            ta.remove();
          } catch (_) {}
        }
        showToast(copied ? 'Link bagian disalin' : 'Gagal menyalin link');
      });
      h.appendChild(btn);
    }
  });
}

function renderPrevNextNav(article) {
  const nav = document.getElementById('reader-prev-next');
  if (!nav || !article) return;
  const sameVault = articles
    .filter(a => a.vaultId === article.vaultId)
    .slice()
    .sort((a, b) => {
      const fa = (a.folderPath || 'root').localeCompare(b.folderPath || 'root', 'id');
      if (fa !== 0) return fa;
      return String(a.title || '').localeCompare(String(b.title || ''), 'id');
    });

  const idx = sameVault.findIndex(a => a.id === article.id);
  const prev = idx > 0 ? sameVault[idx - 1] : null;
  const next = idx >= 0 && idx < sameVault.length - 1 ? sameVault[idx + 1] : null;

  if (!prev && !next) {
    nav.innerHTML = '';
    nav.classList.add('hidden');
    return;
  }

  nav.classList.remove('hidden');
  nav.innerHTML =
    `<div class="pn-grid">` +
      (prev
        ? `<button type="button" class="pn-card pn-prev" data-nav-id="${escapeHtml(prev.id)}">` +
            `<span class="pn-label">&larr; Sebelumnya</span>` +
            `<span class="pn-title">${escapeHtml(prev.title)}</span>` +
            `<span class="pn-folder">docs/${escapeHtml(prev.folderPath || 'root')}</span>` +
          `</button>`
        : `<div></div>`) +
      (next
        ? `<button type="button" class="pn-card pn-next" data-nav-id="${escapeHtml(next.id)}">` +
            `<span class="pn-label">Berikutnya &rarr;</span>` +
            `<span class="pn-title">${escapeHtml(next.title)}</span>` +
            `<span class="pn-folder">docs/${escapeHtml(next.folderPath || 'root')}</span>` +
          `</button>`
        : `<div></div>`) +
    `</div>`;

  nav.querySelectorAll('[data-nav-id]').forEach(btn => {
    btn.addEventListener('click', () => openArticle(btn.dataset.navId));
  });
}

function renderBacklinks(article) {
  const sec = document.getElementById('reader-backlinks');
  if (!sec || !article) return;

  const refs = [];
  const wikiLinkRe = /\[\[([^\]\n]+?)\]\]/g;
  articles.forEach(other => {
    if (!other || other.id === article.id) return;
    const stripped = String(other.content || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/~~~[\s\S]*?~~~/g, ' ');
    let m;
    wikiLinkRe.lastIndex = 0;
    while ((m = wikiLinkRe.exec(stripped))) {
      const targetPart = m[1].split('|')[0];
      const refName = targetPart.split('#')[0].trim();
      const resolved = typeof findArticleByRef === 'function' ? findArticleByRef(refName) : null;
      if (resolved && resolved.id === article.id) {
        refs.push(other);
        break;
      }
    }
  });

  if (!refs.length) {
    sec.innerHTML = '';
    sec.classList.add('hidden');
    return;
  }

  sec.classList.remove('hidden');
  sec.innerHTML =
    `<div class="bl-title"><i class="fa-solid fa-link"></i><span>Dirujuk oleh (${refs.length})</span></div>` +
    `<div class="bl-list">` +
      refs.map(r =>
        `<button type="button" class="bl-item" data-bl-id="${escapeHtml(r.id)}">` +
          `<span class="bl-item-title">${escapeHtml(r.title)}</span>` +
          `<span class="bl-item-path">docs/${escapeHtml(r.folderPath || 'root')}/${escapeHtml(r.id)}.md</span>` +
        `</button>`
      ).join('') +
    `</div>`;

  sec.querySelectorAll('[data-bl-id]').forEach(btn => {
    btn.addEventListener('click', () => openArticle(btn.dataset.blId));
  });
}

let _tocItems = [];
let _scrollSpyBound = false;
let _scrollSpyRaf = 0;

function updateReaderScrollUI() {
  _scrollSpyRaf = 0;
  const viewReader = document.getElementById('view-reader');
  const bar = document.getElementById('read-progress-bar');
  const mainEl = document.querySelector('main');
  const inReader = !!(viewReader && !viewReader.classList.contains('hidden'));

  if (!inReader) {
    if (bar) {
      bar.classList.remove('is-visible');
      bar.style.width = '0%';
    }
    return;
  }

  if (bar && mainEl) {
    const maxScroll = mainEl.scrollHeight - mainEl.clientHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (mainEl.scrollTop / maxScroll) * 100)) : 100;
    bar.style.width = `${pct.toFixed(2)}%`;
    bar.classList.add('is-visible');
  }

  if (!_tocItems.length || !mainEl) return;
  const mainRect = mainEl.getBoundingClientRect();
  const threshold = mainRect.top + 120;
  let activeIdx = 0;

  for (let i = 0; i < _tocItems.length; i++) {
    const top = _tocItems[i].heading.getBoundingClientRect().top;
    if (top <= threshold) activeIdx = i;
    else break;
  }
  if (mainEl.scrollHeight - mainEl.clientHeight > 0 && mainEl.scrollTop + mainEl.clientHeight >= mainEl.scrollHeight - 24) {
    activeIdx = _tocItems.length - 1;
  }

  const toc = document.getElementById('reader-toc');
  _tocItems.forEach((item, idx) => {
    const isAct = idx === activeIdx;
    item.li.classList.toggle('toc-active', isAct);
    if (isAct && toc && toc.scrollHeight > toc.clientHeight) {
      const liTop = item.li.offsetTop;
      const liBottom = liTop + item.li.offsetHeight;
      const viewTop = toc.scrollTop;
      const viewBottom = viewTop + toc.clientHeight;
      if (liTop < viewTop + 12) toc.scrollTop = Math.max(0, liTop - 16);
      else if (liBottom > viewBottom - 12) toc.scrollTop = liBottom - toc.clientHeight + 16;
    }
  });
}

function scheduleReaderScrollSync() {
  if (_scrollSpyRaf) return;
  _scrollSpyRaf = requestAnimationFrame(updateReaderScrollUI);
}

function initReaderScrollTracking() {
  if (_scrollSpyBound) return;
  _scrollSpyBound = true;
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.addEventListener('scroll', scheduleReaderScrollSync, { passive: true });
  window.addEventListener('scroll', scheduleReaderScrollSync, { passive: true });
  window.addEventListener('resize', scheduleReaderScrollSync, { passive: true });
}

// Daftar isi dibangun dari heading hasil render (akurat: abaikan komentar '#' di blok kode, rumus ikut benar).
function generateTOC() {
  const toc = document.getElementById('reader-toc');
  const details = document.getElementById('toc-details');
  const countEl = document.getElementById('toc-count');
  toc.innerHTML = '';
  _tocItems = [];

  const heads = Array.from(document.querySelectorAll('#reader-markdown h1, #reader-markdown h2, #reader-markdown h3'))
    .filter(h => window.getComputedStyle(h).display !== 'none');
  countEl.textContent = heads.length ? `(${heads.length})` : '';

  if (!heads.length) {
    toc.innerHTML = '<li class="text-slate-500 italic">Tidak ada sub-judul</li>';
  } else {
    heads.forEach(h => {
      const level = parseInt(h.tagName[1], 10);
      const li = document.createElement('li');
      li.style.paddingLeft = `${(level - 1) * 0.6 + 0.45}rem`;
      li.dataset.targetId = h.id || '';
      li.className = 'hover:text-amber-400 cursor-pointer truncate transition';
      li.textContent = getCleanHeadingText(h);
      li.onclick = () => {
        h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (!desktopMQ.matches && details) details.open = false;   // HP: lipat setelah memilih
      };
      toc.appendChild(li);
      _tocItems.push({ heading: h, li });
    });
  }
  if (details) details.open = desktopMQ.matches;                  // desktop terbuka, HP terlipat
}

/* ==========================================================================
    8. FILTER TAG SIDEBAR (BISA DILIPAT)
    ========================================================================== */
function updateTagFilterSummary() {
  const wrap = document.getElementById('sidebar-tag-wrap'), a = document.getElementById('tagfilter-active'); if (!wrap || !a) return;
  const active = typeof activeTagFilter === 'string' && activeTagFilter !== 'All';
  a.textContent = active ? '#' + activeTagFilter : '';
  a.classList.toggle('hidden', !(active && wrap.classList.contains('tag-collapsed')));
}
function toggleTagFilter(force) {
  const wrap = document.getElementById('sidebar-tag-wrap'); if (!wrap) return;
  const c = force === undefined ? !wrap.classList.contains('tag-collapsed') : !!force;
  wrap.classList.toggle('tag-collapsed', c);
  const b = document.getElementById('tagfilter-toggle'); if (b) b.setAttribute('aria-expanded', String(!c));
  try { localStorage.setItem('tw-tagfilter-collapsed', c ? '1' : '0'); } catch (_) {}
  updateTagFilterSummary();
}
function initTagFilterUi() {
  let collapsed = false;
  try { collapsed = localStorage.getItem('tw-tagfilter-collapsed') === '1'; } catch (_) {}
  toggleTagFilter(collapsed);
}

/* ===== VARIABEL REAKTIF DI DALAM RUMUS (gaya Observable / Pluto) =====
   Semua perintah ditulis DI DALAM rumus ($...$ atau $$...$$). Definisi boleh di mana saja; urutan tidak penting.

     \var{x = 3 [-10, 10]}     definisikan variabel x (nilai awal 3, rentang opsional [min, maks, langkah]) dan tampilkan
                                angkanya sebagai angka yang bisa di-drag
     \var{x}                    tampilkan angka x yang bisa di-drag (di rumus/paragraf lain; semuanya ikut berubah)
     \sym{x}                    tampilkan HURUF x yang bisa di-drag (tooltip menunjukkan nilainya)
     \fn{f(x) = x^2}            definisikan fungsi f; rumusnya ditampilkan apa adanya
     \val{f(x)}                 tampilkan hasil hitung ekspresi (ikut berubah saat variabel di-drag)
     \valn{f(x)}{2}             sama, dibulatkan 2 desimal
     \calc{y = f(x) + 1}        hitung, simpan sebagai y (bisa dipakai di \val / \fn / \calc lain), dan tampilkan nilainya
     \mat{A = [1, 0.5; 0, 1]}   matriks; setiap angkanya bisa di-drag (rentang opsional: [1,0;0,1] [-3, 3]). \mat{A} memanggil lagi.
                                \val{det(A)}, \val{inv(A)}, \calc{B = A * A}: hasil berupa matriks ditampilkan sebagai matriks.
                                Blok ```graph: baris `transform: A` menggambar transformasi linear A (titik ujung vektor basis bisa diseret).
     \rv{z \sim Normal(x, 1)}   peubah acak z ~ distribusi (Normal, LogNormal, Uniform, Exponential, Bernoulli, Binomial,
                                Poisson, Geometric; parameter boleh memakai variabel lain). Tampil sebagai angka: seret = geser
                                persentil, klik = ambil sampel baru, klik dua kali = kembali ke sampel awal. Tooltip menampilkan
                                grafik distribusinya. \rv{z} memanggil lagi. Fungsi normpdf/normcdf/norminv/binompmf/... bisa di \val.

   Ekspresi memakai sintaks mathjs; beberapa LaTeX dikonversi otomatis (\cdot \times \frac \sqrt ^{ } \pi \sin ...).
   Rumus dilindungi dari markdown (protectMath), jadi * _ \\ \{ \, aman ditulis apa adanya di dalam $...$.
   Klik dua kali pada angka = kembali ke nilai awal. */
const TW_KATEX_MACROS = {
  // render pertama (auto-render) hanya perlu tidak error; setupReactiveMath lalu merender ulang dengan nilai sebenarnya
  '\\var': '#1', '\\sym': '#1', '\\fn': '#1', '\\calc': '#1', '\\val': '#1', '\\valn': '#1\\;#2', '\\rv': '#1', '\\mat': '#1',
  '\\rxv': '\\htmlData{svid=#1}{#2}',     // angka/huruf yang bisa di-drag (id = urutan perintah di rumus itu)
  '\\rxc': '\\htmlClass{#1}{#2}'          // hasil hitung (tidak bisa di-drag)
};
const RX_CMDS = { var: 1, sym: 1, fn: 1, calc: 1, val: 1, valn: 2, rv: 1, mat: 1 };
const RX_ERR = '\\htmlClass{rx-err}{?}';

/* --- parser kecil: cari perintah \var{..} dst. dengan kurung kurawal seimbang --- */
function rxGroup(s, i) {                       // s[i] === '{' -> [isi, indeks setelah '}'] atau null
  let d = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { j++; continue; }
    if (c === '{') d++;
    else if (c === '}') { d--; if (d === 0) return [s.slice(i + 1, j), j + 1]; }
  }
  return null;
}
function rxScan(tex) {
  const out = [], re = /[A-Za-z]+/y;
  for (let i = 0; i < tex.length; i++) {
    if (tex[i] !== '\\') continue;
    re.lastIndex = i + 1;
    const m = re.exec(tex);
    if (!m) { i++; continue; }
    const name = m[0], n = RX_CMDS[name];
    if (!n) { i += name.length; continue; }
    let j = i + 1 + name.length, ok = true; const args = [];
    for (let a = 0; a < n; a++) {
      while (tex[j] === ' ') j++;
      const g = tex[j] === '{' ? rxGroup(tex, j) : null;
      if (!g) { ok = false; break; }
      args.push(g[0]); j = g[1];
    }
    if (ok) { out.push({ name, args, start: i, end: j }); i = j - 1; } else i += name.length;
  }
  return out;
}

/* --- LaTeX -> ekspresi mathjs (secukupnya) --- */
function rxExpr(t) {
  let s = String(t).replace(/\\(?:left|right|displaystyle|quad|qquad)\b/g, '').replace(/\\[,;:! ]/g, ' ').replace(/−/g, '-');
  for (let g = 0; g < 60; g++) {
    const m = /\\[dt]?frac\s*(?=\{)/.exec(s); if (!m) break;
    const a = rxGroup(s, m.index + m[0].length); if (!a) break;
    const b = s[a[1]] === '{' ? rxGroup(s, a[1]) : null; if (!b) break;
    s = s.slice(0, m.index) + '((' + rxExpr(a[0]) + ')/(' + rxExpr(b[0]) + '))' + s.slice(b[1]);
  }
  for (let g = 0; g < 60; g++) {
    const m = /\\sqrt\s*(?:\[([^\]]*)\])?\s*(?=\{)/.exec(s); if (!m) break;
    const a = rxGroup(s, m.index + m[0].length); if (!a) break;
    const inner = rxExpr(a[0]);
    s = s.slice(0, m.index) + (m[1] ? 'nthRoot((' + inner + '),(' + rxExpr(m[1]) + '))' : 'sqrt(' + inner + ')') + s.slice(a[1]);
  }
  s = s.replace(/\\(?:cdot|times)\b/g, '*').replace(/\\div\b/g, '/').replace(/\\pi\b/g, 'pi')
       .replace(/\\ln\b/g, 'log').replace(/\\log\b/g, 'log10')
       .replace(/\\arc(sin|cos|tan)h?\b/g, 'a$1')
       .replace(/_\{([^{}]*)\}/g, (m, a) => '_' + a.replace(/[^A-Za-z0-9]/g, ''))
       .replace(/\{/g, '(').replace(/\}/g, ')')
       .replace(/\\([A-Za-z]+)/g, '$1');
  return s.trim();
}
const rxId = s => String(s).replace(/^\\/, '');
const rxDec = v => (String(v).split('.')[1] || '').replace(/[eE].*$/, '').length;

function rxParseVar(raw) {
  const m = /^\s*(\\?[A-Za-z][A-Za-z0-9_]*)\s*(?:=\s*(-?\d*\.?\d+(?:[eE][-+]?\d+)?)\s*(?:\[\s*([^\]]*?)\s*\])?)?\s*$/.exec(raw);
  if (!m) return null;
  const d = { name: rxId(m[1]), tex: m[1], decl: m[2] !== undefined };
  if (d.decl) {
    d.defStr = m[2]; d.def = parseFloat(m[2]);
    const p = (m[3] || '').split(',').map(x => parseFloat(x));
    d.min = p[0]; d.max = p[1]; d.step = p[2];
  }
  return d;
}
function rxParseFn(raw) {
  const m = /^\s*(\\?[A-Za-z][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*=\s*([\s\S]+)$/.exec(String(raw).replace(/\\(?:left|right)\b/g, ''));
  if (!m) return null;
  return { name: rxId(m[1]), params: m[2].split(',').map(p => rxId(p.trim())).filter(Boolean), expr: rxExpr(m[3]) };
}
function rxParseCalc(raw) {
  const m = /^\s*(\\?[A-Za-z][A-Za-z0-9_]*)\s*=\s*([\s\S]+)$/.exec(raw);
  return m ? { name: rxId(m[1]), expr: rxExpr(m[2]) } : null;
}
function rxParseRv(raw) {
  const m = /^\s*(\\?[A-Za-z][A-Za-z0-9_]*)\s*(?:(?:~|\\sim\b)\s*([\s\S]+))?$/.exec(raw);
  if (!m) return null;
  const d = { name: rxId(m[1]), tex: m[1], decl: m[2] !== undefined };
  if (d.decl) {
    const c = window.TWRandom && TWRandom.parseCall(m[2]);
    if (!c) return null;
    d.dist = c.name; d.args = c.args.map(rxExpr);
  }
  return d;
}
function rxMakeRv(d, mem) {                       // nilai = inv-CDF(u); u awal ditentukan nama (deterministik), u disimpan di memori
  const h = { __s: TWRandom.hashSeed('rv:' + d.name) | 0 };
  const u0 = Math.min(0.99, Math.max(0.01, TWRandom.nextU(h))), k = mem[d.name];
  return { name: d.name, rv: true, dist: d.dist, args: d.args, u0, u: k && k.rv ? k.u : u0, val: NaN, D: null };
}
function rxSetU(R, V, u) {
  u = Math.min(0.9995, Math.max(0.0005, u));
  if (u === V.u) return;
  V.u = u; R.mem[V.name] = { rv: true, u }; rxSchedule(R);
}
/* --- matriks: \mat{A = [1, 0.5; 0, 1] [-3, 3]}  /  \mat{A} --- */
function rxMatLit(s) {                            // "[1, 2; 3, 4] [min, maks, langkah]"  atau  "[[1,2],[3,4]]"
  s = String(s).trim(); if (s[0] !== '[') return null;
  let depth = 0, end = -1;
  for (let i = 0; i < s.length; i++) { if (s[i] === '[') depth++; else if (s[i] === ']') { depth--; if (!depth) { end = i; break; } } }
  if (end < 0) return null;
  const inner = s.slice(1, end).trim(), rest = s.slice(end + 1).trim();
  const rowsTxt = inner[0] === '[' ? inner.split(/\]\s*,?\s*\[/).map(r => r.replace(/^\s*\[|\]\s*$/g, '')) : inner.split(';');
  const cells = rowsTxt.map(r => r.trim().split(/[\s,]+/).filter(Boolean)), C = cells[0] && cells[0].length;
  const num = /^-?\d*\.?\d+(?:[eE][-+]?\d+)?$/;
  if (!C || cells.length > 6 || C > 6 || cells.some(r => r.length !== C || r.some(x => !num.test(x)))) return null;
  const o = { cells, rows: cells.map(r => r.map(parseFloat)), min: NaN, max: NaN, step: NaN };
  if (rest) {
    const m = /^\[\s*([^\]]*?)\s*\]$/.exec(rest); if (!m) return null;
    const p = m[1].split(',').map(x => parseFloat(x)); o.min = p[0]; o.max = p[1]; o.step = p[2];
  }
  return o;
}
function rxParseMat(raw) {
  const m = /^\s*(\\?[A-Za-z][A-Za-z0-9_]*)\s*(?:=\s*([\s\S]*))?$/.exec(raw);
  if (!m) return null;
  const d = { name: rxId(m[1]), tex: m[1], decl: m[2] !== undefined };
  if (!d.decl) return d;
  const lit = rxMatLit(m[2]);
  return lit ? Object.assign(d, lit) : null;
}
function rxMakeMat(d, mem) {                      // setiap entri = variabel scrub bernama A[i,j]; langkah & rentang dipakai bersama
  const maxDec = Math.max(1, ...d.cells.flat().map(rxDec));
  const step = d.step > 0 ? d.step : Math.pow(10, -maxDec);
  const big = Math.max(...d.rows.flat().map(Math.abs));
  const min = isFinite(d.min) ? d.min : -Math.max(5, Math.ceil(big * 2));
  const max = isFinite(d.max) ? d.max : Math.max(5, Math.ceil(big * 2));
  const ents = d.rows.map((row, i) => row.map((def, j) =>
    rxMakeVar({ name: d.name + '[' + (i + 1) + ',' + (j + 1) + ']', def, defStr: d.cells[i][j], min, max, step }, mem)));
  return { name: d.name, rows: d.rows.length, cols: d.rows[0].length, ents };
}
const rxToVal = v => (v && typeof v.toArray === 'function' ? v.toArray() : v);                       // Matrix mathjs -> larik
const rxIsNumArr = v => Array.isArray(v) && v.length > 0 && v.every(r => (Array.isArray(r) ? r.length > 0 && r.every(x => typeof x === 'number') : typeof r === 'number'));
function rxMatTex(a, dec) {
  const rows = Array.isArray(a[0]) ? a : a.map(x => [x]);                                           // vektor 1D -> kolom
  return '\\begin{bmatrix}' + rows.map(r => r.map(x => rxNum(x, dec)).join('&')).join('\\\\') + '\\end{bmatrix}';
}

function rxMakeVar(d, mem) {
  const def = d.def;
  const step = d.step > 0 ? d.step : Math.pow(10, -rxDec(d.defStr));
  const dec = Math.max(rxDec(step), rxDec(d.defStr));
  const span = Math.max(10 * step, Math.abs(def) * 3);
  let min = isFinite(d.min) ? d.min : Math.floor(-span / step) * step;
  let max = isFinite(d.max) ? d.max : Math.ceil(span / step) * step;
  if (min > max) [min, max] = [max, min];
  const V = { name: d.name, def, min, max, step, dec, val: Math.min(max, Math.max(min, def)) };
  const k = mem[d.name];
  if (k && k.def === def) V.val = Math.min(max, Math.max(min, k.val));   // pulihkan nilai yang sudah digeser
  return V;
}

/* --- evaluator: mathjs dengan fungsi berbahaya dimatikan (isi wiki bisa berasal dari usulan pengguna) --- */
let _rxM = null;
function rxCompile(expr) {
  if (!_rxM) {
    _rxM = { compile: math.compile.bind(math) };
    try {
      const lm = math.create(math.all), c = lm.compile.bind(lm), off = () => { throw new Error('dinonaktifkan'); };
      lm.import({ import: off, createUnit: off, evaluate: off, parse: off, simplify: off, derivative: off }, { override: true });
      if (c('1+1').evaluate({}) === 2) _rxM = { compile: c };
    } catch (_) {}
  }
  return _rxM.compile(expr);
}
function rxEv(R, expr, scope) {
  if (expr.length > 400) throw new Error('terlalu panjang');
  let c = R.cache.get(expr);
  if (!c) { c = rxCompile(expr); R.cache.set(expr, c); }
  return c.evaluate(scope);
}
function rxEval(R) {
  const sc = Object.assign({}, window.TWRandom ? TWRandom.flatFns : null);      // normpdf, normcdf, norminv, binompmf, ...
  for (const n in R.vars) sc[n] = R.vars[n].val;
  for (const n in R.mats) sc[n] = R.mats[n].ents.map(r => r.map(V => V.val));       // matriks sebagai larik 2D
  R.fns.forEach(f => {
    sc[f.name] = (...a) => { const loc = Object.assign({}, sc); f.params.forEach((p, i) => { loc[p] = a[i]; }); return rxEv(R, f.expr, loc); };
  });
  // \calc dan \rv boleh saling merujuk; urutan bebas -> ulangi sampai tidak ada kemajuan
  let pend = R.calcs.map(c => ({ name: c.name, run() { const v = rxToVal(rxEv(R, c.expr, sc)); if (!(typeof v === 'number' || rxIsNumArr(v))) throw 0; sc[c.name] = v; } }));
  for (const n in R.rvs) {
    const V = R.rvs[n];
    pend.push({ name: n, run() { const D = TWRandom.make(V.dist, V.args.map(a => +rxEv(R, a, sc))); V.D = D; V.val = D.inv(V.u); sc[n] = V.val; } });
  }
  while (pend.length) {
    const nx = [];
    pend.forEach(it => { try { it.run(); } catch (_) { nx.push(it); } });
    if (nx.length === pend.length) break;
    pend = nx;
  }
  R.scope = sc; R.failed = new Set(pend.map(c => c.name));
}

/* --- format angka -> TeX --- */
const rxTrim = m => (m.indexOf('.') < 0 ? m : m.replace(/0+$/, '').replace(/\.$/, ''));
function rxNum(v, dec) {
  if (typeof v !== 'number' || isNaN(v)) return RX_ERR;
  if (!isFinite(v)) return v < 0 ? '-\\infty' : '\\infty';
  const a = Math.abs(v);
  if (a !== 0 && (a >= 1e7 || a < 1e-4)) { const p = v.toExponential(3).split('e'); return rxTrim(p[0]) + '\\times10^{' + (+p[1]) + '}'; }
  let s = dec != null && dec >= 0 ? v.toFixed(Math.min(dec, 12)) : String(+v.toFixed(4));
  if (+s === 0) s = s.replace('-', '');
  return s;
}
function rxFmt(v, dec) { return typeof v === 'number' ? rxNum(v, dec) : rxIsNumArr(v) ? rxMatTex(v, dec) : typeof v === 'boolean' ? '\\text{' + v + '}' : RX_ERR; }
const rxVarText = V => String(+V.val.toFixed(V.dec));

function rxCallTex(R, c, id) {
  switch (c.name) {
    case 'fn': return null;                                   // tampil apa adanya (makro \fn)
    case 'var': case 'sym': case 'rv': {
      const d = c.d; if (!d) return RX_ERR;
      const V = R.vars[d.name];
      if (V) return '\\rxv{' + id + '}{' + (c.name === 'sym' ? d.tex : rxVarText(V)) + '}';
      const W = R.rvs[d.name];
      if (!W || R.failed.has(d.name) || !(d.name in R.scope)) return RX_ERR;
      return '\\rxv{' + id + '}{' + (c.name === 'sym' ? d.tex : rxNum(W.val)) + '}';
    }
    case 'mat': {
      const d = c.d, M = d && R.mats[d.name]; if (!M) return RX_ERR;
      return '\\begin{bmatrix}' + M.ents.map((row, i) => row.map((V, j) => '\\rxv{' + id + ':' + i + ':' + j + '}{' + rxVarText(V) + '}').join('&')).join('\\\\') + '\\end{bmatrix}';
    }
    case 'calc': {
      const d = c.d; if (!d || R.failed.has(d.name) || !(d.name in R.scope)) return RX_ERR;
      return '\\rxc{rx-val}{' + rxFmt(R.scope[d.name]) + '}';
    }
    default: {                                                // val, valn
      let v; try { v = rxToVal(rxEv(R, rxExpr(c.args[0]), R.scope)); } catch (_) { return RX_ERR; }
      return '\\rxc{rx-val}{' + rxFmt(v, c.name === 'valn' ? parseInt(c.args[1], 10) : null) + '}';
    }
  }
}
function rxRenderHost(R, H) {
  let src = '', last = 0;
  H.calls.forEach((c, id) => {
    const t = rxCallTex(R, c, id); if (t == null) return;
    src += H.tex.slice(last, c.start) + t; last = c.end;
  });
  src += H.tex.slice(last);
  if (src === H.lastSrc) return;                              // tidak ada yang berubah -> lewati
  H.lastSrc = src;
  const tmp = document.createElement('div');
  try {
    katex.render(src, tmp, { displayMode: H.display, throwOnError: false, trust: true, strict: 'ignore', macros: Object.assign({}, TW_KATEX_MACROS) });
    H.host.replaceChildren(...tmp.firstElementChild.childNodes);   // host tetap -> pointer capture tidak putus
  } catch (_) {}
}
function rxUpdate(R) {
  rxEval(R);
  R.hosts.forEach(H => { if (H.dyn) rxRenderHost(R, H); });
  R.listeners.forEach(f => f());                              // grafik transform: ikut digambar ulang
  if (R.active) rxTipRefresh(R);
}
function rxSchedule(R) { if (!R.raf) R.raf = requestAnimationFrame(() => { R.raf = 0; rxUpdate(R); }); }
function rxSet(R, V, v) {
  v = +Math.min(V.max, Math.max(V.min, v)).toFixed(V.dec);
  if (v === V.val) return;
  V.val = v; R.mem[V.name] = { def: V.def, val: v }; rxSchedule(R);
}

/* --- tooltip "x = 3" (elemen #mp-tip yang sama dengan scrub grafik) --- */
function rxTipEl() {
  let t = document.getElementById('mp-tip');
  if (!t) { t = document.createElement('div'); t.id = 'mp-tip'; document.body.appendChild(t); }
  return t;
}
function rxTipHide(R) { if (R) R.active = null; const t = document.getElementById('mp-tip'); if (t) t.style.display = 'none'; }
function rxDrawDist(cv, D, x) {                   // kurva densitas/massa; area F(x) diarsir, garis di nilai sekarang
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, col = getComputedStyle(rxTipEl()).color, acc = '#ffb454';
  const sd = Math.sqrt(D.variance) || 1, pad = D.discrete ? 0.5 : 0, base = H - 4, top = 4;
  let lo = Math.min(Math.max(D.support[0], D.mean - 4 * sd), x - pad), hi = Math.max(Math.min(D.support[1], D.mean + 4 * sd), x + pad);
  if (D.discrete) { lo = Math.floor(lo) - 0.5; hi = Math.ceil(hi) + 0.5; } else if (hi <= lo) { lo -= 0.5; hi += 0.5; }
  const X = t => 3 + (t - lo) / (hi - lo) * (W - 6);
  g.clearRect(0, 0, W, H);
  if (D.discrete) {
    const ks = []; for (let k = Math.ceil(lo); k <= Math.floor(hi) && ks.length < 120; k++) ks.push(k);
    const ps = ks.map(D.pdf), ym = Math.max(...ps) || 1;
    ks.forEach((k, i) => {
      g.globalAlpha = k === Math.round(x) ? 1 : k < x ? 0.55 : 0.25; g.fillStyle = k === Math.round(x) ? acc : col;
      const x0 = X(k - 0.5) + 0.5, x1 = X(k + 0.5) - 0.5, h = ps[i] / ym * (base - top);
      g.fillRect(x0, base - h, Math.max(1, x1 - x0), h);
    });
  } else {
    const S = Array.from({ length: 121 }, (_, i) => lo + (hi - lo) * i / 120), ps = S.map(D.pdf), ym = Math.max(...ps) || 1, Y = p => base - p / ym * (base - top);
    g.beginPath(); g.moveTo(X(lo), base); S.forEach((s, i) => { if (s <= x) g.lineTo(X(s), Y(ps[i])); }); g.lineTo(X(Math.min(x, hi)), base); g.closePath();
    g.fillStyle = acc; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1;
    g.beginPath(); S.forEach((s, i) => (i ? g.lineTo(X(s), Y(ps[i])) : g.moveTo(X(s), Y(ps[i])))); g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.moveTo(X(x), top); g.lineTo(X(x), base); g.strokeStyle = acc; g.lineWidth = 2; g.stroke();
  }
  g.globalAlpha = 0.5; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(3, base + 0.5); g.lineTo(W - 3, base + 0.5); g.stroke(); g.globalAlpha = 1;
}
function rxTipRefresh(R) {
  const a = R.active; if (!a) return;
  const el = a.H.host.querySelector('[data-svid="' + a.id + '"]'); if (!el) return;
  el.classList.add('sv-hot');
  const r = el.getBoundingClientRect(), t = rxTipEl();
  if (a.V.rv) {
    const V = a.V, D = V.D;
    t.innerHTML = D ? '<i>' + V.name + '</i> ~ ' + D.label + '<br><i>' + V.name + '</i> = ' + rxNum(V.val) + ' &nbsp; F = ' + D.cdf(V.val).toFixed(3)
                      + '<br><canvas width="190" height="64" style="display:block;margin-top:4px"></canvas>'
                    : '<i>' + V.name + '</i> ~ ' + V.dist + '(?)';
    if (D) rxDrawDist(t.querySelector('canvas'), D, V.val);
  } else t.innerHTML = '<i>' + a.V.name + '</i> = ' + rxVarText(a.V);
  t.style.display = 'block'; t.style.left = (r.left + r.width / 2) + 'px'; t.style.top = (r.top - 8) + 'px';
}

/* --- interaksi drag per rumus (hit-test berdasarkan koordinat: .vlist KaTeX sering menutupi <span> angka) --- */
function rxBind(R, H) {
  const host = H.host;
  const varOf = id => {
    const q = String(id).split(':'), c = H.calls[+q[0]];
    if (!(c && c.d)) return null;
    if (c.name === 'mat') { const M = R.mats[c.d.name]; return M && q.length === 3 && M.ents[+q[1]] ? M.ents[+q[1]][+q[2]] || null : null; }
    if (!(c.name === 'var' || c.name === 'sym' || c.name === 'rv')) return null;
    return R.vars[c.d.name] || R.rvs[c.d.name] || null;
  };
  const hit = e => {
    let best = null, area = Infinity;
    host.querySelectorAll('[data-svid]').forEach(el => {
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const a = r.width * r.height; if (a < area) { area = a; best = el.dataset.svid; }
      }
    });
    return best;
  };
  let lastId = -1, lastT = 0;
  host.addEventListener('pointermove', e => {
    if (host.classList.contains('sv-dragging')) return;
    const id = hit(e), V = id !== null ? varOf(id) : null;
    host.querySelectorAll('.sv-hot').forEach(el => { if (!V || el.dataset.svid !== id) el.classList.remove('sv-hot'); });
    host.style.cursor = V ? 'ew-resize' : '';
    if (V) { R.active = { H, id, V }; rxTipRefresh(R); } else rxTipHide(R);
  });
  host.addEventListener('pointerleave', () => {
    if (host.classList.contains('sv-dragging')) return;
    host.style.cursor = ''; host.querySelectorAll('.sv-hot').forEach(el => el.classList.remove('sv-hot')); rxTipHide(R);
  });
  host.addEventListener('pointerdown', e => {
    const id = hit(e), V = id !== null ? varOf(id) : null; if (!V) return;
    e.preventDefault(); host.setPointerCapture(e.pointerId);
    R.active = { H, id, V };
    const now = performance.now();
    if (id === lastId && now - lastT < 350) {                  // klik dua kali -> kembali ke nilai awal
      lastT = 0; if (V.rv) rxSetU(R, V, V.u0); else rxSet(R, V, V.def); rxTipRefresh(R); return;
    }
    const x0 = e.clientX, base = V.rv ? V.u : V.val;
    const pxPerStep = V.rv ? 0 : Math.min(24, Math.max(1.5, 250 / Math.max(1, (V.max - V.min) / V.step)));
    let moved = false;
    host.classList.add('sv-dragging'); host.style.cursor = 'ew-resize'; rxTipRefresh(R);
    const mv = ev => {
      if (Math.abs(ev.clientX - x0) > 3) moved = true;
      if (V.rv) rxSetU(R, V, base + (ev.clientX - x0) / 300);        // seret = geser persentil peubah acak (300 px ~ seluruh rentang)
      else rxSet(R, V, base + Math.round((ev.clientX - x0) / pxPerStep) * V.step);
    };
    const up = () => {
      host.classList.remove('sv-dragging');
      host.removeEventListener('pointermove', mv); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
      if (moved) { lastId = -1; lastT = 0; }
      else { lastId = id; lastT = performance.now(); if (V.rv) rxSetU(R, V, Math.random()); }   // klik = ambil sampel baru
    };
    host.addEventListener('pointermove', mv); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  });
}

function setupReactiveMath(root) {
  if (!window.katex || !window.math) return;
  const hosts = [];
  root.querySelectorAll('.katex-display, .katex').forEach(host => {
    if (host.classList.contains('katex') && host.parentElement && host.parentElement.classList.contains('katex-display')) return;
    const ann = host.querySelector('annotation[encoding="application/x-tex"]'); if (!ann) return;
    const tex = ann.textContent, calls = rxScan(tex); if (!calls.length) return;
    hosts.push({ host, tex, calls, display: host.classList.contains('katex-display'), lastSrc: null, dyn: calls.some(c => c.name !== 'fn') });
  });
  rxTipHide(root._rx);
  const gdecl = [];                                            // matriks yang dideklarasikan di dalam blok ```graph:  A = [1, 0; 0, 1]
  root.querySelectorAll('pre > code.language-graph').forEach(code => code.textContent.split('\n').forEach(raw => {
    const l = raw.replace(/#.*$/, '').trim();
    if (/^[A-Za-z_]\w*\s*=\s*\[/.test(l)) { const d = rxParseMat(l); if (d && d.decl) gdecl.push(d); }
  }));
  if (!hosts.length && !gdecl.length) { root._rx = null; return; }
  const R = root._rx = { hosts, vars: {}, rvs: {}, mats: {}, listeners: [], fns: [], calcs: [], scope: {}, failed: new Set(), cache: new Map(), raf: 0, active: null,
                         mem: root._rxMem = root._rxMem || {} };
  const seenF = new Set(), seenC = new Set();
  hosts.forEach(H => H.calls.forEach(c => {                    // kumpulkan definisi dari seluruh dokumen (urutan bebas)
    if (c.name === 'var' || c.name === 'sym') {
      const d = c.d = rxParseVar(c.args[0]);
      if (d && d.decl && !R.vars[d.name]) R.vars[d.name] = rxMakeVar(d, R.mem);
    } else if (c.name === 'mat') {
      const d = c.d = rxParseMat(c.args[0]);
      if (d && d.decl && !R.mats[d.name]) R.mats[d.name] = rxMakeMat(d, R.mem);
    } else if (c.name === 'rv') {
      const d = c.d = rxParseRv(c.args[0]);
      if (d && d.decl && !R.rvs[d.name] && !R.vars[d.name] && window.TWRandom) R.rvs[d.name] = rxMakeRv(d, R.mem);
    } else if (c.name === 'fn') {
      const d = rxParseFn(c.args[0]);
      if (d && !seenF.has(d.name)) { seenF.add(d.name); R.fns.push(d); }
    } else if (c.name === 'calc') {
      const d = c.d = rxParseCalc(c.args[0]);
      if (d && !seenC.has(d.name)) { seenC.add(d.name); R.calcs.push(d); }
    }
  }));
  gdecl.forEach(d => { if (!R.mats[d.name]) R.mats[d.name] = rxMakeMat(d, R.mem); });
  rxUpdate(R);
  hosts.forEach(H => { if (H.calls.some(c => (c.name === 'var' || c.name === 'sym' || c.name === 'rv' || c.name === 'mat') && c.d && (R.vars[c.d.name] || R.rvs[c.d.name] || R.mats[c.d.name]))) rxBind(R, H); });
}

function handleSearch() {
  const query = document.getElementById('wiki-search-input').value;
  renderFolderTreeNav(query);
}

function escapeHtml(text) {
  if (!text) return "";
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function toggleWorkbenchDrawer() {
  document.getElementById('workbench-drawer').classList.toggle('translate-x-full');
}

function runWorkbenchCode() {
  const code = document.getElementById('workbench-editor').value;
  executePythonCode(code, 'workbench-output');
}
