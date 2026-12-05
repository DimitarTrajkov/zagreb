/* ============================================================
   OPERACIJA NAĐA II · Zagrebačka misija
   Sav tekst na jednom mestu. Menjaj slobodno.
   Nije sve iz plana: vremena stanica, ručak, sajam i km su moja procena. Prepravi po želji.
   ============================================================ */

window.CONFIG = {
  title: "Operacija Nađa II",
  subtitle: "Zagrebačka misija",
  date: "Subota · 5. decembar 2026.",
  dateLong: "Subota, 5. decembar 2026.",
  names: { n: "Nađa", d: "Dimitar" },
  car: "Avant · Peugeot e-208",
  km: 280,                  // ukupno kilometara (ručno prepravi posle puta)
  maxPickups: 30,           // mrvica/keksića duž puta
  closing: "Hvala ti za današnji dan. Tanjir je tvoj, mrvice su Dinove, a uspomene su naše."
};

/* ---------- stanice na putu (redom) ----------
   side: na kojoj strani puta stoji zgrada (-1 levo, 1 desno)
   img:  fotografija iz slajdova (ako je nema, crta se ilustracija)           */
window.STOPS = [
  { id: "auto", emoji: "🔋", label: "Avant e-208", side: -1, style: "station",
    kicker: "Stanica 1 od 7 · Polazak", title: "Avant e-208", time: "Ujutru",
    text: "Peugeot e-208 iz Avanta čeka. Dino je već zauzeo suvozačko sedište i ne planira da ga ustupi.",
    arrive: "🔑 Krećemo!", sticker: ["🔋", "Prvi kilometar"],
    missions: ["Proveri bateriju pre polaska", "Slikaj auto pre nego što dino uđe", "Selfi u autu. Dino stavlja pojas, svi stavljaju pojas", "Izaberi pesmu za put (Putna kutija → Pesma)"] },

  { id: "peciva", emoji: "🥐", label: "Jutarnja peciva", side: 1, style: "shop",
    kicker: "Stanica 2 od 7 · Doručak", title: "Jutarnja peciva", time: "Ujutru",
    text: "Pecivo pre puta nije luksuz, nego logistika. Dino traži mrvice na ime obezbeđenja.",
    arrive: "📍 Stigli smo!", sticker: ["🥐", "Mrvice na sedištu"], tally: ["🥐", "Pojedena peciva"],
    missions: ["Slikaj pecivo pre prvog zalogaja", "Podelite jedno pecivo napola", "Oceni pecivo od 1 do 10 (oboje, tajno, pa uporedite)", "Dinu pripada jedna mrvica. Ostavi mu"] },

  { id: "put", emoji: "🛣️", label: "Put do Zagreba", side: -1, style: "signboard",
    kicker: "Stanica 3 od 7 · Autoput", title: "Put do Zagreba", time: "Pre podne",
    text: "Slovenija ostaje iza, Hrvatska je ispred. Otvorite Putnu kutiju: bingo, pitanja i pesma za put.",
    arrive: "🛣️ Krenuli smo!", sticker: ["🛣️", "Navigatori"],
    missions: ["Putni bingo: bar 3 polja", "Izvucite 2 karte za razgovor", "Slikaj prelaz iz Slovenije u Hrvatsku", "Upiši najsmešniju stvar sa puta"] },

  { id: "zagreb", emoji: "🌆", label: "Zagreb: stigli smo", side: 1, style: "castle",
    kicker: "Stanica 4 od 7 · Dolazak", title: "Zagreb: stigli smo", time: "Oko podneva",
    text: "Parkiramo, protegnemo noge i pustimo grad da nas malo vodi. Ručak je deo misije.",
    arrive: "📍 Stigli smo!", sticker: ["🌆", "Prvi pogled"],
    missions: ["Slikaj prvi pogled na grad", "Pronađi plavi tramvaj", "Probajte nešto lokalno (štrukli?) za ručak", "Reci jedno drugom nešto lepo o ovom danu"] },

  { id: "tanjir", emoji: "🍽️", label: "Lep tanjir (14–16h)", side: -1, style: "shop2", img: "zagreb-keramika.jpg",
    kicker: "Stanica 5 od 7 · 14:00 do 16:00", title: "Lep tanjir", time: "14:00 – 16:00",
    text: "Uradimo lep tanjir i usput pojedemo što više keksića.",
    arrive: "🎨 Počinjemo!", sticker: ["🍽️", "Umetnici"], tally: ["🍪", "Pojedeni keksići"],
    missions: ["Slikaj prazan tanjir pre prvog poteza", "Nacrtaj nešto iz ove priče na tanjiru", "Potpišite tanjir oboje", "Tajno glasanje: čiji je tanjir lepši?", "Pojedi bar jedan keksić. Ovo je misija"] },

  { id: "sajam", emoji: "🎄", label: "Christmas market", side: 1, style: "market", img: "zagreb-sajam.jpg",
    kicker: "Stanica 6 od 7 · Posle tanjira", title: "Christmas market", time: "Posle 16h",
    text: "Lampice, štandovi i nešto toplo u ruci. Hodamo polako i probamo sve.",
    arrive: "✨ Lampice!", sticker: ["🎄", "Lampice u očima"], tally: ["☕", "Tople stvari"],
    missions: ["Slikaj lampice", "Probajte nešto toplo (punč, čaj, čokolada)", "Nađi najčudniji štand", "Kupite jedno drugom mali suvenir za uspomenu"] },

  { id: "kuci", emoji: "🏠", label: "Povratak kući", side: -1, style: "cabin",
    kicker: "Stanica 7 od 7 · Povratak", title: "Povratak kući", time: "Uveče",
    text: "Zagreb ostaje iza nas, a ispred je isti autoput. Samo sad sa pričom i tanjirom.",
    arrive: "🏠 Stigli kući!", sticker: ["🏠", "Kući, srećni"],
    missions: ["Izaberi pesmu za povratak", "Upiši najlepši trenutak dana", "Dinu ide poslednji keksić", "Zaključi misiju u Štabu (dugme 📜)"] }
];

