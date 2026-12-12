After inflation, the average US domestic air ticket cost about $400 in 2025, down from about $730 in 1993: just over half as much. US domestic ticket fares and a broader consumer airfare index, from three federal series: the Bureau of Transportation Statistics (BTS) average domestic **itinerary** fare (the price of the whole ticket), the BTS average domestic **market** fare with passengers, revenue and yield per passenger-mile, and the Bureau of Labor Statistics (BLS) consumer price index for **airline fares** alongside the all-items CPI. They measure different things, so each is its own file with its own inflation adjustment; join them only by year or quarter, for display.

## What stands out

In 2025 the average US domestic air ticket cost $387.74, up from $292.19 in 1995. After inflation it got much cheaper: in BTS's own 2026 dollars the 1995 ticket cost $634.15 and the 2025 ticket $398.06, a fall of 37.2%, even though the price in the dollars of the day rose 32.7%.

The second-quarter 2026 average itinerary fare, $445.26, is the highest nominal quarterly value in this snapshot (1993 Q1 to 2026 Q2), and 15.5% above the second quarter of 2025 ($385.50). This comparison crosses the July 2025 survey redesign, which increased sampling from 10% to 40% and expanded carrier coverage; it also reflects changes in the mix of tickets bought, so it is not a like-for-like measure of fare inflation. In Q2 2026 dollars the fare is still below the fourth quarter of 2019 ($463.06). Separately, the CPI airline fares index rose 23.3% from October 2024 to October 2026, while the all-items CPI rose 6.9%.

## Data

### `data/itinerary-fares.csv` (167 rows)

The BTS national average fare per domestic itinerary, by quarter (1993 Q1 to 2026 Q2, 134 rows) and by full year (1993-2025, 33 rows). An itinerary is a round-trip ticket, or a one-way ticket where no return was bought.

- `year`, `period`: calendar year and `Q1`-`Q4` or `annual`.
- `average_fare_usd`: average fare in current dollars (the dollars of the time).
- `average_fare_constant_usd`: the same fare in BTS's inflation-adjusted dollars, as published.
- `constant_dollars_of`: BTS labels quarterly values `2026-Q2` and annual values `2026`. BTS does not name its deflator; independently applying CPI-U all items reproduces 165 of 167 adjusted fares to the cent, using the Q2 2026 CPI average for quarters and the January-June 2026 average for annual values. These bases are inferred from the numbers, not stated by BTS, and the annual base is not a complete 2026 average. October 2025 CPI is unpublished: using the available months gives $416.89 for 2025 Q4 and $398.32 for 2025 annually, against BTS's published $416.73 and $398.06. How BTS treated the missing month is not established here; the CSV keeps BTS's published values. BTS restates every adjusted value each quarter, so compare adjusted values only within the same frequency and dollar base.

### `data/market-fares.csv` (134 rows)

BTS "Average Air Fare by Quarter", 1993 Q1 to 2026 Q2. A market is a one-way origin-to-destination trip, so a round trip is two markets and market fares are roughly half itinerary fares. BTS computes each market's fare from the ticket's yield times the miles flown in that market.

- `year`, `quarter`.
- `average_fare_usd`: average market fare, current dollars (`revenue_usd / passengers`, whole dollars). BTS calls this column `average_market_fare_real`, but it is in current dollars.
- `average_fare_pce_air_deflated_usd`, `revenue_pce_air_deflated_usd`, `deflated_dollars_of`: BTS's "constant dollar" columns. BTS attributes this adjustment to the BEA PCE air-transportation price index, NIPA table 2.4.4-Q, line DAITRG. Values are reproduced as published, with 2026 Q2 as the reference quarter. **This is an air-transportation price adjustment, not an adjustment for overall consumer inflation**; do not compare these adjusted dollar levels with the itinerary series. Use the CPI file or the itinerary file for inflation.
- `passengers`, `revenue_usd`, `passenger_miles`: published sample totals, not whole-industry totals. The O&D survey changed from 10% to 40% sampling in July 2025. The archived market notes still describe a 10% sample and do not explain how the change is handled in this table; do not read changes across this break as traffic growth.
- `yield_usd_per_passenger_mile`: revenue per passenger-mile, current dollars (`revenue_usd / passenger_miles`).
- `average_miles_flown`: `passenger_miles / passengers`.

