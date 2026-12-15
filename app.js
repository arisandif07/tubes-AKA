(function () {
  "use strict";

  const el = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  class InsertionSortStrategy {
    getName() {
      return "Insertion Sort (Iteratif)";
    }
    sort(data, order) {
      const arr = data.slice();
      const n = arr.length;
      const asc = order === "asc";

      for (let i = 1; i < n; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && (asc ? arr[j].sales > key.sales : arr[j].sales < key.sales)) {
          arr[j + 1] = arr[j];
          j--;
        }
        arr[j + 1] = key;
      }
      return arr;
    }
  }

  class MergeSortStrategy {
    getName() {
      return "Merge Sort (Rekursif)";
    }
    sort(data, order) {
      if (data.length <= 1) return data.slice();
      return this.mergeSort(data, order === "asc");
    }
    mergeSort(arr, asc) {
      if (arr.length <= 1) return arr;
      const mid = Math.floor(arr.length / 2);
      const left = this.mergeSort(arr.slice(0, mid), asc);
      const right = this.mergeSort(arr.slice(mid), asc);
      return this.merge(left, right, asc);
    }
    merge(left, right, asc) {
      const out = new Array(left.length + right.length);
      let i = 0;
      let j = 0;
      let k = 0;
      while (i < left.length && j < right.length) {
        if (asc ? left[i].sales <= right[j].sales : left[i].sales >= right[j].sales) {
          out[k++] = left[i++];
        } else {
          out[k++] = right[j++];
        }
      }
      while (i < left.length) out[k++] = left[i++];
      while (j < right.length) out[k++] = right[j++];
      return out;
    }
  }

  class TransactionSorter {
    constructor(strategy) {
      this.strategy = strategy;
    }
    setStrategy(strategy) {
      this.strategy = strategy;
    }
    execute(data, order) {
      const t0 = performance.now();
      const sortedData = this.strategy.sort(data, order);
      const t1 = performance.now();
      return { sortedData, durationMs: t1 - t0 };
    }
  }

  const CATALOG = {
    "Technology": ["Phones", "Accessories", "Machines", "Copiers"],
    "Office Supplies": ["Binders", "Paper", "Storage", "Art", "Appliances"],
    "Furniture": ["Chairs", "Tables", "Bookcases", "Furnishings"]
  };
  const CATEGORIES = Object.keys(CATALOG);
  const CAT_CODES = { "Technology": "TEC", "Office Supplies": "OFF", "Furniture": "FUR" };
  const DISCOUNTS = [0, 0, 0, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5];
  const SPEEDS = { slow: 120, medium: 42, fast: 10 };

  const iterStrategy = new InsertionSortStrategy();
  const recStrategy = new MergeSortStrategy();
  const sorter = new TransactionSorter(iterStrategy);

  const state = {
    sizes: [10, 100, 1000, 5000],
    k: 5,
    scenario: "average",
    order: "asc",
    vizAlgo: "insertion",
    vizMode: "uniform-100",
    vizSpeed: "medium",
    vizStyle: "bars",
    customData: null,
    customLabel: null,
    tableData: [],
    vizItems: [],
    comparing: [],
    sorted: [],
    measured: {},
    manualDraft: [],
    manualTab: "form",
    currentPage: 1,
    pageSize: 100,
    search: "",
    categoryFilter: "ALL",
    isVisualizing: false,
    isBusy: false,
    vizToken: 0
  };

  function parseInputSizes(raw) {
    const tokens = raw.split(/[\s,;]+/).map((t) => t.trim().toLowerCase()).filter(Boolean);
    const set = new Set();
    tokens.forEach((tok) => {
      let n = NaN;
      if (/^\d+k$/.test(tok)) n = parseInt(tok.slice(0, -1), 10) * 1000;
      else if (/^\d+$/.test(tok)) n = parseInt(tok, 10);
      if (!Number.isNaN(n) && n >= 1 && n <= 200000) set.add(n);
    });
    return Array.from(set).sort((a, b) => a - b);
  }

  function generateDataset(count, scenario, order, source) {
    const rows = new Array(count);
    if (source && source.length > 0) {
      for (let i = 0; i < count; i++) rows[i] = Object.assign({}, source[i % source.length]);
    } else {
      for (let i = 0; i < count; i++) {
        const cat = CATEGORIES[i % CATEGORIES.length];
        const subs = CATALOG[cat];
        const year = 2022 + (i % 3);
        const month = String(1 + (i % 12)).padStart(2, "0");
        const day = String(1 + (i % 28)).padStart(2, "0");
        const sales = Math.round((Math.pow(Math.random(), 1.8) * 3500 + 12) * 100) / 100;
        rows[i] = {
          orderId: "CA-" + year + "-" + (100000 + i),
          orderDate: year + "-" + month + "-" + day,
          category: cat,
          subCategory: subs[(i * 7) % subs.length],
          sales,
          discount: DISCOUNTS[Math.floor(Math.random() * DISCOUNTS.length)]
        };
      }
    }

    if (scenario === "best") {
      rows.sort((a, b) => (order === "asc" ? a.sales - b.sales : b.sales - a.sales));
    } else if (scenario === "worst") {
      rows.sort((a, b) => (order === "asc" ? b.sales - a.sales : a.sales - b.sales));
    } else if (scenario === "incremental") {
      const split = Math.max(1, Math.floor(count * 0.98));
      const head = rows.slice(0, split).sort((a, b) => (order === "asc" ? a.sales - b.sales : b.sales - a.sales));
      return head.concat(rows.slice(split));
    }
    return rows;
  }

  function takeVizSample(data, mode) {
    if (data.length === 0) return [];
    if (mode === "first-25") return data.slice(0, 25);
    if (mode === "first-50") return data.slice(0, 50);
    if (mode === "first-100") return data.slice(0, 100);
    if (mode === "match-input") return data.slice(0, 150);

    const target = Math.min(100, data.length);
    if (target === data.length) return data.slice();
    const out = [];
    for (let i = 0; i < target; i++) {
      out.push(data[Math.floor((i * data.length) / target)]);
    }
    return out;
  }

  function parseCSVLine(line) {
    const res = [];
    let cur = "";
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (quoted && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (c === "," && !quoted) {
        res.push(cur.trim());
        cur = "";
      } else {
        cur += c;
      }
    }
    res.push(cur.trim());
    return res;
  }

  function parseSuperstoreCSV(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headers = parseCSVLine(lines[0]).map((h) => h.toLowerCase());
    const iId = headers.findIndex((h) => h.includes("order id"));
    const iDate = headers.findIndex((h) => h.includes("order date"));
    const iCat = headers.findIndex((h) => h === "category");
    const iSub = headers.findIndex((h) => h.includes("sub-category"));
    const iSales = headers.findIndex((h) => h === "sales");
    const iDisc = headers.findIndex((h) => h === "discount");
    if (iSales === -1) throw new Error("Kolom 'Sales' tidak ditemukan pada file CSV.");

    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      const sales = parseFloat(cols[iSales]);
      if (Number.isNaN(sales)) continue;
      out.push({
        orderId: iId !== -1 ? cols[iId] : "ROW-" + i,
        orderDate: iDate !== -1 ? cols[iDate] : "-",
        category: iCat !== -1 ? cols[iCat] : "Unknown",
        subCategory: iSub !== -1 ? cols[iSub] : "-",
        sales,
        discount: iDisc !== -1 ? parseFloat(cols[iDisc]) || 0 : 0
      });
    }
    return out;
  }

  function formatShortSales(val) {
    return val >= 1000 ? "$" + (val / 1000).toFixed(1) + "k" : "$" + Math.round(val);
  }

  function getPreviewSize() {
    if (state.customData && state.customData.length > 0) return state.customData.length;
    return state.sizes.length > 0 ? state.sizes[state.sizes.length - 1] : 1000;
  }

  function renderTable() {
    const q = state.search.trim().toLowerCase();
    const filtered = [];
    for (let i = 0; i < state.tableData.length; i++) {
      const r = state.tableData[i];
      const okCat = state.categoryFilter === "ALL" || r.category === state.categoryFilter;
      const okQ = !q || r.orderId.toLowerCase().includes(q) || r.subCategory.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
      if (okCat && okQ) filtered.push({ row: r, idx: i });
    }

    const total = filtered.length;
    const pSize = state.pageSize === "all" ? Math.max(1, total) : state.pageSize;
    const totalPages = Math.max(1, Math.ceil(total / pSize));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const start = state.pageSize === "all" ? 0 : (state.currentPage - 1) * pSize;
    const end = state.pageSize === "all" ? total : Math.min(start + pSize, total);
    const compSet = state.isVisualizing ? new Set() : new Set(state.comparing);
    const sortSet = state.isVisualizing ? new Set() : new Set(state.sorted);

    const tbody = el("tx-tbody");
    if (total === 0) {
      tbody.innerHTML = '<tr><td colspan="7">Tidak ada transaksi yang cocok.</td></tr>';
      el("table-count-meta").textContent = "0 transaksi ditampilkan";
    } else {
      const rowsHtml = [];
      for (let i = start; i < end; i++) {
        const item = filtered[i];
        let cls = "";
        if (compSet.has(item.idx)) cls = "row-comparing";
        else if (sortSet.has(item.idx)) cls = "row-sorted";
        rowsHtml.push(
          '<tr class="' + cls + '">' +
            '<td class="mono">' + (i + 1) + "</td>" +
            '<td class="mono">' + item.row.orderId + "</td>" +
            '<td class="mono">' + item.row.orderDate + "</td>" +
            "<td>" + item.row.category + "</td>" +
            "<td>" + item.row.subCategory + "</td>" +
            '<td class="num">$' + item.row.sales.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "</td>" +
            '<td class="num">' + (item.row.discount * 100).toFixed(0) + "%</td>" +
          "</tr>"
        );
      }
      tbody.innerHTML = rowsHtml.join("");
      el("table-count-meta").textContent =
        "Menampilkan " + (start + 1).toLocaleString("id-ID") + "–" + end.toLocaleString("id-ID") +
        " dari " + total.toLocaleString("id-ID") + " transaksi";
    }

    el("page-status-text").textContent = "Halaman " + state.currentPage + " dari " + totalPages;
    el("btn-prev-page").disabled = state.currentPage <= 1 || state.pageSize === "all";
    el("btn-next-page").disabled = state.currentPage >= totalPages || state.pageSize === "all";

    const allOpt = el("page-size-select").querySelector('option[value="all"]');
    if (allOpt) allOpt.textContent = "Semua (" + state.tableData.length.toLocaleString("id-ID") + ")";
  }

  function renderVisualizer() {
    const items = state.vizItems;
    const compSet = new Set(state.comparing);
    const sortSet = new Set(state.sorted);

    el("viz-title").textContent = "Visualisasi Pengurutan Data Terpilih (" + items.length.toLocaleString("id-ID") + " Data)";
    el("viz-subtitle").textContent =
      (state.vizAlgo === "insertion" ? "Insertion Sort (Iteratif)" : "Merge Sort (Rekursif)") +
      " · Arah: " + (state.order === "asc" ? "Ascending" : "Descending") +
      " · Total Dataset: " + state.tableData.length.toLocaleString("id-ID") + " transaksi";

    const matchOpt = el("viz-sample-mode").querySelector('option[value="match-input"]');
    if (matchOpt) {
      matchOpt.textContent = "Sesuai Input Size (" + Math.min(150, state.tableData.length) + " maks. 150)";
    }

    if (state.vizStyle === "bars") {
      el("viz-bars-box").classList.remove("is-hidden");
      el("viz-tiles-box").classList.add("is-hidden");

      const svg = el("viz-svg");
      const W = 1000;
      const H = 200;
      const padX = 8;
      const padTop = 14;
      const padBot = 10;
      const usableW = W - padX * 2;
      const usableH = H - padTop - padBot;
      const n = Math.max(1, items.length);
      const maxS = items.length ? Math.max(1, ...items.map((d) => d.sales)) : 1;
      const gap = n > 80 ? 2 : n > 40 ? 3 : 5;
      const barW = Math.max(2, (usableW - gap * (n - 1)) / n);

      const parts = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const bh = Math.max(6, (it.sales / maxS) * usableH);
        const x = padX + i * (barW + gap);
        const y = H - padBot - bh;
        let fill = "#38bdf8";
        if (compSet.has(i)) fill = "#f43f5e";
        else if (sortSet.has(i)) fill = "#10b981";

        parts.push(
          '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) +
          '" height="' + bh.toFixed(1) + '" rx="' + (barW > 6 ? 2 : 1) + '" fill="' + fill + '">' +
          "<title>#" + (i + 1) + " · " + it.orderId + " (" + it.category + ") · $" + it.sales.toFixed(2) + "</title></rect>"
        );
        if (items.length <= 25) {
          parts.push(
            '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 3).toFixed(1) +
            '" text-anchor="middle" fill="#cbd5e1" font-size="9" font-family="monospace">' +
            formatShortSales(it.sales) + "</text>"
          );
        }
      }
      svg.innerHTML = parts.join("");
    } else {
      el("viz-bars-box").classList.add("is-hidden");
      el("viz-tiles-box").classList.remove("is-hidden");

      el("viz-tiles-box").innerHTML = items.map((it, i) => {
        let cls = "viz-tile";
        if (compSet.has(i)) cls += " comparing";
        else if (sortSet.has(i)) cls += " sorted";
        const code = CAT_CODES[it.category] || it.category.slice(0, 3).toUpperCase();
        return (
          '<div class="' + cls + '" title="' + it.orderId + " · " + it.category + " · $" + it.sales.toFixed(2) + '">' +
            '<span class="tile-top">#' + (i + 1) + " " + code + "</span>" +
            '<span class="tile-val mono">' + formatShortSales(it.sales) + "</span>" +
          "</div>"
        );
      }).join("");
    }
  }

  function renderRecordsAndChart() {
    el("records-title").textContent = "Records of Average Execution Time (K = " + state.k + ")";
    const records = state.sizes.map((s) => {
      const m = state.measured[s];
      return {
        inputSize: s,
        iterativeMs: m ? m.iterativeMs : null,
        recursiveMs: m ? m.recursiveMs : null
      };
    });

    const tbody = el("records-tbody");
    if (records.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">Masukkan angka pada Multi Input Size di Control Panel</td></tr>';
    } else {
      tbody.innerHTML = records.map((r) => (
        "<tr>" +
          "<td>" + r.inputSize.toLocaleString("id-ID") + "</td>" +
          '<td class="iter-cell">' + (r.iterativeMs !== null ? r.iterativeMs.toFixed(2) : "-") + "</td>" +
          '<td class="rec-cell">' + (r.recursiveMs !== null ? r.recursiveMs.toFixed(2) : "-") + "</td>" +
        "</tr>"
      )).join("");
    }

    const hasData = records.some((r) => r.iterativeMs !== null || r.recursiveMs !== null);
    el("btn-download-png").disabled = !hasData;
    drawChart(records);
  }

  function drawChart(records) {
    const canvas = el("perf-chart");
    const box = canvas.parentElement;
    const rect = box.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width;
    const H = rect.height;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    ctx.font = "600 11px sans-serif";
    ctx.textBaseline = "middle";
    const cx = W / 2;
    const legY = 12;

    ctx.fillStyle = "rgba(244, 63, 94, 0.16)";
    ctx.fillRect(cx - 175, legY - 5, 24, 10);
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 175, legY - 5, 24, 10);
    ctx.fillStyle = "#334155";
    ctx.textAlign = "left";
    ctx.fillText("Iterative (Average)", cx - 145, legY);

    ctx.fillStyle = "rgba(14, 165, 233, 0.16)";
    ctx.fillRect(cx + 22, legY - 5, 24, 10);
    ctx.strokeStyle = "#0ea5e9";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 22, legY - 5, 24, 10);
    ctx.fillStyle = "#334155";
    ctx.fillText("Recursive (Average)", cx + 52, legY);

    const pad = { top: 30, right: 16, bottom: 40, left: 54 };
    const plotW = Math.max(40, W - pad.left - pad.right);
    const plotH = Math.max(40, H - pad.top - pad.bottom);

    let maxY = 0.12;
    records.forEach((r) => {
      if (r.iterativeMs !== null && r.iterativeMs > maxY) maxY = r.iterativeMs;
      if (r.recursiveMs !== null && r.recursiveMs > maxY) maxY = r.recursiveMs;
    });
    maxY *= 1.15;

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#64748b";
    ctx.font = "10px monospace";
    ctx.textAlign = "right";

    for (let i = 0; i <= 6; i++) {
      const val = (maxY / 6) * i;
      const y = pad.top + plotH - (val / maxY) * plotH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillText(val >= 10 ? val.toFixed(1) : val.toFixed(2), pad.left - 6, y);
    }

    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    ctx.save();
    ctx.translate(13, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = "600 10.5px sans-serif";
    ctx.fillText("Average Execution Time (ms)", 0, 0);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#334155";
    ctx.font = "600 10.5px sans-serif";
    ctx.fillText("Input Size (Number of Transactions)", pad.left + plotW / 2, H - 10);

    if (records.length === 0) return;

    const xOf = (idx) =>
      records.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (records.length - 1)) * plotW;

    ctx.font = "10px monospace";
    ctx.fillStyle = "#64748b";
    records.forEach((r, idx) => {
      const x = xOf(idx);
      ctx.beginPath();
      ctx.strokeStyle = "#f1f5f9";
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      ctx.fillText(r.inputSize.toLocaleString("id-ID"), x, pad.top + plotH + 14);
    });

    function plotLine(field, color) {
      const pts = [];
      records.forEach((r, idx) => {
        if (r[field] !== null) {
          pts.push({ x: xOf(idx), y: pad.top + plotH - (r[field] / maxY) * plotH });
        }
      });
      if (pts.length === 0) return;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      pts.forEach((p) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    plotLine("iterativeMs", "#f43f5e");
    plotLine("recursiveMs", "#0ea5e9");
  }

  function refreshData() {
    const n = getPreviewSize();
    state.tableData = generateDataset(n, state.scenario, state.order, state.customData);
    state.vizItems = takeVizSample(state.tableData, state.vizMode);
    state.comparing = [];
    state.sorted = [];
    state.currentPage = 1;
    el("viz-comp-count").textContent = "Perbandingan: 0";
    el("viz-op-count").textContent = (state.vizAlgo === "insertion" ? "Pergeseran: " : "Penulisan Merge: ") + "0";
    el("viz-step-desc").textContent =
      "Menampilkan " + state.vizItems.length.toLocaleString("id-ID") +
      " data sampel siap urut dari total " + state.tableData.length.toLocaleString("id-ID") + " transaksi.";

    if (state.customLabel) {
      el("source-subtitle").textContent =
        "Sumber Data: " + state.customLabel + " (" + state.customData.length.toLocaleString("id-ID") + " baris) · Insertion Sort vs Merge Sort";
      el("btn-reset-data").classList.remove("is-hidden");
    } else {
      el("source-subtitle").textContent = "Studi Kasus 26 · Insertion Sort (Iteratif) vs Merge Sort (Rekursif)";
      el("btn-reset-data").classList.add("is-hidden");
    }

    renderTable();
    renderVisualizer();
    renderRecordsAndChart();
  }

  function setBusy(busy) {
    state.isBusy = busy;
    ["btn-start-viz", "btn-reset-chart", "btn-run-iter", "btn-run-rec", "btn-run-both", "btn-preset-100-50k", "btn-viz-toggle-inline", "ctrl-multi-sizes", "ctrl-k", "ctrl-scenario", "ctrl-order", "ctrl-viz-algo"].forEach((id) => {
      const node = el(id);
      if (node) node.disabled = busy;
    });
  }

  function syncVizButtons() {
    el("btn-start-viz").textContent = state.isVisualizing ? "Stop Visualization" : "Start Visualization";
    el("btn-viz-toggle-inline").textContent = state.isVisualizing ? "Hentikan" : "Mulai Visualisasi";
  }

  async function toggleVisualization() {
    if (state.isVisualizing) {
      state.vizToken++;
      state.isVisualizing = false;
      syncVizButtons();
      el("viz-step-desc").textContent = "Visualisasi dihentikan.";
      renderTable();
      return;
    }

    const token = ++state.vizToken;
    state.isVisualizing = true;
    syncVizButtons();

    const full = generateDataset(getPreviewSize(), state.scenario, state.order, state.customData);
    const items = takeVizSample(full, state.vizMode);
    const asc = state.order === "asc";
    state.vizItems = items;
    state.comparing = [];
    state.sorted = [];
    let comps = 0;
    let ops = 0;

    if (state.vizAlgo === "insertion") {
      const sorted = [0];
      state.sorted = sorted.slice();
      for (let i = 1; i < items.length; i++) {
        if (state.vizToken !== token) return;
        const key = items[i];
        let j = i - 1;
        el("viz-step-desc").textContent = "Iterasi i = " + i + ": Ambil kunci " + key.orderId + " ($" + key.sales.toFixed(2) + ").";
        state.comparing = [i];
        renderVisualizer();
        await sleep(SPEEDS[state.vizSpeed]);

        while (j >= 0) {
          if (state.vizToken !== token) return;
          comps++;
          el("viz-comp-count").textContent = "Perbandingan: " + comps;
          if (!(asc ? items[j].sales > key.sales : items[j].sales < key.sales)) break;

          items[j + 1] = items[j];
          items[j] = key;
          ops++;
          el("viz-op-count").textContent = "Pergeseran: " + ops;
          el("viz-step-desc").textContent = "Iterasi i = " + i + ": Geser $" + items[j + 1].sales.toFixed(2) + " ke kanan, sisipkan $" + key.sales.toFixed(2) + ".";
          state.comparing = [j, j + 1];
          renderVisualizer();
          await sleep(SPEEDS[state.vizSpeed]);
          j--;
        }
        sorted.push(i);
        state.sorted = sorted.slice();
      }
    } else {
      async function visualMergeSort(l, r) {
        if (state.vizToken !== token || l >= r) return;
        const mid = Math.floor((l + r) / 2);
        await visualMergeSort(l, mid);
        await visualMergeSort(mid + 1, r);
        if (state.vizToken !== token) return;

        el("viz-step-desc").textContent = "Tahap Merge: Menggabungkan sub-array [" + (l + 1) + ".." + (mid + 1) + "] dan [" + (mid + 2) + ".." + (r + 1) + "].";
        const merged = [];
        let i = l;
        let j = mid + 1;
        while (i <= mid && j <= r) {
          if (state.vizToken !== token) return;
          comps++;
          el("viz-comp-count").textContent = "Perbandingan: " + comps;
          state.comparing = [i, j];
          renderVisualizer();
          if (asc ? items[i].sales <= items[j].sales : items[i].sales >= items[j].sales) merged.push(items[i++]);
          else merged.push(items[j++]);
          await sleep(Math.max(8, Math.floor(SPEEDS[state.vizSpeed] * 0.7)));
        }
        while (i <= mid) merged.push(items[i++]);
        while (j <= r) merged.push(items[j++]);

        const placed = [];
        for (let k = 0; k < merged.length; k++) {
          items[l + k] = merged[k];
          placed.push(l + k);
          ops++;
        }
        el("viz-op-count").textContent = "Penulisan Merge: " + ops;
        state.comparing = [l, r];
        state.sorted = placed;
        renderVisualizer();
        await sleep(SPEEDS[state.vizSpeed]);
      }
      await visualMergeSort(0, items.length - 1);
    }

    if (state.vizToken === token) {
      state.comparing = [];
      state.sorted = items.map((_, i) => i);
      state.isVisualizing = false;
      syncVizButtons();
      el("viz-step-desc").textContent =
        "Selesai! " + items.length + " data terurut (" + state.order.toUpperCase() + ") dengan " + comps + " perbandingan dan " + ops + " operasi.";
      renderVisualizer();
      renderTable();
    }
  }

  async function runBatch(mode, customSizes) {
    const targetSizes = customSizes || state.sizes;
    if (targetSizes.length === 0) return;

    state.vizToken++;
    state.isVisualizing = false;
    syncVizButtons();
    setBusy(true);

    let lastSorted = [];
    for (let sIdx = 0; sIdx < targetSizes.length; sIdx++) {
      const n = targetSizes[sIdx];
      let sumIter = 0;
      let sumRec = 0;

      for (let loop = 1; loop <= state.k; loop++) {
        el("summary-line").textContent =
          "Menguji n = " + n.toLocaleString("id-ID") + " (" + (sIdx + 1) + "/" + targetSizes.length + ") · Loop " + loop + "/" + state.k + "...";
        await sleep(16);

        const data = generateDataset(n, state.scenario, state.order, state.customData);

        if (mode === "iterative" || mode === "both") {
          sorter.setStrategy(iterStrategy);
          const res = sorter.execute(data, state.order);
          sumIter += res.durationMs;
          if (sIdx === targetSizes.length - 1 && loop === state.k) lastSorted = res.sortedData;
        }
        if (mode === "recursive" || mode === "both") {
          sorter.setStrategy(recStrategy);
          const res = sorter.execute(data, state.order);
          sumRec += res.durationMs;
          if (sIdx === targetSizes.length - 1 && loop === state.k) lastSorted = res.sortedData;
        }
      }

      const prev = state.measured[n] || { iterativeMs: null, recursiveMs: null };
      state.measured[n] = {
        iterativeMs: mode === "iterative" || mode === "both" ? sumIter / state.k : prev.iterativeMs,
        recursiveMs: mode === "recursive" || mode === "both" ? sumRec / state.k : prev.recursiveMs
      };
      renderRecordsAndChart();
    }

    if (lastSorted.length > 0) {
      state.tableData = lastSorted;
      state.vizItems = takeVizSample(lastSorted, state.vizMode);
      state.comparing = [];
      state.sorted = state.vizItems.map((_, i) => i);
      renderTable();
      renderVisualizer();
    }

    const label = mode === "both" ? "Insertion Sort & Merge Sort" : mode === "iterative" ? "Insertion Sort (Iteratif)" : "Merge Sort (Rekursif)";
    el("summary-line").textContent =
      "Selesai (" + label + ") · " + targetSizes.length + " input size · K = " + state.k + " · Scenario: " + state.scenario;
    setBusy(false);
  }

  function updateSizesUI() {
    const hint = el("sizes-hint");
    const val = el("ctrl-multi-sizes").value;
    state.sizes = parseInputSizes(val);

    if (state.sizes.length === 0) {
      hint.textContent = "Masukkan angka 1 – 200.000 (contoh: 10, 100, 1000)";
      hint.classList.add("error");
    } else {
      hint.textContent = state.sizes.length + " ukuran: " + state.sizes.map((s) => s.toLocaleString("id-ID")).join(", ");
      hint.classList.remove("error");
    }

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.classList.toggle("active", val.trim() === btn.dataset.preset);
    });

    ["btn-run-iter", "btn-run-rec", "btn-run-both"].forEach((id) => {
      el(id).disabled = state.isBusy || state.sizes.length === 0;
    });

    refreshData();
  }

  function renderDraftTable() {
    el("draft-count-label").textContent = "Daftar Data Manual (" + state.manualDraft.length + " transaksi)";
    const tbody = el("draft-tbody");
    if (state.manualDraft.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">Belum ada data manual di daftar.</td></tr>';
      return;
    }
    tbody.innerHTML = state.manualDraft.map((item, idx) => (
      "<tr>" +
        '<td class="mono">' + (idx + 1) + "</td>" +
        '<td class="mono">' + item.orderId + "</td>" +
        "<td>" + item.category + "</td>" +
        '<td class="num">$' + item.sales.toFixed(2) + "</td>" +
        '<td class="num">' + (item.discount * 100).toFixed(0) + "%</td>" +
        '<td><button type="button" class="btn-link-danger" data-del-idx="' + idx + '">Hapus</button></td>' +
      "</tr>"
    )).join("");
  }

  function parseBatchText(raw, offset) {
    const subs = { "Technology": "Phones", "Office Supplies": "Binders", "Furniture": "Chairs" };
    const today = new Date().toISOString().slice(0, 10);
    const lines = raw.split(/[\n;]+/).flatMap((l) => {
      const t = l.trim();
      if (!t) return [];
      return /^[\d.,\s]+$/.test(t) ? t.split(",").map((x) => x.trim()).filter(Boolean) : [t];
    });

    const out = [];
    lines.forEach((entry, idx) => {
      const p = entry.split(",").map((s) => s.trim());
      if (p.length === 1) {
        const s = parseFloat(p[0]);
        if (!Number.isNaN(s) && s >= 0) {
          out.push({ orderId: "MAN-" + (offset + idx), orderDate: today, category: "Technology", subCategory: "Phones", sales: Math.round(s * 100) / 100, discount: 0 });
        }
      } else if (p.length >= 2) {
        const s = parseFloat(p[1]);
        if (!Number.isNaN(s) && s >= 0) {
          const cat = p[0] || "Technology";
          const d = p[2] ? parseFloat(p[2]) : 0;
          const disc = Number.isNaN(d) ? 0 : d > 1 ? Math.min(1, d / 100) : Math.max(0, d);
          out.push({ orderId: "MAN-" + (offset + idx), orderDate: today, category: cat, subCategory: subs[cat] || "General", sales: Math.round(s * 100) / 100, discount: disc });
        }
      }
    });
    return out;
  }

  function showModalError(msg) {
    const box = el("manual-error");
    if (!msg) {
      box.classList.add("is-hidden");
      box.textContent = "";
    } else {
      box.textContent = msg;
      box.classList.remove("is-hidden");
    }
  }

  function applyManualData(mode) {
    let items = state.manualDraft.slice();
    if (state.manualTab === "batch" && items.length === 0 && el("man-batch-text").value.trim()) {
      items = parseBatchText(el("man-batch-text").value, 1001);
    }
    if (items.length === 0) {
      showModalError("Tambahkan minimal 1 transaksi terlebih dahulu.");
      return;
    }

    state.vizToken++;
    state.isVisualizing = false;
    syncVizButtons();

    if (mode === "replace") {
      state.customData = items;
      state.customLabel = "Input Manual";
      el("ctrl-multi-sizes").value = String(items.length);
    } else {
      const combined = state.tableData.concat(items);
      state.customData = combined;
      state.customLabel = state.customLabel && state.customLabel !== "Input Manual" ? state.customLabel + " + Manual" : "Dataset + Manual";
      el("ctrl-multi-sizes").value = String(combined.length);
    }

    state.measured = {};
    el("manual-modal").classList.add("is-hidden");
    updateSizesUI();
  }

  el("ctrl-multi-sizes").addEventListener("input", updateSizesUI);
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      el("ctrl-multi-sizes").value = btn.dataset.preset;
      updateSizesUI();
    });
  });

  el("ctrl-k").addEventListener("change", (e) => {
    const v = parseInt(e.target.value, 10);
    state.k = Number.isNaN(v) ? 5 : Math.min(50, Math.max(1, v));
    e.target.value = state.k;
    renderRecordsAndChart();
  });

  el("ctrl-scenario").addEventListener("change", (e) => {
    state.scenario = e.target.value;
    state.measured = {};
    refreshData();
  });

  el("ctrl-order").addEventListener("change", (e) => {
    state.order = e.target.value;
    state.measured = {};
    refreshData();
  });

  el("ctrl-viz-algo").addEventListener("change", (e) => {
    state.vizAlgo = e.target.value;
    refreshData();
  });

  el("viz-sample-mode").addEventListener("change", (e) => {
    state.vizMode = e.target.value;
    refreshData();
  });

  el("viz-speed").addEventListener("change", (e) => {
    state.vizSpeed = e.target.value;
  });

  el("btn-style-bars").addEventListener("click", () => {
    state.vizStyle = "bars";
    el("btn-style-bars").classList.add("active");
    el("btn-style-tiles").classList.remove("active");
    renderVisualizer();
  });

  el("btn-style-tiles").addEventListener("click", () => {
    state.vizStyle = "tiles";
    el("btn-style-tiles").classList.add("active");
    el("btn-style-bars").classList.remove("active");
    renderVisualizer();
  });

  el("btn-start-viz").addEventListener("click", toggleVisualization);
  el("btn-viz-toggle-inline").addEventListener("click", toggleVisualization);

  el("btn-reset-chart").addEventListener("click", () => {
    state.vizToken++;
    state.isVisualizing = false;
    syncVizButtons();
    state.measured = {};
    el("summary-line").textContent = "Iterative: Insertion Sort · Recursive: Merge Sort";
    refreshData();
  });

  el("btn-run-iter").addEventListener("click", () => runBatch("iterative"));
  el("btn-run-rec").addEventListener("click", () => runBatch("recursive"));
  el("btn-run-both").addEventListener("click", () => runBatch("both"));
  el("btn-preset-100-50k").addEventListener("click", () => {
    const p = "100, 500, 1000, 5000, 10000, 25000, 50000";
    el("ctrl-multi-sizes").value = p;
    updateSizesUI();
    runBatch("both", [100, 500, 1000, 5000, 10000, 25000, 50000]);
  });

  el("btn-download-png").addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "chart-" + state.scenario + "-case.png";
    link.href = el("perf-chart").toDataURL("image/png");
    link.click();
  });

  el("filter-search").addEventListener("input", (e) => {
    state.search = e.target.value;
    state.currentPage = 1;
    renderTable();
  });

  el("filter-category").addEventListener("change", (e) => {
    state.categoryFilter = e.target.value;
    state.currentPage = 1;
    renderTable();
  });

  el("page-size-select").addEventListener("change", (e) => {
    state.pageSize = e.target.value === "all" ? "all" : parseInt(e.target.value, 10);
    state.currentPage = 1;
    renderTable();
  });

  el("btn-prev-page").addEventListener("click", () => {
    if (state.currentPage > 1) {
      state.currentPage--;
      renderTable();
    }
  });

  el("btn-next-page").addEventListener("click", () => {
    state.currentPage++;
    renderTable();
  });

  el("btn-import-csv").addEventListener("click", () => el("csv-file-input").click());
  el("csv-file-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const errBox = el("csv-error-banner");
    errBox.classList.add("is-hidden");

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = parseSuperstoreCSV(String(ev.target.result || ""));
        if (parsed.length === 0) throw new Error("File CSV tidak memuat baris transaksi yang valid.");
        state.customData = parsed;
        state.customLabel = file.name;
        state.measured = {};
        el("ctrl-multi-sizes").value =
          parsed.length <= 100 ? String(parsed.length) :
          parsed.length <= 1000 ? "10, 100, " + parsed.length :
          "10, 100, 1000, " + parsed.length;
        updateSizesUI();
      } catch (err) {
        errBox.textContent = err.message || "Gagal membaca file CSV.";
        errBox.classList.remove("is-hidden");
      }
    };
    reader.readAsText(file);
  });

  el("btn-reset-data").addEventListener("click", () => {
    state.customData = null;
    state.customLabel = null;
    state.manualDraft = [];
    state.measured = {};
    el("csv-file-input").value = "";
    el("ctrl-multi-sizes").value = "10, 100, 1000, 5000";
    updateSizesUI();
  });

  el("btn-open-manual").addEventListener("click", () => {
    showModalError("");
    renderDraftTable();
    el("btn-apply-append").textContent = "Tambahkan ke Tabel Saat Ini (" + state.tableData.length.toLocaleString("id-ID") + ")";
    el("manual-modal").classList.remove("is-hidden");
  });

  el("btn-close-modal").addEventListener("click", () => el("manual-modal").classList.add("is-hidden"));
  el("btn-cancel-modal").addEventListener("click", () => el("manual-modal").classList.add("is-hidden"));

  el("tab-manual-form").addEventListener("click", () => {
    state.manualTab = "form";
    el("tab-manual-form").classList.add("active");
    el("tab-manual-batch").classList.remove("active");
    el("manual-single-form").classList.remove("is-hidden");
    el("manual-batch-box").classList.add("is-hidden");
  });

  el("tab-manual-batch").addEventListener("click", () => {
    state.manualTab = "batch";
    el("tab-manual-batch").classList.add("active");
    el("tab-manual-form").classList.remove("active");
    el("manual-batch-box").classList.remove("is-hidden");
    el("manual-single-form").classList.add("is-hidden");
  });

  el("manual-single-form").addEventListener("submit", (e) => {
    e.preventDefault();
    showModalError("");
    const sales = parseFloat(el("man-sales").value);
    if (Number.isNaN(sales) || sales < 0) {
      showModalError("Masukkan nilai Sales yang valid (angka >= 0).");
      return;
    }
    const subs = { "Technology": "Phones", "Office Supplies": "Binders", "Furniture": "Chairs" };
    const cat = el("man-cat").value;
    const discRaw = parseFloat(el("man-disc").value);
    const disc = Number.isNaN(discRaw) ? 0 : Math.min(1, Math.max(0, discRaw > 1 ? discRaw / 100 : discRaw));
    state.manualDraft.push({
      orderId: el("man-id").value.trim() || "MAN-" + (1001 + state.manualDraft.length),
      orderDate: new Date().toISOString().slice(0, 10),
      category: cat,
      subCategory: subs[cat] || "General",
      sales: Math.round(sales * 100) / 100,
      discount: disc
    });
    el("man-id").value = "";
    el("man-sales").value = "";
    renderDraftTable();
  });

  el("btn-parse-batch").addEventListener("click", () => {
    showModalError("");
    const parsed = parseBatchText(el("man-batch-text").value, 1001 + state.manualDraft.length);
    if (parsed.length === 0) {
      showModalError('Tidak ada angka Sales valid. Contoh: "450, 120, 890".');
      return;
    }
    state.manualDraft = state.manualDraft.concat(parsed);
    el("man-batch-text").value = "";
    renderDraftTable();
  });

  el("draft-tbody").addEventListener("click", (e) => {
    const idxAttr = e.target.getAttribute("data-del-idx");
    if (idxAttr !== null) {
      state.manualDraft.splice(parseInt(idxAttr, 10), 1);
      renderDraftTable();
    }
  });

  el("btn-clear-draft").addEventListener("click", () => {
    state.manualDraft = [];
    renderDraftTable();
  });

  el("btn-apply-append").addEventListener("click", () => applyManualData("append"));
  el("btn-apply-replace").addEventListener("click", () => applyManualData("replace"));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !el("manual-modal").classList.contains("is-hidden")) {
      el("manual-modal").classList.add("is-hidden");
    }
  });

  window.addEventListener("resize", renderRecordsAndChart);
  updateSizesUI();
})();
