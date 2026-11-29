// Build data/*.csv from the raw source files in archive/.
// Plain Node (18+), no dependencies. Deterministic: same archive in, same CSVs out.
//
//   archive/bts-itinerary-fares-national.json  BTS average domestic itinerary fare, national
//                                              average per quarter and full year (transtats)
//   archive/bts-aff-h77j-murt.csv              BTS average domestic market fare by quarter (data.bts.gov)
//   archive/bls-api-v1-YYYY-YYYY.json          BLS CPI-U airline fares (CUUR0000SETG01) and all items (CUUR0000SA0)
//
// The three sources measure different things and are kept in separate files; each keeps
// its own source's constant-dollar base. See archive/PROVENANCE.md.
//
// Run from the dataset root: node scripts/build.mjs

import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const csvLine = (a) => a.map((v) => (v === null || v === undefined ? "" : String(v))).join(",");
const write = (path, header, rows) => {
  writeFileSync(path, [header.join(","), ...rows.map(csvLine)].join("\n") + "\n");
  console.log(`wrote ${path}: ${rows.length} rows`);
};
const money = (s) => {
  if (!/^\d{1,3}(,\d{3})*\.\d{2}$|^\d+\.\d{2}$/.test(s)) throw new Error(`bad fare ${s}`);
  return s.replace(/,/g, "");
};

// --- 1. Itinerary fares ---------------------------------------------------------
{
  const j = JSON.parse(readFileSync("archive/bts-itinerary-fares-national.json", "utf8"));
    const byYear = new Map();
  for (const p of j.periods) {
    const label = p.form_quarter === 0 ? "annual" : `Q${p.form_quarter}`;
    if (!byYear.has(p.year)) byYear.set(p.year, {});
    if (p.national_average_fare === null) continue; // period not yet published
    const expect = p.form_quarter === 0 ? new RegExp(`^(Year-to-Date|YTD).*${p.year}|${p.year}.*(Year-to-Date|YTD)|^${p.year}$`, "i") : new RegExp(`Q${p.form_quarter}.*${p.year}`);
    if (!p.page_period || !expect.test(p.page_period)) throw new Error(`${p.year} ${label}: page shows "${p.page_period}"`);
    if (!p.base_quarter) throw new Error(`${p.year} ${label}: no base quarter`);
    byYear.get(p.year)[label] = p;
  }
  // Quarters are expressed in the dollars of the latest quarter ("Base Quarter: Q2-2026"),
  // full years in the dollars of the latest year ("Base Year: 2026"), as BTS labels them.
  const baseOf = (label) => {
    const set = new Set(j.periods.filter((p) => p.base_quarter && (label === "annual") === (p.form_quarter === 0)).map((p) => p.base_quarter));
    if (set.size !== 1) throw new Error(`${label}: bases ${[...set]}`);
    const b = [...set][0];
    let m;
    if ((m = b.match(/^Base Quarter: Q([1-4])-(\d{4})$/))) return `${m[2]}-Q${m[1]}`;
    if ((m = b.match(/^Base Year: (\d{4})$/))) return m[1];
    throw new Error(`unexpected base ${b}`);
  };
  const qBase = baseOf("Q"), yBase = baseOf("annual");
  const rows = [];
  for (const [year, ps] of [...byYear].sort((a, b) => a[0] - b[0])) {
    for (const label of ["Q1", "Q2", "Q3", "Q4", "annual"]) {
      const p = ps[label];
      if (!p) continue;
      // "annual" is the form's Year-to-Date view; keep it only for complete years (Q4 published).
      if (label === "annual" && !ps.Q4) continue;
      rows.push([year, label, money(p.national_average_fare), money(p.national_average_fare_inflation_adjusted), label === "annual" ? yBase : qBase]);
    }
  }
  write("data/itinerary-fares.csv", ["year", "period", "average_fare_usd", "average_fare_constant_usd", "constant_dollars_of"], rows);
}

