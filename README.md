# Broes Does (Eleventy)

Statische site met Eleventy 3, gepubliceerd op GitHub Pages. Inhoud bewerk je in Pages CMS (zie `.pages.yml`) of rechtstreeks in de bestanden.

```bash
npm install
npm start        # http://localhost:8080
npm run build    # bouwt naar _site/
```

## Waar staat wat

```
src/_data/nav.json        het menu (hoofd) en de footerlinks (voet): hier pas je het menu aan
src/_data/site.json       titel, e-mail, beschrijving, origin (basis-URL voor og:url / og:image)
src/_includes/default.html       kader van elke pagina: header, menu, footer
src/_includes/home.html          layout van de homepagina
src/_includes/contact-layout.html  layout van de contactpagina
src/index.md, hoe-zo.md, contact.md, services.md   losse pagina's
src/portfolio.html        projectenoverzicht (leest alle bestanden uit src/werk)
src/werk/*.md             één bestand per project
src/_includes/project.html          layout van een projectpagina
src/js/projecten.js       filteren en raster/lijst op de portfolio-pagina
src/images/, src/style.css   afbeeldingen en opmaak
```

## Menu aanpassen

Open `src/_data/nav.json` en wijzig, voeg toe of verwijder een regel. Het menu en de footer van alle pagina's passen zich aan.

## Eigen domein koppelen

1. Zet `origin` in `src/_data/site.json` op je domein (bv. `https://www.broesdoes.be`).
2. Verwijder in `.github/workflows/static.yml` het blok `env: PATH_PREFIX: ...`.
3. Maak `src/CNAME` aan met je domein en voeg `eleventyConfig.addPassthroughCopy("src/CNAME");` toe aan `eleventy.config.js`.

## Beelden van een project (projectpagina)

Op een projectpagina staan alle beelden naast elkaar in één horizontale baan. Elk beeld is even hoog als het venster
en het dichtstbijzijnde beeld klikt bij het scrollen magnetisch in het midden (scroll-snap). Op een desktop beweegt het
muiswiel één beeld per keer, de pijltjestoetsen werken ook; op telefoon en trackpad veeg je zijwaarts.

De beelden staan in het projectbestand (`src/werk/<project>.md`), of in Pages CMS onder "Beelden op de projectpagina":

```yaml
beelden:
  - afbeelding: /images/voorbeeld-1.webp
    alt: Beschrijving voor schermlezers (leeg = projecttitel)
    tooltip: Optionele tekst bij dit beeld   # leeg = geen tooltip
  - afbeelding: /images/voorbeeld-2.webp
```

- De volgorde in de lijst is de volgorde op de pagina.
- Een beeld met tooltip krijgt een andere cursor. De tooltip verschijnt bij hover, bij focus met het toetsenbord en
  bij klikken of tikken (dan blijft hij staan tot je opnieuw klikt, Esc drukt of ergens anders klikt).
- Zonder `beelden:` toont de pagina `featured_image` als enig beeld.
- Ruimte tussen de beelden: zet `--p-gap` in `.p-baan` (sectie 9 van `style.css`) op bv. `1rem`. Standaard sluiten de beelden aan.
- De cursor staat in `--cursor-tip` (zelfde plaats).
- Beelden breder dan het scherm (een panorama, of bijna elke liggende foto op een telefoon) scroll je vrij door.
  Ze klikken pas vast op hun beginrand.

## Links naar andere pagina's (in Pages CMS)

In elk rich-text veld kies je **Link** en typ je het pad van de pagina, beginnend met een `/` en eindigend op een `/`:

| Naar | Typ |
| --- | --- |
| Homepagina | `/` |
| Services | `/services/` |
| Contact | `/contact/` |
| Portfolio-overzicht | `/portfolio/` |
| Een landingspagina | `/website-en-webontwikkeling/` (de bestandsnaam) |
| Een project | `/werk/<bestandsnaam van het project>/`, bv. `/werk/billie/` |
| Een blok op een pagina | `/services/#logo` (het anker dat je bij het blok invult) |
| Buiten de site | de volledige url, bv. `https://voorbeeld.be` |

Staat de site in een submap (GitHub Pages: `/gud/`), dan zet `eleventy.config.js` die map er bij het bouwen zelf voor
(stap "pad-voorvoegsel"). Typ in Pages CMS dus altijd het pad zonder die map. Dit geldt ook voor afbeeldingen die je in
een tekst plaatst. Werkt de link niet in de visuele editor, schakel dan naar **Source** en schrijf `[tekst](/services/)`.

## Landingspagina's (zoals website-en-webontwikkeling.md)

In Pages CMS staan ze onder **Landingspagina's**. Het zijn gewone pagina's in de map `src/`: de bestandsnaam is de url,
`webdesign.md` staat dus op `/webdesign/`. Je bouwt ze op met "Schermvullende blokken", net als bij Services:
elk blok heeft een achtergrondkleur, een optioneel anker en een tekst met koppen.

**Een nieuwe pagina maken:** kies Landingspagina's, daarna een nieuw item. Vul titel, meta description en de blokken in en
sla op. Controleer de bestandsnaam: die wordt de url, dus liefst kort en zonder spaties (`logo-en-huisstijl`).
De pagina staat dan op de site, maar niet in het menu. Verwijs ernaar met een link in een tekst, bv. `/webdesign/`.

**Een bestand in `src/` dat hier niet bij hoort?** Zet de bestandsnaam bij `exclude` van de collectie "paginas" in `.pages.yml`.
Nu staan daar `index.md`, `services.md`, `contact.md`, `voorwaarden.md` en `portfolio.html`, want die hebben hun eigen plek in het CMS.
