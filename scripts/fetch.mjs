// Download the sources this dataset is built from into archive/.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// 1. BTS "AFF - Average Air Fare by Quarter" (data.bts.gov dataset h77j-murt):
//    average domestic *market* fare, passengers, revenue, passenger-miles, yield.
//    Saved unchanged as CSV from the Socrata API, plus the dataset's metadata JSON
//    (which states the licence).
// 2. BTS "Average Domestic Airline Itinerary Fares" (transtats.bts.gov/AverageFare/):
//    average domestic *itinerary* fare, national average, by quarter and full year.
//    The page shows one period at a time, chosen with an ordinary form (year +
//    quarter). We submit the form once per period, as a browser would, and keep the
//    national-average row, the inflation-adjustment base quarter and the source note
//    from each response (archive/bts-itinerary-fares-national.json), plus the sha256
//    of every full response and one full page as a sample.
// 3. BLS CPI-U (Public Data API v1, keyless): airline fares (CUUR0000SETG01) and
//    all items (CUUR0000SA0), US city average, not seasonally adjusted, 1982-84=100.
//    v1 serves at most 10 years per request; each raw JSON response is saved as is.
//
// Every request sends the DataHub refresh User-Agent below.

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const out = { retrieved: new Date().toISOString(), userAgent: UA, files: [] };

async function get(url, opts = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(90000), ...opts, headers: { "User-Agent": UA, ...(opts.headers || {}) } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return { res, buf: Buffer.from(await res.arrayBuffer()) };
}
function save(name, buf, extra = {}) {
  writeFileSync(join(ARCHIVE, name), buf);
  const rec = { name, bytes: buf.length, sha256: sha(buf), ...extra };
  out.files.push(rec);
  console.log(`${name}  ${buf.length} bytes  sha256 ${rec.sha256}`);
}

// --- 1. BTS market fares (Socrata) ---------------------------------------------
{
  const meta = "https://data.bts.gov/api/views/h77j-murt.json";
  save("bts-aff-h77j-murt-metadata.json", (await get(meta)).buf, { url: meta });
  const url = "https://data.bts.gov/resource/h77j-murt.csv?$limit=50000&$order=year,quarter";
  save("bts-aff-h77j-murt.csv", (await get(url)).buf, { url });
  // The BTS "Air Fares" data story that presents this dataset: its notes define the
  // market fare and name the deflator used for constant dollars (BEA PCE price index).
  const story = "https://data.bts.gov/stories/s/gsyp-spgc";
  save("bts-air-fares-story-gsyp-spgc.html", (await get(story)).buf, { url: story });
}