// --- 2. Market fares ------------------------------------------------------------
{
  const lines = readFileSync("archive/bts-aff-h77j-murt.csv", "utf8").trim().split("\n");
  const head = JSON.parse(`[${lines[0]}]`);
  const want = ["year", "quarter", "average_market_fare_real", "market_passengers", "market_revenue_real", "market_passenger_miles_flown", "average_market_fare_constant", "market_revenue_constant", "average_market_yield_sm", "average_market_miles_flown", "year_quarter"];
  if (head.join() !== want.join()) throw new Error(`unexpected columns ${head}`);
  const recs = lines.slice(1).map((l) => Object.fromEntries(JSON.parse(`[${l}]`).map((v, i) => [head[i], v])));
  recs.sort((a, b) => a.year - b.year || a.quarter - b.quarter);
  // Constant dollars: the BTS story notes say current dollars times the BEA PCE price index,
  // in the latest quarter's dollars; check that the latest quarter's current = constant.
  const last = recs[recs.length - 1];
  if (last.market_revenue_real !== last.market_revenue_constant) throw new Error("latest quarter: current != constant revenue");
  const base = `${last.year}-Q${last.quarter}`;
  const rows = recs.map((r) => {
    for (const k of ["year", "quarter", "average_market_fare_real", "market_passengers", "market_revenue_real", "market_passenger_miles_flown", "average_market_fare_constant", "market_revenue_constant"])
      if (!/^\d+$/.test(r[k])) throw new Error(`${r.year} Q${r.quarter} ${k}: ${r[k]}`);
    const rev = Number(r.market_revenue_real), pax = Number(r.market_passengers), pm = Number(r.market_passenger_miles_flown);
    // The published average fare is revenue / passengers rounded to whole dollars; check it.
    if (Math.abs(rev / pax - Number(r.average_market_fare_real)) > 0.5000001) throw new Error(`${r.year} Q${r.quarter}: fare != revenue/passengers`);
    if (Math.abs(rev / pm - Number(r.average_market_yield_sm)) > 1e-9) throw new Error(`${r.year} Q${r.quarter}: yield != revenue/passenger-miles`);
    return [r.year, r.quarter, r.average_market_fare_real, r.average_market_fare_constant, base, r.market_passengers, r.market_revenue_real, r.market_revenue_constant, r.market_passenger_miles_flown,
      Number(r.average_market_yield_sm).toFixed(4), Number(r.average_market_miles_flown).toFixed(1)];
  });
  write("data/market-fares.csv", ["year", "quarter", "average_fare_usd", "average_fare_pce_air_deflated_usd", "deflated_dollars_of", "passengers", "revenue_usd", "revenue_pce_air_deflated_usd", "passenger_miles", "yield_usd_per_passenger_mile", "average_miles_flown"], rows);
}

// --- 3. CPI ---------------------------------------------------------------------
{
  const AIR = "CUUR0000SETG01", ALL = "CUUR0000SA0";
  const vals = { [AIR]: new Map(), [ALL]: new Map() };
  const notes = new Map();
  const files = readdirSync("archive").filter((f) => /^bls-api-v1-\d{4}-\d{4}\.json$/.test(f)).sort();
  for (const f of files) {
    const j = JSON.parse(readFileSync(`archive/${f}`, "utf8"));
    if (j.status !== "REQUEST_SUCCEEDED") throw new Error(`${f}: ${j.status}`);
    for (const s of j.Results.series) {
      const m = vals[s.seriesID];
      if (!m) throw new Error(`${f}: unexpected series ${s.seriesID}`);
      for (const r of s.data) {
        if (r.period === "M13") continue;
        if (!/^M(0[1-9]|1[0-2])$/.test(r.period)) throw new Error(`${f} ${s.seriesID}: period ${r.period}`);
        const key = `${r.year}-${r.period.slice(1)}`;
        if (m.has(key)) throw new Error(`${s.seriesID} ${key}: duplicate`);
        const texts = (r.footnotes || []).map((x) => x && x.text).filter(Boolean);
        if (r.value === "-" || r.value === "") {
          m.set(key, null);
          for (const t of texts) notes.set(key, t);
        } else {
          if (!/^\d+(\.\d+)?$/.test(r.value)) throw new Error(`${s.seriesID} ${key}: ${r.value}`);
          m.set(key, r.value);
        }
      }
    }
  }
  const keys = [...new Set([...vals[AIR].keys(), ...vals[ALL].keys()])].sort();
  const firstAir = keys.find((k) => vals[AIR].get(k));
  const rows = [];
  for (const k of keys) {
    if (k < firstAir) continue;
    // Before monthly pricing began, BLS published the airline fares index only for some
    // months (semiannually, then quarterly); those months are listed, the others are not.
    if (!vals[AIR].has(k)) { if (k >= "1990-01") throw new Error(`${k}: no airline fares observation`); continue; }
    const a = vals[AIR].get(k) ?? null, c = vals[ALL].get(k) ?? null;
    if ((a === null || c === null) && !notes.has(k)) throw new Error(`${k}: missing value with no BLS footnote`);
    const rel = a !== null && c !== null ? (100 * Number(a) / Number(c)).toFixed(2) : null;
    const note = notes.get(k) ?? "";
    rows.push([`${k}-01`, a, c, rel, note.includes(",") ? `"${note}"` : note]);
  }
  write("data/cpi-airline-fares.csv", ["date", "cpi_airline_fares", "cpi_all_items", "airline_fares_relative_to_all_items", "note"], rows);
}
