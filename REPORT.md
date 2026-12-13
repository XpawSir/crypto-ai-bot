# CryptoAI – forskningsrapport

Skapad: 2026-12-13 17:35 UTC. Data: Binance (publik), BTCUSDT 1h, BTCUSDT 4h, BTCUSDT 15m, ETHUSDT 1h, ETHUSDT 4h, ETHUSDT 15m, SOLUSDT 1h, SOLUSDT 4h, SOLUSDT 15m, XRPUSDT 1h, XRPUSDT 4h, XRPUSDT 15m.
Alla affärer följer botens regler: signal på stängd candle, ATR-stop och take-profit, 0,1 % avgift per sida, hela kapitalet i varje affär (ränta på ränta). Allt är simulering, inga riktiga pengar.

"Buy & hold" = köp i början och sitta still hela tiden. Det är måttstocken: en strategi är bara värd något om den slår den efter avgifter och helst med mindre nedgångar.

## 1. Översikt (risk 5)

| Marknad | Period | Buy & hold | (största nedgång) | AUTO | (nedgång) | affärer | Slump-köp | Median av alla strategier |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | 2019-02-03 – 2026-12-13 | 1275 % | -77 % | -79 % | -82 % | 685 | -98 % | -87 % |
| BTCUSDT 4h | 2019-05-14 – 2026-12-13 | 517 % | -77 % | 172 % | -30 % | 240 | -21 % | -29 % |
| BTCUSDT 15m | 2024-12-22 – 2026-12-13 | -51 % | -67 % | -52 % | -53 % | 317 | -99 % | -92 % |
| ETHUSDT 1h | 2019-02-03 – 2026-12-13 | 1256 % | -81 % | -95 % | -95 % | 828 | -98 % | -90 % |
| ETHUSDT 4h | 2019-05-14 – 2026-12-13 | 628 % | -81 % | -20 % | -80 % | 275 | 52 % | -62 % |
| ETHUSDT 15m | 2024-12-22 – 2026-12-13 | -56 % | -74 % | -63 % | -70 % | 548 | -99 % | -91 % |
| SOLUSDT 1h | 2020-09-13 – 2026-12-13 | 1708 % | -97 % | -97 % | -98 % | 730 | -98 % | -87 % |
| SOLUSDT 4h | 2020-12-23 – 2026-12-13 | 4021 % | -97 % | -86 % | -94 % | 224 | -55 % | -26 % |
| SOLUSDT 15m | 2024-12-22 – 2026-12-13 | -69 % | -82 % | -79 % | -80 % | 638 | -99 % | -84 % |
| XRPUSDT 1h | 2019-02-03 – 2026-12-13 | 156 % | -85 % | -98 % | -98 % | 768 | -100 % | -91 % |
| XRPUSDT 4h | 2019-05-14 – 2026-12-13 | 97 % | -84 % | 66 % | -65 % | 219 | -89 % | -50 % |
| XRPUSDT 15m | 2024-12-22 – 2026-12-13 | -65 % | -81 % | -72 % | -73 % | 530 | -99 % | -91 % |

AUTO slog buy & hold på avkastning i **0 av 12** marknader, på avkastning per risk (avkastning / största nedgång) i **0 av 12**, och var plus i 2 av 12.

## 2. Strategierna var för sig (alla risknivåer, alla marknader)

"Slår B&H" = i hur många av alla tester (marknad x risknivå) strategin hade högre avkastning än buy & hold. "Slår slump" = högre än slumpköp med samma stop/TP. "Plus" = avkastning över 0.

