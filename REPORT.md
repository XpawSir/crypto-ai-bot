# CryptoAI – forskningsrapport

Skapad: 2026-12-27 10:14 UTC. Data: Binance (publik), BTCUSDT 1h, BTCUSDT 4h, BTCUSDT 15m, ETHUSDT 1h, ETHUSDT 4h, ETHUSDT 15m, SOLUSDT 1h, SOLUSDT 4h, SOLUSDT 15m, XRPUSDT 1h, XRPUSDT 4h, XRPUSDT 15m.
Alla affärer följer botens regler: signal på stängd candle, ATR-stop och take-profit, 0,1 % avgift per sida, hela kapitalet i varje affär (ränta på ränta). Allt är simulering, inga riktiga pengar.

"Buy & hold" = köp i början och sitta still hela tiden. Det är måttstocken: en strategi är bara värd något om den slår den efter avgifter och helst med mindre nedgångar.

## 1. Översikt (risk 5)

| Marknad | Period | Buy & hold | (största nedgång) | AUTO | (nedgång) | affärer | Slump-köp | Median av alla strategier |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | 2019-02-03 – 2026-12-27 | 1333 % | -77 % | -79 % | -82 % | 689 | -98 % | -87 % |
| BTCUSDT 4h | 2019-05-14 – 2026-12-27 | 540 % | -77 % | 172 % | -30 % | 240 | -18 % | -33 % |
| BTCUSDT 15m | 2025-01-04 – 2026-12-27 | -49 % | -67 % | -51 % | -52 % | 320 | -99 % | -91 % |
| ETHUSDT 1h | 2019-02-03 – 2026-12-27 | 1371 % | -81 % | -94 % | -96 % | 835 | -97 % | -90 % |
| ETHUSDT 4h | 2019-05-14 – 2026-12-27 | 682 % | -81 % | -23 % | -80 % | 276 | 64 % | -61 % |
| ETHUSDT 15m | 2025-01-04 – 2026-12-27 | -56 % | -74 % | -62 % | -70 % | 550 | -99 % | -91 % |
| SOLUSDT 1h | 2020-09-13 – 2026-12-27 | 1797 % | -97 % | -97 % | -98 % | 732 | -98 % | -88 % |
| SOLUSDT 4h | 2020-12-23 – 2026-12-27 | 4205 % | -97 % | -86 % | -94 % | 224 | -52 % | -30 % |
| SOLUSDT 15m | 2025-01-04 – 2026-12-27 | -72 % | -82 % | -77 % | -80 % | 631 | -99 % | -86 % |
| XRPUSDT 1h | 2019-02-03 – 2026-12-27 | 163 % | -85 % | -98 % | -98 % | 771 | -100 % | -91 % |
| XRPUSDT 4h | 2019-05-14 – 2026-12-27 | 103 % | -84 % | 66 % | -65 % | 219 | -88 % | -49 % |
| XRPUSDT 15m | 2025-01-04 – 2026-12-27 | -67 % | -81 % | -72 % | -73 % | 531 | -100 % | -91 % |

AUTO slog buy & hold på avkastning i **0 av 12** marknader, på avkastning per risk (avkastning / största nedgång) i **0 av 12**, och var plus i 2 av 12.

## 2. Strategierna var för sig (alla risknivåer, alla marknader)

"Slår B&H" = i hur många av alla tester (marknad x risknivå) strategin hade högre avkastning än buy & hold. "Slår slump" = högre än slumpköp med samma stop/TP. "Plus" = avkastning över 0.

