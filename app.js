// QStreak demo app (static)
// Replace DEMO data with real endpoints later.

const $ = (id) => document.getElementById(id);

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
    ],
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
    ],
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
    ],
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
    flip: "Loss → Profit (recent)",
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
    flip: "Profit → Loss (recent)",
  },
];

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

  // view filter
  if(state.view === "flips"){
    rows = rows.filter(r => !!r.flip);
  } else if(state.view === "watch"){
    rows = rows.filter(r => state.watch.has(r.ticker));
  } else {
    // streaks view = sort by streak desc
    rows.sort((a,b) => (b.streak||0) - (a.streak||0));
  }

  // search filter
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

  // bind events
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
  const r = DEMO.find(x => x.ticker === ticker);
  state.selected = r;

  // Hero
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
  `;

  // Quarters
  $("qRow").innerHTML = r.quarters.map(([label, val, pl]) => `
    <div class="q">
      <div class="label">${label}</div>
      <div class="val">${val >= 0 ? "$" + val.toFixed(1) + "B" : "-$" + Math.abs(val).toFixed(1) + "B"}</div>
      <div class="pill">${pl === "P" ? "PROFIT" : "LOSS"}</div>
    </div>
  `).join("");

  const watched = state.watch.has(r.ticker);
  $("detailWatchBtn").setAttribute("aria-pressed", watched ? "true":"false");
  $("detailWatchBtn").textContent = watched ? "★" : "☆";

  // Switch pages
  $("page-list").classList.remove("active");
  $("page-detail").classList.add("active");
  window.scrollTo({ top: 0, behavior: "instant" });
}

$("backBtn").onclick = () => {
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

renderList();