| Strategi | Typ | Snitt-avkastning | Median | Slår B&H | Slår slump | Plus | Snitt största nedgång | Snitt affärer |
|---|---|---|---|---|---|---|---|---|
| Ichimoku (TK-kors över molnet) | trend | +18.4 % | -61.0 % | 0/36 | 33/36 | 13/36 | -64 % | 526 |
| Keltner breakout (EMA 20 + 2 ATR) | trend | +5.9 % | -75.7 % | 1/36 | 36/36 | 11/36 | -76 % | 1006 |
| RSI-dip i upptrend (EMA 100) | revert | -2.2 % | -6.6 % | 12/36 | 32/36 | 10/36 | -12 % | 29 |
| EMA 50/200 (Golden Cross) | trend | -11.4 % | -24.8 % | 11/36 | 32/36 | 8/36 | -38 % | 148 |
| Donchian 55/20 (Turtle) | trend | -17.9 % | -76.1 % | 1/36 | 34/36 | 8/36 | -76 % | 756 |
| Donchian 20/10 (breakout) | trend | -58.4 % | -92.5 % | 1/36 | 26/36 | 5/36 | -89 % | 1343 |
| SuperTrend 10/3 | trend | -60.5 % | -77.2 % | 0/36 | 29/36 | 2/36 | -76 % | 607 |
| SMA 20/50 | trend | -64.4 % | -77.4 % | 0/36 | 29/36 | 3/36 | -76 % | 583 |
| EMA 9/21 | trend | -70.1 % | -93.9 % | 0/36 | 25/36 | 2/36 | -87 % | 1145 |
| EMA 3/8 (snabbtest) | trend | -72.3 % | -100.0 % | 0/36 | 3/36 | 2/36 | -95 % | 3282 |
| ADX/DI trend 14 | trend | -78.1 % | -89.1 % | 0/36 | 25/36 | 0/36 | -83 % | 785 |
| MACD 12/26/9 | trend | -82.5 % | -99.2 % | 0/36 | 12/36 | 1/36 | -94 % | 1963 |
| Stochastic 14/3/3 | revert | -82.8 % | -98.5 % | 0/36 | 15/36 | 1/36 | -92 % | 1353 |
| RSI 14 (köp under 30, sälj över 70) | revert | -88.2 % | -92.8 % | 0/36 | 22/36 | 0/36 | -92 % | 799 |
| Bollinger 20/2 (mean reversion) | revert | -97.4 % | -99.1 % | 0/36 | 10/36 | 0/36 | -98 % | 1793 |

## 3. Håll-ut-testet: fungerar det att välja "bästa" strategin i efterhand?

Perioden delas på mitten. De 3 bästa strategierna på första halvan väljs ut, och mäts sedan på andra halvan som de aldrig "sett". Om historiskt bra betyder framtida bra ska de ligga över snittet.

| Marknad | Delningsdatum | Valda | Deras avkastning 2:a halvan | Snitt av ALLA strategier 2:a halvan | Buy & hold 2:a halvan |
|---|---|---|---|---|---|
| BTCUSDT 1h | 2023-01-09 | Keltner breakout (EMA 20 + 2 ATR), RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross) | -23.3 % | -65.6 % | +174.1 % |
| BTCUSDT 4h | 2023-03-01 | Ichimoku (TK-kors över molnet), Donchian 55/20 (Turtle), Donchian 20/10 (breakout) | +1.7 % | -13.7 % | +102.1 % |
| BTCUSDT 15m | 2025-12-17 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -27.6 % | -69.6 % | -44.4 % |
| ETHUSDT 1h | 2023-01-09 | Keltner breakout (EMA 20 + 2 ATR), Ichimoku (TK-kors över molnet), EMA 50/200 (Golden Cross) | -51.0 % | -72.5 % | +9.3 % |
| ETHUSDT 4h | 2023-03-01 | Keltner breakout (EMA 20 + 2 ATR), Donchian 55/20 (Turtle), EMA 9/21 | -12.1 % | -30.9 % | -11.2 % |
| ETHUSDT 15m | 2025-12-17 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -28.4 % | -69.0 % | -47.8 % |
| SOLUSDT 1h | 2023-10-30 | Ichimoku (TK-kors över molnet), RSI-dip i upptrend (EMA 100), EMA 9/21 | -18.7 % | -57.5 % | +74.6 % |
| SOLUSDT 4h | 2023-12-19 | EMA 3/8 (snabbtest), Ichimoku (TK-kors över molnet), MACD 12/26/9 | -23.4 % | -14.6 % | -22.5 % |
| SOLUSDT 15m | 2025-12-17 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), SMA 20/50 | -26.6 % | -66.3 % | -53.0 % |
| XRPUSDT 1h | 2023-01-09 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), RSI 14 (köp under 30, sälj över 70) | -37.5 % | -68.9 % | +119.8 % |
| XRPUSDT 4h | 2023-03-01 | Stochastic 14/3/3, EMA 50/200 (Golden Cross), Donchian 20/10 (breakout) | +12.2 % | +5.7 % | +103.9 % |
| XRPUSDT 15m | 2025-12-17 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -32.7 % | -67.9 % | -58.0 % |

De utvalda slog snittet av alla strategier i **11 av 12** fall och buy & hold i **4 av 12**. Slumpen ger ungefär hälften, så mycket över det tyder på riktig förmåga, nära hälften tyder på att urvalet mest var tur.

## 4. AUTO år för år mot buy & hold (risk 5)

