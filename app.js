// Demo dataset (fake numbers to show UI only)
const DEMO = [
  {
    ticker: "AAPL",
    name: "Apple",
    exchange: "NASDAQ",
    streak: 20,
    last20: { p: 20, l: 0 },
    quarters: [
      ["2025 Q3", 23.6, "P"], ["2025 Q2", 21.4, "P"], ["2025 Q1", 33.9, "P"],
      ["2024 Q4", 22.9, "P"], ["2024 Q3", 19.9, "P"], ["2024 Q2", 20.7, "P"],
      ["2024 Q1", 33.1, "P"], ["2023 Q4", 23.0, "P"], ["2023 Q3", 19.9, "P"],
      ["2023 Q2", 24.2, "P"], ["2023 Q1", 30.0, "P"], ["2022 Q4", 20.7, "P"],
    ]
  },
  {
    ticker: "NVDA",
    name: "NVIDIA",
    exchange: "NASDAQ",
    streak: 9,
    last20: { p: 16, l: 4 },
    quarters: [
      ["2025 Q3", 18.2, "P"], ["2025 Q2", 16.4, "P"], ["2025 Q1", 14.9, "P"],
      ["2024 Q4", 12.3, "P"], ["2024 Q3", 10.0, "P"], ["2024 Q2", 7.8, "P"],
      ["2024 Q1", 6.1, "P"], ["2023 Q4", 4.9, "P"], ["2023 Q3", 4.3, "P"],
      ["2023 Q2", -0.1, "L"], ["2023 Q1", 1.4, "P"], ["2022 Q4", 1.2, "P"],
    ]
  },
  {
    ticker: "AMZN",
    name: "Amazon",
    exchange: "NASDAQ",
    streak: 6,
    last20: { p: 14, l: 6 },
    quarters: [
      ["2025 Q3", 11.1, "P"], ["2025 Q2", 9.9, "P"], ["2025 Q1", 10.5, "P"],
      ["2024 Q4", 10.6, "P"], ["2024 Q3", 9.2, "P"], ["2024 Q2", 7.8, "P"],
      ["2024 Q1", 3.2, "P"], ["2023 Q4", 0.3, "P"], ["2023 Q3", -0.2, "L"],
      ["2023 Q2", 0.4, "P"], ["2023 Q1", -2.7, "L"], ["2022 Q4", -0.3, "L"],
    ]
  },
  {
    ticker: "TSLA",
    name: "Tesla",
    exchange: "NASDAQ",
    streak: 2,
    last20: { p: 11, l: 9 },
    quarters: [
      ["2025 Q3", 0.9, "P"], ["2025 Q2", 1.1, "P"], ["2025 Q1", -0.2, "L"],
      ["2024 Q4", 0.8, "P"], ["2024 Q3", 1.2, "P"], ["2024 Q2", -0.1, "L"],
      ["2024 Q1", 0.6, "P"], ["2023 Q4", 2.0, "P"], ["2023 Q3", 1.9, "P"],
      ["2023 Q2", 2.7, "P"], ["2023 Q1", 2.5, "P"], ["2022 Q4", 3.7, "P"],
    ],
    flip: "Loss → Profit (recent)"
  },
  {
    ticker: "INTC",
    name: "Intel",
    exchange: "NASDAQ",
    streak: 0,
    last20: { p: 9, l: 11 },
    quarters: [
      ["2025 Q3", -0.5, "L"], ["2025 Q2", -1.1, "L"], ["2025 Q1", -0.3, "L"],
      ["2024 Q4", -0.2, "L"], ["2024 Q3", 0.1, "P"], ["2024 Q2", -0.8, "L"],
      ["2024 Q1", -0.4, "L"], ["2023 Q4", 0.5, "P"], ["2023 Q3", 0.3, "P"],
      ["2023 Q2", -0.6, "L"], ["2023 Q1", -2.8, "L"], ["2022 Q4", -0.7, "L"],
    ],
    flip: "Profit → Loss (recent)"
  }
];

const $ = (id) => document.getElementById(id);

const state = {
  view: "streaks", // streaks | flips | watch
  query: "",
  selected: null,
  watch: new Set(JSON.parse(localStorage.getItem("qstreak_watch") || "[]")),
};

function saveWatch(){
  localStorage.setItem("qstreak_watch", JSON.stringify([...state.watch]));
}

function setView(v){
  state.view = v;
  $("tab-streaks").setAttribute("aria-pressed", v === "streaks");
  $("tab-flips").setAttribute("aria-pressed", v === "flips");
  $("tab-watch").setAttribute("aria-pressed", v === "watch");
  renderList();
}

