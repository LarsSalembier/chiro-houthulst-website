/**
 * The Chirojaar the seed fills in: Chirozondagen with holidays, every
 * activity, the afdelingen, our locations and the starting gallery. Dates
 * are worked out for the Chirojaar of the given day (September to August),
 * after the printed year calendar of 2026–2027.
 *
 * No imports on purpose: `pnpm db:seed` runs this file with plain Node.
 */

export type SeedPrice = {
  label: string | null;
  amount: number;
  note?: string;
};

export type SeedLocation = {
  name: string;
  street?: string;
  postalCode?: string;
  city?: string;
  directions?: string;
  description?: string;
  isHome?: boolean;
};

export type SeedAgeGroup = {
  name: string;
  afdeling: string;
  gender: "boys" | "girls" | null;
  firstGrade: number;
  lastGrade: number;
  color: string;
  active: boolean;
  description: string | null;
};

export type SeedEvent = {
  title: string;
  description?: string;
  day: string;
  endDay?: string;
  /** Start and end ("HH:MM"); none: all day. */
  time?: [string, string?];
  recurrence?: {
    freq: "weekly";
    interval: number;
    weekdays: number[];
    until: string;
  };
  yieldsToEvents?: boolean;
  replacesRecurring?: boolean;
  replacesWeekend?: boolean;
  isCamp?: boolean;
  /** That day's Chirozondag in a special form (Carnaval, Vriendjesdag). */
  specialSunday?: boolean;
  /** Called off: stays in the calendar, struck through as "Geannuleerd". */
  cancelled?: boolean;
  groupTimes?: {
    groups: string[];
    startTime: string | null;
    endTime: string | null;
  }[];
  /** A saved location by name, or free text; none while it's unknown. */
  place?: string | { text: string };
  prices?: SeedPrice[];
  registration?: "none" | "optional" | "required";
  registrationInfo?: string;
  registrationUrl?: string;
  signUpDeadline?: string;
  capacity?: number;
  links?: { label: string; url: string }[];
  /** Afdelingen by name; a split one means its running parts. */
  groups?: string[];
  exceptions?: { date: string; cancelled: boolean; note: string }[];
};

// --- Dates ---------------------------------------------------------------

/** "YYYY-MM-DD" helpers on UTC dates. */
const iso = (date: Date) => date.toISOString().slice(0, 10);
const ymd = (y: number, m: number, d: number) =>
  iso(new Date(Date.UTC(y, m - 1, d)));
const plus = (day: string, n: number) => {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return ymd(y, m, d + n);
};
const weekday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();
/** The nth (1-based) weekday (0 = Sunday) of a month. */
const nth = (y: number, m: number, wd: number, n: number) => {
  const first = ymd(y, m, 1);
  return plus(first, ((wd - weekday(first) + 7) % 7) + 7 * (n - 1));
};
/** The last weekday of a month. */
const last = (y: number, m: number, wd: number) => {
  const end = ymd(y, m + 1, 0);
  return plus(end, -((weekday(end) - wd + 7) % 7));
};
/** The weekday on or before a day. */
const onOrBefore = (day: string, wd: number) =>
  plus(day, -((weekday(day) - wd + 7) % 7));
/** Easter Sunday (anonymous Gregorian algorithm). */
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return ymd(year, month, day);
}
const SUN = 0;
const FRI = 5;
const SAT = 6;

const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "Europe/Brussels",
  timeZoneName: "shortOffset",
});
/** The instant of a Brussels wall-clock time. */
export function at(day: string, time = "00:00") {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const [h, min] = time.split(":").map(Number) as [number, number];
  const guess = Date.UTC(y, m - 1, d, h, min);
  const offset =
    offsetFormat
      .formatToParts(new Date(guess))
      .find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  return new Date(guess - Number(offset.replace("GMT", "") || "0") * 3600000);
}

export { plus };

// --- Data ----------------------------------------------------------------

export const LOCATIONS: SeedLocation[] = [
  {
    name: "Chiroheem",
    street: "Jonkershovestraat 101S",
    postalCode: "8650",
    city: "Houthulst",
    directions: "De ingang is rechts van de Carrefour.",
    description:
      "Onze ruime lokalen met eigen bos, voetbalveld en speeltoestellen.",
    isHome: true,
  },
  {
    name: "Dorpshuis Jonkershove",
    street: "Monseigneur Schottestraat 1",
    postalCode: "8650",
    city: "Houthulst",
  },
  {
    name: "Markt Houthulst",
    street: "Markt",
    postalCode: "8650",
    city: "Houthulst",
  },
  { name: "Vrijetijdscampus Houthulst", postalCode: "8650", city: "Houthulst" },
  { name: "Lokalen Chiro Staden", postalCode: "8840", city: "Staden" },
];