// --- 2. BTS itinerary fares (transtats form, one period per request) -----------
{
  const URL = "https://www.transtats.bts.gov/AverageFare/";
  const cookies = new Map();
  const keepCookies = (res) => {
    for (const c of res.headers.getSetCookie?.() ?? []) {
      const [kv] = c.split(";");
      const i = kv.indexOf("=");
      cookies.set(kv.slice(0, i).trim(), kv.slice(i + 1).trim());
    }
  };
  const cookieHeader = () => [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
  const hidden = (html) => {
    const f = {};
    for (const n of ["__VIEWSTATE", "__VIEWSTATEGENERATOR", "__VIEWSTATEENCRYPTED", "__EVENTVALIDATION"]) {
      const m = html.match(new RegExp(`name="${n}" id="${n}" value="([^"]*)"`));
      if (!m) throw new Error(`transtats: no ${n} in page`);
      f[n] = m[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    }
    return f;
  };
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ");

  const first = await get(URL);
  keepCookies(first.res);
  let page = first.buf.toString("utf8");
  const years = [...page.matchAll(/<option(?: selected="selected")? value="(\d{4})">/g)].map((m) => Number(m[1]));
  if (!years.length || years[0] !== 1993) throw new Error(`transtats: unexpected year list ${years}`);

  const periods = [];
  const responses = [];
  for (const year of years) {
    for (const quarter of [1, 2, 3, 4, 0]) { // 0 = "Year-to-Date" on the form
      const form = { ...hidden(page), dlstQuarter: String(quarter), dlstYear: String(year), btnSubmit: "Submit" };
      const { res, buf } = await get(URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookieHeader(), Referer: URL },
        body: new URLSearchParams(form).toString(),
      });
      keepCookies(res);
      const html = buf.toString("utf8");
      const t = text(html);
      const heading = t.match(/Average Domestic Airline Itinerary Fares By Origin City for (.+?) Ranked by/);
      const nat = t.match(/National Average ([\d,.]+) ([\d,.]+)/);
      const base = t.match(/Inflation Adjusted Average Fare \(\$\) \((Base (?:Quarter|Year): [^)]+)\)/);
      const note = t.match(/Source: (Bureau of Transportation Statistics, Airline Origin & Destination Survey.+?)(?= Itinerary Fare:)/);
      const rec = {
        year, form_quarter: quarter, page_period: heading ? heading[1] : null,
        national_average_fare: nat ? nat[1] : null, national_average_fare_inflation_adjusted: nat ? nat[2] : null,
        base_quarter: base ? base[1] : null, source_note: note ? note[1] : null,
        response_bytes: buf.length, response_sha256: sha(buf),
      };
      periods.push(rec);
      console.log(`${year} q${quarter}: ${rec.page_period} ${rec.national_average_fare} ${rec.national_average_fare_inflation_adjusted} (base ${rec.base_quarter})`);
      if (year === 2025 && quarter === 0) save("bts-itinerary-fares-2025-year-sample.html", buf, { url: URL, form: { dlstQuarter: "0", dlstYear: "2025" } });
      if (html.includes("__VIEWSTATE")) page = html; // carry the latest form state forward
      await sleep(1000);
    }
  }
  const j = { source: URL, method: "One form submission per period (dlstYear, dlstQuarter; quarter 0 = Year-to-Date); national-average row extracted.", periods };
  save("bts-itinerary-fares-national.json", Buffer.from(JSON.stringify(j, null, 2) + "\n"), { url: URL });
  // The landing page, for the definitions and source note.
  save("bts-itinerary-fares-landing.html", first.buf, { url: URL });
}

// --- 3. BLS CPI-U (API v1) -----------------------------------------------------
{
  const API = "https://api.bls.gov/publicAPI/v1/timeseries/data/";
  const SERIES = ["CUUR0000SETG01", "CUUR0000SA0"];
  const WINDOWS = [[1963, 1972], [1973, 1982], [1983, 1992], [1993, 2002], [2003, 2012], [2013, 2022], [2023, 2026]];
  for (const [start, end] of WINDOWS) {
    const body = { seriesid: SERIES, startyear: String(start), endyear: String(end) };
    const { buf } = await get(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = JSON.parse(buf.toString("utf8"));
    if (json.status !== "REQUEST_SUCCEEDED") throw new Error(`BLS ${start}-${end}: ${json.status} ${JSON.stringify(json.message)}`);
    save(`bls-api-v1-${start}-${end}.json`, buf, { url: API, request: body, message: json.message });
  }
}

// --- 4. BLS series pages (data.bls.gov answers scripts; www.bls.gov does not) ----
for (const id of ["CUUR0000SETG01", "CUUR0000SA0"]) {
  const url = `https://data.bls.gov/timeseries/${id}`;
  save(`bls-series-${id}.html`, (await get(url)).buf, { url });
}
// The page data.bts.gov's licence label links to (usa.gov/government-works redirects here).
{
  const url = "https://www.usa.gov/government-copyright";
  save("usa-gov-government-copyright.html", (await get(url)).buf, { url });
}

writeFileSync(join(ARCHIVE, "sources.json"), JSON.stringify(out, null, 2) + "\n");