| Marknad | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | AUTO -26 / B&H 108 | AUTO -1 / B&H 302 | AUTO -16 / B&H 59 | AUTO -24 / B&H -65 | AUTO -27 / B&H 155 | AUTO -21 / B&H 120 | AUTO -24 / B&H -7 | AUTO -2 / B&H -46 |
| BTCUSDT 4h | AUTO 60 / B&H -7 | AUTO 63 / B&H 300 | AUTO 0 / B&H 58 | AUTO -8 / B&H -65 | AUTO 21 / B&H 155 | AUTO 15 / B&H 121 | AUTO -12 / B&H -7 | AUTO -10 / B&H -46 |
| BTCUSDT 15m | – | – | – | – | – | – | AUTO -34 / B&H -7 | AUTO -26 / B&H -46 |
| ETHUSDT 1h | AUTO -37 / B&H 19 | AUTO 0 / B&H 470 | AUTO -39 / B&H 400 | AUTO -33 / B&H -68 | AUTO -31 / B&H 91 | AUTO -34 / B&H 45 | AUTO -17 / B&H -12 | AUTO -41 / B&H -51 |
| ETHUSDT 4h | AUTO -6 / B&H -37 | AUTO 64 / B&H 464 | AUTO 140 / B&H 393 | AUTO -32 / B&H -68 | AUTO -35 / B&H 91 | AUTO -35 / B&H 46 | AUTO 19 / B&H -12 | AUTO -39 / B&H -50 |
| ETHUSDT 15m | – | – | – | – | – | – | AUTO -36 / B&H -11 | AUTO -39 / B&H -51 |
| SOLUSDT 1h | – | AUTO -50 / B&H -53 | AUTO -45 / B&H 10886 | AUTO -72 / B&H -94 | AUTO -26 / B&H 916 | AUTO -43 / B&H 85 | AUTO -24 / B&H -35 | AUTO 3 / B&H -54 |
| SOLUSDT 4h | – | – | AUTO -40 / B&H 10484 | AUTO -36 / B&H -94 | AUTO -6 / B&H 918 | AUTO -46 / B&H 83 | AUTO -16 / B&H -35 | AUTO -22 / B&H -54 |
| SOLUSDT 15m | – | – | – | – | – | – | AUTO -61 / B&H -35 | AUTO -41 / B&H -54 |
| XRPUSDT 1h | AUTO -55 / B&H -37 | AUTO 0 / B&H 14 | AUTO -65 / B&H 274 | AUTO -44 / B&H -60 | AUTO -33 / B&H 81 | AUTO -20 / B&H 237 | AUTO -49 / B&H -13 | AUTO -15 / B&H -58 |
| XRPUSDT 4h | AUTO -32 / B&H -51 | AUTO 57 / B&H 13 | AUTO 6 / B&H 264 | AUTO 14 / B&H -60 | AUTO 25 / B&H 82 | AUTO 55 / B&H 239 | AUTO -23 / B&H -13 | AUTO -13 / B&H -57 |
| XRPUSDT 15m | – | – | – | – | – | – | AUTO -62 / B&H -12 | AUTO -23 / B&H -57 |

(Procent. AUTO / buy & hold.) AUTO slog buy & hold i 28 av 69 marknadsår. I år då marknaden föll slog den buy & hold i 27 av 37.

## 5. Hjälper det att handla snabbare?

| Tidsintervall | Snitt AUTO-avkastning | Snitt buy & hold | Snitt affärer | Snitt avgifter (andel av kapitalet, ca) |
|---|---|---|---|---|
| 15m | -66.6 % | -60.1 % | 508 | 102 % |
| 1h | -92.2 % | +1098.7 % | 753 | 151 % |
| 4h | +33.0 % | +1315.7 % | 240 | 48 % |

Obs: 15m täcker bara de senaste två åren, så jämför kolumnen mot buy & hold för samma period, inte mot 1h/4h-raderna.

## 6. Slutsats (automatiskt genererad ur siffrorna ovan)

- AUTO slog **inte** buy & hold på avkastning i de flesta marknader.
- Inte heller risken per avkastad krona var tydligt bättre än buy & hold.
- Håll-ut-testet: de utvalda strategierna förlorade mindre än genomsnittet av alla strategier (11 av 12), men slog buy & hold bara i 4 av 12. Att välja bland strategier hjälper alltså lite, men räcker inte för att slå att bara köpa och behålla.
- Att handla snabbare (1h) gav sämre resultat än långsammare (4h): avgifterna och falska signaler äter upp vinsterna.

**Viktigt:** historik garanterar ingenting. Kryptomarknaden har haft både extrema uppgångar och fall under perioden, och resultaten beror mycket på just den. Testerna använder inga inställningar som trimmats mot datan (strategiernas parametrar är standardvärden), men att jag tittar på många strategier ökar ändå risken att någon ser bra ut av ren slump. Använd inte detta som finansiell rådgivning.