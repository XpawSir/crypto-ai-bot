# CryptoAI – forskningsrapport

Skapad: 2026-12-20 09:19 UTC. Data: Binance (publik), BTCUSDT 1h, BTCUSDT 4h, BTCUSDT 15m, ETHUSDT 1h, ETHUSDT 4h, ETHUSDT 15m, SOLUSDT 1h, SOLUSDT 4h, SOLUSDT 15m, XRPUSDT 1h, XRPUSDT 4h, XRPUSDT 15m.
Alla affärer följer botens regler: signal på stängd candle, ATR-stop och take-profit, 0,1 % avgift per sida, hela kapitalet i varje affär (ränta på ränta). Allt är simulering, inga riktiga pengar.

"Buy & hold" = köp i början och sitta still hela tiden. Det är måttstocken: en strategi är bara värd något om den slår den efter avgifter och helst med mindre nedgångar.

## 1. Översikt (risk 5)

| Marknad | Period | Buy & hold | (största nedgång) | AUTO | (nedgång) | affärer | Slump-köp | Median av alla strategier |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | 2019-02-03 – 2026-12-20 | 1244 % | -77 % | -79 % | -82 % | 687 | -98 % | -87 % |
| BTCUSDT 4h | 2019-05-14 – 2026-12-20 | 500 % | -77 % | 172 % | -30 % | 240 | -23 % | -31 % |
| BTCUSDT 15m | 2024-12-28 – 2026-12-20 | -51 % | -67 % | -51 % | -52 % | 315 | -99 % | -91 % |
| ETHUSDT 1h | 2019-02-03 – 2026-12-20 | 1333 % | -81 % | -94 % | -96 % | 832 | -97 % | -90 % |
| ETHUSDT 4h | 2019-05-14 – 2026-12-20 | 662 % | -81 % | -23 % | -80 % | 276 | 55 % | -62 % |
| ETHUSDT 15m | 2024-12-28 – 2026-12-20 | -55 % | -74 % | -62 % | -70 % | 549 | -99 % | -90 % |
| SOLUSDT 1h | 2020-09-13 – 2026-12-20 | 1779 % | -97 % | -97 % | -98 % | 730 | -98 % | -87 % |
| SOLUSDT 4h | 2020-12-23 – 2026-12-20 | 4165 % | -97 % | -86 % | -94 % | 224 | -55 % | -25 % |
| SOLUSDT 15m | 2024-12-28 – 2026-12-20 | -69 % | -82 % | -78 % | -80 % | 636 | -99 % | -84 % |
| XRPUSDT 1h | 2019-02-03 – 2026-12-20 | 156 % | -85 % | -98 % | -98 % | 770 | -100 % | -91 % |
| XRPUSDT 4h | 2019-05-14 – 2026-12-20 | 97 % | -84 % | 66 % | -65 % | 219 | -89 % | -51 % |
| XRPUSDT 15m | 2024-12-28 – 2026-12-20 | -64 % | -81 % | -71 % | -73 % | 530 | -100 % | -91 % |

AUTO slog buy & hold på avkastning i **1 av 12** marknader, på avkastning per risk (avkastning / största nedgång) i **0 av 12**, och var plus i 2 av 12.

## 2. Strategierna var för sig (alla risknivåer, alla marknader)

"Slår B&H" = i hur många av alla tester (marknad x risknivå) strategin hade högre avkastning än buy & hold. "Slår slump" = högre än slumpköp med samma stop/TP. "Plus" = avkastning över 0.

