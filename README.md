# Operacija Nađa II · Zagrebačka misija

Igra i knjiga uspomena za subotu, 5. decembar 2026. Telefon prvo. Nema servera, nema naloga, nema tuđih biblioteka.

**Šta radi:** vozi auto po mapi od Avanta do Zagreba i nazad, a na svakoj stanici beležiš dan: prijava (vreme), misije, fotke (kamera, selfi ili galerija), beleške, raspoloženje i brojač peciva/keksića. Usput: bingo, pitanja za razgovor, soundtrack i dugme "Usput" za bilo šta između stanica. Na kraju "Zaključi misiju" pravi **knjigu uspomena**: 12 do 20 stranica (JPEG, 1080×1440) koje se dele ili čuvaju direktno iz telefona.

## Kako na github.io

1. Napravi repozitorijum (npr. `zagreb`), ubaci **sve iz ovog foldera** u koren (zajedno sa `.nojekyll`).
2. Settings → Pages → Branch: `main` / root → Save.
3. Adresa je `https://KORISNIK.github.io/zagreb/`. Otvori je **sa telefona koji ide na put**.
4. Pre polaska otvori je jednom sa mobilnim netom ili Wi-Fi-jem. Servis-worker je tada sačuva i igra radi i kad izgubiš signal (roming). Ne briši podatke sajta.

Stranica ima `noindex`, ali je javna za svakoga ko ima link. Fotke se **ne šalju nigde**: ostaju u telefonu (IndexedDB), na GitHub ne ide ništa sem ovih fajlova.

## Važno za putovanje

- Podaci su **na jednom telefonu, u jednom pregledaču**. Ako koristite Safari, ostanite u Safariju do kraja; ako je dodata na početni ekran, koristite samo tu ikonu (iOS ih čuva odvojeno).
- Ne koristi privatni/incognito prozor.
- Knjigu napravite još **uveče istog dana** i sačuvajte ili pošaljite stranice ("Podeli sve"). Safari zna da obriše podatke sajta posle nedelju dana nekorišćenja.
- Svaka stanica se može otvoriti bilo kojim redom, pa plan može da se menja u hodu.

## Šta da prepraviš (`content.js`)

Sav tekst je u `content.js`: naslovi, vremena stanica, misije, bingo polja (16), pitanja za razgovor (22), nivoi, Dinove replike i završna rečenica (`CONFIG.closing`). Moje procene, a ne iz tvog plana: vremena stanica osim 14:00–16:00, stanice "Zagreb: stigli smo" (ručak) i "Christmas market", natpis "~140 km" i ukupno `km: 280` (upiši pravu kilometražu posle puta).

Fotke za dve stanice su iz originalnih slajdova (`img/`).

## Fajlovi

`index.html` · `style.css`, `style2.css` · `content.js` (tekstovi) · `art.js`, `route.js` (crtanje mape, auta i zgrada) · `db.js` (fotke) · `report.js` (knjiga) · `app.js` (igra) · `sw.js` (offline) · `fonts/`, `img/`

Test na računaru: `python3 -m http.server` u ovom folderu pa `http://localhost:8000`. Ako treba da se igra krene iznova: u konzoli `localStorage.clear()` i obriši bazu `operacija-nadja2` u DevTools → Application → IndexedDB.
