# Promotion pack: us-air-fares

Link: https://datahub.io/core/us-air-fares (after publish). Every number below is in FACT.md's recompute output.

## One-liner

US domestic air fares since 1993 (BTS) and the CPI airline index since 1963 (BLS, which includes international trips), in one tidy, public-domain dataset, each series kept with its own inflation adjustment.

## Short post (Bluesky / X)

The average US domestic air ticket cost $387.74 in 2025, against $292.19 in 1995. After inflation that's a 37.2% fall. Q2 2026 averaged $445.26, the highest nominal quarter in BTS's series (1993 on) and up 15.5% in a year, but that crosses the July 2025 survey redesign, so it is not a like-for-like fare rise. Data: https://datahub.io/core/us-air-fares

## Longer post (dev.to / Discord)

Two BTS domestic fare series and the BLS airline-fares CPI, which covers domestic and international non-business trips, in three CSVs:

- BTS average domestic itinerary fare, by quarter (1993 Q1-2026 Q2) and year, current and inflation-adjusted dollars.
- BTS average market fare with passengers, revenue and yield per passenger-mile.
- BLS CPI airline fares (domestic and international non-business trips) and all-items CPI, monthly since 1969.

What stands out: in BTS's 2026 dollars a 1995 ticket cost $634.15 and a 2025 ticket $398.06 (down 37.2%), while the dollar price rose 32.7%. The CPI airline fares index rose 23.3% from October 2024 to October 2026, against 6.9% for all consumer prices.

Caveats worth repeating: average fares follow the mix of trips people buy, exclude bag fees, and BTS moved to a larger ticket sample in July 2025. The 2025 inflation-adjusted itinerary fare is kept as published despite an unresolved reconstruction difference involving the missing October 2025 CPI.

## Chart idea

Plot `average_fare_usd` and `average_fare_constant_usd` for `period = annual`, 1993-2025, from `data/itinerary-fares.csv`. Show the year-to-year fluctuations and the long-run fall in adjusted fares. Explain the annual dollar base and annotate the 2025 survey change and the missing-October-2025-CPI limitation.
