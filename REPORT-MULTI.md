# Flerslagstest: daglig trendföljning

## A: ETF:er + Bitcoin (från 2015)

Skapad 2026-12-20 09:21 UTC. Period 2015-09-08 – 2026-12-20 (delningsdatum för håll-ut-test: 2021-04-30). Tillgångar: SPY, QQQ, EFA, EEM, TLT, GLD, DBC, VNQ, BTC-USD. Kostnad 0,10 % per handlad krona. Signaler fördröjda en dag. Justerade kurser (utdelning ingår).

Mått: CAGR = årlig tillväxt, Max ned = största nedgång, Calmar = CAGR / största nedgång (högre är bättre avkastning per risk), Sharpe = avkastning per svängning, Affärsdagar/år = hur många dagar om året som boten faktiskt handlar.

### Riktmärken

| | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Köp och behåll SPY (S&P 500) | 345 % | 14 % | -34 % | 0.83 | 0.42 |
| Köp och behåll lika delar (månadsvis ombalans) | 504 % | 17 % | -29 % | 1.17 | 0.59 |
| Köp och behåll 60/40 (SPY/TLT, månadsvis ombalans) | 149 % | 8 % | -28 % | 0.78 | 0.31 |
| Köp och behåll Bitcoin | 18979 % | 59 % | -83 % | 1.04 | 0.71 |

### Topp 12 av 32 strategier (efter Calmar, hela perioden)

| Strategi | Total | CAGR | Max ned | Sharpe | Calmar | Affärsdagar/år |
|---|---|---|---|---|---|---|
| Trendkorg SMA 200, ombalans var 7:e dag | 321 % | 14 % | -11 % | 1.40 | 1.23 | 40 |
| Tidsserie-momentum 180d, ombalans var 1:e dag | 294 % | 13 % | -12 % | 1.33 | 1.06 | 97 |
| Riskviktad trend SMA 200, ombalans var 7:e dag | 149 % | 8 % | -8 % | 1.15 | 1.02 | 49 |
| Trendkorg SMA 100, ombalans var 7:e dag | 325 % | 14 % | -14 % | 1.47 | 0.98 | 42 |
| Trendkorg SMA 200, ombalans var 1:e dag | 266 % | 12 % | -12 % | 1.28 | 0.98 | 99 |
| Tidsserie-momentum 180d, ombalans var 7:e dag | 301 % | 13 % | -14 % | 1.33 | 0.92 | 39 |
| Trendkorg SMA 150, ombalans var 7:e dag | 287 % | 13 % | -14 % | 1.34 | 0.91 | 41 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 299 % | 13 % | -15 % | 1.28 | 0.88 | 97 |
| Trendkorg SMA 50, ombalans var 7:e dag | 341 % | 14 % | -16 % | 1.55 | 0.86 | 46 |
| Trendkorg SMA 150, ombalans var 1:e dag | 278 % | 12 % | -15 % | 1.35 | 0.86 | 103 |
| Dubbelmomentum 90d, topp 3, filter SMA 200 (veckovis) | 1081 % | 24 % | -29 % | 1.17 | 0.86 | 39 |
| Tidsserie-momentum 120d, ombalans var 7:e dag | 286 % | 13 % | -15 % | 1.33 | 0.84 | 40 |

### Robusthet: hela rutnätet, inte bara de bästa

| Familj | Antal | Median-CAGR | Median Max ned | Slår köp och behåll lika delar på Calmar (hela / 1:a halvan / 2:a halvan) | Slår SPY (S&P 500) på Calmar (hela / 1:a / 2:a) |
|---|---|---|---|---|---|
| Trendkorg | 12 | 12 % | -16 % | 11/12 / 11/12 / 9/12 | 12/12 / 12/12 / 2/12 |
| Tidsserie-momentum | 12 | 13 % | -18 % | 12/12 / 9/12 / 8/12 | 12/12 / 12/12 / 5/12 |
| Riskviktad trend | 4 | 8 % | -10 % | 3/4 / 3/4 / 3/4 | 4/4 / 4/4 / 2/4 |
| Dubbelmomentum | 4 | 26 % | -35 % | 3/4 / 4/4 / 0/4 | 4/4 / 4/4 / 0/4 |

### Daglig eller långsammare ombalansering?

