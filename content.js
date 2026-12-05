/* ============================================================
   OPERACIJA NAĐA II · Zagrebačka misija
   Sav tekst na jednom mestu. Menjaj slobodno.
   Vremena stanica, parking, ručak i km su procena. Prepravi po želji.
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
   img:  fotografija iz slajdova (ako je nema, crta se ilustracija)
   id-jevi "peciva" i "zagreb" su ostali isti (brojači i značke ih koriste)   */
window.STOPS = [
  { id: "auto", emoji: "🔋", label: "Avant e-208", side: -1, style: "station",
    kicker: "Stanica 1 od 13 · Polazak", title: "Avant e-208", time: "Ujutru",
    text: "Dimitar preuzima Peugeot e-208 iz Avanta i kreće po tebe. Dino je već zauzeo suvozačko sedište, ali samo dok ne stigne prava suvozačica.",
    arrive: "🔑 Krećemo!", sticker: ["🔋", "Prvi kilometar"],
    missions: ["Baterija pre polaska: upiši procenat u belešku", "Slikaj auto pre nego što dino uđe", "U navigaciju: Lidl Brežice (punjenje i doručak)", "Izaberi pesmu za put (Putna kutija → Pesma)"] },

  { id: "nadja", emoji: "💇‍♀️", label: "Po Nađu", side: 1, style: "home",
    kicker: "Stanica 2 od 13 · Preuzimanje agentkinje", title: "Po Nađu", time: "Ujutru",
    text: "Auto staje ispred tvoje zgrade. Kovrdže su urađene, misija zvanično počinje. Dino nevoljno ustupa suvozačko sedište.",
    arrive: "🚪 Tu sam!", sticker: ["💇‍♀️", "Kovrdže na misiji"], tally: ["🌀", "Komplimenti za kovrdže"],
    missions: ["Slikaj kovrdže dok su sveže (pre vetra i kape)", "Dimitar mora da primeti kovrdže u prvih 10 sekundi", "Selfi u autu: oboje, pojas, dino", "Svako kaže šta najviše čeka od današnjeg dana"] },

  { id: "put", emoji: "🛣️", label: "Autoput do Brežica", side: -1, style: "signboard", sign: ["BREŽICE", "A2 · ~100 km"],
    kicker: "Stanica 3 od 13 · Autoput", title: "Autoput do Brežica", time: "Pre podne",
    text: "Ljubljana ostaje iza, sledeće je punjenje u Brežicama. Otvorite Putnu kutiju: bingo, pitanja i pesma za put.",
    arrive: "🛣️ Krenuli smo!", sticker: ["🛣️", "Navigatori"],
    missions: ["Putni bingo: bar 3 polja", "Izvucite 2 karte za razgovor", "Kladionica: koliko % baterije ćemo imati u Brežicama? (bliži pobeđuje)", "Upiši najsmešniju stvar sa puta"] },

  { id: "peciva", emoji: "🥐", label: "Lidl Brežice", side: 1, style: "supermarket",
    kicker: "Stanica 4 od 13 · Punjenje i doručak", title: "Brežice: punjenje i peciva", time: "Pre podne",
    text: "Auto pije struju, mi jedemo peciva. Dok se e-208 puni na parkingu Lidla u Brežicama, doručak je u autu. Iznad grada se vidi i brežički dvorac.",
    arrive: "🔌 Punimo!", sticker: ["🥐", "Mrvice na sedištu"], tally: ["🥐", "Pojedena peciva"],
    missions: ["Slikaj procenat baterije kad uključimo punjač", "Slikaj peciva pre prvog zalogaja", "Oceni pecivo od 1 do 10 (oboje, tajno, pa uporedite)", "Dinu pripada jedna mrvica. Ostavi mu", "Ko je pobedio u kladionici za bateriju?"] },

  { id: "zagreb", emoji: "🅿️", label: "Zagreb: parking", side: -1, style: "parking",
    kicker: "Stanica 5 od 13 · Dolazak", title: "Zagreb: parking", time: "Oko 11h",
    text: "Prelazimo granicu i za pola sata smo u Zagrebu. Za advent je centar pun, pa je javna garaža lakša od ulice (npr. Tuškanac ispod Gornjeg grada ili Langov trg kod Dolca). Ako ima punjač, priključi auto za povratak.",
    arrive: "📍 Stigli smo!", sticker: ["🅿️", "Parkirani"],
    missions: ["Slikaj prvu tablu 'Zagreb'", "Slikaj gde smo parkirali (sprat i broj mesta!)", "Baterija: ima li dovoljno za povratak? Ako ne, nađi punjač", "Pronađi plavi tramvaj"] },

  { id: "trg", emoji: "🕰️", label: "Trg bana Jelačića", side: 1, style: "square",
    kicker: "Stanica 6 od 13 · Šetnja", title: "Trg bana Jelačića", time: "Pre podne",
    text: "Glavni trg: ban na konju, plavi tramvaji i čuveni sat. Zagrepčani se nalaze \"pod satom\", pa i naša šetnja kreće odavde.",
    arrive: "🕰️ Pod satom!", sticker: ["🕰️", "Pod satom"],
    missions: ["Selfi pod satom, kao pravi Zagrepčani", "Slikaj bana na konju", "Nađi fontanu Manduševac i zamisli želju (tiho!)", "Izbroj tramvaje dok stojimo na trgu i upiši broj"] },

  { id: "dolac", emoji: "⛪", label: "Dolac i Katedrala", side: -1, style: "cathedral",
    kicker: "Stanica 7 od 13 · Šetnja", title: "Dolac i Katedrala", time: "Pre podne",
    text: "Odmah iznad trga je Dolac, pijaca sa crvenim suncobranima. Pored je katedrala sa dva tornja (možda još u skelama od obnove). Pijaca radi pre podne, pa je ovo pravo vreme.",
    arrive: "☂️ Crveni suncobrani!", sticker: ["⛪", "Dva tornja"],
    missions: ["Slikaj more crvenih suncobrana sa stepenica", "Kupite nešto malo na pijaci (mandarinu, sir ili cvet)", "Slikaj katedralu tako da oba tornja stanu u kadar", "Izaberite najlepšu tezgu i dajte joj ime"] },

  { id: "gornji", emoji: "🕯️", label: "Kamenita vrata i Sv. Marko", side: 1, style: "stmark",
    kicker: "Stanica 8 od 13 · Gornji grad", title: "Kamenita vrata i Sv. Marko", time: "Oko podneva",
    text: "Tkalčićevom pa uzbrdo na Gornji grad. U Kamenitim vratima gore sveće ispred slike koja je preživela veliki požar 1731. Malo dalje je crkva Sv. Marka sa krovom od šarenih crepova.",
    arrive: "🕯️ Gornji grad!", sticker: ["🕯️", "Gornji grad"],
    missions: ["Slikaj najšareniju fasadu u Tkalčićevoj", "U Kamenitim vratima zapalite sveću ili zamislite želju", "Slikaj šareni krov Sv. Marka", "Izazov: selfi u kom se vide i krov i kovrdže"] },

  { id: "lotrscak", emoji: "🚡", label: "Lotrščak i Uspinjača", side: 1, style: "tower",
    kicker: "Stanica 9 od 13 · Pogled", title: "Lotrščak i Uspinjača", time: "12:00 (top!)",
    text: "Iz kule Lotrščak svaki dan tačno u podne opali Grički top. Pored je Strossmayerovo šetalište sa pogledom na krovove, a dole vodi Uspinjača, jedna od najkraćih žičara na svetu.",
    arrive: "💥 Bum!", sticker: ["🚡", "Pogled odozgo"],
    missions: ["Ako smo tu u 12:00: snimi kad top opali (ili bar svoje lice)", "Panorama sa Strossmayerovog šetališta", "Vozite se Uspinjačom i izmerite štopericom koliko traje", "Slikajte se sa krovovima Zagreba iza vas"] },

  { id: "rucak", emoji: "🥟", label: "Ručak", side: 1, style: "bistro",
    kicker: "Stanica 10 od 13 · Ručak", title: "Ručak", time: "~13h",
    text: "Pre tanjira treba pojesti nešto pravo. Zagrebački klasik su štrukli (testo sa sirom, kuvano ili zapečeno), npr. La Štruk u Skalinskoj kod Tkalčićeve. Ili bilo gde gde lepo miriše. Krećemo ka radionici najkasnije u 13:40.",
    arrive: "🍴 Prijatno!", sticker: ["🥟", "Siti"],
    missions: ["Probajte štrukle (ili nešto drugo lokalno)", "Slikaj hranu pre jela: vežba za pravi tanjir", "Svako naruči jedno jelo drugome", "Oceni ručak od 1 do 10 (tajno, pa uporedite)"] },

  { id: "tanjir", emoji: "🍽️", label: "Lep tanjir (14–16h)", side: -1, style: "shop2", img: "zagreb-keramika.jpg",
    kicker: "Stanica 11 od 13 · 14:00 do 16:00", title: "Lep tanjir", time: "14:00 – 16:00",
    text: "Uradimo lep tanjir i usput pojedemo što više keksića.",
    arrive: "🎨 Počinjemo!", sticker: ["🍽️", "Umetnici"], tally: ["🍪", "Pojedeni keksići"],
    missions: ["Slikaj prazan tanjir pre prvog poteza", "Nacrtaj nešto iz današnje šetnje na tanjiru (sat? tramvaj? suncobran?)", "Potpišite tanjir oboje", "Tajno glasanje: čiji je tanjir lepši?", "Pojedi bar jedan keksić. Ovo je misija"] },

  { id: "sajam", emoji: "🎄", label: "Advent u Zagrebu", side: 1, style: "market", img: "zagreb-sajam.jpg",
    kicker: "Stanica 12 od 13 · Posle tanjira", title: "Advent u Zagrebu", time: "Posle 16h",
    text: "Pada mrak i pale se lampice: Zrinjevac, Trg i Strossmayerovo šetalište. Nešto toplo u ruci, fritule u kesici, hodamo polako.",
    arrive: "✨ Lampice!", sticker: ["🎄", "Lampice u očima"], tally: ["☕", "Tople stvari"],
    missions: ["Slikaj lampice na Zrinjevcu", "Probajte fritule", "Probajte nešto toplo (kuvano vino, punč ili čokolada)", "Nađi najčudniji štand", "Kupite jedno drugom mali suvenir za uspomenu"] },

  { id: "kuci", emoji: "🏠", label: "Povratak kući", side: -1, style: "cabin",
    kicker: "Stanica 13 od 13 · Povratak", title: "Povratak kući", time: "Uveče",
    text: "Nazad do auta (slika parkinga sad dolazi do izražaja), pa isti autoput. Ako baterija traži, opet kratko punjenje usput. Samo sad sa pričom i tanjirom.",
    arrive: "🏠 Stigli kući!", sticker: ["🏠", "Kući, srećni"],
    missions: ["Nađi auto u garaži iz prvog pokušaja", "Izaberi pesmu za povratak", "Upiši najlepši trenutak dana", "Dinu ide poslednji keksić", "Zaključi misiju u Štabu (dugme 📜)"] }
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
  "Šta bi bio naslov filma o tvom životu?",
  "Da živimo u Zagrebu mesec dana, kako bi izgledao naš običan dan?",
  "Šta ti je do sada bilo najlepše danas?"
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
    "Zadatak: peciva i punjenje u Brežicama, šetnja Zagrebom, tanjir i lampice. Sve uslikamo i zapišemo. Dino piše izveštaj.",
    "Na kraju dobijate lepu knjigu uspomena. Bez fotki nema dokaza, a bez dokaza nema misije."
  ],
  controls: "Prevuci prstom da pomeraš mapu. Dodirni zgradu da otvoriš stanicu.",
  stopOpen: {
    auto: "Auto je struja. Dino je nervoza. Proveri bateriju.",
    nadja: "Kovrdže su na misiji. Ne otvaraj prozor na autoputu.",
    put: "Bingo čeka u kutiji. Brežice su sledeće.",
    peciva: "Punjač za auto, peciva za nas. Mrvica za Dina.",
    zagreb: "Slikaj gde smo parkirali. Ozbiljno.",
    trg: "Pod satom! Ne zaboravi tramvaj.",
    dolac: "Crveni suncobrani i dva tornja.",
    gornji: "Uzbrdo! Kovrdže izdržite.",
    lotrscak: "U podne puca top. Dino se ne plaši. Mnogo.",
    rucak: "Štrukli su zvanično deo misije.",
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