| Strategi | Typ | Snitt-avkastning | Median | Slår B&H | Slår slump | Plus | Snitt största nedgång | Snitt affärer |
|---|---|---|---|---|---|---|---|---|
| Ichimoku (TK-kors över molnet) | trend | +18.9 % | -60.1 % | 0/36 | 33/36 | 13/36 | -64 % | 526 |
| Keltner breakout (EMA 20 + 2 ATR) | trend | +4.0 % | -76.1 % | 1/36 | 36/36 | 12/36 | -77 % | 1011 |
| RSI-dip i upptrend (EMA 100) | revert | -2.1 % | -5.8 % | 12/36 | 32/36 | 10/36 | -12 % | 29 |
| EMA 50/200 (Golden Cross) | trend | -10.9 % | -23.3 % | 12/36 | 32/36 | 8/36 | -38 % | 148 |
| Donchian 55/20 (Turtle) | trend | -19.8 % | -74.8 % | 1/36 | 34/36 | 8/36 | -76 % | 757 |
| Donchian 20/10 (breakout) | trend | -59.6 % | -91.8 % | 0/36 | 26/36 | 5/36 | -89 % | 1347 |
| SuperTrend 10/3 | trend | -60.7 % | -75.9 % | 0/36 | 29/36 | 2/36 | -77 % | 610 |
| SMA 20/50 | trend | -65.2 % | -76.5 % | 0/36 | 29/36 | 3/36 | -76 % | 584 |
| EMA 9/21 | trend | -70.1 % | -93.7 % | 0/36 | 25/36 | 2/36 | -87 % | 1146 |
| EMA 3/8 (snabbtest) | trend | -72.5 % | -100.0 % | 0/36 | 3/36 | 2/36 | -95 % | 3284 |
| ADX/DI trend 14 | trend | -77.8 % | -88.8 % | 0/36 | 27/36 | 0/36 | -83 % | 790 |
| MACD 12/26/9 | trend | -81.9 % | -99.2 % | 0/36 | 13/36 | 1/36 | -94 % | 1966 |
| Stochastic 14/3/3 | revert | -82.0 % | -98.7 % | 0/36 | 16/36 | 1/36 | -92 % | 1358 |
| RSI 14 (köp under 30, sälj över 70) | revert | -88.0 % | -92.9 % | 0/36 | 22/36 | 0/36 | -92 % | 804 |
| Bollinger 20/2 (mean reversion) | revert | -97.3 % | -99.2 % | 0/36 | 9/36 | 0/36 | -98 % | 1798 |

## 3. Håll-ut-testet: fungerar det att välja "bästa" strategin i efterhand?

Perioden delas på mitten. De 3 bästa strategierna på första halvan väljs ut, och mäts sedan på andra halvan som de aldrig "sett". Om historiskt bra betyder framtida bra ska de ligga över snittet.

| Marknad | Delningsdatum | Valda | Deras avkastning 2:a halvan | Snitt av ALLA strategier 2:a halvan | Buy & hold 2:a halvan |
|---|---|---|---|---|---|
| BTCUSDT 1h | 2023-01-16 | Keltner breakout (EMA 20 + 2 ATR), RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross) | -22.2 % | -65.6 % | +137.7 % |
| BTCUSDT 4h | 2023-03-08 | Ichimoku (TK-kors över molnet), Donchian 55/20 (Turtle), Donchian 20/10 (breakout) | +2.0 % | -13.6 % | +125.1 % |
| BTCUSDT 15m | 2025-12-31 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -24.9 % | -68.8 % | -44.4 % |
| ETHUSDT 1h | 2023-01-16 | Keltner breakout (EMA 20 + 2 ATR), Ichimoku (TK-kors över molnet), EMA 50/200 (Golden Cross) | -47.5 % | -71.6 % | +3.1 % |
| ETHUSDT 4h | 2023-03-08 | Keltner breakout (EMA 20 + 2 ATR), Donchian 55/20 (Turtle), EMA 9/21 | -17.7 % | -30.7 % | +2.3 % |
| ETHUSDT 15m | 2025-12-31 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -27.9 % | -68.5 % | -47.3 % |
| SOLUSDT 1h | 2023-11-05 | EMA 9/21, Ichimoku (TK-kors över molnet), RSI-dip i upptrend (EMA 100) | -13.5 % | -56.4 % | +47.1 % |
| SOLUSDT 4h | 2023-12-26 | EMA 3/8 (snabbtest), Ichimoku (TK-kors över molnet), MACD 12/26/9 | -28.3 % | -23.2 % | -45.6 % |
| SOLUSDT 15m | 2025-12-31 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), SMA 20/50 | -24.4 % | -66.4 % | -52.6 % |
| XRPUSDT 1h | 2023-01-16 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), RSI 14 (köp under 30, sälj över 70) | -37.7 % | -68.8 % | +108.8 % |
| XRPUSDT 4h | 2023-03-08 | Stochastic 14/3/3, EMA 50/200 (Golden Cross), Donchian 20/10 (breakout) | +10.7 % | +5.4 % | +103.4 % |
| XRPUSDT 15m | 2025-12-31 | RSI-dip i upptrend (EMA 100), EMA 50/200 (Golden Cross), Ichimoku (TK-kors över molnet) | -32.9 % | -67.6 % | -57.2 % |

De utvalda slog snittet av alla strategier i **11 av 12** fall och buy & hold i **5 av 12**. Slumpen ger ungefär hälften, så mycket över det tyder på riktig förmåga, nära hälften tyder på att urvalet mest var tur.

## 4. AUTO år för år mot buy & hold (risk 5)