| Strategi | Typ | Snitt-avkastning | Median | Slår B&H | Slår slump | Plus | Snitt största nedgång | Snitt affärer |
|---|---|---|---|---|---|---|---|---|
| Ichimoku (TK-kors över molnet) | trend | +19.1 % | -60.5 % | 0/36 | 32/36 | 13/36 | -64 % | 525 |
| Keltner breakout (EMA 20 + 2 ATR) | trend | +6.1 % | -75.3 % | 1/36 | 36/36 | 11/36 | -77 % | 1009 |
| RSI-dip i upptrend (EMA 100) | revert | -2.2 % | -6.5 % | 12/36 | 32/36 | 10/36 | -12 % | 29 |
| EMA 50/200 (Golden Cross) | trend | -10.9 % | -26.1 % | 12/36 | 32/36 | 8/36 | -38 % | 148 |
| Donchian 55/20 (Turtle) | trend | -17.6 % | -74.6 % | 1/36 | 34/36 | 8/36 | -76 % | 757 |
| Donchian 20/10 (breakout) | trend | -58.5 % | -91.9 % | 1/36 | 26/36 | 5/36 | -89 % | 1345 |
| SuperTrend 10/3 | trend | -60.0 % | -76.0 % | 0/36 | 29/36 | 2/36 | -76 % | 608 |
| SMA 20/50 | trend | -64.7 % | -76.8 % | 0/36 | 29/36 | 3/36 | -76 % | 583 |
| EMA 9/21 | trend | -70.1 % | -93.8 % | 0/36 | 25/36 | 2/36 | -87 % | 1144 |
| EMA 3/8 (snabbtest) | trend | -72.0 % | -100.0 % | 0/36 | 3/36 | 2/36 | -95 % | 3280 |
| ADX/DI trend 14 | trend | -77.8 % | -88.7 % | 0/36 | 27/36 | 0/36 | -83 % | 788 |
| MACD 12/26/9 | trend | -82.0 % | -99.2 % | 0/36 | 13/36 | 1/36 | -94 % | 1963 |
| Stochastic 14/3/3 | revert | -82.7 % | -98.6 % | 0/36 | 14/36 | 1/36 | -92 % | 1355 |
| RSI 14 (köp under 30, sälj över 70) | revert | -88.2 % | -92.9 % | 0/36 | 22/36 | 0/36 | -92 % | 803 |
| Bollinger 20/2 (mean reversion) | revert | -97.4 % | -99.2 % | 0/36 | 9/36 | 0/36 | -98 % | 1797 |

## 3. Håll-ut-testet: fungerar det att välja "bästa" strategin i efterhand?

Perioden delas på mitten. De 3 bästa strategierna på första halvan väljs ut, och mäts sedan på andra halvan som de aldrig "sett". Om historiskt bra betyder framtida bra ska de ligga över snittet.

| Marknad | Delningsdatum | Valda | Deras avkastning 2:a halvan | Snitt av ALLA strategier 2:a halvan | Buy & hold 2:a halvan |
|---|---|---|---|---|---|
| BTCUSDT 1h | 2023-01-13 | Keltner breakout (EMA 20 + 2 ATR), RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross) | -23.5 % | -65.5 % | +147.2 % |
| BTCUSDT 4h | 2023-03-05 | Ichimoku (TK-kors över molnet), Donchian 55/20 (Turtle), Donchian 20/10 (breakout) | +1.4 % | -14.3 % | +107.6 % |
| BTCUSDT 15m | 2025-12-24 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -26.6 % | -69.2 % | -46.9 % |
| ETHUSDT 1h | 2023-01-13 | Keltner breakout (EMA 20 + 2 ATR), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -47.9 % | -71.5 % | +10.1 % |
| ETHUSDT 4h | 2023-03-05 | Keltner breakout (EMA 20 + 2 ATR), Donchian 55/20 (Turtle), EMA 9/21 | -13.2 % | -30.3 % | -1.3 % |
| ETHUSDT 15m | 2025-12-24 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -28.5 % | -68.7 % | -47.3 % |
| SOLUSDT 1h | 2023-11-02 | Ichimoku (TK-kors över molnet), EMA 9/21, RSI-dip i upptrend (EMA 100) | -16.3 % | -57.4 % | +36.8 % |
| SOLUSDT 4h | 2023-12-23 | EMA 3/8 (snabbtest), Ichimoku (TK-kors över molnet), MACD 12/26/9 | -26.8 % | -20.7 % | -36.4 % |
| SOLUSDT 15m | 2025-12-24 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), SMA 20/50 | -25.0 % | -66.5 % | -51.4 % |
| XRPUSDT 1h | 2023-01-13 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), RSI 14 (köp under 30, sälj över 70) | -38.2 % | -68.3 % | +110.1 % |
| XRPUSDT 4h | 2023-03-05 | Stochastic 14/3/3, EMA 50/200 (Golden Cross), Donchian 20/10 (breakout) | +10.7 % | +5.1 % | +109.8 % |
| XRPUSDT 15m | 2025-12-24 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -33.0 % | -67.6 % | -58.3 % |

De utvalda slog snittet av alla strategier i **11 av 12** fall och buy & hold i **5 av 12**. Slumpen ger ungefär hälften, så mycket över det tyder på riktig förmåga, nära hälften tyder på att urvalet mest var tur.

## 4. AUTO år för år mot buy & hold (risk 5)