function filtered(){
  const q = state.query.trim().toLowerCase();
  let rows = DEMO.slice();

  if(state.view === "flips"){
    rows = rows.filter(r => !!r.flip);
  } else if(state.view === "watch"){
    rows = rows.filter(r => state.watch.has(r.ticker));
  } else {
    rows.sort((a,b) => (b.streak||0) - (a.streak||0));
  }

  if(q){
    rows = rows.filter(r =>
      r.ticker.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q)
    );
  }
  return rows;
}

function cardHTML(r){
  const watched = state.watch.has(r.ticker);
  const headline = (state.view === "flips" && r.flip)
    ? r.flip
    : `Profit streak: ${r.streak}Q`;

  const sub = `Last 20Q: ${r.last20.p} profit • ${r.last20.l} loss`;

  return `
    <div class="card">
      <button class="cardBtn" type="button" aria-label="Open ${r.ticker}" data-open="${r.ticker}">
        <div class="left">
          <div class="row1">
            <div class="ticker">${r.ticker}</div>
            <div class="chip muted">${r.exchange}</div>
          </div>
          <div class="name">${r.name}</div>
          <div class="bigMetric">${headline}</div>
          <div class="subMetric">${sub}</div>
          <div class="chips">
            <span class="chip">Tap for last 12Q</span>
            <span class="chip muted">Alerts</span>
          </div>
        </div>
      </button>

      <button class="watch" type="button"
        aria-pressed="${watched ? "true":"false"}"
        title="Watch ${r.ticker}"
        data-watch="${r.ticker}">
        ${watched ? "★" : "☆"}
      </button>
    </div>
  `;
}

function renderList(){
  const rows = filtered();

  $("listTitle").textContent =
    state.view === "streaks" ? "Top profit streaks"
    : state.view === "flips" ? "Recent flips"
    : "Your watchlist";

  $("list").innerHTML = rows.length
    ? rows.map(cardHTML).join("")
    : `<div class="note">No matches. Try a different search.</div>`;

  document.querySelectorAll("[data-watch]").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const t = btn.getAttribute("data-watch");
      if(state.watch.has(t)) state.watch.delete(t);
      else state.watch.add(t);
      saveWatch();
      renderList();
    };
  });

  document.querySelectorAll("[data-open]").forEach(btn => {
    btn.onclick = () => openDetail(btn.getAttribute("data-open"));
  });
}

function openDetail(ticker){
  closeQuarterGlance();

  const r = DEMO.find(x => x.ticker === ticker);
  state.selected = r;

  $("hero").innerHTML = `
    <div class="heroTitle">
      <div>
        <div class="t">${r.ticker} • ${r.name}</div>
        <div class="n">${r.exchange} • GAAP Net Income (demo)</div>
      </div>
      <div class="chip">${r.last20.p}/${r.last20.l} (20Q)</div>
    </div>
    <div class="heroNumber">${r.streak}Q</div>
    <div class="heroHint">Current profit streak (quarters in a row)</div>

    <div class="heroActions">
      <button class="miniBtn" id="glanceBtn" type="button">Quarter Glance →</button>
    </div>
  `;

  $("qRow").innerHTML = r.quarters.map(([label, val, pl], idx) => `
    <button class="q" type="button" data-qidx="${idx}" aria-label="Quarter glance for ${label}">
      <div class="label">${label}</div>
      <div class="val">${val >= 0 ? "$" + val.toFixed(1) + "B" : "-$" + Math.abs(val).toFixed(1) + "B"}</div>
      <div class="pill">${pl === "P" ? "PROFIT" : "LOSS"}</div>
    </button>
  `).join("");

  const glanceBtn = $("glanceBtn");
  if(glanceBtn) glanceBtn.onclick = () => openQuarterGlance(0);

  $("qRow").querySelectorAll("[data-qidx]").forEach(el => {
    el.onclick = () => openQuarterGlance(Number(el.dataset.qidx));
  });

  const watched = state.watch.has(r.ticker);
  $("detailWatchBtn").setAttribute("aria-pressed", watched ? "true":"false");
  $("detailWatchBtn").textContent = watched ? "★" : "☆";

  $("page-list").classList.remove("active");
  $("page-detail").classList.add("active");
  window.scrollTo({ top: 0, behavior: "instant" });
}