| Ombalans | Median-CAGR | Median Calmar | Median affärsdagar/år |
|---|---|---|---|
| var 1:e dag | 12 % | 0.80 | 118 |
| var 7:e dag | 13 % | 0.89 | 42 |
| var 30:e dag | 12 % | 0.65 | 12 |

### Håll-ut-test

Bästa strategierna på första halvan (efter Calmar), mätta på andra halvan som de inte sett.

| Strategi (vald på 1:a halvan) | Calmar 1:a | CAGR 2:a | Max ned 2:a | Calmar 2:a |
|---|---|---|---|---|
| Trendkorg SMA 200, ombalans var 7:e dag | 2.01 | 6 % | -11 % | 0.52 |
| Tidsserie-momentum 180d, ombalans var 7:e dag | 1.90 | 6 % | -14 % | 0.40 |
| Tidsserie-momentum 180d, ombalans var 1:e dag | 1.81 | 6 % | -12 % | 0.50 |
| Trendkorg SMA 100, ombalans var 7:e dag | 1.81 | 6 % | -14 % | 0.41 |
| Tidsserie-momentum 60d, ombalans var 1:e dag | 1.79 | 3 % | -19 % | 0.15 |
| Riskviktad trend SMA 200, ombalans var 7:e dag | 1.72 | 5 % | -8 % | 0.58 |
| *Köp och behåll SPY (S&P 500) (2:a halvan)* | | 12 % | -25 % | 0.48 |
| *Köp och behåll lika delar (månadsvis ombalans) (2:a halvan)* | | 8 % | -29 % | 0.28 |

### Slutsats (automatisk)

- Av 32 strategier slog 20 köp och behåll lika delar på avkastning per risk (Calmar) på andra halvan, och 9 slog SPY (S&P 500).
- De 6 som var bäst på första halvan slog lika delar på Calmar i 5 av 6 och på tillväxt (CAGR) i 0 av 6 på andra halvan.
- Mediannedgången var -16 % mot -29 % för lika delar och -34 % för SPY (S&P 500).

Läs med försiktighet: många varianter ger risk för tur, få tillgångar och få marknadscykler. Historik garanterar ingenting.

## B: ETF:er + Bitcoin + Ethereum (från 2018)

Skapad 2026-12-20 09:21 UTC. Period 2018-09-08 – 2026-12-20 (delningsdatum för håll-ut-test: 2022-10-30). Tillgångar: SPY, QQQ, TLT, GLD, DBC, BTC-USD, ETH-USD. Kostnad 0,10 % per handlad krona. Signaler fördröjda en dag. Justerade kurser (utdelning ingår).

Mått: CAGR = årlig tillväxt, Max ned = största nedgång, Calmar = CAGR / största nedgång (högre är bättre avkastning per risk), Sharpe = avkastning per svängning, Affärsdagar/år = hur många dagar om året som boten faktiskt handlar.

### Riktmärken

| | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Köp och behåll SPY (S&P 500) | 187 % | 14 % | -34 % | 0.75 | 0.40 |
| Köp och behåll lika delar (månadsvis ombalans) | 441 % | 23 % | -39 % | 0.98 | 0.58 |
| Köp och behåll 60/40 (SPY/TLT, månadsvis ombalans) | 87 % | 8 % | -28 % | 0.67 | 0.28 |
| Köp och behåll Bitcoin | 646 % | 27 % | -77 % | 0.71 | 0.36 |

### Topp 12 av 32 strategier (efter Calmar, hela perioden)

