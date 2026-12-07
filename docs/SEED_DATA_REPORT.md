# Seed Data Accuracy & Gap Report — MINI CAR WORLD

This report documents all seeded data created by `server/src/seeds/seedDatabase.ts`, with strict adherence to Section 7 (Real Cars Data Accuracy Rules) and Section 12 (Blog Content Integrity).

## 1. Real Full-Size Automobiles (`RealCar`)
Every seeded full-size automobile is **generation-specific**, includes explicit `sources[]` with access date `2026-12-07`, and stores `null` (rendered as `"Not available"`) wherever a specification was not retrieved from an official/verified reference.

| Manufacturer | Model & Generation | Slug | Populated Specs | Explicit `null` Gaps (`Not available`) | Cited Primary Source |
|---|---|---|---|---|---|
| BMW | M5 (F90 Competition, 2018–2023) | `m5-f90` | 4.4L V8 (4395 cc), 625 hp, 750 Nm, 3.3s 0–100, 250 km/h (base), 8-sp M Steptronic, M xDrive AWD, 4983×1903×1473 mm, 2982 mm WB, 1940 kg, 530 L boot | `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://www.press.bmwgroup.com` |
| Porsche | 911 GT3 (992.1, 2021–2024) | `911-gt3-992` | 4.0L Flat-6 (3996 cc), 503 hp, 470 Nm, 3.4s 0–100 (PDK), 318 km/h, RWD, 4573×1852×1279 mm, 2457 mm WB, 1435 kg | `bootCapacityL`, `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://newsroom.porsche.com` |
| Nissan | GT-R (R35 NISMO, 2015–2024) | `gt-r-r35-nismo` | 3.8L V6 (3799 cc), 600 hp, 652 Nm, 6-sp DCT AWD, 4699×1895×1369 mm, 2779 mm WB, 1753 kg, 249 L boot | `zeroToHundredSec`, `topSpeedKmh`, `fuelConsumptionCombined`, `co2Gkm`, `safetyNotes`, `priceRange` | `https://usa.nissannews.com` |
| Honda | Civic Type R (FL5, 2022–present) | `civic-type-r-fl5` | 2.0L K20C1 I4 (1996 cc), 315 hp (US SAE), 420 Nm, 5.4s 0–100, 275 km/h, 6-sp manual FWD, 4595×1890×1407 mm, 2735 mm WB, 1429 kg | `bootCapacityL`, `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://hondanews.com` |
| Toyota | GR86 (ZN8, 2021–present) | `gr86-zn8` | 2.4L Boxer-4 (2387 cc), 231 hp (EU/UK), 250 Nm, 6.3s 0–100, 226 km/h, 6-sp manual RWD, 4265×1775×1310 mm, 2575 mm WB, 1276 kg | `bootCapacityL`, `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://toyotagazooracing.com` |
| Mercedes-Benz | AMG GT 63 (C192 4MATIC+, 2023–present) | `amg-gt-63-c192` | 4.0L V8 Biturbo (3982 cc), 585 hp, 800 Nm, 3.2s 0–100, 315 km/h, 9-sp MCT AWD, 4728×1984×1354 mm, 2700 mm WB, 1970 kg, 321 L boot | `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://www.mercedes-amg.com` |
| Ferrari | SF90 Stradale (F173, 2019–2024) | `sf90-stradale` | 4.0L V8 + 3 E-Motors PHEV, 986 hp combined, 800 Nm (ICE), 2.5s 0–100, 340 km/h, 8-sp DCT AWD, 4710×1972×1186 mm, 2650 mm WB | `kerbWeightKg` (Ferrari publishes 1,570 kg dry weight only), `bootCapacityL`, `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://www.ferrari.com` |
| Lamborghini | Revuelto (LB744, 2023–present) | `revuelto` | 6.5L V12 + 3 E-Motors HPEV (6498 cc), 1001 hp combined, 725 Nm (ICE), 2.5s 0–100, 350 km/h, 8-sp DCT AWD, 4947×2033×1160 mm, 2779 mm WB, 1772 kg | `bootCapacityL`, `fuelConsumptionCombined`, `co2Gkm`, `priceRange` | `https://www.lamborghini.com` |

> **Note on Additional Models**: Remaining models listed in Section 6 are intentionally left for verified Admin entry rather than populating unverified figures.

## 2. Miniature Car Demo Catalog & Placeholders
- 9 seeded `ProductCategory` records, 6 `Brand` records, and 12 demo `Product` records priced in LKR (`2,950`–`68,500`).
- Local showcase photography (`/images/showcase/*.jpg`) is used for featured hero products; remaining demo items use clearly marked local SVG studio placeholders (`/images/placeholders/*.svg`) ready to be replaced via Admin Cloudinary uploads.

## 3. Blog Articles (`Article`)
- 4 original collector/automotive articles are seeded as `published`.
- 1 technical article (`Formula 1 Car Technology: Ground Effect & Hybrid Power Units`) is intentionally seeded as `draft` until full FIA regulation citations are attached by an Admin.