| Marknad | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
|---|---|---|---|---|---|---|---|---|
| BTCUSDT 1h | AUTO -26 / B&H 108 | AUTO -1 / B&H 302 | AUTO -16 / B&H 59 | AUTO -24 / B&H -65 | AUTO -27 / B&H 155 | AUTO -21 / B&H 120 | AUTO -24 / B&H -7 | AUTO -3 / B&H -44 |
| BTCUSDT 4h | AUTO 60 / B&H -7 | AUTO 63 / B&H 300 | AUTO 0 / B&H 58 | AUTO -8 / B&H -65 | AUTO 21 / B&H 155 | AUTO 15 / B&H 121 | AUTO -12 / B&H -7 | AUTO -10 / B&H -44 |
| BTCUSDT 15m | – | – | – | – | – | – | AUTO -34 / B&H -11 | AUTO -26 / B&H -43 |
| ETHUSDT 1h | AUTO -37 / B&H 19 | AUTO 0 / B&H 470 | AUTO -39 / B&H 400 | AUTO -33 / B&H -68 | AUTO -31 / B&H 91 | AUTO -34 / B&H 45 | AUTO -17 / B&H -12 | AUTO -35 / B&H -47 |
| ETHUSDT 4h | AUTO -6 / B&H -37 | AUTO 64 / B&H 464 | AUTO 140 / B&H 393 | AUTO -32 / B&H -68 | AUTO -35 / B&H 91 | AUTO -35 / B&H 46 | AUTO 19 / B&H -12 | AUTO -41 / B&H -47 |
| ETHUSDT 15m | – | – | – | – | – | – | AUTO -36 / B&H -18 | AUTO -40 / B&H -47 |
| SOLUSDT 1h | – | AUTO -50 / B&H -53 | AUTO -45 / B&H 10886 | AUTO -72 / B&H -94 | AUTO -26 / B&H 916 | AUTO -43 / B&H 85 | AUTO -24 / B&H -35 | AUTO 1 / B&H -52 |
| SOLUSDT 4h | – | – | AUTO -40 / B&H 10484 | AUTO -36 / B&H -94 | AUTO -6 / B&H 918 | AUTO -46 / B&H 83 | AUTO -16 / B&H -35 | AUTO -22 / B&H -52 |
| SOLUSDT 15m | – | – | – | – | – | – | AUTO -62 / B&H -42 | AUTO -40 / B&H -52 |
| XRPUSDT 1h | AUTO -55 / B&H -37 | AUTO 0 / B&H 14 | AUTO -65 / B&H 274 | AUTO -44 / B&H -60 | AUTO -33 / B&H 81 | AUTO -20 / B&H 237 | AUTO -49 / B&H -13 | AUTO -12 / B&H -56 |
| XRPUSDT 4h | AUTO -32 / B&H -51 | AUTO 57 / B&H 13 | AUTO 6 / B&H 264 | AUTO 14 / B&H -60 | AUTO 25 / B&H 82 | AUTO 55 / B&H 239 | AUTO -23 / B&H -13 | AUTO -13 / B&H -56 |
| XRPUSDT 15m | – | – | – | – | – | – | AUTO -63 / B&H -24 | AUTO -23 / B&H -56 |

(Procent. AUTO / buy & hold.) AUTO slog buy & hold i 28 av 69 marknadsår. I år då marknaden föll slog den buy & hold i 27 av 37.

## 5. Hjälper det att handla snabbare?

| Tidsintervall | Snitt AUTO-avkastning | Snitt buy & hold | Snitt affärer | Snitt avgifter (andel av kapitalet, ca) |
|---|---|---|---|---|
| 15m | -65.5 % | -61.2 % | 508 | 102 % |
| 1h | -92.0 % | +1166.0 % | 757 | 151 % |
| 4h | +32.2 % | +1382.4 % | 240 | 48 % |

Obs: 15m täcker bara de senaste två åren, så jämför kolumnen mot buy & hold för samma period, inte mot 1h/4h-raderna.

## 6. Slutsats (automatiskt genererad ur siffrorna ovan)

- AUTO slog **inte** buy & hold på avkastning i de flesta marknader.
- Inte heller risken per avkastad krona var tydligt bättre än buy & hold.
- Håll-ut-testet: de utvalda strategierna förlorade mindre än genomsnittet av alla strategier (11 av 12), men slog buy & hold bara i 5 av 12. Att välja bland strategier hjälper alltså lite, men räcker inte för att slå att bara köpa och behålla.
- Att handla snabbare (1h) gav sämre resultat än långsammare (4h): avgifterna och falska signaler äter upp vinsterna.

**Viktigt:** historik garanterar ingenting. Kryptomarknaden har haft både extrema uppgångar och fall under perioden, och resultaten beror mycket på just den. Testerna använder inga inställningar som trimmats mot datan (strategiernas parametrar är standardvärden), men att jag tittar på många strategier ökar ändå risken att någon ser bra ut av ren slump. Använd inte detta som finansiell rådgivning.