/**
 * Our afdelingen. Ribbels start in the 3de kleuterklas here. Grades:
 * 0 = 3de kleuterklas, 1–6 leerjaar, 7–12 middelbaar. In 2026–2027 the
 * Rakwi's run split, as Rakkers and Kwiks; the other splits are off.
 */
type Row = [
  string,
  string,
  SeedAgeGroup["gender"],
  number,
  number,
  string,
  boolean,
];
const ROWS: Row[] = [
  ["Ribbels", "ribbels", null, 0, 2, "#7b3fa0", true],
  ["Speelclub", "speelclub", null, 3, 4, "#f2b800", true],
  ["Rakwi's", "rakwis", null, 5, 6, "#2e9a48", false],
  ["Tito's", "titos", null, 7, 8, "#d1312f", true],
  ["Keti's", "ketis", null, 9, 10, "#1f6fc5", true],
  ["Aspi's", "aspis", null, 11, 12, "#ee7d1a", true],
  ["Kwiks", "rakwis", "girls", 5, 6, "#2e9a48", true],
  ["Rakkers", "rakwis", "boys", 5, 6, "#2e9a48", true],
  ["Tippers", "titos", "girls", 7, 8, "#d1312f", false],
  ["Toppers", "titos", "boys", 7, 8, "#d1312f", false],
  ["Tiptiens", "ketis", "girls", 9, 10, "#1f6fc5", false],
  ["Kerels", "ketis", "boys", 9, 10, "#1f6fc5", false],
];
export const AGE_GROUPS: SeedAgeGroup[] = ROWS.map(
  ([name, afdeling, gender, firstGrade, lastGrade, color, active]) => ({
    name,
    afdeling,
    gender,
    firstGrade,
    lastGrade,
    color,
    active,
    description: null,
  }),
);

/**
 * The photos the site shipped with, as the gallery to start from. Group
 * photos of the leiding are marked `team`: they're in the gallery to pick
 * from, but stay out of the carousel.
 */
export const UPLOADS = "https://o3x7nz292y.ufs.sh/f/9igZHUjyeBOx";
export const GALLERY: [id: string, alt: string, team?: "team"][] = [
  [
    "fzT7N1nsk5mUnuYoVwLhe9EtXTpIW3KqxRFi",
    "De leidingsploeg in hun bordeaux Chiro-truien op een grasveld",
    "team",
  ],
  [
    "Wcz6EUKtCqYzi3O4MHg1EXoT5U9vkldDnSej",
    "Leden spelen een spel op het grasveld",
  ],
  [
    "gePVg0rqKXTNnk8OeDP5t9HQuFpmAbJi6vla",
    "Leden en leiding rond het kampvuur",
  ],
  [
    "1OomRMbaMohK9l85AX37ruCBUmRDENkbQaYO",
    "Een groep leden lacht naar de camera bij een vuur",
  ],
  [
    "tyWF1i4pCQiSz4dKhcN86bWYIM7Fn2Au9lvD",
    "Leiding schept spaghetti op tijdens het spaghettifestijn",
  ],
];

/** The group each split part belongs to. */
export const PARENTS: Record<string, string> = {
  ribbels: "Ribbels",
  speelclub: "Speelclub",
  rakwis: "Rakwi's",
  titos: "Tito's",
  ketis: "Keti's",
  aspis: "Aspi's",
};

/** The Chirojaar (start year) of a day: from September. */
export const chirojaarOf = (day: string) =>
  Number(day.slice(5, 7)) >= 9
    ? Number(day.slice(0, 4))
    : Number(day.slice(0, 4)) - 1;