| Marknad | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | AUTO -26 / B&H 108 | AUTO -1 / B&H 302 | AUTO -16 / B&H 59 | AUTO -24 / B&H -65 | AUTO -27 / B&H 155 | AUTO -21 / B&H 120 | AUTO -24 / B&H -7 | AUTO -0 / B&H -47 |
| BTCUSDT 4h | AUTO 60 / B&H -7 | AUTO 63 / B&H 300 | AUTO 0 / B&H 58 | AUTO -8 / B&H -65 | AUTO 21 / B&H 155 | AUTO 15 / B&H 121 | AUTO -12 / B&H -7 | AUTO -10 / B&H -47 |
| BTCUSDT 15m | – | – | – | – | – | – | AUTO -34 / B&H -7 | AUTO -26 / B&H -47 |
| ETHUSDT 1h | AUTO -37 / B&H 19 | AUTO 0 / B&H 470 | AUTO -39 / B&H 400 | AUTO -33 / B&H -68 | AUTO -31 / B&H 91 | AUTO -34 / B&H 45 | AUTO -17 / B&H -12 | AUTO -40 / B&H -48 |
| ETHUSDT 4h | AUTO -6 / B&H -37 | AUTO 64 / B&H 464 | AUTO 140 / B&H 393 | AUTO -32 / B&H -68 | AUTO -35 / B&H 91 | AUTO -35 / B&H 46 | AUTO 19 / B&H -12 | AUTO -41 / B&H -48 |
| ETHUSDT 15m | – | – | – | – | – | – | AUTO -36 / B&H -11 | AUTO -39 / B&H -48 |
| SOLUSDT 1h | – | AUTO -50 / B&H -53 | AUTO -45 / B&H 10886 | AUTO -72 / B&H -94 | AUTO -26 / B&H 916 | AUTO -43 / B&H 85 | AUTO -24 / B&H -35 | AUTO 3 / B&H -52 |
| SOLUSDT 4h | – | – | AUTO -40 / B&H 10484 | AUTO -36 / B&H -94 | AUTO -6 / B&H 918 | AUTO -46 / B&H 83 | AUTO -16 / B&H -35 | AUTO -22 / B&H -52 |
| SOLUSDT 15m | – | – | – | – | – | – | AUTO -61 / B&H -35 | AUTO -41 / B&H -52 |
| XRPUSDT 1h | AUTO -55 / B&H -37 | AUTO 0 / B&H 14 | AUTO -65 / B&H 274 | AUTO -44 / B&H -60 | AUTO -33 / B&H 81 | AUTO -20 / B&H 237 | AUTO -49 / B&H -13 | AUTO -14 / B&H -58 |
| XRPUSDT 4h | AUTO -32 / B&H -51 | AUTO 57 / B&H 13 | AUTO 6 / B&H 264 | AUTO 14 / B&H -60 | AUTO 25 / B&H 82 | AUTO 55 / B&H 239 | AUTO -23 / B&H -13 | AUTO -13 / B&H -57 |
| XRPUSDT 15m | – | – | – | – | – | – | AUTO -62 / B&H -12 | AUTO -22 / B&H -58 |

(Procent. AUTO / buy & hold.) AUTO slog buy & hold i 28 av 69 marknadsår. I år då marknaden föll slog den buy & hold i 27 av 37.

## 5. Hjälper det att handla snabbare?

| Tidsintervall | Snitt AUTO-avkastning | Snitt buy & hold | Snitt affärer | Snitt avgifter (andel av kapitalet, ca) |
|---|---|---|---|---|
| 15m | -65.6 % | -59.9 % | 508 | 102 % |
| 1h | -92.0 % | +1128.0 % | 755 | 151 % |
| 4h | +32.2 % | +1356.2 % | 240 | 48 % |

Obs: 15m täcker bara de senaste två åren, så jämför kolumnen mot buy & hold för samma period, inte mot 1h/4h-raderna.

## 6. Slutsats (automatiskt genererad ur siffrorna ovan)

- AUTO slog **inte** buy & hold på avkastning i de flesta marknader.
- Inte heller risken per avkastad krona var tydligt bättre än buy & hold.
- Håll-ut-testet: de utvalda strategierna förlorade mindre än genomsnittet av alla strategier (11 av 12), men slog buy & hold bara i 5 av 12. Att välja bland strategier hjälper alltså lite, men räcker inte för att slå att bara köpa och behålla.
- Att handla snabbare (1h) gav sämre resultat än långsammare (4h): avgifterna och falska signaler äter upp vinsterna.

**Viktigt:** historik garanterar ingenting. Kryptomarknaden har haft både extrema uppgångar och fall under perioden, och resultaten beror mycket på just den. Testerna använder inga inställningar som trimmats mot datan (strategiernas parametrar är standardvärden), men att jag tittar på många strategier ökar ändå risken att någon ser bra ut av ren slump. Använd inte detta som finansiell rådgivning.