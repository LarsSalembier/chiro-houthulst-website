# Seed: de startdata van de site

De seed vult de database met alles wat de site nodig heeft om meteen goed te
staan: afdelingen, de leidingsploeg, locaties, de galerij en de kalender van
het Chirojaar. Lokaal kan je hem zo vaak draaien als je wil; op productie zet
je er één keer (of na een nieuw Chirojaar) alles mee klaar.

## Wat zit waar

| Wat                                                                                | Bestand                                                 | In git? |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------- | ------- |
| Afdelingen, splitsingen, kleuren                                                   | `src/server/seed/calendar.ts` (`AGE_GROUPS`)            | ja      |
| Locaties (Chiroheem, …)                                                            | `src/server/seed/calendar.ts` (`LOCATIONS`)             | ja      |
| Galerij (vaste foto's)                                                             | `src/server/seed/calendar.ts` (`GALLERY`)               | ja      |
| Kalender: Chirozondagen, vakanties, activiteiten, kamp                             | `src/server/seed/calendar.ts` (`calendarSeed`)          | ja      |
| Officiële kentekens en mascottes                                                   | `src/features/age-groups/official.ts` + `public/chiro/` | ja      |
| Leiding: namen, functies, afdelingen, telefoon, foto's, kaartjes, groepsfoto's     | `seed-data/leiding.json`                                | **nee** |
| Algemene gegevens (e-mail, socials, teksten en foto's van homepage en verzekering) | `src/server/seed/settings.ts`                           | ja      |
| Algemeen telefoonnummer                                                            | `seed-data/leiding.json` (`phone`)                      | **nee** |

`seed-data/leiding.json` bevat echte gegevens van echte mensen (ook
minderjarigen) en staat daarom niet in git: de code is openbaar. **Bewaar een
kopie op een veilige plaats** (bv. de gedeelde map van de Chiro). Zonder dat
bestand kan de seed de leiding niet aanvullen; de rest werkt wel.

De foto's in dat bestand zijn links naar UploadThing (dezelfde opslag als de
uploads op de site). Ze staan daar al: er moet niets meer geüpload worden.

De code heeft zelf geen standaardwaarden voor de algemene gegevens: een site
die niet geseed is, toont die velden gewoon niet. Alles komt dus uit de seed
(of uit Websitebeheer).

## Lokaal

```bash
mise run db:up      # Postgres starten
pnpm db:migrate     # migraties
pnpm db:seed        # alles klaarzetten (leest seed-data/leiding.json als het er is)
```

Lokaal is de seed de waarheid: hij maakt eerst alles leeg (activiteiten,
afdelingen, leiding, locaties, galerij, tenten, voorwaarden, algemene
gegevens) en zet dan de seed terug. Enkel de accounts blijven, met de persoon
waaraan ze gekoppeld zijn, zodat niemand buitengesloten wordt. Hij weigert
alles behalve localhost.

## Op productie en preview, bij elke deploy

Het leidingsbestand staat als geheime variabele `SEED_LEIDING` op Vercel, voor
productie en preview:

```bash
pnpm seed:push      # kijkt het bestand na en zet het op productie en preview
```

Wat een deploy daarna doet (na de migraties), staat in één schakelaar:
`SEED_ON_DEPLOY` in `src/server/seed/deploy-mode.ts`.

| Stand     | Wat elke deploy doet                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `"reset"` | Maakt de database opnieuw precies de seed, zoals lokaal: alles leeg (behalve de accounts) en opnieuw. Wat in Websitebeheer veranderde, is weg. |
| `"fill"`  | Vult enkel aan wat ontbreekt, zoals de onderhoudspagina, en alleen als het leidingsbestand veranderd is. Aanpassingen blijven.                 |
| `"off"`   | Raakt de data niet aan.                                                                                                                        |

**Nu staat hij op `"reset"`**: zolang de site nog niet live is, is de seed de
waarheid. **Live gaan**: zet hem op `"fill"` (of `"off"`) en deploy. Vanaf dan
blijft wat iemand in Websitebeheer invult staan.

Bij `"reset"` faalt de build als `SEED_LEIDING` ontbreekt: anders zou de hele
leidingsploeg verdwijnen. Wil je niet wachten op een nieuwe deploy: `vercel
redeploy` van de laatste productiedeploy. Wat er gebeurde, staat in de
buildlog (`[seed]`).

## Op preview, met de hand

Previews (de deploys van een PR) gebruiken dezelfde database als productie,
maar met eigen data in het schema `preview`. Die data is wegwerpdata: de seed
mag ze dus gewoon overschrijven, net als lokaal. Dat gebeurt nooit vanzelf;
je draait hem met de hand:

```bash
vercel env pull --environment=preview .env.preview   # haalt POSTGRES_URL op
set -a && . ./.env.preview && set +a
VERCEL_ENV=preview pnpm db:migrate:deploy             # schema bijwerken (doet elke preview-build ook)
pnpm db:seed:preview                                  # alles klaarzetten in "preview"
rm .env.preview
```

`db:seed:preview` schrijft enkel in het schema `preview`, nooit in productie.

## Op productie, via Websitebeheer

Productie wordt nooit vanaf je computer geseed: dat gebeurt bij een deploy
(hierboven) of in Websitebeheer, en voegt enkel toe wat ontbreekt. Er wordt niets verwijderd, en wat iemand zelf
invulde blijft staan.

1. **Deploy** de code naar `main`. De migraties lopen vanzelf mee.
2. **Log in** op de site met je eigen account.
3. **Maak jezelf websitebeheerder**, als dat nog niet zo is: Websitebeheer →
   Leiding en toegang → Websitebeheer → "Maak websitebeheerder". (Tot er een
   websitebeheerder is, mag elk oud beheerdersaccount dat.)
4. **Open de onderhoudspagina**: `/beheer/onderhoud`. Ze staat niet in het
   menu; onderaan Websitebeheer → Algemeen staat een klein linkje "Onderhoud",
   alleen zichtbaar voor de websitebeheerder.
5. **Kies wat je wil** (algemeen, afdelingen, leiding, locaties, galerij,
   kalender). Bij een nieuwe site: alles.
6. **Kies bij "Leiding" het bestand** `seed-data/leiding.json` van je
   computer.
7. **Typ `seed`** en klik op "Seed uitvoeren". Onderaan zie je wat er
   toegevoegd of bijgewerkt is.

Wat de productieseed doet, per deel:

- **Algemeen**: e-mail, socials, de teksten en foto's van de homepage en de
  verzekeringspagina, en het algemene telefoonnummer (uit het
  leidingsbestand). Vult enkel lege velden in.
- **Afdelingen**: zet welke afdelingen dit jaar lopen (en hoe ze gesplitst
  zijn), met leerjaren en volgorde. Teksten, foto's, kenteken en mascotte
  vult hij enkel aan waar ze nog leeg zijn.
- **Leiding**: voegt iedereen uit het bestand toe of vult hun lege velden aan
  (telefoon, foto, kaartje), zet functie en afdelingen goed. Hoofdleiding en
  leiding die niet in het bestand staan, worden niet-actief (niet
  verwijderd). VB blijven ongemoeid.
- **Locaties**: voegt ontbrekende toe; het Chiroheem wordt het adres van de
  Chiro als er nog geen is.
- **Galerij**: voegt ontbrekende foto's toe. De groepsfoto's van de leiding
  komen in de galerij om uit te kiezen, niet in de carrousel.
- **Kalender**: voegt de activiteiten van het lopende Chirojaar toe. Wat er al
  staat (zelfde titel op dezelfde dag, of een Chirozondag-reeks) wordt
  overgeslagen.

## Een nieuw Chirojaar

1. Pas `seed-data/leiding.json` aan: nieuwe namen, functies, afdelingen,
   leeftijd en "hoeveelste jaar" zoals op de nieuwe kaartjes, en zet `year` op
   het nieuwe Chirojaar (het jaar waarin het in september begint). Nieuwe
   foto's upload je eerst (bv. via de galerij in Websitebeheer) en plak je
   als link in het bestand.
2. Pas in `src/server/seed/calendar.ts` aan wat verandert: welke afdelingen
   gesplitst zijn (`ROWS`, kolom `active`) en de activiteiten.
3. Draai de seed lokaal om te kijken, `pnpm seed:push`, en deploy.

Leeftijden en "hoeveelste jaar" tellen elk Chirojaar vanzelf verder: dat hoef
je enkel aan te passen voor nieuwe mensen.

## Het leidingsbestand

```jsonc
{
  "year": 2026, // Chirojaar waarin leeftijd en jaren gelden
  "phone": "0470 00 00 00", // optioneel: algemeen telefoonnummer van de Chiro
  "people": [
    {
      "name": "Voornaam Achternaam",
      "role": "leiding", // "hoofdleiding", "vb" of "leiding"
      "groups": ["Ribbels"], // afdelingen; "Rakwi's" = Rakkers en Kwiks
      "phone": "0470 00 00 00", // optioneel, getoond bij Contact
      "email": "naam@voorbeeld.be", // optioneel
      "photo": "https://….ufs.sh/f/…", // optioneel
      "age": 18, // optioneel: het kaartje
      "chiroYear": 14, // "14de jaar Chiro"
      "roleYear": 1, // enkel hoofdleiding: "1ste jaar hoofdleiding"
      "study": "…",
      "adventure": "…", // leukste Chiro-avontuur
      "song": "…", // favoriete Chirolied
      "fact": "…", // weetje
    },
  ],
  "teamPhotos": { "Ribbels": "https://…" }, // groepsfoto per afdeling
  "hoofdleidingPhoto": "https://…",
  "teamGallery": [{ "url": "https://…", "alt": "Wat erop staat" }],
}
```

Het bestand wordt nagekeken bij het uploaden; klopt er iets niet, dan zegt de
onderhoudspagina welk veld.
