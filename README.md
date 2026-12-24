# Aqua Bianca — novi sajt

Redizajn sajta [aquabianca.com](https://www.aquabianca.com). Jedna stranica (MNE / EN), bez build koraka.

## Pokretanje lokalno

```bash
python3 -m http.server 5178
```

Otvoriti http://localhost:5178 (engleski: http://localhost:5178/?lang=en).

## Struktura

| Fajl | Šta radi |
|---|---|
| `index.html` | cijela stranica |
| `styles.css` | izgled (font Manrope) |
| `vodopad.js` | vodopad kao stalna pozadina cijelog sajta: petlja, rezervni niz kadrova, dugme za pauzu, prigušenje po sekcijama |
| `asortiman.js` | izbor proizvoda: boca ispred vodopada koja se „napuni“ odozdo |
| `mjehurici.js` | mjehurići u bocama kisjele vode (priča i asortiman) |
| `main.js` | pokretanje stranice i talasi koji na računaru prate kursor preko vodopada (Three.js) |
| `story.js` | scroll priča sa bocama |
| `b2b.js` | sekcija za partnere: postava proizvoda, tabela, forma za upit (otvara popunjen e-mail) |
| `chrome.js` | meni, animacije pri skrolu, brojači |
| `i18n.js` | prevod MNE → EN |
| `media.js` | reklama u „Trenucima“ |
| `venues.js` | „Bianca na stolu“: traka fotografija iz objekata i mapa |
| `assets/` | fotografije: originali (`proizvodi/`, `galerija/`, `instagram/`, `cutouts/`, `venues/`) i web verzije (`web/`, `cutouts-web/`, `instagram-web/`, `venues-web/`); video originali u `video/`, skraćene petlje u `video-web/` |
| `PREDLOZI.md` | predlozi dizajna i istorija izmjena |