$("backBtn").onclick = () => {
  closeQuarterGlance();
  $("page-detail").classList.remove("active");
  $("page-list").classList.add("active");
  state.selected = null;
};

$("detailWatchBtn").onclick = () => {
  if(!state.selected) return;
  const t = state.selected.ticker;
  if(state.watch.has(t)) state.watch.delete(t);
  else state.watch.add(t);
  saveWatch();
  const watched = state.watch.has(t);
  $("detailWatchBtn").setAttribute("aria-pressed", watched ? "true":"false");
  $("detailWatchBtn").textContent = watched ? "★" : "☆";
  renderList();
};

$("alertBtn").onclick = () => {
  alert("Demo: This would create an alert: notify when profit/loss flips (or streak breaks).");
};
$("shareBtn").onclick = () => {
  alert("Demo: This would share a link to the company streak page.");
};

$("search").addEventListener("input", (e) => {
  state.query = e.target.value;
  renderList();
});

$("tab-streaks").onclick = () => setView("streaks");
$("tab-flips").onclick = () => setView("flips");
$("tab-watch").onclick = () => setView("watch");

// ---------------------------
// Quarter Glance (Bottom Sheet)
// ---------------------------
const glanceUI = {
  overlay: $("glanceOverlay"),
  sheet: $("glanceSheet"),
  handle: $("glanceHandle"),
  close: $("glanceClose"),
  title: $("glanceTitle"),
  pill: $("glancePill"),
  meta: $("glanceMeta"),
  body: $("glanceBody"),
  isOpen: false,
  lastFocused: null,
};

function initQuarterGlance(){
  if(!glanceUI.overlay) return;

  glanceUI.close.onclick = closeQuarterGlance;

  glanceUI.overlay.addEventListener("click", (e) => {
    if(e.target === glanceUI.overlay) closeQuarterGlance();
  });

  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape" && glanceUI.isOpen) closeQuarterGlance();
  });

  // Drag down on handle to close (simple “dumb thumb” gesture)
  let startY = null;
  glanceUI.handle.addEventListener("touchstart", (e) => {
    startY = e.touches[0].clientY;
  }, { passive: true });

  glanceUI.handle.addEventListener("touchmove", (e) => {
    if(startY == null) return;
    const dy = e.touches[0].clientY - startY;
    if(dy > 70){
      startY = null;
      closeQuarterGlance();
    }
  }, { passive: true });

  glanceUI.handle.addEventListener("touchend", () => { startY = null; }, { passive: true });
}

function setGlanceOpen(open){
  glanceUI.isOpen = open;
  glanceUI.overlay.classList.toggle("active", open);
  glanceUI.overlay.setAttribute("aria-hidden", open ? "false" : "true");
  document.body.classList.toggle("noScroll", open);

  if(open){
    glanceUI.lastFocused = document.activeElement;
    glanceUI.close.focus();
  } else if(glanceUI.lastFocused && glanceUI.lastFocused.focus){
    glanceUI.lastFocused.focus();
  }
}

function closeQuarterGlance(){
  if(!glanceUI.isOpen) return;
  setGlanceOpen(false);
}

function openQuarterGlance(qidx){
  if(!state.selected) return;
  const r = state.selected;
  const q = r.quarters[qidx];
  if(!q) return;

  const data = buildGlanceData(r, qidx);

  glanceUI.title.textContent = `${r.ticker} • ${data.period}`;
  glanceUI.pill.textContent = data.pl === "P" ? "PROFIT" : "LOSS";
  glanceUI.pill.className = `sheetPill ${data.pl === "P" ? "profit" : "loss"}`;
  glanceUI.meta.textContent = "GAAP Net Income • Revenue/OCF/Macro are demo placeholders";

  glanceUI.body.innerHTML = renderGlanceBodyHTML(data);

  setGlanceOpen(true);
}

