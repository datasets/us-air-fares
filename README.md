What Americans pay to fly within the United States, from three federal series: the Bureau of Transportation Statistics (BTS) average domestic **itinerary** fare (the price of the whole ticket), the BTS average domestic **market** fare with passengers, revenue and yield per passenger-mile, and the Bureau of Labor Statistics (BLS) consumer price index for **airline fares** alongside the all-items CPI. They measure different things, so each is its own file with its own inflation adjustment; join them only by year or quarter, for display.

## What stands out

In 2025 the average US domestic air ticket cost $387.74, up from $292.19 in 1995. After inflation it got much cheaper: in BTS's own 2026 dollars the 1995 ticket cost $634.15 and the 2025 ticket $398.06, a fall of 37.2%, even though the price in the dollars of the day rose 32.7%.

2026 has broken the trend in dollar terms. The second-quarter 2026 average, $445.26, is the highest quarterly itinerary fare in current dollars since the series starts in 1993, and 15.5% above the second quarter of 2025 ($385.50). Adjusted for inflation it is still below the fourth quarter of 2019 ($463.06 in Q2 2026 dollars). The CPI airline fares index tells the same story: it rose 23.3% from October 2024 to October 2026, while consumer prices overall rose 6.9%.

## Data

### `data/itinerary-fares.csv` (167 rows)

The BTS national average fare per domestic itinerary, by quarter (1993 Q1 to 2026 Q2, 134 rows) and by full year (1993-2025, 33 rows). An itinerary is a round-trip ticket, or a one-way ticket where no return was bought.

- `year`, `period`: calendar year and `Q1`-`Q4` or `annual`.
- `average_fare_usd`: average fare in current dollars (the dollars of the time).
- `average_fare_constant_usd`: the same fare in BTS's inflation-adjusted dollars, as published.
- `constant_dollars_of`: whose dollars those are, as BTS labels them: `2026-Q2` for quarters ("Base Quarter: Q2-2026") and `2026` for years ("Base Year: 2026"). BTS does not name its deflator on the page; the published values are reproduced to the cent by the CPI-U all items (CPI-U quarterly average of Q2 2026 for quarters; average of January-June 2026, the year to date when this was fetched, for years) in 165 of 167 rows, the exceptions being 2025 Q4 and the 2025 year, which contain the missing October 2025 CPI. BTS restates every constant-dollar value each quarter, so compare these only with each other.

### `data/market-fares.csv` (134 rows)

BTS "Average Air Fare by Quarter", 1993 Q1 to 2026 Q2. A market is a one-way origin-to-destination trip, so a round trip is two markets and market fares are roughly half itinerary fares. BTS computes each market's fare from the ticket's yield times the miles flown in that market.

- `year`, `quarter`.
- `average_fare_usd`: average market fare, current dollars (`revenue_usd / passengers`, whole dollars). BTS calls this column `average_market_fare_real`, but it is in current dollars.
- `average_fare_pce_air_deflated_usd`, `revenue_pce_air_deflated_usd`, `deflated_dollars_of`: BTS's "constant dollar" columns. BTS's notes say they are current dollars multiplied by the BEA personal consumption expenditures price index in NIPA table 2.4.4, line DAITRG (air transportation), in the dollars of the latest quarter (2026 Q2). **This deflator is an air-fare price index, not general inflation**, so these columns are not "fares after inflation". Use the CPI file or the itinerary file for that.
- `passengers`, `revenue_usd`, `passenger_miles`: totals in the DB1B 10% ticket sample, not scaled up to all traffic.
- `yield_usd_per_passenger_mile`: revenue per passenger-mile, current dollars (`revenue_usd / passenger_miles`).
- `average_miles_flown`: `passenger_miles / passengers`.

### `data/cpi-airline-fares.csv` (711 rows)

BLS CPI-U, U.S. city average, not seasonally adjusted, 1982-84 = 100: `cpi_airline_fares` (series CUUR0000SETG01) and `cpi_all_items` (CUUR0000SA0), plus `airline_fares_relative_to_all_items` = 100 × airline fares / all items (calculated here). Monthly from January 1969 to October 2026. Before 1969 BLS published the airline index only for some months (December 1963, then twice a year, then quarterly), and only those months are listed. October 2025 is empty in both series: BLS footnote "Data unavailable due to the 2025 lapse in appropriations".

## Caveats

- **Three different measures.** The itinerary and market fares are averages of tickets actually bought, from the DOT Airline Origin and Destination Survey (DB1B), so they move with the mix of trips (longer or shorter, more or fewer connections, cabin, when people book). The CPI prices a fixed basket of trips over time. None of them prices "the same flight" in 1995 and today.
- **What the fares include.** BTS fares are the ticket value at purchase, including taxes and fees collected then; they exclude bag fees and other charges paid later, frequent-flyer and zero fares, and a few abnormally high fares (filters: bulk fare equal to zero, itinerary fare at least $50, itinerary yield at most $3 a mile). As bag and seat fees grew after 2008, more of what passengers pay sits outside these averages. BLS says its airline index includes taxes and fees and assigns a first checked bag to a share of quotes, but excludes carry-on and extra checked-bag fees.
- **Survey change in 2025.** BTS moved the Origin and Destination Survey from a 10% to a 40% sample of tickets from July 2025. The BTS 2025 annual release combines both samples in the 2025 figure and compares it with earlier years. The itinerary page used here still says "10% Sample" in its source note for every period, including 2025 Q3 to 2026 Q2. Some of the 2025-26 change may come from the method rather than prices.
- **Revisions.** BTS and BLS revise and restate; values are as published on 29 November 2026. BTS's 2025 annual release quotes the same fares rounded ($292 in 1995, $387 in 2025) but in 2025 dollars ($618 for 1995), so its real decline (37.3%) differs slightly from the 37.2% here.
- Not included: fares by airport, city pair or carrier (BTS publishes these on the same pages) and international fares.

## Source and licence

- **Itinerary fares:** US Department of Transportation, Bureau of Transportation Statistics, "Average Domestic Airline Itinerary Fares", https://www.transtats.bts.gov/AverageFare/ (Airline Origin and Destination Survey, DB1B Ticket). The page shows one period at a time; the national average for each of the 170 year-and-quarter choices was read from the page on 29 November 2026.
- **Market fares:** BTS, "AFF - Average Air Fare by Quarter", https://data.bts.gov/Aviation/AFF-Average-Air-Fare-by-Quarter/h77j-murt (DB1B Market; data last updated 27 October 2026), with definitions from the BTS "Air Fares" data story, https://data.bts.gov/stories/s/gsyp-spgc.
- **CPI:** US Bureau of Labor Statistics, Consumer Price Index, series CUUR0000SETG01 (https://data.bls.gov/timeseries/CUUR0000SETG01) and CUUR0000SA0 (https://data.bls.gov/timeseries/CUUR0000SA0), via the BLS Public Data API v1.

Licence: public domain (`US-PD`). These are works of the US federal government. data.bts.gov labels the BTS fare data "Public Domain U.S. Government"; BLS states that "everything that we publish ... is in the public domain". Please cite BTS and BLS as the sources. Quotes and file checksums are in `archive/PROVENANCE.md` in the GitHub repository.

This is a frozen snapshot of 29 November 2026; it is not updated automatically. BTS publishes a new quarter of fares about four months after it ends, and BLS the CPI monthly; `scripts/fetch.mjs` then `scripts/build.mjs` rebuild the files.