### `data/cpi-airline-fares.csv` (711 rows)

BLS CPI-U, U.S. city average, not seasonally adjusted, 1982-84 = 100: `cpi_airline_fares` (series CUUR0000SETG01) and `cpi_all_items` (CUUR0000SA0), plus `airline_fares_relative_to_all_items` = 100 × airline fares / all items (calculated here). Monthly from January 1969 to October 2026. Before 1969 BLS published the airline index only for some months (December 1963, then twice a year, then quarterly), and only those months are listed. October 2025 is empty in both series: BLS footnote "Data unavailable due to the 2025 lapse in appropriations". The airline-fares CPI covers domestic and international non-business trips departing from sampled U.S. cities; its coverage differs from the BTS domestic fare series.

## Caveats

- **Three different measures.** The itinerary and market fares are averages of tickets actually bought, from the DOT Airline Origin and Destination Survey (DB1B), so they move with the mix of trips (longer or shorter, more or fewer connections, cabin, when people book). The CPI prices a fixed basket of trips over time. None of them prices "the same flight" in 1995 and today.
- **What the fares include.** BTS fares are the ticket value at purchase, including taxes and fees collected then; they exclude bag fees and other charges paid later, frequent-flyer and zero fares, and a few abnormally high fares (filters: bulk fare equal to zero, itinerary fare at least $50, itinerary yield at most $3 a mile). As bag and seat fees grew after 2008, more of what passengers pay sits outside these averages. BLS says its airline index includes taxes and fees and assigns a first checked bag to a share of quotes, but excludes carry-on and extra checked-bag fees.
- **Survey change in 2025.** BTS moved the Origin and Destination Survey from a 10% to a 40% sample of tickets from July 2025. The BTS 2025 annual release combines both samples in the 2025 figure and compares it with earlier years. The itinerary page used here still says "10% Sample" in its source note for every period, including 2025 Q3 to 2026 Q2. Some of the 2025-26 change may come from the method rather than prices.
- **Revisions and source differences.** Values are those in the snapshot retrieved on 29 November 2026. BTS's earlier 2025 annual release reports a $387 fare and a 37.3% inflation-adjusted decline from 1995, whereas this snapshot gives $387.74 and 37.2%. These differences are not explained solely by changing the dollar base; their cause has not been established.
- Not included: BTS fares by airport, city pair or carrier, and BTS international fare series. The BLS airline-fares CPI does include international trips.

## Source and licence

- **Itinerary fares:** US Department of Transportation, Bureau of Transportation Statistics, "Average Domestic Airline Itinerary Fares", https://www.transtats.bts.gov/AverageFare/ (Airline Origin and Destination Survey, DB1B Ticket). The page shows one period at a time; the national average for each of the 170 year-and-quarter choices was read from the page on 29 November 2026.
- **Market fares:** BTS, "AFF - Average Air Fare by Quarter", https://data.bts.gov/Aviation/AFF-Average-Air-Fare-by-Quarter/h77j-murt (DB1B Market; data last updated 27 October 2026), with definitions from the BTS "Air Fares" data story, https://data.bts.gov/stories/s/gsyp-spgc.
- **CPI:** US Bureau of Labor Statistics, Consumer Price Index, series CUUR0000SETG01 (https://data.bls.gov/timeseries/CUUR0000SETG01) and CUUR0000SA0 (https://data.bls.gov/timeseries/CUUR0000SA0), via the BLS Public Data API v1.

Licence: public domain (`US-PD`). These are works of the US federal government. data.bts.gov labels the BTS fare data "Public Domain U.S. Government"; BLS states that "everything that we publish ... is in the public domain". Please cite BTS and BLS as the sources. Quotes and file checksums are in `archive/PROVENANCE.md` in the GitHub repository.

This is a frozen snapshot of 29 November 2026; it is not updated automatically. BTS publishes a new quarter of fares about four months after it ends, and BLS the CPI monthly; `scripts/fetch.mjs` then `scripts/build.mjs` rebuild the files.
