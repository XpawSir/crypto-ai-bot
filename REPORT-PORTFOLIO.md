# Portföljtest: rotation mellan flera valutor

Skapad 2026-12-20 09:21 UTC. Period 2019-09-08 – 2026-12-19 (delningsdatum för håll-ut-test: 2023-04-30). Valutor: BTC, ETH, BNB, XRP, ADA, LTC, TRX, LINK, SOL, DOGE. Kostnad 0,15 % per handlad krona. Signaler fördröjda en dag.
**Överlevnadsfel:** valutorna är sådana som är stora idag. Det flatterar buy & hold och alla strategier som äger vinnare. Riktiga resultat framåt blir sannolikt sämre.

Mått: CAGR = årlig tillväxt, Max ned = största nedgång, Calmar = CAGR / största nedgång (högre är bättre risk för pengarna), Sharpe = avkastning per svängning.

## Riktmärken

| | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Buy & hold BTC | 354 % | 23 % | -77 % | 0.65 | 0.30 |
| Buy & hold lika delar (månadsvis ombalans) | 2591 % | 57 % | -76 % | 0.98 | 0.75 |

## Topp 12 av 82 strategier (efter Calmar, hela perioden)

| Strategi | Total | CAGR | Max ned | Sharpe | Calmar |
|---|---|---|---|---|---|
| Momentum 120d, topp 3, utan filter | 11143 % | 91 % | -68 % | 1.11 | 1.34 |
| Trendkorg (varje valuta över SMA 50) | 4950 % | 71 % | -53 % | 1.37 | 1.34 |
| Momentum 120d, topp 3, trendfilter 100 | 10818 % | 90 % | -69 % | 1.12 | 1.31 |
| Momentum 120d, topp 1, utan filter | 18628 % | 105 % | -85 % | 1.17 | 1.23 |
| Momentum 60d, topp 3, trendfilter 200 | 6050 % | 76 % | -63 % | 1.03 | 1.20 |
| Momentum 90d, topp 3, trendfilter 100 | 9789 % | 88 % | -75 % | 1.10 | 1.18 |
| Momentum 120d, topp 1, utan filter, volatilitetsstyrd | 4888 % | 71 % | -61 % | 1.21 | 1.17 |
| Lika delar när BTC > SMA 100 | 4430 % | 69 % | -60 % | 1.21 | 1.14 |
| Momentum 120d, topp 3, trendfilter 200 | 6726 % | 79 % | -71 % | 1.03 | 1.11 |
| Momentum 120d, topp 1, trendfilter 100, volatilitetsstyrd | 3537 % | 64 % | -61 % | 1.16 | 1.05 |
| Momentum 120d, topp 1, trendfilter 100 | 8836 % | 85 % | -85 % | 1.08 | 1.00 |
| Trendkorg (varje valuta över SMA 100) | 2322 % | 55 % | -55 % | 1.13 | 1.00 |

## Robusthet: hur ser HELA rutnätet ut (inte bara de bästa)?

| Familj | Antal | Median-CAGR | Median Max ned | Slår buy & hold BTC på Calmar (hela / 1:a halvan / 2:a halvan) | Slår lika delar på Calmar (hela / 1:a / 2:a) |
|---|---|---|---|---|---|
| Momentum | 72 | 47 % | -68 % | 66/72 / 61/72 / 72/72 | 29/72 / 9/72 / 72/72 |
| Trendkorg | 6 | 46 % | -53 % | 6/6 / 6/6 / 6/6 | 3/6 / 2/6 / 6/6 |
| Marknadsfilter | 4 | 44 % | -58 % | 4/4 / 4/4 / 4/4 | 2/4 / 1/4 / 4/4 |

## Håll-ut-test

Bästa strategin på första halvan (efter Calmar) och de 5 bästa, mätta på andra halvan som de inte sett.

| Strategi (vald på 1:a halvan) | Calmar 1:a | CAGR 2:a | Max ned 2:a | Calmar 2:a |
|---|---|---|---|---|
| Momentum 120d, topp 3, utan filter | 3.01 | 24 % | -68 % | 0.35 |
| Trendkorg (varje valuta över SMA 50) | 2.62 | 23 % | -43 % | 0.54 |
| Momentum 120d, topp 3, trendfilter 100 | 2.42 | 41 % | -37 % | 1.09 |
| Lika delar när BTC > SMA 100 | 2.36 | 18 % | -47 % | 0.38 |
| Momentum 120d, topp 1, utan filter | 2.17 | 53 % | -60 % | 0.88 |
| *Buy & hold BTC (2:a halvan)* | | 14 % | -65 % | 0.21 |
| *Lika delar (2:a halvan)* | | 14 % | -71 % | 0.20 |

## Slutsats (automatisk)

- Av 82 strategier slog 82 buy & hold BTC på avkastning per risk (Calmar) på andra halvan.
- De 5 som var bäst på första halvan slog BTC på Calmar i 5 av 5 och på tillväxt (CAGR) i 5 av 5 på andra halvan.
- Mediannedgången var -67 % mot -77 % för buy & hold BTC: strategierna minskade riskerna, som väntat.

Läs med försiktighet: många testade varianter ger risk för tur, få valutor och ett begränsat antal marknadscykler. Historik garanterar ingenting.