| Strategi | Total | CAGR | Max ned | Sharpe | Calmar | Affärsdagar/år |
|---|---|---|---|---|---|---|
| Tidsserie-momentum 120d, ombalans var 7:e dag | 341 % | 20 % | -17 % | 1.22 | 1.13 | 39 |
| Tidsserie-momentum 250d, ombalans var 7:e dag | 318 % | 19 % | -17 % | 1.13 | 1.09 | 40 |
| Trendkorg SMA 50, ombalans var 7:e dag | 369 % | 21 % | -19 % | 1.34 | 1.08 | 45 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 256 % | 17 % | -17 % | 1.02 | 1.00 | 126 |
| Trendkorg SMA 150, ombalans var 1:e dag | 357 % | 20 % | -21 % | 1.28 | 0.96 | 122 |
| Tidsserie-momentum 120d, ombalans var 30:e dag | 312 % | 19 % | -20 % | 1.09 | 0.94 | 11 |
| Trendkorg SMA 50, ombalans var 30:e dag | 302 % | 18 % | -20 % | 1.15 | 0.91 | 12 |
| Tidsserie-momentum 250d, ombalans var 30:e dag | 258 % | 17 % | -18 % | 0.98 | 0.90 | 11 |
| Tidsserie-momentum 120d, ombalans var 1:e dag | 285 % | 18 % | -21 % | 1.11 | 0.85 | 130 |
| Trendkorg SMA 200, ombalans var 1:e dag | 282 % | 18 % | -21 % | 1.13 | 0.85 | 118 |
| Trendkorg SMA 50, ombalans var 1:e dag | 392 % | 21 % | -25 % | 1.39 | 0.85 | 159 |
| Trendkorg SMA 150, ombalans var 7:e dag | 284 % | 18 % | -21 % | 1.11 | 0.82 | 38 |

### Robusthet: hela rutnätet, inte bara de bästa

| Familj | Antal | Median-CAGR | Median Max ned | Slår köp och behåll lika delar på Calmar (hela / 1:a halvan / 2:a halvan) | Slår SPY (S&P 500) på Calmar (hela / 1:a / 2:a) |
|---|---|---|---|---|---|
| Trendkorg | 12 | 18 % | -23 % | 11/12 / 12/12 / 9/12 | 12/12 / 12/12 / 6/12 |
| Tidsserie-momentum | 12 | 17 % | -20 % | 9/12 / 11/12 / 3/12 | 12/12 / 12/12 / 1/12 |
| Riskviktad trend | 4 | 10 % | -14 % | 4/4 / 4/4 / 4/4 | 4/4 / 4/4 / 3/4 |
| Dubbelmomentum | 4 | 24 % | -51 % | 1/4 / 2/4 / 0/4 | 2/4 / 4/4 / 0/4 |

### Daglig eller långsammare ombalansering?

| Ombalans | Median-CAGR | Median Calmar | Median affärsdagar/år |
|---|---|---|---|
| var 1:e dag | 18 % | 0.83 | 134 |
| var 7:e dag | 17 % | 0.81 | 40 |
| var 30:e dag | 16 % | 0.68 | 12 |

### Håll-ut-test

Bästa strategierna på första halvan (efter Calmar), mätta på andra halvan som de inte sett.

| Strategi (vald på 1:a halvan) | Calmar 1:a | CAGR 2:a | Max ned 2:a | Calmar 2:a |
|---|---|---|---|---|
| Tidsserie-momentum 120d, ombalans var 7:e dag | 1.94 | 9 % | -16 % | 0.56 |
| Trendkorg SMA 150, ombalans var 1:e dag | 1.79 | 12 % | -10 % | 1.26 |
| Trendkorg SMA 50, ombalans var 7:e dag | 1.68 | 15 % | -9 % | 1.64 |
| Tidsserie-momentum 250d, ombalans var 7:e dag | 1.65 | 12 % | -17 % | 0.68 |
| Trendkorg SMA 50, ombalans var 1:e dag | 1.65 | 13 % | -10 % | 1.34 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 1.57 | 9 % | -16 % | 0.58 |
| *Köp och behåll SPY (S&P 500) (2:a halvan)* | | 18 % | -19 % | 0.95 |
| *Köp och behåll lika delar (månadsvis ombalans) (2:a halvan)* | | 17 % | -23 % | 0.74 |

### Slutsats (automatisk)

- Av 32 strategier slog 16 köp och behåll lika delar på avkastning per risk (Calmar) på andra halvan, och 10 slog SPY (S&P 500).
- De 6 som var bäst på första halvan slog lika delar på Calmar i 3 av 6 och på tillväxt (CAGR) i 0 av 6 på andra halvan.
- Mediannedgången var -21 % mot -39 % för lika delar och -34 % för SPY (S&P 500).

Läs med försiktighet: många varianter ger risk för tur, få tillgångar och få marknadscykler. Historik garanterar ingenting.

Historik garanterar ingenting, och inget här är finansiell rådgivning. Alla resultat är simuleringar.