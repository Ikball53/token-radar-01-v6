// Launch Radar v6 — dashboard logic. Reads window.RADAR_DATA (written by
// main.ts beside this page) and renders the board, filters and detail view.
(function () {
  const D = window.RADAR_DATA;
  const M = D.meta;
  const rows = D.rows;
  const $ = (id) => document.getElementById(id);
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const pct = (n) => (n === null || n === undefined ? "—" : (n > 0 ? "+" : "") + n.toFixed(1) + "%");

  // ---- header stats
  $("stats").innerHTML = [
    [M.protocols, "protocols ranked"],
    [M.watchlist_covered + "/" + M.watchlist, "watchlist covered"],
    [M.pre_token, "record no token"],
    [M.model.peers, "peer protocols fitted"],
    ["R² " + M.model.in_sample_r2, "model fit (log mcap)"],
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");

  // ---- integrity strip: facts computed by main.ts from the snapshot itself
  const integ = [
    ["Snapshot", M.protocols + " protocols, sha " + M.input_sha256.slice(0, 10) + "…"],
    ["Watchlist", M.watchlist_covered + " of " + M.watchlist + " covered"],
    ["Duplicates", M.duplicates + " duplicate slugs"],
    ["Missing 7d", M.missing_change_7d + " rows"],
    ["Missing listed date", M.missing_listed_at + " rows (median age used)"],
    ["Rows", M.rows + " board rows"],
  ];
  $("integrity").innerHTML = integ.map(([k, v]) => `<span class="chip">${k}: <b>${v}</b></span>`).join("");

  // ---- model audit table
  const auditRows = M.model.audit.map((a) => `<tr><td>${a.term}</td><td>${a.dR2a > 0 ? "+" : ""}${a.dR2a.toFixed(4)}</td><td>${a.dR2b > 0 ? "+" : ""}${a.dR2b.toFixed(4)}</td><td class="${a.kept ? "kept" : "dropped"}">${a.kept ? "KEPT" : "dropped"}</td></tr>`).join("");
  $("auditTable").innerHTML = `<thead><tr><th>Term</th><th>ΔR² fold A</th><th>ΔR² fold B</th><th>Verdict</th></tr></thead><tbody>${auditRows}</tbody>`;
  $("modelLine").textContent = "Final model: log market cap ~ " + M.model.terms_fitted.join(" + ") +
    " on " + M.model.peers + " peers, in-sample R² " + M.model.in_sample_r2 +
    ". Base term log TVL is always in; every other term passed both held-out folds.";

  // ---- filter option lists
  const cats = [...new Set(rows.map((r) => r.category).filter(Boolean))].sort();
  $("fCat").innerHTML += cats.map((c) => `<option>${c}</option>`).join("");
  const chains = [...new Set(rows.flatMap((r) => r.chains))].sort();
  $("fChain").innerHTML += chains.map((c) => `<option>${c}</option>`).join("");
  $("method").textContent = M.method;
  $("asof").textContent = M.as_of;

  // ---- table
  let current = [];
  function visible() {
    const q = $("q").value.trim().toLowerCase();
    const st = $("fStatus").value, cat = $("fCat").value, ch = $("fChain").value;
    let list = rows.filter((r) => {
      if (st === "pre-token" && r.status !== "pre-token") return false;
      if (st === "watchlist" && !r.watchlist) return false;
      if (st === "token-trades" && r.status !== "token-trades") return false;
      if (st === "farm" && r.farm_verdict !== "Farm") return false;
      if (cat && r.category !== cat) return false;
      if (ch && !r.chains.includes(ch)) return false;
      if (q && !(r.name.toLowerCase().includes(q) || r.slug.includes(q))) return false;
      return true;
    });
    const s = $("fSort").value;
    const key = { value: "implied_value_usd", tvl: "tvl_usd", growth: "change_7d", odds: "token_odds", net: "net_per_hour_usd", age: "age_days" }[s];
    list = [...list].sort((a, b) => (b[key] ?? -999) - (a[key] ?? -999));
    return list;
  }
  function verdictCls(v) { return v === "Farm" ? "farm" : v === "Watch" ? "watchv" : "skip"; }
  function render() {
    current = visible();
    $("count").textContent = current.length + " of " + rows.length + " protocols";
    $("rows").innerHTML = current.map((r) => {
      const g = r.change_7d;
      return `<tr data-slug="${r.slug}">
        <td>${r.rank}</td>
        <td><span class="name">${r.name}</span> <span class="slug">${r.slug}</span>${r.watchlist ? ' <span class="tag">watchlist</span>' : ""}</td>
        <td>${r.category || "—"}</td><td>${r.chains.slice(0, 2).join(", ")}</td>
        <td>${money(r.tvl_usd)}</td>
        <td class="${g === null ? "" : g >= 0 ? "pos" : "neg"}">${pct(g)}</td>
        <td>${r.age_days}d</td>
        <td>${r.status === "pre-token" ? (r.token_odds * 100).toFixed(0) + "%" : "—"}</td>
        <td>${money(r.implied_value_usd)}</td>
        <td>${r.status === "pre-token" ? "$" + r.net_per_hour_usd.toFixed(2) : "—"}</td>
        <td class="${verdictCls(r.farm_verdict)}">${r.farm_verdict}</td></tr>`;
    }).join("");
  }
  function showDetail(slug) {
    const r = rows.find((x) => x.slug === slug);
    if (!r) return;
    const tb = r.term_breakdown;
    const terms = Object.entries(tb).map(([k, v]) => `${k}: ${v > 0 ? "+" : ""}${v}`).join(" · ");
    $("detail").innerHTML = `<h3>${r.name} <span class="slug">${r.slug}</span></h3>
      <div><span class="tag">${r.status}</span>${r.watchlist ? '<span class="tag">watchlist</span>' : ""}<span class="tag">${r.category || "uncategorised"}</span><span class="tag">rank #${r.rank}</span></div>
      <div class="grid">
        <div>Implied value <b>${money(r.implied_value_usd)}</b></div>
        <div>TVL <b>${money(r.tvl_usd)}</b></div>
        <div>7-day change <b>${pct(r.change_7d)}</b></div>
        <div>Age, no token <b>${r.age_days} days</b></div>
        <div>Token odds (peers) <b>${r.status === "pre-token" ? (r.token_odds * 100).toFixed(1) + "%" : "—"}</b></div>
        <div>Model prediction <b>${money(r.predicted_mcap_usd)}</b></div>
        <div>Farm cost, 26 wks <b>$${r.farm_cost_usd.toFixed(2)}</b></div>
        <div>Net per hour <b>$${r.net_per_hour_usd.toFixed(2)} (${r.farm_verdict})</b></div>
      </div>
      <p class="note">Value breakdown (log points): ${terms}. Intercept ${M.model.coefficients.intercept}.</p>
      <h4>Farm plan — ${r.farm_hours_total} hours over 26 weeks</h4>
      <ol>${r.farm_steps.map((s) => `<li>${s}</li>`).join("")}</ol>`;
    document.querySelectorAll(".board tbody tr").forEach((tr) => tr.classList.toggle("sel", tr.dataset.slug === slug));
    $("detailPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  $("rows").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-slug]");
    if (tr) { location.hash = "#/detail/" + tr.dataset.slug; showDetail(tr.dataset.slug); }
  });
  ["q", "fStatus", "fCat", "fChain", "fSort"].forEach((id) => $(id).addEventListener("input", render));

  // ---- hash routing for deep links and screenshots
  function route() {
    const h = location.hash || "";
    const dm = h.match(/^#\/detail\/(.+)$/);
    if (dm) { render(); showDetail(decodeURIComponent(dm[1])); return; }
    const fm = h.match(/^#\/filter\/(.+)$/);
    if (fm) {
      const preset = decodeURIComponent(fm[1]);
      if (preset === "pre-token") $("fStatus").value = "pre-token";
      if (preset === "watchlist") $("fStatus").value = "watchlist";
      if (preset === "farm") $("fStatus").value = "farm";
    }
    render();
  }
  window.addEventListener("hashchange", route);
  route();
})();
