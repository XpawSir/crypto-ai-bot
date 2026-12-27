# Flerslagstest: daglig trendföljning

## A: ETF:er + Bitcoin (från 2015)

Skapad 2026-12-27 10:15 UTC. Period 2015-09-08 – 2026-12-27 (delningsdatum för håll-ut-test: 2021-05-03). Tillgångar: SPY, QQQ, EFA, EEM, TLT, GLD, DBC, VNQ, BTC-USD. Kostnad 0,10 % per handlad krona. Signaler fördröjda en dag. Justerade kurser (utdelning ingår).

Mått: CAGR = årlig tillväxt, Max ned = största nedgång, Calmar = CAGR / största nedgång (högre är bättre avkastning per risk), Sharpe = avkastning per svängning, Affärsdagar/år = hur många dagar om året som boten faktiskt handlar.

### Riktmärken

| | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Köp och behåll SPY (S&P 500) | 353 % | 14 % | -34 % | 0.84 | 0.42 |
| Köp och behåll lika delar (månadsvis ombalans) | 512 % | 17 % | -29 % | 1.17 | 0.60 |
| Köp och behåll 60/40 (SPY/TLT, månadsvis ombalans) | 151 % | 8 % | -28 % | 0.79 | 0.31 |
| Köp och behåll Bitcoin | 20310 % | 60 % | -83 % | 1.05 | 0.72 |

### Topp 12 av 32 strategier (efter Calmar, hela perioden)

| Strategi | Total | CAGR | Max ned | Sharpe | Calmar | Affärsdagar/år |
|---|---|---|---|---|---|---|
| Trendkorg SMA 200, ombalans var 7:e dag | 322 % | 14 % | -11 % | 1.40 | 1.23 | 40 |
| Tidsserie-momentum 180d, ombalans var 1:e dag | 294 % | 13 % | -12 % | 1.33 | 1.06 | 97 |
| Riskviktad trend SMA 200, ombalans var 7:e dag | 150 % | 8 % | -8 % | 1.16 | 1.02 | 49 |
| Trendkorg SMA 100, ombalans var 7:e dag | 326 % | 14 % | -14 % | 1.47 | 0.98 | 42 |
| Trendkorg SMA 200, ombalans var 1:e dag | 267 % | 12 % | -12 % | 1.29 | 0.98 | 99 |
| Tidsserie-momentum 180d, ombalans var 7:e dag | 301 % | 13 % | -14 % | 1.33 | 0.92 | 39 |
| Trendkorg SMA 150, ombalans var 7:e dag | 288 % | 13 % | -14 % | 1.34 | 0.91 | 41 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 300 % | 13 % | -15 % | 1.29 | 0.88 | 98 |
| Trendkorg SMA 50, ombalans var 7:e dag | 343 % | 14 % | -16 % | 1.55 | 0.86 | 46 |
| Trendkorg SMA 150, ombalans var 1:e dag | 279 % | 12 % | -15 % | 1.35 | 0.86 | 103 |
| Dubbelmomentum 90d, topp 3, filter SMA 200 (veckovis) | 1087 % | 24 % | -29 % | 1.17 | 0.86 | 39 |
| Tidsserie-momentum 120d, ombalans var 7:e dag | 286 % | 13 % | -15 % | 1.33 | 0.84 | 40 |

### Robusthet: hela rutnätet, inte bara de bästa

