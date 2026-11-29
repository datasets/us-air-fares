# Fact check: us-air-fares

Claim (README "What stands out"): In 2025 the average US domestic air ticket (BTS itinerary fare) cost $387.74, up from $292.19 in 1995. In BTS's 2026 dollars the 1995 ticket cost $634.15 and the 2025 ticket $398.06, a fall of 37.2%, while the current-dollar price rose 32.7%. The Q2 2026 average, $445.26, is the highest quarterly itinerary fare in current dollars since the series starts (1993 Q1), and 15.5% above Q2 2025 ($385.50); in Q2 2026 dollars it is below Q4 2019 ($463.06). The quarterly record describes published values across the July 2025 survey redesign (10% to 40% sample); the year-on-year difference is not a like-for-like measure of fare inflation. The CPI airline fares index rose 23.3% from October 2024 to October 2026; CPI-U all items rose 6.9%.

No CSV field contains a comma (the CPI `note` column has one non-empty value, without commas), so a plain split is safe: check `grep -c '"' data/*.csv` is 0 for each file.

Recompute (run in the dataset root):

```sh
node -e 'const fs=require("fs");const rd=f=>{const[h,...L]=fs.readFileSync(f,"utf8").trim().split("\n");const H=h.split(",");return L.map(l=>Object.fromEntries(l.split(",").map((v,i)=>[H[i],v])))};const I=rd("data/itinerary-fares.csv"),C=rd("data/cpi-airline-fares.csv"),M=rd("data/market-fares.csv");const it=(y,p)=>I.find(r=>r.year==y&&r.period==p);const pct=(a,b)=>(100*(a/b-1)).toFixed(1);const Q=I.filter(r=>r.period!="annual"),A=I.filter(r=>r.period=="annual");const c=d=>C.find(r=>r.date==d);const maxQ=Q.reduce((p,q)=>+q.average_fare_usd>+p.average_fare_usd?q:p);const q26=it(2026,"Q2");console.log({fare1995:it(1995,"annual").average_fare_usd,fare2025:it(2025,"annual").average_fare_usd,real1995:it(1995,"annual").average_fare_constant_usd,real2025:it(2025,"annual").average_fare_constant_usd,realChange1995to2025:pct(it(2025,"annual").average_fare_constant_usd,it(1995,"annual").average_fare_constant_usd),nominalChange1995to2025:pct(it(2025,"annual").average_fare_usd,it(1995,"annual").average_fare_usd),annualBase:it(1995,"annual").constant_dollars_of,maxNominalQuarter:[maxQ.year,maxQ.period,maxQ.average_fare_usd],firstQuarter:[Q[0].year,Q[0].period],q2_2025:it(2025,"Q2").average_fare_usd,q2_2026vsq2_2025:pct(q26.average_fare_usd,it(2025,"Q2").average_fare_usd),q4_2019real:it(2019,"Q4").average_fare_constant_usd,quarterlyBase:q26.constant_dollars_of,realQuartersAboveQ2_2026_since2019:Q.filter(r=>+r.year>=2019&&+r.average_fare_constant_usd>+q26.average_fare_constant_usd).map(r=>r.year+r.period+" "+r.average_fare_constant_usd),cpiAirOct24:c("2024-10-01").cpi_airline_fares,cpiAirOct26:c("2026-10-01").cpi_airline_fares,cpiAir2y:pct(c("2026-10-01").cpi_airline_fares,c("2024-10-01").cpi_airline_fares),cpiAll2y:pct(c("2026-10-01").cpi_all_items,c("2024-10-01").cpi_all_items),rows:{itinerary:I.length,quarters:Q.length,years:A.length,market:M.length,cpi:C.length}})'
```

Output:

```
{
  fare1995: '292.19',
  fare2025: '387.74',
  real1995: '634.15',
  real2025: '398.06',
  realChange1995to2025: '-37.2',
  nominalChange1995to2025: '32.7',
  annualBase: '2026',
  maxNominalQuarter: [ '2026', 'Q2', '445.26' ],
  firstQuarter: [ '1993', 'Q1' ],
  q2_2025: '385.50',
  q2_2026vsq2_2025: '15.5',
  q4_2019real: '463.06',
  quarterlyBase: '2026-Q2',
  realQuartersAboveQ2_2026_since2019: [
    '2019Q1 462.45',
    '2019Q2 466.08',
    '2019Q3 449.17',
    '2019Q4 463.06',
    '2022Q2 453.42'
  ],
  cpiAirOct24: '265.939',
  cpiAirOct26: '327.822',
  cpiAir2y: '23.3',
  cpiAll2y: '6.9',
  rows: { itinerary: 167, quarters: 134, years: 33, market: 134, cpi: 711 }
}
```


Second recompute (missing-October-2025 CPI check; recomputed fare from available CPI-U months, then BTS's published value; expect $416.89 vs $416.73 for 2025 Q4 and $398.32 vs $398.06 for 2025 annual, 11 months):

```sh
node -e 'const fs=require("fs");const rd=f=>{const[h,...L]=fs.readFileSync(f,"utf8").trim().split("\n");const H=h.split(",");return L.map(l=>Object.fromEntries(l.split(",").map((v,i)=>[H[i],v])))};const C=rd("data/cpi-airline-fares.csv"),I=rd("data/itinerary-fares.csv");const av=(a,b)=>{const v=C.filter(r=>r.date>=a&&r.date<=b&&r.cpi_all_items).map(r=>+r.cpi_all_items);return[v.reduce((x,y)=>x+y,0)/v.length,v.length]};const it=(y,p)=>I.find(r=>r.year==y&&r.period==p);const q4=it(2025,"Q4"),an=it(2025,"annual");console.log({q4:[q4.average_fare_usd*av("2026-04-01","2026-06-30")[0]/av("2025-10-01","2025-12-31")[0],q4.average_fare_constant_usd],annual:[an.average_fare_usd*av("2026-01-01","2026-06-30")[0]/av("2025-01-01","2025-12-31")[0],an.average_fare_constant_usd,"months",av("2025-01-01","2025-12-31")[1]]})'
```

Things to check:

- The 1995 and 2025 annual fares against BTS's 2025 annual release (https://www.bts.gov/newsroom/2025-annual-average-domestic-air-fare-decreases-2024: $292 and $387; $618 for 1995 in 2025 dollars; "Down 37.3%"). The earlier release reports $387 for 2025 and a 37.3% real decline, against $387.74 and 37.2% here. A common rebasing cannot explain a percentage-change difference, and $387.74 does not round to $387. Do not assert the release and this snapshot contain identical underlying fares.
- The transtats values: open https://www.transtats.bts.gov/AverageFare/, choose a year and quarter, read the "National Average" row at the bottom; compare with `archive/bts-itinerary-fares-national.json` and the sample page `archive/bts-itinerary-fares-2025-year-sample.html`.
- The deflator claim in the README (CPI-U reproduces BTS's adjusted fares for 165 of 167 rows; for 2025 Q4 available-month reconstruction gives $416.89 against $416.73 published, and for 2025 annually $398.32 against $398.06, with October 2025 CPI missing and BTS's treatment unknown) and the market-fare deflator (BTS note: BEA PCE table 2.4.4 line DAITRG, air transportation, not general inflation).
- That the itinerary page's "10% Sample" note for 2025 Q3-2026 Q2 conflicts with BTS's statement that the survey moved to a 40% sample from July 2025; the README flags that part of the 2025-26 jump may be methodological.
- The CPI values against https://data.bls.gov/timeseries/CUUR0000SETG01 and CUUR0000SA0 and the archived API JSON (October 2025 is missing, not interpolated).