function renderGlanceBodyHTML(d){
  return `
    <div class="sheetSectionTitle">Key numbers</div>
    <div class="metricGrid">
      <div class="metricCard">
        <div class="metricLabel">Net income (GAAP)</div>
        <div class="metricValue">${formatBillions(d.netIncomeB)}</div>
        <div class="metricSub">${d.netIncomeYoy == null ? "YoY: —" : `YoY: ${formatPct(d.netIncomeYoy)}`}</div>
      </div>

      <div class="metricCard">
        <div class="metricLabel">Revenue (demo)</div>
        <div class="metricValue">${formatBillions(d.revenueB)}</div>
        <div class="metricSub">${d.revenueYoy == null ? "YoY: —" : `YoY: ${formatPct(d.revenueYoy)}`}</div>
      </div>

      <div class="metricCard">
        <div class="metricLabel">Operating cash flow (demo)</div>
        <div class="metricValue">${formatBillions(d.ocfB)}</div>
        <div class="metricSub">${d.ocfYoy == null ? "YoY: —" : `YoY: ${formatPct(d.ocfYoy)}`}</div>
      </div>
    </div>

    <div class="sheetSectionTitle">Macro snapshot (demo)</div>
    <div class="metricCard">
      <div class="macroRow">
        <div class="metricLabel">Fed Funds avg</div>
        <div class="metricSub">${d.macro.fed.toFixed(2)}%</div>
      </div>
      <div class="macroRow">
        <div class="metricLabel">CPI YoY</div>
        <div class="metricSub">${d.macro.cpi.toFixed(1)}%</div>
      </div>
      <div class="macroRow">
        <div class="metricLabel">Unemployment avg</div>
        <div class="metricSub">${d.macro.unrate.toFixed(1)}%</div>
      </div>
    </div>

    <div class="sheetSectionTitle">Source</div>
    <a class="metricCard filingLink" href="${d.secUrl}" target="_blank" rel="noopener">
      <div class="metricLabel">SEC filing</div>
      <div class="metricValue">Open search →</div>
      <div class="metricSub">Demo link until we wire exact 10‑Q URLs</div>
    </a>

    <div class="sheetSectionTitle">AI (Upsell)</div>
    <div class="metricCard">
      <div class="metricLabel">10‑Q Glance 🔒</div>
      <div class="metricSub" style="margin-top:8px;">
        • 3 drivers (what changed)<br/>
        • 1 risk<br/>
        • 1 “watch next quarter”
      </div>
      <button class="primary unlockBtn" type="button" onclick="alert('Demo: this would be Pro+');">Unlock Pro+</button>
    </div>
  `;
}

function formatBillions(v){
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  return `${sign}$${abs.toFixed(1)}B`;
}

function formatPct(p){
  const sign = p > 0 ? "+" : "";
  return `${sign}${Math.round(p * 100)}%`;
}

function pctChange(curr, prev){
  if(prev == null || prev === 0) return null;
  return (curr - prev) / Math.abs(prev);
}

function seedFromTicker(t){
  let s = 0;
  for(let i=0;i<t.length;i++) s = (s * 31 + t.charCodeAt(i)) % 1000;
  return s / 1000;
}

function macroForYear(year){
  if(year >= 2025) return { fed: 5.33, cpi: 3.1, unrate: 4.0 };
  if(year === 2024) return { fed: 5.35, cpi: 3.4, unrate: 4.0 };
  if(year === 2023) return { fed: 5.05, cpi: 4.1, unrate: 3.6 };
  return { fed: 3.10, cpi: 6.5, unrate: 3.7 };
}

function buildGlanceData(company, idx){
  const [period, netIncomeB, pl] = company.quarters[idx];

  // deterministic demo revenue + OCF based on ticker + net income
  const seed = seedFromTicker(company.ticker);
  const baseRevenue = 20 + seed * 70;     // 20..90
  const revenueB = baseRevenue + Math.abs(netIncomeB) * 1.6;

  const ocfB = (pl === "P")
    ? (netIncomeB * 1.15 + 4)
    : (Math.max(0, (Math.abs(netIncomeB) * 0.6)) + 2);

  // YoY compares to same quarter last year (idx+4 because newest first)
  const lastYear = company.quarters[idx + 4];
  const lastYearNet = lastYear ? lastYear[1] : null;

  const lastYearRevenue = lastYearNet == null ? null : (baseRevenue + Math.abs(lastYearNet) * 1.6);
  const lastYearOcf = lastYearNet == null ? null : (
    lastYearNet >= 0 ? (lastYearNet * 1.15 + 4) : (Math.max(0, (Math.abs(lastYearNet) * 0.6)) + 2)
  );

  const year = Number(period.slice(0,4));
  const macro = macroForYear(year);

  return {
    period,
    pl,
    netIncomeB,
    revenueB,
    ocfB,
    netIncomeYoy: pctChange(netIncomeB, lastYearNet),
    revenueYoy: pctChange(revenueB, lastYearRevenue),
    ocfYoy: pctChange(ocfB, lastYearOcf),
    macro,
    secUrl: `https://www.sec.gov/edgar/search/#/q=${encodeURIComponent(company.ticker)}`,
  };
}

initQuarterGlance();
renderList();