| Familj | Antal | Median-CAGR | Median Max ned | Slår köp och behåll lika delar på Calmar (hela / 1:a halvan / 2:a halvan) | Slår SPY (S&P 500) på Calmar (hela / 1:a / 2:a) |
|---|---|---|---|---|---|
| Trendkorg | 12 | 12 % | -16 % | 11/12 / 11/12 / 9/12 | 12/12 / 12/12 / 2/12 |
| Tidsserie-momentum | 12 | 13 % | -18 % | 11/12 / 9/12 / 8/12 | 12/12 / 12/12 / 3/12 |
| Riskviktad trend | 4 | 8 % | -10 % | 3/4 / 3/4 / 3/4 | 4/4 / 4/4 / 1/4 |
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
| Tidsserie-momentum 180d, ombalans var 7:e dag | 1.89 | 6 % | -14 % | 0.40 |
| Tidsserie-momentum 180d, ombalans var 1:e dag | 1.81 | 6 % | -12 % | 0.49 |
| Trendkorg SMA 100, ombalans var 7:e dag | 1.81 | 6 % | -14 % | 0.41 |
| Tidsserie-momentum 60d, ombalans var 1:e dag | 1.79 | 3 % | -19 % | 0.15 |
| Riskviktad trend SMA 200, ombalans var 7:e dag | 1.71 | 5 % | -8 % | 0.58 |
| *Köp och behåll SPY (S&P 500) (2:a halvan)* | | 12 % | -25 % | 0.50 |
| *Köp och behåll lika delar (månadsvis ombalans) (2:a halvan)* | | 8 % | -29 % | 0.29 |

### Slutsats (automatisk)

- Av 32 strategier slog 20 köp och behåll lika delar på avkastning per risk (Calmar) på andra halvan, och 6 slog SPY (S&P 500).
- De 6 som var bäst på första halvan slog lika delar på Calmar i 5 av 6 och på tillväxt (CAGR) i 0 av 6 på andra halvan.
- Mediannedgången var -16 % mot -29 % för lika delar och -34 % för SPY (S&P 500).

Läs med försiktighet: många varianter ger risk för tur, få tillgångar och få marknadscykler. Historik garanterar ingenting.

## B: ETF:er + Bitcoin + Ethereum (från 2018)

Skapad 2026-12-27 10:15 UTC. Period 2018-09-08 – 2026-12-27 (delningsdatum för håll-ut-test: 2022-11-02). Tillgångar: SPY, QQQ, TLT, GLD, DBC, BTC-USD, ETH-USD. Kostnad 0,10 % per handlad krona. Signaler fördröjda en dag. Justerade kurser (utdelning ingår).

Mått: CAGR = årlig tillväxt, Max ned = största nedgång, Calmar = CAGR / största nedgång (högre är bättre avkastning per risk), Sharpe = avkastning per svängning, Affärsdagar/år = hur många dagar om året som boten faktiskt handlar.

### Riktmärken

| | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Köp och behåll SPY (S&P 500) | 193 % | 14 % | -34 % | 0.76 | 0.41 |
| Köp och behåll lika delar (månadsvis ombalans) | 445 % | 23 % | -39 % | 0.98 | 0.58 |
| Köp och behåll 60/40 (SPY/TLT, månadsvis ombalans) | 88 % | 8 % | -28 % | 0.68 | 0.29 |
| Köp och behåll Bitcoin | 698 % | 28 % | -77 % | 0.72 | 0.37 |

### Topp 12 av 32 strategier (efter Calmar, hela perioden)

| Strategi | Total | CAGR | Max ned | Sharpe | Calmar | Affärsdagar/år |
|---|---|---|---|---|---|---|
| Tidsserie-momentum 120d, ombalans var 7:e dag | 341 % | 20 % | -17 % | 1.22 | 1.13 | 39 |
| Tidsserie-momentum 250d, ombalans var 7:e dag | 317 % | 19 % | -17 % | 1.13 | 1.08 | 40 |
| Trendkorg SMA 50, ombalans var 7:e dag | 371 % | 20 % | -19 % | 1.34 | 1.08 | 45 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 257 % | 17 % | -17 % | 1.02 | 1.00 | 126 |
| Trendkorg SMA 150, ombalans var 1:e dag | 356 % | 20 % | -21 % | 1.27 | 0.95 | 122 |
| Tidsserie-momentum 120d, ombalans var 30:e dag | 310 % | 19 % | -20 % | 1.08 | 0.93 | 12 |
| Trendkorg SMA 50, ombalans var 30:e dag | 302 % | 18 % | -20 % | 1.15 | 0.90 | 12 |
| Tidsserie-momentum 250d, ombalans var 30:e dag | 258 % | 17 % | -18 % | 0.98 | 0.90 | 11 |
| Tidsserie-momentum 120d, ombalans var 1:e dag | 285 % | 18 % | -21 % | 1.11 | 0.85 | 130 |
| Trendkorg SMA 50, ombalans var 1:e dag | 394 % | 21 % | -25 % | 1.39 | 0.85 | 158 |
| Trendkorg SMA 200, ombalans var 1:e dag | 282 % | 17 % | -21 % | 1.12 | 0.85 | 118 |
| Trendkorg SMA 150, ombalans var 7:e dag | 284 % | 18 % | -21 % | 1.11 | 0.82 | 38 |