/* ---------- putni bingo (4 x 4) ---------- */
window.BINGO = [
  ["🚚", "Kamion"], ["🐄", "Krave ili konji"], ["⛪", "Crkva s tornjem"], ["🏔️", "Brdo pod snegom"],
  ["🚧", "Radovi na putu"], ["🛂", "Naplatna rampa"], ["🦌", "Znak: divljač"], ["🚜", "Traktor"],
  ["⚡", "Punjač za e-aute"], ["🏰", "Dvorac na brdu"], ["🌉", "Most preko reke"], ["☃️", "Sneško"],
  ["🚌", "Autobus"], ["🇭🇷", "Hrvatska tablica"], ["🎄", "Božićni ukras"], ["🚋", "Plavi tramvaj"]
];

/* ---------- karte za razgovor ---------- */
window.CARDS = [
  "Koja pesma bi mogla da ti se vrti na repeat celo putovanje?",
  "Najbolje putovanje u životu: gde, s kim i zašto baš to?",
  "Da možeš večeras da se probudiš bilo gde na svetu, gde bi bila?",
  "Koja je tvoja najčudnija navika koju niko ne razume?",
  "Najbolji obrok koji si ikad jela?",
  "Šta si htela da budeš kad si bila mala?",
  "Koji film možeš da gledaš sto puta, a da ti ne dosadi?",
  "Koja je najbolja priča iz srednje škole koju još nisi ispričala?",
  "Koji je tvoj omiljeni miris i na šta te vraća?",
  "Šta te nasmeje i kad ne bi trebalo?",
  "Koju veštinu bi odmah naučila kad bi mogla da je savladaš pucketanjem prstiju?",
  "Koji grad si videla i pomislila: ovde bih ostala?",
  "Šta ti je najlepše u zimi, a šta najgore?",
  "Koja je tvoja komfor hrana kad je loš dan?",
  "Najgori poklon koji si ikad dobila?",
  "Šta je prva stvar koju primetiš kod nove osobe?",
  "Ako bi dino mogao da kaže samo jednu rečenicu, koja bi bila?",
  "Koju laž si kao dete verovala najduže?",
  "Šta je nešto malo što ti uvek popravi dan?",
  "Šta bi stavila na svoj tanjir da je to autoportret?",
  "Koju stvar bi poneta na pusto ostrvo, osim telefona?",
  "Šta bi bio naslov filma o tvom životu?"
];