/** Every activity of the Chirojaar that `day` falls in. */
export function calendarSeed(day = iso(new Date())) {
  const Y = chirojaarOf(day);
  const Y1 = Y + 1;

  // The printed year calendar starts the first Sunday of October.
  const firstSunday = nth(Y, 10, SUN, 1);
  const easterDay = easter(Y1);
  const alDente = last(Y1, 2, SAT);
  const kerstfeestje = onOrBefore(plus(ymd(Y, 12, 25), -1), SAT);
  const groepsuitstap = last(Y1, 6, SUN);
  const sintMaarten = nth(Y, 11, SUN, 2);
  const voetbal = nth(Y1, 5, SAT, 1);

  const free: SeedPrice[] = [{ label: null, amount: 0 }];
  const euro = (amount: number): SeedPrice[] => [{ label: null, amount }];
  const YOUNGEST = ["Ribbels", "Speelclub", "Rakwi's"];

  /** A Sunday without Chiro, with the reason parents see. */
  const off = (note: string) => (date: string) => ({
    date,
    cancelled: true,
    note,
  });

  /** Sundays between two days (inclusive). */
  function sundaysBetween(from: string, to: string) {
    const days: string[] = [];
    for (let d = onOrBefore(plus(from, 6), SUN); d <= to; d = plus(d, 7)) {
      if (d >= from) days.push(d);
    }
    return days;
  }

  const EVENTS: SeedEvent[] = [
    {
      title: "Chirozondag",
      description:
        "Elke zondag spelen we per afdeling: een groot spel op het veld, een tocht of een knutselnamiddag. Ben je nieuw? Kom gerust eens proberen voor je inschrijft.",
      day: firstSunday,
      time: ["14:00", "17:00"],
      recurrence: {
        freq: "weekly",
        interval: 1,
        weekdays: [0],
        until: plus(groepsuitstap, -7),
      },
      yieldsToEvents: true,
      groupTimes: [
        { groups: ["Keti's", "Aspi's"], startTime: null, endTime: "18:00" },
      ],
      place: "Chiroheem",
      prices: [
        {
          label: "Vieruurtje",
          amount: 2,
          note: "Of neem je eigen koek en drank mee",
        },
      ],
      // Sundays without Chiro and why. Activities (Sint-Maarten, Carnaval,
      // the weekends of Al Denté and the voetbalcompetitie, the youngest
      // groups' weekend) take their Sundays out on their own.
      exceptions: [
        ...sundaysBetween(ymd(Y, 10, 29), ymd(Y, 11, 4)).map(
          off("Herfstvakantie"),
        ),
        ...sundaysBetween(ymd(Y, 12, 24), ymd(Y1, 1, 6)).map(
          off("Kerstvakantie"),
        ),
        ...sundaysBetween(ymd(Y1, 1, 7), ymd(Y1, 1, 20)).map(off("Examens")),
        off("Pasen")(easterDay),
        off("Paasvakantie")(plus(easterDay, 14)),
        off("Hemelvaartweekend")(plus(easterDay, 42)),
        ...sundaysBetween(ymd(Y1, 5, 20), ymd(Y1, 6, 15)).map(off("Examens")),
      ],
    },
    {
      title: "Vriendjesdag",
      description:
        "Neem een vriendje of vriendinnetje mee naar de Chiro, ook als die nog nooit kwam.",
      day: nth(Y, 10, SUN, 3),
      time: ["14:00", "17:00"],
      place: "Chiroheem",
      specialSunday: true,
      prices: euro(1),
    },
    {
      title: "Openluchtcinema",
      description:
        "Een film op groot scherm in openlucht, met popcorn. Breng een dekentje of een stoeltje mee.",
      day: last(Y, 10, FRI),
      time: ["19:30", "22:00"],
      place: "Chiroheem",
      prices: euro(1),
    },
    {
      title: "Sint-Maarten",
      description:
        "Met zelfgemaakte lampionnen trekken we door Houthulst. Daarna is er warme chocomelk in het Chiroheem.",
      day: sintMaarten,
      time: ["17:00", "19:00"],
      place: "Chiroheem",
      prices: free,
    },
    {
      title: "Ribbel-, Speelclub- en Rakwiweekend",
      description:
        "Een weekend weg met de jongste groepen. Wat je meeneemt, staat in de brief die je via de leiding krijgt.",
      day: plus(sintMaarten, 5),
      endDay: plus(sintMaarten, 7),
      place: "Lokalen Chiro Staden",
      prices: euro(40),
      registration: "required",
      registrationInfo:
        "Inschrijven bij de leiding van je groep, ten laatste een week op voorhand.",
      signUpDeadline: plus(sintMaarten, -2),
      groups: YOUNGEST,
    },
    {
      title: "Kerstfeestje",
      description: "Samen eten, spelletjes en een bezoekje van de kerstman.",
      day: kerstfeestje,
      time: ["17:00", "20:00"],
      place: "Chiroheem",
      prices: [],
    },
    {
      title: "Kerstmarkt",
      description:
        "We staan met een kraampje op de kerstmarkt van Houthulst: glühwein, jenever en warme chocomelk. Kom gerust een babbeltje slaan.",
      day: kerstfeestje,
      time: ["15:00", "22:00"],
      place: "Markt Houthulst",
      prices: free,
      replacesRecurring: false,
      cancelled: true,
    },
    {
      title: "Carnaval",
      description:
        "Verkleed je zoals je wil: we vieren carnaval met spelletjes en een stoet rond het Chiroheem.",
      day: plus(easterDay, -49),
      time: ["14:00", "17:00"],
      place: "Chiroheem",
      specialSunday: true,
      prices: [],
    },
    {
      title: "Aspicafé",
      description:
        "Onze Aspi's openen een café in het Chiroheem. De opbrengst gaat naar hun kamp. Iedereen vanaf 16 jaar welkom.",
      day: plus(alDente, -8),
      time: ["20:00", "01:00"],
      place: "Chiroheem",
      prices: [{ label: "Toegang", amount: 0 }],
    },
    {
      title: "Al Denté",
      description:
        "Ons jaarlijkse spaghettifestijn. Eet ter plaatse of haal af, en steun zo de werking van de Chiro.",
      day: alDente,
      time: ["17:00", "21:00"],
      place: "Chiroheem",
      replacesWeekend: true,
      prices: [
        { label: "Volwassenen", amount: 14 },
        { label: "Kinderen tot 12 jaar", amount: 8 },
      ],
      registration: "required",
      registrationInfo:
        "Inschrijven bij de leiding of via mail. Afhalen kan tussen 17u en 19u.",
      signUpDeadline: plus(alDente, -7),
      links: [
        {
          label: "Facebook-evenement",
          url: "https://www.facebook.com/chirohouthulst",
        },
      ],
    },
    {
      title: "Vriendjesdag",
      description:
        "Neem een vriendje of vriendinnetje mee naar de Chiro, ook als die nog nooit kwam.",
      day: nth(Y1, 3, SUN, 2),
      time: ["14:00", "17:00"],
      place: "Chiroheem",
      specialSunday: true,
      prices: euro(1),
    },
    {
      title: "Voetbalcompetitie",
      description:
        "Ons voetbaltoernooi voor ploegen van vrienden, collega's en verenigingen. Met bar en barbecue voor de supporters.",
      day: voetbal,
      time: ["10:00", "19:00"],
      place: "Vrijetijdscampus Houthulst",
      replacesWeekend: true,
      prices: [
        { label: "Toegang", amount: 0 },
        { label: "Per ploeg", amount: 50 },
      ],
      registration: "required",
      registrationInfo:
        "Ploegen van 5 spelers en 2 wissels schrijven in via Tournify. Supporters zijn gratis welkom zonder inschrijving.",
      registrationUrl: "https://www.tournify.nl/",
      signUpDeadline: plus(voetbal, -14),
      capacity: 16,
    },
    {
      title: "Chirocafé",
      description:
        "Op Hemelvaartsdag staat de Chiro met een café op de markt, met spelletjes voor de kinderen.",
      day: plus(easterDay, 39),
      time: ["14:00", "23:00"],
      place: "Markt Houthulst",
      prices: free,
    },
    {
      title: "Groepsuitstap",
      description:
        "De laatste zondag van het Chirojaar trekken we er met de hele Chiro op uit. De bestemming blijft nog even een verrassing.",
      day: groepsuitstap,
      time: ["09:00", "18:00"],
      place: { text: "Bestemming volgt" },
      prices: [],
      registration: "required",
      registrationInfo:
        "Inschrijven bij de leiding, zodat we weten hoeveel plaatsen we nodig hebben op de bus.",
      signUpDeadline: plus(groepsuitstap, -14),
    },
    {
      title: "Kamp",
      description:
        "Wie mee wil, komt tijdens het jaar minstens 5 keer naar de Chiro. Alle info krijg je op het inschrijvingsweekend en in het kampboekje.",
      day: ymd(Y1, 7, 20),
      isCamp: true,
      time: ["10:00", "16:00"],
      endDay: ymd(Y1, 7, 30),
      // No place: the site shows "Kampplaats volgt" until it's known.
      prices: [],
      registration: "required",
      registrationInfo:
        "Inschrijven doe je op het inschrijvingsweekend in het voorjaar.",
      signUpDeadline: ymd(Y1, 7, 1),
    },
  ];

  return { chirojaar: Y, events: EVENTS };
}