### Robusthet: hela rutnätet, inte bara de bästa

| Familj | Antal | Median-CAGR | Median Max ned | Slår köp och behåll lika delar på Calmar (hela / 1:a halvan / 2:a halvan) | Slår SPY (S&P 500) på Calmar (hela / 1:a / 2:a) |
|---|---|---|---|---|---|
| Trendkorg | 12 | 18 % | -23 % | 11/12 / 12/12 / 8/12 | 12/12 / 12/12 / 5/12 |
| Tidsserie-momentum | 12 | 17 % | -20 % | 9/12 / 11/12 / 3/12 | 12/12 / 12/12 / 1/12 |
| Riskviktad trend | 4 | 10 % | -14 % | 4/4 / 4/4 / 4/4 | 4/4 / 4/4 / 3/4 |
| Dubbelmomentum | 4 | 24 % | -51 % | 1/4 / 2/4 / 0/4 | 2/4 / 4/4 / 0/4 |

### Daglig eller långsammare ombalansering?

| Ombalans | Median-CAGR | Median Calmar | Median affärsdagar/år |
|---|---|---|---|
| var 1:e dag | 18 % | 0.83 | 133 |
| var 7:e dag | 17 % | 0.81 | 40 |
| var 30:e dag | 16 % | 0.68 | 12 |

### Håll-ut-test

Bästa strategierna på första halvan (efter Calmar), mätta på andra halvan som de inte sett.

| Strategi (vald på 1:a halvan) | Calmar 1:a | CAGR 2:a | Max ned 2:a | Calmar 2:a |
|---|---|---|---|---|
| Tidsserie-momentum 120d, ombalans var 7:e dag | 1.91 | 9 % | -16 % | 0.60 |
| Trendkorg SMA 150, ombalans var 1:e dag | 1.77 | 13 % | -10 % | 1.27 |
| Trendkorg SMA 50, ombalans var 7:e dag | 1.66 | 15 % | -9 % | 1.71 |
| Tidsserie-momentum 250d, ombalans var 7:e dag | 1.65 | 12 % | -17 % | 0.67 |
| Trendkorg SMA 50, ombalans var 1:e dag | 1.63 | 14 % | -10 % | 1.40 |
| Tidsserie-momentum 250d, ombalans var 1:e dag | 1.57 | 9 % | -16 % | 0.58 |
| *Köp och behåll SPY (S&P 500) (2:a halvan)* | | 19 % | -19 % | 1.03 |
| *Köp och behåll lika delar (månadsvis ombalans) (2:a halvan)* | | 18 % | -23 % | 0.78 |

### Slutsats (automatisk)

- Av 32 strategier slog 15 köp och behåll lika delar på avkastning per risk (Calmar) på andra halvan, och 9 slog SPY (S&P 500).
- De 6 som var bäst på första halvan slog lika delar på Calmar i 3 av 6 och på tillväxt (CAGR) i 0 av 6 på andra halvan.
- Mediannedgången var -21 % mot -39 % för lika delar och -34 % för SPY (S&P 500).

Läs med försiktighet: många varianter ger risk för tur, få tillgångar och få marknadscykler. Historik garanterar ingenting.

Historik garanterar ingenting, och inget här är finansiell rådgivning. Alla resultat är simuleringar.