/* ---------- nivoi ---------- */
window.LEVELS = [
  { at: 0,    name: "Pripravnik" },
  { at: 150,  name: "Terenski agent" },
  { at: 400,  name: "Iskusni agent" },
  { at: 700,  name: "Šef operacije" },
  { at: 1000, name: "Legenda misije" }
];

/* ---------- dino replike ---------- */
window.LINES = {
  intro: [
    "Dobro jutro, agentkinjo. Danas ne planiramo. Danas pamtimo.",
    "Zadatak: stignemo do Zagreba, napravimo tanjir i sve to uslikamo i zapišemo. Dino piše izveštaj.",
    "Na kraju dobijate lepu knjigu uspomena. Bez fotki nema dokaza, a bez dokaza nema misije."
  ],
  controls: "Prevuci prstom da pomeraš mapu. Dodirni zgradu da otvoriš stanicu.",
  stopOpen: {
    auto: "Auto je struja. Dino je nervoza. Proveri bateriju.",
    peciva: "Pecivo je zvanično deo misije.",
    put: "Ovo je najduža stanica. Bingo čeka u kutiji.",
    zagreb: "Zagreb! Ne zaboravi tramvaj.",
    tanjir: "Dva sata, jedan tanjir, mnogo keksića.",
    sajam: "Lampice su upaljene. Rekao sam da će biti.",
    kuci: "Skoro gotovo. Zaključi misiju kad budeš spremna."
  },
  checkin: ["Zabeleženo. Vreme je upisano.", "Stigli smo. Dino odobrava.", "Zvanično prijavljeno."],
  photo: ["Dokaz je prikupljen.", "Lepa fotka. Dino je zadovoljan.", "Jedna uspomena više u dosijeu."],
  mission: ["Misija izvršena.", "Tako se to radi.", "Dino beleži poene."],
  finish: ["Stanica završena. Značka je tvoja.", "Odlično. Idemo dalje.", "Još jedna stranica u knjizi."],
  next: "Spremni za sledeću stanicu? Dodirni dugme dole.",
  bingo: "BINGO! Komitet je impresioniran.",
  border: "Dobrodošli u Hrvatsku! Dino proverava pasoš. Ne treba, ali voli da proverava.",
  zones: {
    lj: ["Ljubljana", "Početak operacije", "Ovde sve počinje."],
    si: ["Slovenija", "Brda i sneg", "Samo drži volan. Ili suvozačku fotku."],
    gr: ["Granica", "Slovenija ‹ › Hrvatska", "Nema kontrole, ima fotke."],
    hr: ["Hrvatska", "Ravnica i plavi tramvaji", "Još malo do Zagreba."],
    zg: ["Zagreb", "Grad lampica", "Stigli smo, dobro došli."],
    back: ["Povratak", "Ista cesta, nova priča", "Kući sa pričom i tanjirom."]
  },
  idle: ["Samo kažem: uspomene se ne beleže same.", "Dino traži fotku. Bilo koju.", "Zapiši bar jednu rečenicu, kasnije ćeš biti zahvalna."],
  closeAsk: "Sve stanice su gotove. Vreme je da se zaključi misija i napravi izveštaj."
};
