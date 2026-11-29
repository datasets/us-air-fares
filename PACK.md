# Promotion pack: us-air-fares

Link: https://datahub.io/core/us-air-fares (after publish). Every number below is in FACT.md's recompute output.

## One-liner

US domestic air fares since 1993 (BTS) and the CPI airline index since 1963 (BLS), in one tidy, public-domain dataset, each series kept with its own inflation adjustment.

## Short post (Bluesky / X)

The average US domestic air ticket cost $387.74 in 2025, against $292.19 in 1995. After inflation that's a 37.2% fall. But 2026 is different: Q2 2026 averaged $445.26, the highest in dollar terms since BTS's series began in 1993, up 15.5% in a year. Data: https://datahub.io/core/us-air-fares

## Longer post (dev.to / Discord)

Three federal series on what it costs to fly in the US, cleaned into three CSVs:

- BTS average domestic itinerary fare, by quarter (1993 Q1-2026 Q2) and year, current and inflation-adjusted dollars.
- BTS average market fare with passengers, revenue and yield per passenger-mile.
- BLS CPI airline fares and all-items CPI, monthly since 1969.

What stands out: in BTS's 2026 dollars a 1995 ticket cost $634.15 and a 2025 ticket $398.06 (down 37.2%), while the dollar price rose 32.7%. The CPI airline fares index rose 23.3% from October 2024 to October 2026, against 6.9% for all consumer prices.

Caveats worth repeating: average fares follow the mix of trips people buy, exclude bag fees, and BTS moved to a larger ticket sample in July 2025.

## Chart idea

Line chart of `average_fare_usd` and `average_fare_constant_usd` for `period = annual`, 1993-2025, from `data/itinerary-fares.csv`: current dollars rising and 2026 dollars falling until the two lines nearly meet in 2025.
