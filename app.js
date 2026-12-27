{
// World units: metres, x east, y NORTH (flipped when drawing). Source units are 5e-6 degrees.
const RAD = Math.PI / 180, RE = 111320 * Math.cos(28 * RAD), mer = a => Math.asinh(Math.tan(a * RAD)) / RAD, MY = mer(-28.27);
let OX = 0, OY = 0, KR = 1; // where this session's zero lies, and true metres per map unit here (1 on the Gold Coast, 1.08 in Cairns)
const $ = i => document.getElementById(i), cv = $('map'), G = cv.getContext('2d'), ov = $('over'), O = ov.getContext('2d'); let g = G;
// the map canvas tilts in the drive; names, signs and markers sit upright on the canvas above it
const W = [13.5, 12, 11.5, 10, 9, 8, 7.4, 5.5]; // schematic road width by class, metres
const VDEF = [100, 70, 60, 60, 50, 50, 20, 20];
const hyp = Math.hypot, PI = Math.PI;
const wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

let E = [], names, sig, ban, ban3, suburbs = [], poi = [], inE, outE, grid = new Map(), idx = [];
const APP = window.LEFT_APP === true; // the installed phone app: GPS on
const EN = {"Pokaži gdje sam": "Show where I am", "Tražim te…": "Finding you…", "Ovdje si, točnost oko {n} m": "You are here, within about {n} m", "Lokacija je isključena. Uključi je za ovu aplikaciju u postavkama mobitela.": "Location is off. Turn it on for this app in your phone settings.", "Ovaj pregled možda ne smije vidjeti lokaciju. U instaliranoj aplikaciji radi.": "This preview may not be allowed to see your location. It works in the installed app.", "Nema GPS signala. Pokušaj vani ili uz prozor.": "No GPS signal. Try outside or by a window.", "Nisi u Australiji. Karta pokriva samo Australiju.": "You are not in Australia. The map covers Australia only.", "Medicinska sestra, healthdirect": "Nurse, healthdirect", "Medicinska sestra, Queensland": "Nurse, Queensland", "13 HEALTH, 24 sata": "13 HEALTH, 24 hours", "Pomoć na cesti, autoklub": "Roadside help, motoring club", "Piše „Right turn from left only”? Skreni iz lijeve trake.": "Sign says “Right turn from left only”? Turn from the left lane.", "Skini države kroz koje voziš.": "Download the states you will drive through.", "Pogled iz auta": "View from the car", "Promijeni pogled": "Change view", "najbliži broj": "nearest number", "Adresa, ulica ili mjesto": "Address, street or place", "Kućni brojevi se nisu učitali. Provjeri internet.": "House numbers did not load. Check your internet.", "S lijeve strane": "On your left", "S desne strane": "On your right", "Vrati na mene": "Re-centre", "Okreni se kad je sigurno": "Turn around when it is safe", "Tražim novu rutu": "Finding a new route", "Čekaj zeleno. Pusti aute koji idu prema tebi.": "Wait for green. Let oncoming cars go first.", "Čekaj zeleno svjetlo.": "Wait for the green light.", "Uspori. Pusti aute zdesna.": "Slow down. Give way to cars from the right.", "Uspori. Čekaj da bude prazno.": "Slow down. Wait until it is clear.", "Uspori. Pusti aute koji idu prema tebi.": "Slow down. Let oncoming cars go first.", "Uđi ulijevo i vozi ukrug.": "Go in to the left and follow the circle.", "Okreni se udesno, u krug.": "Turn around to the right.", "Uđi u lijevu stranu ceste.": "Enter the left side of the road.", "Prijeđi ravno preko prve ceste.": "Go straight across the first road.", "Vozi do sredine, pa desno.": "Drive to the middle, then right.", "Skreni desno u drugu cestu.": "Turn right into the second road.", "Uđi u lijevu stranu ulice.": "Enter the left side of the street.", "Skreni lijevo, uz sam rub.": "Turn left, close to the kerb.", "Ostani na lijevoj strani.": "Stay on the left side.", "Stigao si": "You have arrived", "Parkiraj uz lijevi rub.": "Park along the left kerb.", "Propusti aute koji su već unutra.": "Give way to cars already in it.", "Prati znakove.": "Follow the signs.", "Uključi se u promet": "Merge into traffic", "Auti dolaze s tvoje desne strane.": "Cars come from your right.", "Ostani lijevo": "Stay left", "Od sada ti auti dolaze ususret.": "From here cars come towards you.", "Okreni se udesno": "Make a U-turn to the right", "Samo ako znak dopušta.": "Only if signs allow it.", "Skreni desno": "Turn right", "Skreni lijevo": "Turn left", "Propusti aute, pa uđi u dalji kolnik.": "Give way, then enter the far road.", "Propusti aute iz suprotnog smjera.": "Give way to oncoming cars.", "Uđi u bliži kolnik.": "Enter the near road.", "Drži se uz lijevi rub.": "Keep close to the left kerb.", "Najlakša i najbrža": "Easiest and fastest", "Najlakša": "Easiest", "Najbrža": "Fastest", "Preko ": "Via ", "Druga ruta": "Other route", "autocesta": "motorway", "prati znak": "follow the sign", "ako nema znaka": "if no sign", "Ograničenje nije poznato, prati znak": "Limit unknown, follow the sign", "Ograničenje ": "Speed limit ", "Krećemo": "Let’s go", "Ti si bijela strelica": "You are the white arrow", "Cilj": "Here", "Sada": "Now", "Drži se lijevo.": "Keep left.", "Uđi ulijevo.": "Go in to the left.", "Skreni pa ostani lijevo.": "Turn, then stay left.", "Ostani lijevo.": "Stay left.", "Vozi lijevom trakom.": "Drive in the left lane.", "Desna je samo za preticanje.": "The right lane is only for overtaking.", "Zatim: ": "Then: ", "Sredina ceste mora biti desno od tebe.": "The centre line must be on your right.", "Stigao si na odredište.": "You have arrived.", "Dodirni A ili B.": "Tap A or B.", "Autocesta. Kojom trakom voziš?": "Motorway. Which lane do you use?", "Kojom stranom voziš?": "Which side do you drive on?", "Kamo ulaziš u kružni tok?": "Which way into the roundabout?", "Lijevo": "Left", "Desno": "Right", "Skrećeš desno. Kamo ulaziš?": "Turning right. Where do you go in?", "Skrećeš lijevo. Kamo ulaziš?": "Turning left. Where do you go in?", "Dodirni odgovor.": "Tap your answer.", "Desna traka je samo za preticanje.": "The right lane is only for overtaking.", "Tamo je suprotni smjer. Uvijek uđi ulijevo.": "That is against traffic. Always go in to the left.", "Tamo je suprotni smjer. Sredina ceste mora biti desno od tebe.": "That is against traffic. The centre line must be on your right.", "Krivo. Vozi lijevom trakom.": "Wrong. Drive in the left lane.", "Krivo. Drži se lijevo.": "Wrong. Keep left.", "Točno!": "Correct!", "Točno. Drži se lijevo.": "Correct. Keep left.", "Točno. Vozi lijevom trakom. Desna je samo za preticanje.": "Correct. Drive in the left lane. The right lane is only for overtaking.", "Točno. ": "Correct. ", "Ruta je završena.": "Route finished.", "Vozi lijevom trakom. Desna je samo za preticanje.": "Drive in the left lane. The right lane is only for overtaking.", "Odaberi polazak": "Choose start", "Odaberi odredište": "Choose destination", "Odakle krećeš?": "Where do you start?", "Kamo ideš?": "Where to?", "Ideš do: ": "Going to: ", "Krećeš od: ": "Starting from: ", "Zadnji polazak": "Last start", "Odaberi na karti": "Choose on the map", "Dodirni svoju ulicu": "Tap your street", "Dodirni gdje krećeš": "Tap where you start", "Dodirni kamo ideš": "Tap where you are going", "Približi kartu ako ne vidiš svoju ulicu.": "Zoom in if you can’t see your street.", "Dio grada": "Suburb", "Mjesto": "Place", "Nisam našao. Provjeri ime ili odaberi mjesto na karti.": "Nothing found. Check the name or choose a place on the map.", "Vozi ravno": "Go straight", "Tražim najbolju rutu": "Finding the best route", "Karta se nije učitala. Provjeri internet i pokušaj ponovno.": "The map did not load. Check the internet and try again.", "Do ovog mjesta ne vodi cesta s kopna. Možda ide trajekt.": "No road from the mainland leads there. There may be a ferry.", "Sad dodirni točnu ulicu.": "Now tap the exact street.", "Zračna luka Brisbane (BNE)": "Brisbane Airport (BNE)", "Zračna luka Cairns (CNS)": "Cairns Airport (CNS)", "Zračna luka Sunshine Coast (MCY)": "Sunshine Coast Airport (MCY)", "Zračna luka Townsville (TSV)": "Townsville Airport (TSV)", "O aplikaciji": "About", "O aplikaciji i privatnost": "About and privacy", "Privatnost": "Privacy", "Sigurnost": "Safety", "Izvori": "Sources", "© OpenStreetMap contributors (ODbL) · Overture Maps Foundation · Glas: Kokoro, Supertonic": "© OpenStreetMap contributors (ODbL) · Overture Maps Foundation · Voice: Kokoro, Supertonic", "Tvoja lokacija ostaje na mobitelu. Aplikacija je nikome ne šalje, ne sprema tvoje vožnje, nema računa ni oglasa. Pamti samo zadnji polazak, postavke i tvoj pristanak.": "Your location stays on your phone. The app sends it to no one, does not store your drives, and has no accounts or ads. It only remembers your last start, your settings and your consent.", "Karta i ograničenja brzine mogu imati greške. Znakovi, policija i cesta uvijek vrijede više od aplikacije.": "The map and speed limits can have mistakes. Signs, police and the road always count more than the app.", "Tunel": "Tunnel", "Karta bez interneta": "Offline map", "Hitni brojevi": "Emergency numbers", "Uvjeti korištenja": "Terms of use", "SOS, hitni brojevi": "SOS, emergency numbers", "Hitna pomoć": "Emergency", "Nazovi 000": "Call 000", "Policija · Vatrogasci · Hitna": "Police · Fire · Ambulance", "Reci im gdje si": "Tell them where you are", "000 zovi kad je netko ozlijeđen ili u opasnosti. Poziv je besplatan. S mobitela radi i 112.": "Call 000 when someone is hurt or in danger. The call is free. On a mobile, 112 works too.", "Policija": "Police", "Nije hitno, npr. krađa ili manja nesreća": "Not urgent, like theft or a minor crash", "Poplava, oluja, srušeno stablo": "Flood, storm, fallen tree", "Trovanja i ugrizi": "Poisons and bites", "Savjet 24 sata": "Advice, 24 hours", "Medicinska sestra, 13 HEALTH": "Nurse, 13 HEALTH", "Zdravstveni savjet 24 sata": "Health advice, 24 hours", "Pomoć na cesti, RACQ": "Roadside help, RACQ", "Kvar auta. Treba članstvo ili plaćanje": "Breakdown. Membership or a fee applies", "Prevoditelj, TIS": "Interpreter, TIS", "Tvoj jezik preko telefona, 24 sata": "Your language by phone, 24 hours", "Prije nego kreneš": "Before you start", "LEFTWISE je pomoć, a ne vozač. Pročitaj i označi sve tri kućice.": "LEFTWISE is a guide, not the driver. Read and tick all three boxes.", "Ja vozim i ja sam odgovoran za svoju vožnju. Znakovi, policija i stvarna cesta uvijek vrijede više od aplikacije.": "I am the driver and I am responsible for my driving. Road signs, police and the real road always come before the app.", "Karta, trake, ograničenja brzine, GPS i upute mogu biti krivi, zastarjeli ili nedostajati. Aplikacija ne vidi na kojoj sam strani ceste.": "The map, lanes, speed limits, GPS and directions can be wrong, out of date or missing. The app cannot see which side of the road I am on.", "Imam valjanu dozvolu, ne diram mobitel dok vozim i prihvaćam uvjete korištenja.": "I hold a valid licence, I will not touch my phone while driving, and I accept the terms of use.", "Pročitaj uvjete korištenja": "Read the terms of use", "Slažem se i nastavljam": "I agree and continue", "Uključi lokaciju da vidiš gdje si.": "Turn on location to see where you are.", "Lokacija nije poznata": "Location not known", "Već je na mobitelu": "Already on this phone", "Skinuta. Radi bez interneta": "Downloaded. Works without internet", "Cijeli Queensland, oko ": "All of Queensland, about ", "Skini": "Download", "Prekini": "Cancel", "Obriši kartu": "Remove", "Skidam ": "Downloading ", "Nije uspjelo. Provjeri internet i pokušaj opet.": "That did not work. Check your internet and try again.", "Nema dovoljno mjesta na mobitelu.": "Not enough space on the phone.", "Radi u aplikaciji na mobitelu": "Available in the phone app", "Koristi desnu traku": "Use the right lane", "Koristi srednju traku": "Use the middle lane", "Svjetla grada": "City lights", "Dan": "Day", "Noć": "Night", "Auto": "Auto", "Prozirnost ploča": "Glass transparency", "Puno": "Solid", "Prozirno": "Clear", "Završi": "End", "Smanji ili povećaj ploču": "Show less or more", "Misliš li na:": "Did you mean:", "Dobro došli": "Welcome to", "Tu nema ceste. Dodirni bliže ulici.": "No road here. Tap closer to a street.", "Točka na karti": "Point on the map", "Karta se nije učitala. Osvježi stranicu.": "The map did not load. Reload the page.", "Pauza": "Pause", "Nastavi": "Resume", "Zračna luka Gold Coast (OOL)": "Gold Coast Airport (OOL)", "HOTA (galerija)": "HOTA (gallery)", "Plaža Burleigh Heads": "Burleigh Heads Beach", "Surfers Paradise (centar)": "Surfers Paradise (centre)", "Plaža Coolangatta": "Coolangatta Beach", "Kolodvor Helensvale": "Helensvale Station", "Kolodvor Nerang": "Nerang Station", "Kolodvor Robina": "Robina Station", "Kolodvor Coomera": "Coomera Station", "Zračna luka": "Airport", "Bolnica Gold Coast": "Gold Coast Hospital", "Centar i plaža": "Centre and beach", "Plaža": "Beach", "Trgovački centar": "Shopping centre", "Limeta": "Lime", "Tamno plava": "Navy", "Crno zlato": "Black gold", "Obična": "Classic", "Sredina ceste je uz tebe": "The centre line is next to you", "Volan je desno. Ako je uz tebe rub ceste, na krivoj si strani.": "The wheel is on the right. If the kerb is next to you, you are on the wrong side.", "Lijevo usko, desno široko": "Left is tight, right is wide", "Kad skrećeš desno, prođi sredinu raskrižja i uđi u lijevu stranu.": "When turning right, pass the middle of the junction and enter the left side.", "Kružni tok: uđi ulijevo": "Roundabout: go in to the left", "Vozi se u smjeru kazaljke na satu. Propusti aute koji su unutra.": "Traffic goes clockwise. Give way to cars already in it.", "3 pravila": "3 rules", "3 pravila za lijevu stranu": "3 rules for the left side", "Auto ispred mene": "Car in front of me", "Autocesta": "Motorway", "Brža vožnja": "Faster drive", "Crvena u svakoj temi znači isto: tamo ne smiješ.": "Red means the same in every theme: do not go there.", "Od": "From", "Do": "To", "Dodajem zgrade i mjesta": "Adding buildings and places", "Dodirni ulicu na karti": "Tap a street on the map", "Glas": "Voice", "Gotovo": "Done", "Idi ovdje": "Go here", "Još važnih savjeta": "More important tips", "Kad izlaziš s parkinga ili pumpe, naglas reci „lijevo”.": "When leaving a car park or petrol station, say “left” out loud.", "Kreni odavde": "Start here", "Kroz Southport, Surfers Paradise i Broadbeach tračnice idu uz cestu i preko raskrižja. Ne vozi po njima.": "Through Southport, Surfers Paradise and Broadbeach the tracks run beside the road and across junctions. Do not drive on them.", "Objasni teška križanja": "Explain tricky junctions", "Odustani": "Cancel", "Ovdje nema rute. Promijeni polazak ili odredište.": "No route here. Change the start or destination.", "Pitaj me prije skretanja": "Ask me before turns", "Pogledaj prije prve vožnje": "See this before your first drive", "Ponovi": "Again", "Postavke": "Settings", "Početak je najopasniji": "The start is the riskiest part", "Pripremam kartu": "Preparing the map", "Razumijem, kreni": "Got it, go", "Stigao si!": "You made it!", "Sva skretanja": "All turns", "Tema": "Theme", "Tramvaj": "Tram", "Tvoja ruta": "Your route", "Ulaziš u krivi smjer. Stani, upali sva četiri žmigavca i vrati se kad je sigurno. Hitne službe: 000.": "You are entering the wrong way. Stop, turn on your hazard lights and go back when it is safe. Emergency: 000.", "Vožnja je zasad simulirana i ne prati tvoj auto. Ne koristi je u pravoj vožnji.": "The drive is simulated for now and does not follow your car. Do not use it on a real drive.", "simulacija": "simulation", "Vježbaj vožnju": "Practise the drive", "Vozi lijevom trakom. Desna je samo za preticanje. To je pravilo kad je ograničenje iznad 80 km/h i gdje stoji znak „KEEP LEFT UNLESS OVERTAKING”.": "Drive in the left lane. The right lane is only for overtaking. This is the rule when the limit is above 80 km/h and where a “KEEP LEFT UNLESS OVERTAKING” sign stands.", "Znak „WRONG WAY GO BACK”": "“WRONG WAY GO BACK” sign", "Znakovi su važniji od karte": "Signs matter more than the map", "Širina ceste i broj traka ovdje su približni. Karta može imati greške.": "Road widths and lane counts here are approximate. The map may contain errors.", "Karta Australije": "Map of Australia", "Lijeva traka za vožnju, desna za preticanje": "Left lane for driving, right lane for overtaking", "Obriši": "Clear", "Ograničenje u idućoj ulici": "Limit in the next street", "Preskoči do idućeg skretanja": "Skip to the next turn", "Približi": "Zoom in", "Izgled i jezik": "Look and language", "Rute": "Routes", "Udalji": "Zoom out", "Ulica ili mjesto": "Street or place", "Zamijeni polazak i odredište": "Swap start and destination", "Zatvori": "Close", "Zatvori pravila": "Close rules", "Zatvori rutu": "Close route", "Zatvori teme": "Close", "Završi vožnju": "End drive", "Jezik": "Language", "Moja lokacija": "My location", "GPS odredi gdje si": "Use GPS to find me", "Tražim GPS": "Looking for GPS", "GPS signal je slab": "GPS signal is weak", "Uključi lokaciju za ovu aplikaciju u postavkama mobitela.": "Turn on location for this app in your phone settings.", "Nisi u Australiji. Odaberi polazak na karti.": "You are not in Australia. Choose a start on the map.", "Nisi na karti Australije": "You are off the map of Australia", "Nova ruta. ": "New route. ", "Kreni": "Go", "Vježbaj": "Practise", "Prije vožnje": "Before you drive", "Slažem se, kreni": "I agree, go", "Stavi mobitel u držač.": "Put your phone in a holder.", "Rutu namjesti dok stojiš. U vožnji ne diraj mobitel.": "Set the route while parked. Do not touch the phone while driving.", "Znakovi i cesta uvijek vrijede više od aplikacije.": "Signs and the road always come before the app.", "GPS ne vidi na kojoj si strani ceste. To moraš ti paziti.": "GPS cannot see which side of the road you are on. That is up to you.", "KRIVI SMJER": "WRONG WAY", "Uspori, upali sva četiri žmigavca i stani uz rub kad je sigurno.": "Slow down, turn on your hazard lights and pull over when it is safe.", "Krivi smjer! Uspori i stani uz rub kad je sigurno.": "Wrong way! Slow down and pull over when it is safe.", "tvoja brzina": "your speed", "Isprobaj rutu kod kuće prije prave vožnje.": "Try the route at home before the real drive."};
let lang = 'en'; try { if (localStorage.getItem('left-hr') === '1') lang = 'hr'; } catch { }
const T = t => lang === 'en' && EN[t] || t;
// fixed page texts: remember the original once, then show it in the chosen language
const fixed = []; { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.data.trim(); if (EN[t] && n.parentNode.tagName !== 'SCRIPT') fixed.push([v => { n.data = v; }, t]); } for (const e of document.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) if (EN[e.getAttribute(a)]) fixed.push([v => e.setAttribute(a, v), e.getAttribute(a)]); }
function words() { for (const [f, t] of fixed) f(T(t)); document.documentElement.lang = lang; for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', b.dataset.l === lang); document.getElementById('lgc').textContent = lang.toUpperCase(); }
words();
let cam = { x: 0, y: 0, z: 0.02, r: 0 }, A = null, B = null, route = null, pick = null, sim = null;
const CELL = 400;

/* ---------- loading ---------- */
// compact map files: numbers of one kind lie together, small differences in place of whole numbers, all squeezed with gzip
const SHAPES = (() => {
  const e = ['t', 'i', 'i', 'i', 'i', 'i', 'i', 'i', 'f', 'j', 'j'], l = x => ['l', x];
  const x = {}; for (const k of 'zylovtuek') x[k] = 'v'; for (const k of 'kdfwhrmqsacgjn') x[k] = 'v'; for (const k of ['pk', 'pw', 'cs', 'sl', 'ar']) x[k] = 'v';
  return { t: { i: 'i', n: l('s'), e: l(e), b: l(['t', 'i', 'i', 'i']), b3: l(['t', 'i', 'i', 'i']), s: l('i'), g: l(['t', 'i', l('f')]), w: l(l('f')), r: l(['t', 'i', 'f']), p: l(['t', 's', 'i', 'i', 'i', 'i', 'i']), x }, b: { h: l(['t', 'i', 'i', 'n6', 'j']), t: l(['t', 'i', 'i', 'f']) },
    a: l(['t', 'i', 'j', l('i'), l('i')]), towns: l(['t', 's', l('f')]), state: { coast: l(l('f')), lakes: l(l('f')), over: l(l('f')), h: l(['t', 'i', 'f']) }, coast: l(l('f')), search: { l: l(['t', 's', 'i', 'i', 'i', 'j']), m: l('s'), s: l(['t', 's', l('i5')]) }, top: l(['t', 's', 'i', 'i', 'i', 'i', 'i']) };
})();
// reader for one shape; I = next number stream, S = next text stream. Order of asking for streams is the order of the file
function reader(sh, I, S) {
  if (sh === 'i') { const a = I(); return () => a(); }
  if (sh === 's') { const a = S(); return () => a(); }
  if (sh === 'j') { const a = S(); return () => { const s = a(); return s === '0' ? 0 : JSON.parse(s); }; }
  if (sh === 'f') { const n = I(), x0 = I(), y0 = I(), dx = I(), dy = I(); return () => { const N = n(), o = new Array(N); for (let i = 0; i < N; i++) o[i] = i < 2 ? i ? y0() : x0() : i & 1 ? dy() : dx(); return o; }; }
  if (sh === 'i5') { const C = [I(), I(), I(), I(), I()]; return () => C.map(c => c()); }
  if (sh === 'n6') { const n = I(), C = [I(), I(), I(), I(), I(), I()]; return () => { const N = n(), o = new Array(N * 6); let x = 0; for (let i = 0; i < N; i++) { o[i * 6] = C[0](); x = o[i * 6 + 1] = x + C[1](); for (let k = 2; k < 6; k++) o[i * 6 + k] = C[k](); } return o; }; }
  if (sh === 'v') { const k = I(), a = reader('f', I, S), n = I(), b = reader('f', I, S); return () => { if (!k()) return a(); const N = n(), o = new Array(N); for (let i = 0; i < N; i++) o[i] = b(); return o; }; }
  if (sh[0] === 'l') { const n = I(), a = reader(sh[1], I, S); return () => { const N = n(), o = new Array(N); for (let i = 0; i < N; i++) o[i] = a(); return o; }; }
  if (sh[0] === 't') { const n = I(), a = sh.slice(1).map(s => reader(s, I, S)); return () => { const N = n(), o = new Array(N); for (let i = 0; i < N; i++) o[i] = a[i](); return o; }; }
  const K = Object.keys(sh), has = I(), a = K.map(k => reader(sh[k], I, S)); return () => { const o = {}; for (let i = 0; i < K.length; i++) if (has()) o[K[i]] = a[i](); return o; };
}
// one piece out of an opened pack: [streams...], each number stream = flag, low bytes, high parts
function unpiece(kind, u8) {
  let p = 0; const num = () => { let v = 0, m = 1, c; do { c = u8[p++]; v += (c & 127) * m; m *= 128; } while (c & 128); return v; };
  const I = () => { const n = num(); if (!n) return () => 0; const d = u8[p++], lo = p; p += n; const hl = num(); let h = p; p += hl; let i = lo, v = 0; const wide = hl > 0; return () => { let z = u8[i++]; if (wide) { let m = 256, c; do { c = u8[h++]; z += (c & 127) * m; m *= 128; } while (c & 128); } const s = z % 2 ? -(z + 1) / 2 : z / 2; return d ? v += s : s; }; };
  const S = () => { const n = num(), a = new TextDecoder().decode(u8.subarray(p, p + n)).split('\n'); p += n; let i = 0; return () => a[i++]; };
  return reader(SHAPES[kind], I, S)();
}
// a pack: count, then [name, length] of each piece, then the pieces
function openPack(kind, u8) { let p = 0; const num = () => { let v = 0, m = 1, c; do { c = u8[p++]; v += (c & 127) * m; m *= 128; } while (c & 128); return v; }, n = num(), L = []; for (let i = 0; i < n; i++) L.push([num(), num()]); const o = {}; for (const [k, l] of L) { const a = u8.subarray(p, p += l); Object.defineProperty(o, k, { get: () => unpiece(kind, a) }); } return o; }

// gzip is opened by the phone itself; phones from before 2023 get the small opener below
async function gun(r) { if (window.DecompressionStream && !window.OLDGZ) return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); return inflate(new Uint8Array(await r.arrayBuffer())); }
function inflate(s) {
  let p = 10, bb = 0, bn = 0, n = 0; const f = s[3]; if (f & 4) p += 2 + s[p] + s[p + 1] * 256; if (f & 8) while (s[p++]); if (f & 16) while (s[p++]); if (f & 2) p += 2;
  const L = s.length, o = new Uint8Array((s[L - 4] | s[L - 3] << 8 | s[L - 2] << 16 | s[L - 1] << 24) >>> 0), bits = k => { while (bn < k) { bb |= s[p++] << bn; bn += 8; } const v = bb & (1 << k) - 1; bb >>>= k; bn -= k; return v; };
  const tree = A => { const c = new Uint16Array(16), at = new Uint16Array(16), y = new Uint16Array(A.length); for (const l of A) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) at[i] = at[i - 1] + c[i - 1]; A.forEach((l, i) => { if (l) y[at[l]++] = i; }); return { c, y }; };
  const sym = t => { let code = 0, first = 0, ix = 0; for (let l = 1; l < 16; l++) { code |= bits(1); const c = t.c[l]; if (code - c < first) return t.y[ix + code - first]; ix += c; first = first + c << 1; code <<= 1; } throw Error('gzip'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  for (let end = 0; !end;) { end = bits(1); const k = bits(2); if (!k) { bb = bn = 0; const l = s[p] | s[p + 1] << 8; p += 4; o.set(s.subarray(p, p + l), n); p += l; n += l; continue; }
    let lt, dt; if (k === 1) { const A = []; for (let i = 0; i < 288; i++) A.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(A); dt = tree(Array(30).fill(5)); } else { const a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, C = Array(19).fill(0), O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let i = 0; i < c; i++) C[O[i]] = bits(3); const ct = tree(C), A = []; while (A.length < a + b) { const y = sym(ct); if (y < 16) A.push(y); else { const v = y === 16 ? A[A.length - 1] : 0; let r = y === 16 ? 3 + bits(2) : y === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) A.push(v); } } lt = tree(A.slice(0, a)); dt = tree(A.slice(a)); }
    for (;;) { let y = sym(lt); if (y < 256) { o[n++] = y; continue; } if (y === 256) break; y -= 257; let l = LB[y] + bits(LX[y]); const d = sym(dt), g = DB[d] + bits(DX[d]); while (l--) { o[n] = o[n - g]; n++; } } }
  return o;
}
const load = async u => { const m = /(main|search|state|top|towns|coast)\.bin$/.exec(u), r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return m ? openPack(m[1] === 'main' ? 't' : m[1], await gun(r))[0] : r.json(); };
let whole = false, opened; const full = new Promise(r => opened = r), rest0 = () => new Promise(r => setTimeout(r)); // whole = the road network is here
const toXY = (lat, lon) => [(lon - 153.10) * RE - OX, (mer(lat) - MY) * RE - OY], latOf = y => Math.atan(Math.sinh(((y + OY) / RE + MY) * RAD)) / RAD, onMap = (x, y) => tiles.some(t => x >= t.x && y >= t.y && x < t.x + t.s && y < t.y + t.s);
function path(d) {
  const p = []; let x = d[0], y = d[1]; p.push([x / 2 - OX, y / 2 - OY]);
  for (let i = 2; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; p.push([x / 2 - OX, y / 2 - OY]); }
  return p;
}
const cum = p => { const c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return c; };
// roads arrive in pieces: the main network of the whole state first, then local streets where they are needed
let mainE = [], tiles = [], META = null, over = null, arms = new Map(), inc = new Map(); const nid = new Map();
const shape = rings => { const P = new Path2D(); let b = [1e9, 1e9, -1e9, -1e9]; for (const d of rings) { path(d).forEach((p, i) => { i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]); b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }); P.closePath(); } return { P, b }; };
function round(rings, t, R) {
  const P = new Path2D(); let b = [1e9, 1e9, -1e9, -1e9]; const cut = p => Math.abs(p[0] - t.x) < .8 || Math.abs(p[0] - t.x - t.s) < .8 || Math.abs(p[1] - t.y) < .8 || Math.abs(p[1] - t.y - t.s) < .8;
  for (const d of rings) {
    const p = path(d); if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop(); const n = p.length; if (n < 3) continue;
    for (let i = 0; i < n; i++) { const c = p[i], a = p[(i + n - 1) % n], e = p[(i + 1) % n]; b = [Math.min(b[0], c[0]), Math.min(b[1], c[1]), Math.max(b[2], c[0]), Math.max(b[3], c[1])];
      if (cut(c)) { i ? P.lineTo(c[0], c[1]) : P.moveTo(c[0], c[1]); continue; } const la = hyp(a[0] - c[0], a[1] - c[1]) || 1, lb = hyp(e[0] - c[0], e[1] - c[1]) || 1, u = Math.min(R, la / 2) / la, v = Math.min(R, lb / 2) / lb, x = c[0] + (a[0] - c[0]) * u, y = c[1] + (a[1] - c[1]) * u;
      i ? P.lineTo(x, y) : P.moveTo(x, y); P.quadraticCurveTo(c[0], c[1], c[0] + (e[0] - c[0]) * v, c[1] + (e[1] - c[1]) * v); } P.closePath(); }
  return { P, b };
}
const strokes = lines => { const P = new Path2D(), L = []; let b = [1e9, 1e9, -1e9, -1e9]; for (const d of lines) (L[L.length] = path(d)).forEach((p, i) => { i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]); b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; }); return { P, b, L }; };
function gridIn(e, i) {
  const did = new Set(), put = (x, y) => { const k = x + ',' + y; if (did.has(k)) return; did.add(k); const q = grid.get(k); q ? q.push(i) : grid.set(k, [i]); };
  for (let m = 1; m < e.p.length; m++) { const [ax, ay] = e.p[m - 1], [bx, by] = e.p[m], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / CELL)); for (let j = 0; j < n; j++) { const x0 = ax + (bx - ax) * j / n, x1 = ax + (bx - ax) * (j + 1) / n, y0 = ay + (by - ay) * j / n, y1 = ay + (by - ay) * (j + 1) / n; for (let x = Math.floor(Math.min(x0, x1) / CELL); x <= Math.floor(Math.max(x0, x1) / CELL); x++) for (let y = Math.floor(Math.min(y0, y1) / CELL); y <= Math.floor(Math.max(y0, y1) / CELL); y++) put(x, y); } }
}
const decks = new Map(); // bridges by map square
const part = (e, a, b) => { const p = at(e, 0, a), q = at(e, 0, b); return [[p.x, p.y], ...e.p.filter((_, i) => e.cu[i] > a + .05 && e.cu[i] < b - .05), [q.x, q.y]]; };
function rise(e) {
  const L = []; for (let i = 0; i < e.lv.length; i += 4) { const a = Math.min(e.L, e.lv[i]), b = e.lv[i + 1] > e.L - 3 ? e.L : e.lv[i + 1]; if (b - a > 2) L.push({ e, a, b, l: e.lv[i + 2], k: e.lv[i + 3], p: part(e, a, b) }); } e.up = L;
  if (L.some(o => o.k === 2)) { e.q = []; let s = 0; for (const o of L) if (o.k === 2) { if (o.a - s > 1) e.q.push(part(e, s, o.a)); s = o.b; } if (e.L - s > 1) e.q.push(part(e, s, e.L)); }
  for (const o of L) if (o.k === 1) { const did = new Set(); for (let i = 1; i < o.p.length; i++) { const [ax, ay] = o.p[i - 1], [bx, by] = o.p[i], n = Math.max(1, Math.ceil(hyp(bx - ax, by - ay) / 60)); for (let j = 0; j <= n; j++) { const k = Math.floor((ax + (bx - ax) * j / n) / CELL) + ',' + Math.floor((ay + (by - ay) * j / n) / CELL); if (did.has(k)) continue; did.add(k); const c = decks.get(k); c ? c.push(o) : decks.set(k, [o]); } } }
}
const apart = (x, y, P) => { let b = 1e9; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], X = P[i][0] - ax, Y = P[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * X + (y - ay) * Y) / (X * X + Y * Y || 1))); b = Math.min(b, hyp(x - ax - t * X, y - ay - t * Y)); } return b; };
// along my route: on which level I am, what lies above me, and where I am in a tunnel
function heights(R) {
  const n = R.lane.length; R.lev = new Int8Array(n); R.tun = new Uint8Array(n); R.und = new Uint8Array(n); let j = 0;
  for (let i = 0; i < n; i++) {
    const s = Math.min(R.L, i * STEP); while (j < R.segs.length - 1 && R.segs[j].s1 < s) j++; const z = R.segs[j], e = z.e; let t = s - z.s0 + (j ? 0 : R.first); if (z.d & 1) t = e.L - t;
    if (e.up) for (const o of e.up) if (t >= o.a - 1 && t <= o.b + 1) { R.lev[i] = o.l; if (o.k === 2) R.tun[i] = 1; }
    const q = onRoute(s, R); for (const o of decks.get(Math.floor(q.x / CELL) + ',' + Math.floor(q.y / CELL)) || []) if (o.l > R.lev[i] && !R.ids.has(o.e.i) && apart(q.x, q.y, o.p) < o.e.w / 2 + 1) { R.und[i] = 1; break; }
  }
  // a short tunnel is just a road passing under another one
  for (let i = 0; i < n; i++) if (R.tun[i]) { let k = i; while (k < n && R.tun[k]) k++; if ((k - i) * STEP < 70) for (let m = i; m < k; m++) { R.tun[m] = 0; R.und[m] = 2; } i = k; }
}
// how many lanes run each way, and how wide the road is drawn because of it
const LW = c => c < 1 ? 3.7 : c < 4 ? 3.5 : 3.4;
function wide(e, ln) {
  e.nf = ln ? ln[0] : e.one ? e.c === 0 && !e.link ? 2 : 1 : 1; e.nk = e.one ? 0 : ln ? ln[1] || 1 : 1; e.tf = ln && ln[2] || ''; e.tk = ln && ln[3] || ''; const n = e.nf + e.nk, b = W[e.c] * (!e.one ? 1 : e.link && e.c < 1 ? .62 : .68);
  e.w = n > (e.one ? 1 : 2) ? Math.max(b, n * LW(e.c)) : b; e.many = e.c < 7 && (e.nf > 1 || e.nk > 1);
}
// a line beside a road: d metres to its left, pulled back from junctions
function beside(p, d, a = 0, b = 0) { const o = [], n = p.length; for (let i = 0; i < n; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], X = v[0] - u[0], Y = v[1] - u[1], l = hyp(X, Y) || 1; o.push([p[i][0] - Y / l * d, p[i][1] + X / l * d]); }
  const cut = (P, m) => { while (m > 0 && P.length > 1) { const u = P[0], v = P[1], l = hyp(v[0] - u[0], v[1] - u[1]); if (l > m) { P[0] = [u[0] + (v[0] - u[0]) * m / l, u[1] + (v[1] - u[1]) * m / l]; return; } m -= l; P.shift(); } }; if (a) cut(o, a); o.reverse(); if (b) cut(o, b); return o.reverse(); }
// paint of one road: lane dashes S, centre M (single) and D (double), edges X, stop lines B. It opens where another road crosses
function marks(e) {
  const t = e.nf + e.nk, lw = e.w / t, Q = e.q || [e.p], S = [], D = [], M = [], X = [], B = [], ends = [e.a, e.b].map((n, k) => {
    const A = arms.get(n) || [], u = at(e, k, Math.min(9, e.L * .7)), o = at(e, k, 0), l = hyp(u.x - o.x, u.y - o.y) || 1, ux = (u.x - o.x) / l, uy = (u.y - o.y) / l, F = []; if (A.length < 2) return F; let on = false;
    for (const [f, m] of A) { if (f === e) continue; const v = at(f, m, Math.min(9, f.L * .7)), h = hyp(v.x - o.x, v.y - o.y) || 1, c = ((v.x - o.x) * ux + (v.y - o.y) * uy) / h, s = ((v.y - o.y) * ux - (v.x - o.x) * uy) / h; if (c < -.88 && !on) { on = true; if (f.L < 35) for (const [q] of arms.get(m ? f.a : f.b) || []) if (q !== f && q !== e) F.push([q, 0]); } else F.push([f, s]); }
    // a side street on one side only: the paint on my other side runs on
    if (!on || F.some(q => q[1] > .2) && F.some(q => q[1] < -.2)) for (const q of F) q[1] = 0; return F; });
  const clip = (P, k, d) => { const F = ends[k]; if (!F.length || P.length < 2) return P; const side = k ? -d : d; let cut = e.one || !d ? stop[k] : (d > 0) === !!k && stop[k] ? stop[k] : 0, len = 0; const max = Math.min(80, e.L), G = F.filter(([, s]) => !s || s * side > .3); if (!G.length && !cut) return P; const R = k ? [...P].reverse() : P, out = [];
    for (let i = 1; i < R.length && len < max; i++) { const a = R[i - 1], b = R[i], L = hyp(b[0] - a[0], b[1] - a[1]); for (let x = 0; x < L && len + x < max; x += 1.5) { const px = a[0] + (b[0] - a[0]) * x / L, py = a[1] + (b[1] - a[1]) * x / L; if (G.some(([f]) => apart(px, py, f.p) < f.w / 2 + .5)) cut = len + x + 1.5; else if (len + x > cut + 14) { len = 1e9; break; } } len += L; }
    if (!cut) return P; let c = cut; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = hyp(b[0] - a[0], b[1] - a[1]); if (c < L) { if (!out.length) out.push([a[0] + (b[0] - a[0]) * c / L, a[1] + (b[1] - a[1]) * c / L]); out.push(b); } else c -= L; if (out.length) c = 0; } return k ? out.reverse() : out; };
  const stop = [0, 0]; // where I wait at the lights
  if (!e.ring && e.L > 24 && !e.q) for (const k of [0, 1]) { const N = k ? e.a : e.b, run = k ? e.nk : e.nf; if (!run || !sig.has(N) || (arms.get(N) || []).length < 3) continue; const o = k ? 1 : -1; let T = 3; const F = ends[k ? 0 : 1]; for (let x = 1; x < Math.min(26, e.L * .5); x += 1) { const c = at(e, k, e.L - x), h = e.w / 2 - run * lw / 2; if (F.some(([f]) => apart(c.x - c.dy * h, c.y + c.dx * h, f.p) < f.w / 2 + 1)) T = x + 2; } if (T > 24) continue; const c = at(e, k, e.L - T), a = e.w / 2 - .5, b = e.w / 2 - run * lw + .25; stop[k ? 0 : 1] = T + .3; B.push([[c.x - c.dy * a, c.y + c.dx * a], [c.x - c.dy * b, c.y + c.dx * b]]); void o; }
  const put = (K, d) => Q.forEach((p, j) => { let x = beside(p, d); if (!j) x = clip(x, 0, d); if (j === Q.length - 1) x = clip(x, 1, d); if (x.length > 1 && (Q.length > 1 || x.reduce((l, c, i) => i ? l + hyp(c[0] - x[i - 1][0], c[1] - x[i - 1][1]) : 0, 0) > (ends[0].length && ends[1].length ? 7 : 2))) K.push(x); });
  if (!e.ring && !(e.L < 26 && ends[0].length && ends[1].length)) { for (let i = 1; i < t; i++) put(i === e.nf && !e.one ? e.many ? D : M : S, e.w / 2 - i * lw); if (e.c < 5) for (const s of [1, -1]) put(X, s * (e.w / 2 - .42)); }
  return e.mk = { S, D, M, X, B };
}
function lanelines(list, z) {
  if (z < 1.2) return; const P = { S: new Path2D(), D: new Path2D(), M: new Path2D(), X: new Path2D(), B: new Path2D() }, t0 = performance.now(); let late = false, k = Math.min(1, (z - 1.2) / .6);
  for (const e of list) { if (e.c > 6 || e.tun && !e.q) continue; if (!e.mk && performance.now() - t0 > 5) { late = true; continue; } const m = e.mk || marks(e); for (const q in P) for (const p of m[q]) { P[q].moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) P[q].lineTo(p[i][0], p[i][1]); } }
  if (late && !sim) requestAnimationFrame(draw);
  const w = m => Math.max(m, .9 / z), ink = (q, c, l, d) => { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(d || []); g.stroke(P[q]); }; g.lineCap = 'butt'; g.globalAlpha = k;
  ink('X', C.kerb, w(.2)); ink('S', C.lines, w(.34), [3.6, 4.4]); ink('M', C.lines, w(.32), [3.6, 3.6]); ink('D', C.lines, w(.95)); ink('D', C.road, w(.95) * .36); if (z > 1.7) ink('B', C.lines, .6); g.setLineDash([]); g.globalAlpha = 1; g.lineCap = 'round';
  if (z < 1.7) return; const L = list.filter(e => e.many && !e.ring && !e.tun); g.beginPath();
  for (const e of L) for (const k of [0, 1]) { const n = k ? e.nk : e.nf; if (n < 2 || e.L < 22 || (e.one && k)) continue; const lw = e.w / (e.nf + e.nk), T = (k ? e.tk : e.tf).split('|'), t = T.length === n, m = Math.max(1, Math.round(e.L / 62)); for (let i = 0; i < m; i++) { const at0 = t && i === m - 1 ? e.L - Math.min(24, e.L * .4) : e.L * (i + .5) / m, q = at(e, k, at0); if (sim && hyp(q.x - cam.x, q.y - cam.y) > 230) continue; for (let j = 0; j < n; j++) { const o = e.w / 2 - (j + .5) * lw; glyph(q.x - q.dy * o, q.y + q.dx * o, q.dx, q.dy, t ? T[j] || 't' : 't'); } } }
  g.strokeStyle = C.lines; g.lineWidth = .42; g.lineJoin = 'round'; g.stroke();
}
// painted arrow: straight, left, right or a mix
function glyph(x, y, a, b, t) { a *= 1.3; b *= 1.3; const p = (f, l, m) => g[m ? 'lineTo' : 'moveTo'](x + a * f - b * l, y + b * f + a * l); p(-2.4, 0, 0); if (/t/.test(t)) { p(2.4, 0, 1); p(1.3, .7, 0); p(2.4, 0, 1); p(1.3, -.7, 1); } else p(.7, 0, 1); for (const [c, k] of [['l', 1], ['r', -1]]) if (t.includes(c)) { p(.7, 0, 0); p(1.2, 1.15 * k, 1); p(.2, .95 * k, 0); p(1.2, 1.15 * k, 1); p(1.9, .35 * k, 1); } }
// same result as addRoads, but the screen never waits: a bite, a picture, the next bite
async function addSlow(d, S) {
  d.N = d.n.map(name0);
  // the pieces of one roundabout must come together, so all roundabouts go first
  const o = [], ord = [], N = d.e.length; for (const k of [1, 0]) for (let j = 0; j < N; j++) if (!!d.e[j][6] === !!k) ord.push(j); let a = 0, head = Math.max(2500, ord.filter(j => d.e[j][6]).length);
  while (a < N) { const b = Math.min(N, a ? a + 2000 : head), ix = ord.slice(a, b), last = b === N; o.push(...addRoads({ ix: ix.map(j => d.i + j), N: d.N, e: ix.map(j => d.e[j]), b: last ? d.b : [], b3: last ? d.b3 : [], s: last ? d.s : [] }, S)); a = b; await rest0(); if (S.age !== era) throw Error('old'); } return o;
}
const name0 = n => { let i = nid.get(n); if (i === undefined) { i = names.length; names.push(n); nid.set(n, i); } return i; };
function rounded(e) {
  const p = e.p, n = p.length; if (n < 3 || e.ring) return p; const v = e.v || (e.c < 2 ? 80 : 50), R0 = v >= 80 ? 60 : v >= 60 ? 35 : e.c < 5 ? 22 : 13, cap = v >= 80 ? 3 : 2.2; let o = null;
  for (let i = 1; i < n - 1; i++) { const a = p[i - 1], c = p[i], b = p[i + 1], ax = c[0] - a[0], ay = c[1] - a[1], bx = b[0] - c[0], by = b[1] - c[1], la = hyp(ax, ay), lb = hyp(bx, by), t = la && lb ? Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / la / lb))) : 0; if (t > .2 && t < 2.5) { const k = Math.tan(t / 2), q = 1 / Math.cos(t / 2) - 1, T = Math.min(k * Math.min(R0, cap / q), la * .45, lb * .45); if (T > .5) { if (!o) o = p.slice(0, i); const A = [c[0] - ax / la * T, c[1] - ay / la * T], B = [c[0] + bx / lb * T, c[1] + by / lb * T], m = Math.min(9, Math.max(2, Math.ceil(t / .16))), r = T / k, s = Math.sign(ax * by - ay * bx) || 1, cx = A[0] - ay / la * r * s, cy = A[1] + ax / la * r * s, u = Math.atan2(A[1] - cy, A[0] - cx); for (let j = 0; j <= m; j++) o.push(j === m ? B : [cx + r * Math.cos(u + s * t * j / m), cy + r * Math.sin(u + s * t * j / m)]); continue; } } if (o) o.push(c); }
  if (o) o.push(p[n - 1]); return o || p;
}
function addRoads(d, S) {
  const nb = S.nb, eb = S.eb, no = n => { const m = n + nb, a = twin.size ? twin.get(m) : undefined; return a === undefined ? m : a; }, N = d.N || d.n.map(name0), add = (m, k, v) => { const o = m.get(k); o ? o.push(v) : m.set(k, [v]); }, got = [], rg = new Map();
  d.e.forEach(([a, b, n, c, f, v, ring, q, lv, ln], j) => { const i = eb + (d.ix ? d.ix[j] : d.i + j), e = { i, a: no(a), b: no(b), n: N[n], c, f: f & 1, k: f >> 1 & 1, link: f >> 2 & 1, ok: f >> 3 & 1, tun: f >> 5 & 1, far: f >> 6 & 1, v, ring, lv: lv || undefined, p: path(q) }; e.one = e.f !== e.k; if (S.k === 'nt') e.nt = 1; wide(e, ln); if (ring) add(rg, ring, e); got.push(e); });
  for (const es of rg.values()) {
    const P = es.flatMap(e => e.p), xs = P.map(p => p[0]), ys = P.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    for (const e of es) { const n = [e.p[0]]; for (let i = 1; i < e.p.length; i++) { const p = e.p[i - 1], q = e.p[i], a = Math.atan2(p[1] - cy, p[0] - cx), t0 = wrap(Math.atan2(q[1] - cy, q[0] - cx) - a), r0 = hyp(p[0] - cx, p[1] - cy), r1 = hyp(q[0] - cx, q[1] - cy), k = Math.abs(t0) < 2 ? Math.ceil(Math.abs(t0) / .2) : 1; for (let j = 1; j < k; j++) { const t = j / k, R = r0 + (r1 - r0) * t; n.push([cx + R * Math.cos(a + t0 * t), cy + R * Math.sin(a + t0 * t)]); } n.push(q); } e.p = n; }
  }
  for (const e of got) {
    e.p = rounded(e); e.cu = cum(e.p); e.L = e.cu[e.cu.length - 1]; let b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of e.p) { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; } e.bb = b;
    if (e.lv) rise(e);
    E[e.i] = e; if (e.ok) { if (e.f) add(outE, e.a, e.i * 2); if (e.k) add(outE, e.b, e.i * 2 + 1); } if (e.one && e.c < 7) add(inc, e.b, e);
    if (!e.tun) { add(arms, e.a, [e, 0]); add(arms, e.b, [e, 1]); } corner.delete(e.a); corner.delete(e.b); for (const m of [e.a, e.b]) for (const [f] of arms.get(m) || []) { f.mk = null; if (f.L < 35) for (const h of [f.a, f.b]) for (const [q] of arms.get(h) || []) q.mk = null; } for (const m of [e.a, e.b]) if (e.L < 35) for (const [f] of arms.get(m) || []) if (f.L < 35) { corner.delete(f.a); corner.delete(f.b); } gridIn(e, e.i);
  }
  netN++; for (const b of d.b) ban.add((b[0] + eb) + ',' + (b[1] + eb) + ',' + no(b[2])); for (const b of d.b3) ban3.add((b[0] + eb) + ',' + (b[1] + eb) + ',' + (b[2] + eb)); for (const n of d.s) sig.add(no(n)); return got;
}
// one square of the map: streets, parks, water, places; buildings and trees come separately and only up close
const flying = new Map();
let AU = null, twin = new Map(), nodes = 0, home0 = null; // the states, border points known under two numbers, points so far, the state the person is in
const auAt = load('au.json').then(a => { if (window.LEFT_NET) for (const S of a.regs) if (S.p) S.p = LEFT_NET + S.p, S.net = 1; return a; }), subsAt = load('subs.json'), coastAt = { p: null, get() { if (!this.p) { this.p = load('coast.bin'); this.p.catch(() => { this.p = null; }); } return this.p; } }; subsAt.catch(() => { });
// the roads of one state: its main network first, local streets square by square
function openS(S) {
  if (S.pr) return S.pr; const my = era; S.age = my;
  const p = S.pr = (async () => {
    const n = await again(S.p + 'main.bin'); if (my !== era) return; S.eb = E.length; for (let i = 0; i < S.ne; i++) E.push(undefined); S.nb = nodes; nodes += S.nn;
    for (const [a, na, b, nb2] of AU.links) { const P = AU.regs[a], Q = AU.regs[b]; if (P !== S && Q !== S || P.eb < 0 || Q.eb < 0) continue; const [x, y] = P === S ? [na + S.nb, nb2 + Q.nb] : [nb2 + S.nb, na + P.nb]; if (!twin.has(x)) twin.set(x, twin.get(y) ?? y); }
    await rest0(); mainE = mainE.concat(await addSlow(n, S)); S.on = true; coat(S); townsOf(S); draw();
  })(); p.catch(() => { if (S.pr === p) S.pr = null; }); return p;
}
async function again(u) { for (let k = 0; ; k++) try { return await load(u); } catch (e) { if (k > 3) throw e; await new Promise(r => setTimeout(r, 900 * (k + 1))); } }
// lakes and the big roads of a state as one drawing, for the map seen from far away
function coat(S) { if (S.ov) return; S.ov = 1; const my = era; again(S.p + 'state.bin').then(d => { if (my === era) lay(d); }).catch(() => { S.ov = 0; }); }
function lay(d) { over.lakes.push(...d.lakes.map(shape)); over.big.push(strokes(d.over[0])); over.mid.push(strokes(d.over[1])); draw(); }
// names of streets and the best known places of a state
function searchS(S) {
  if (S.sp) return S.sp; const my = era;
  const p = S.sp = (async () => { const [q, o] = await Promise.all([again(S.p + 'search.bin'), again(S.p + 'top.bin')]); await full; if (my !== era) return; const ln = [...S.sub.map(o => o.n), ...q.m], away = S !== home0 ? S.s : ''; let c = 0;
    for (const [n, R] of q.s) { for (const v of R) { const i = 0; const o = { n: n + ', ' + ln[v[i]], x: v[i + 1] / 2 - OX, y: v[i + 2] / 2 - OY, t: 'ulica', h: v[i + 3], hp: S.p + 'a/' + (v[i + 4] >> 2), X: v[i + 1], Y: v[i + 2], e: '', S, z: S.sub[v[i]] && S.sub[v[i]].z }; o.k = norm(o.n) + ' '; idx.push(o); } if (!(++c & 1023)) { await rest0(); if (my !== era) return; } }
    S.found = true; homesOf = { q: null, got: [], p: null }; last1 = null; setShops(o, null, S); if (document.body.dataset.view === 'find') list(); draw(); setTimeout(ready1, 900);
  })(); p.catch(() => { if (S.sp === p) S.sp = null; }); return p;
}
const ready1 = () => { const I = idx; return slices(learnG(), () => I === idx, 4).then(() => slices((function* () { let n = 0; for (const o of I) if (o.t === 'ulica' && !o.w) { if (!(++n & 255)) yield; const c = o.n.lastIndexOf(', '); o.w = [' ' + norm(o.n.slice(0, c)).replace(/[^a-z0-9]+/g, ' ') + ' ', ' ' + norm(o.n.slice(c + 2)).replace(/[^a-z0-9]+/g, ' ') + ' ']; } })(), () => I === idx, 4)); };
// which state is this: that of the nearest suburb
function stateAt(x, y) { let b = null, d = 1e18; for (const s of suburbs) { const q = (s.x - x) ** 2 + (s.y - y) ** 2; if (q < d) d = q, b = s.S; } if (b) return b; let t = null; for (const q of tiles) if (x >= q.x && y >= q.y && x < q.x + q.s && y < q.y + q.s && (!t || q.s < t.s)) t = q; return t ? t.S : AU.regs[0]; }
// the states a trip can sensibly pass, over the points where roads cross the border
function statesFor(a, b) {
  const R = AU.regs, s = R.indexOf(stateAt(a.x, a.y)), e = R.indexOf(stateAt(b.x, b.y)), G = new Map(), C = [];
  for (const [p, , q, , X, Y] of AU.links) { const z = { x: X / 2 - OX, y: Y / 2 - OY }; for (const k of [p + ',' + q, q + ',' + p]) { const o = G.get(k); o ? o.push(z) : G.set(k, [z]); } }
  const step = (P, L) => L.map(q => { let c = 1e18; for (const p of P) c = Math.min(c, p.c + hyp(p.x - q.x, p.y - q.y)); return { x: q.x, y: q.y, c }; });
  const walk = (seq, P) => { const u = seq[seq.length - 1]; if (u === e) C.push([step(P, [b])[0].c, seq]); if (seq.length > 5) return; for (let v = 0; v < R.length; v++) if ((!seq.includes(v) || v === s && s === e && seq.length === 2) && !(u === s && seq.length > 1)) { const L = G.get(u + ',' + v); if (L) walk([...seq, v], step(P, L)); } };
  walk([s], [{ x: a.x, y: a.y, c: 0 }]); if (!C.length) return null; const m = Math.min(...C.map(c => c[0])), O = new Set([s, e]); for (const [c, q] of C) if (c <= m * 1.12 + 2000) for (const v of q) O.add(v); return [...O].map(i => R[i]);
}
const saved = async u => { try { const a = await auAt; if (!window.caches) return null; const c = await caches.open((a.regs.find(S => S.p && u.startsWith(S.p)) || a.regs[0]).id); return await c.match(new URL(u, location.href).href); } catch { return null; } };
async function bring(u) { for (let k = 0; ; k++) try { const r = await saved(u) || await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); const k = /([tba])\/\d+\.bin$/.exec(u)[1], o = openPack(k, await gun(r)); if (k !== 'a') return o; const B = {}; for (const [h, ...v] of o[0]) B[h] = v; return B; } catch (e) { if (k > 2) throw e; await new Promise(r => setTimeout(r, 700 * (k + 1))); } }
let era = 0; // goes up when the zero point moves, so late answers for the old one are dropped
const packs = new Map();
async function piece(d, t) {
  const u = t.S.p + d + '/' + t[d === 't' ? 'pt' : 'pb'] + '.bin'; let p = packs.get(u); packs.delete(u); if (!p) { p = bring(u); p.catch(() => packs.delete(u)); } packs.set(u, p); if (packs.size > 8) packs.delete(packs.keys().next().value);
  return (await p)[t.k];
}
function need(t) {
  if (t.on) return Promise.resolve(); if (flying.has(t)) return flying.get(t); const my = era;
  const p = full.then(() => Promise.all([openS(t.S), piece('t', t)])).then(([, d]) => { if (my !== era || !t.S.on) return; addRoads(d, t.S); t.g = d.g.map(([k, q]) => ({ k, ...round(q, t, 30) })); t.w = d.w.map(q => round(q, t, 45)); t.r = d.r.map(([lr, q]) => ({ lr, ...strokes([q]) })); setShops(d.p, t); t.x3 = d.x || null; t.on = true; draw(); }).finally(() => { if (flying.get(t) === p) flying.delete(t); });
  flying.set(t, p); return p;
}
function dress(t) { if (t.dr) return; t.dr = 1; const my = era; piece('b', t).then(d => { if (my !== era) return; setBlocks(d.h, t); for (const [i, j, a] of d.t) { const k = (i - OX / CELL) + ',' + (j - OY / CELL); trees.set(k, a); t.ck.push(k); } t.dr = 2; t.used = performance.now(); prune(); setGoal(); draw(); }).catch(() => { t.dr = 0; }); }
// forget buildings of squares not seen for a while, so a long drive does not fill the phone's memory
function prune() { const L = tiles.filter(t => t.dr === 2); if (L.length < 26) return; L.sort((a, b) => a.used - b.used); for (const t of L.slice(0, L.length - 22)) { for (const k of t.ck) { blds.delete(k); trees.delete(k); } t.ck = []; t.dr = 0; } }
const tilesIn = (x0, y0, x1, y1) => tiles.filter(t => t.x < x1 && t.x + t.s > x0 && t.y < y1 && t.y + t.s > y0);
async function ensure(L) { const Q = [...new Set(L)].filter(t => !t.on); let i = 0; await Promise.all(Array.from({ length: Math.min(6, Q.length) }, async () => { while (i < Q.length) await need(Q[i++]); })); }
const around = (p, m) => { const S = stateAt(p.x, p.y); return tilesIn(p.x - m, p.y - m, p.x + m, p.y + m).filter(t => t.S === S || t.S.pr); }, open1 = t => t.S.pr || t.S === home0;
let mid0 = null; const midS = () => { const n = performance.now(); if (!mid0 || mid0.e !== era || n - mid0.t > 300 && hyp(cam.x - mid0.x, cam.y - mid0.y) > 300) mid0 = { t: n, e: era, x: cam.x, y: cam.y, S: stateAt(cam.x, cam.y) }; return mid0.S; };
function build(state, coast, S) {
  META = {}; names = []; nid.clear(); sig = new Set(); ban = new Set(); ban3 = new Set(); outE = new Map(); grid.clear(); E = []; nodes = 0; twin.clear(); arms.clear(); inc.clear(); decks.clear(); corner.clear(); blds = new Map(); trees = new Map(); shops = new Map(); shops.top = []; packs.clear();
  tiles = []; for (const R of AU.regs) { R.pr = R.sp = null; R.on = R.found = false; R.ov = 0; R.eb = R.nb = -1; for (let i = 0; i < R.tiles.length; i++) { const [x, y, s, pt, pb] = R.tiles[i]; tiles.push({ k: i, pt, pb, S: R, x: x / 2 - OX, y: y / 2 - OY, s: s / 2, ck: [] }); } }
  over = { land: (coast || state.coast).map(shape), all: !!coast, lakes: [], big: [], mid: [] }; home0 = S; S.ov = 1; lay(state);
  over.home = new Map(); for (const [c, q] of state.h || []) { const o = over.home.get(c); o ? o.push(q) : over.home.set(c, [q]); } over.home = [...over.home].sort((a, b) => b[0] - a[0]).map(([c, q]) => [c, strokes(q)]);
  mainE = []; suburbs = []; sites = []; siteTop = []; cities(); idx = poi.slice();
}
function cities() {
  poi = AU.regs.flatMap(S => S.poi.map(([n, x, y, v]) => ({ n, x: x / 2 - OX, y: y / 2 - OY, v, t: 'mjesto', S }))); META.cities = AU.cities.map(([n, x, y], v) => ({ n, x: x / 2 - OX, y: y / 2 - OY, v }));
  for (const o of poi) { if (/^Zračna luka|Airport/.test(o.n)) o.a = 'aerodrom airport zracna luka avion terminal let'; if (/Beach/.test(o.n)) o.a = 'plaza'; if (o.S !== home0) o.sub = o.S.s; }
}
// suburbs and towns of the whole country; streets come with their state
function build2(L) {
  suburbs = []; AU.regs.forEach((S, i) => { S.sub = L[i].map(([n, x, y, v, z]) => ({ n, x: x / 2 - OX, y: y / 2 - OY, v, t: 'kvart', S, z })); for (const o of S.sub) suburbs.push(o); }); const by = [...suburbs].sort((a, b) => b.v - a.v); siteTop = by.slice(0, 1100);
  const star = { n: 'The Star Gold Coast', t: 'mjesto', sub: 'Broadbeach', S: AU.regs[0], a: 'the star residence residences casino kasino hotel tower epsilon dorsett darling jupiters' }; [star.x, star.y] = toXY(-28.032, 153.4291);
  homesOf = { q: null, got: [], p: null }; idx = [...poi, star, ...suburbs]; for (const o of idx) { o.e = EN[o.n] ? norm(EN[o.n]) : ''; o.k = norm(o.n) + ' ' + o.e; } sites = by; named = null;
}
// very far from here the drawing would lose sharpness, so the zero point follows the person; states left far behind are forgotten with it
const zeroAt = (x, y) => { const dx = Math.round(x / CELL) * CELL, dy = Math.round(y / CELL) * CELL; OX += dx; OY += dy; KR = Math.cos(latOf(0) * RAD) / Math.cos(28 * RAD); return [dx, dy]; };
async function rebase(p, want = []) {
  const far = hyp(p.x, p.y) >= 2e5; if (!far && AU.regs.filter(S => S.pr && !want.includes(S)).length < 2) return; const S = stateAt(p.x, p.y), [st, L, co] = await Promise.all([again(S.p + 'state.bin'), subsAt, coastAt.get()]);
  era++; flying.clear(); const [dx, dy] = far ? zeroAt(p.x, p.y) : [0, 0];
  for (const q of new Set([A, B, cam, spot])) if (q) { q.x -= dx; q.y -= dy; } if (towns) for (const t of towns) { for (const P of t.P) for (const q of P) { q[0] -= dx; q[1] -= dy; } t.b = [t.b[0] - dx, t.b[1] - dy, t.b[2] - dx, t.b[3] - dy]; }
  build(st, co, S); build2(L); await openS(S); searchS(S).catch(() => { }); far1();
}
// the rest of the country as seen from far away, one state after the other, when the phone has time
async function far1() { const my = era; try { if (!over.all) { const c = await coastAt.get(); if (my !== era) return; over.land = c.map(shape); over.all = true; eye.stampB = -1; eye.box = null; draw(); } for (const S of AU.regs) { await new Promise(r => setTimeout(r, 250)); if (my !== era) return; coat(S); } } catch { } }

/* ---------- geometry ---------- */
// position s metres along edge e, dir 0 = a to b, 1 = b to a
function at(e, dir, s) {
  let t = dir ? e.L - s : s; t = Math.max(0, Math.min(e.L, t)); let i = 1, hi = e.cu.length - 1; while (i < hi) { const m = i + hi >> 1; e.cu[m] < t ? i = m + 1 : hi = m; }
  const p = e.p[i - 1], q = e.p[i], l = e.cu[i] - e.cu[i - 1] || 1, k = (t - e.cu[i - 1]) / l; let dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l;
  if (dir) dx = -dx, dy = -dy; return { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, dx, dy };
}
function snap(x, y, exact, h, st) {
  const want = st && same(st);
  const lim = exact || h != null ? 1500 : 16000; let best = null, bd = lim, cut = 1e9, cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
  for (let r = 0; r < (lim > 2000 ? 40 : 5); r++) {
    for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) if (Math.max(Math.abs(i - cx), Math.abs(j - cy)) === r) for (const id of grid.get(i + ',' + j) || []) {
      const e = E[id], far = want && same(nm(e)) !== want ? 90 : 0; if (!e.ok && e.c < 7) cut = Math.min(cut, hyp(x - e.p[0][0], y - e.p[0][1])); if (!e.ok || h == null && (e.c === 0 || e.link || e.ring || e.tun)) continue;
      for (let m = 1; m < e.p.length; m++) { const p = e.p[m - 1], q = e.p[m], X = q[0] - p[0], Y = q[1] - p[1], l = X * X + Y * Y || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * X + (y - p[1]) * Y) / l)), d = hyp(x - p[0] - t * X, y - p[1] - t * Y) + far + (e.c === 7 && !exact ? 220 : 0) + (h != null && e.one && Math.abs(wrap(brg(X, Y) - h)) > 1.9 ? 45 : 0); if (d < bd) bd = d, best = { e: id, s: e.cu[m - 1] + t * Math.sqrt(l), x: p[0] + t * X, y: p[1] + t * Y }; }
    }
    if (best && bd < r * CELL) break;
  }
  if (best && bd > 2500 && cut < bd * .5) return null; // an island or a piece of land the road network does not reach
  return best;
}

/* ---------- routing: Dijkstra over directed edges, so turn bans and turn costs hold ---------- */
const brg = (dx, dy) => Math.atan2(dx, dy);
const inB = d => { const e = E[d >> 1], q = at(e, d & 1, Math.max(e.L - 6, e.L * .5)); return brg(q.dx, q.dy); };
const outB = d => { const e = E[d >> 1], q = at(e, d & 1, Math.min(6, e.L * .5)); return brg(q.dx, q.dy); };
const endN = d => d & 1 ? E[d >> 1].a : E[d >> 1].b;
const VFAR = [110, 100, 100, 100, 90, 80, 30, 20], secs = e => e.L * KR / ((e.v || (e.far ? VFAR : VDEF)[e.c]) * (e.far ? .9 : .8) / 3.6);
function turnCost(p, d, easy, pp = -1) {
  const e = E[p >> 1], f = E[d >> 1], n = endN(p); let c = 0;
  if (sig.has(n)) c += 8;
  if (f.ring && !e.ring) c += easy ? 22 : 5;
  if (e.ring || f.ring) return c;
  const o = outE.get(n); if (!o || o.length < 2 && f.c >= e.c) return c;
  const t = wrap(outB(d) - inB(p));
  if (Math.abs(t) > 2.5) return c + 400;
  // two short right turns through a median are really a U-turn
  if (t > .7 && pp >= 0 && e.L < 32 && t + wrap(inB(p) - inB(pp)) > 2.5) return c + 400;
  if (t > .7) { c += 8; if (easy) c += sig.has(n) ? 8 : Math.min(e.c, f.c) <= 4 ? 70 : 20; } else if (t < -.7) c += 4;
  return c;
}
const against = (e, k, s, h) => { const q = at(e, k, k ? e.L - s : s); return Math.abs(wrap(brg(q.dx, q.dy) - h)); };
function solve(A, B, easy, pen) {
  const N = E.length * 2, cost = new Float64Array(N).fill(1e18), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N), H = [];
  const push = (c, d) => { let i = H.length; H.push([c, d]); while (i) { const j = i - 1 >> 1; if (H[j][0] <= H[i][0]) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } };
  const pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let j = 2 * i + 1; if (j >= H.length) break; if (j + 1 < H.length && H[j + 1][0] < H[j][0]) j++; if (H[i][0] <= H[j][0]) break;[H[i], H[j]] = [H[j], H[i]]; i = j; } } return r; };
  const ea = E[A.e], eb = E[B.e];
  for (const k of [0, 1]) if ((k ? ea.k : ea.f) && !(A.h != null && ea.f && ea.k && against(ea, k, A.s, A.h) > 1.9)) {
    if (A.e === B.e && (k ? B.s < A.s : B.s > A.s)) return [A.e * 2 + k];
    const d = A.e * 2 + k, c = secs(ea) * (k ? A.s : ea.L - A.s) / (ea.L || 1); cost[d] = c; push(c, d);
  }
  const start = new Set([A.e * 2, A.e * 2 + 1]); let fin = -1, first = true;
  while (H.length) {
    const [c, d] = pop(); if (done[d]) continue; done[d] = 1;
    if (d >> 1 === B.e && !(start.has(d) && prev[d] < 0)) { fin = d; break; }
    const n = endN(d);
    for (const x of outE.get(n) || []) {
      if (x >> 1 === d >> 1 || done[x]) continue;
      if (ban.has((d >> 1) + ',' + (x >> 1) + ',' + n) || prev[d] >= 0 && ban3.has((prev[d] >> 1) + ',' + (d >> 1) + ',' + (x >> 1))) continue;
      const e = E[x >> 1]; let w = secs(e) * (pen && pen.has(e.i) ? pen.k : 1) + turnCost(d, x, easy, prev[d]); if (e.c === 7) w = w * 2 + 5;
      if (c + w < cost[x]) { cost[x] = c + w; prev[x] = d; push(c + w, x); }
    }
  }
  if (fin < 0) return null;
  const r = []; for (let d = fin; d >= 0; d = prev[d]) { r.push(d); if (prev[d] < 0) break; } return r.reverse();
}

/* ---------- route polyline and instructions ---------- */
const FULL = 45000; // longer trips are prepared stretch by stretch
function makeRoute(A, B, easy, pen) {
  const ds = solve(A, B, easy, pen); if (!ds) return null; const z = E[ds[ds.length - 1] >> 1], k = ds[ds.length - 1] & 1;
  return assemble(ds, ds[0] & 1 ? E[ds[0] >> 1].L - A.s : A.s, k ? z.L - B.s : B.s);
}
function assemble(ds, first, last, part) {
  const segs = [], pts = []; let s = 0, t = 0, km = 0;
  ds.forEach((d, i) => {
    const e = E[d >> 1], k = d & 1; let from = 0, to = e.L;
    if (i === 0) from = first; if (i === ds.length - 1) to = last;
    const sub = [at(e, k, from)], cu = k ? e.cu.map(c => e.L - c).reverse() : e.cu, p = k ? [...e.p].reverse() : e.p;
    for (let j = 0; j < p.length; j++) if (cu[j] > from + .05 && cu[j] < to - .05) sub.push({ x: p[j][0], y: p[j][1] });
    sub.push(at(e, k, to)); segs.push({ d, e, s0: s, s1: s + Math.max(0, to - from) });
    for (const q of sub) { const l = pts[pts.length - 1]; if (!l || hyp(l.x - q.x, l.y - q.y) > .05) pts.push({ x: q.x, y: q.y, one: e.one, w: e.w, mw: e.c === 0 && !e.link, n: k ? e.nk || 1 : e.nf, m: e.one ? e.w : e.w * (k ? e.nk : e.nf) / (e.nf + e.nk) }); }
    const u = Math.max(0, to - from); s += u; km += u * Math.cos(latOf(sub[0].y) * RAD) / Math.cos(28 * RAD); t += secs(e) * (to - from) / (e.L || 1) + (i ? turnCost(ds[i - 1], d, false) : 0);
  });
  if (pts.length < 2) return null; const cu = [0]; for (let i = 1; i < pts.length; i++) cu.push(cu[i - 1] + hyp(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const R = { segs, pts, cu, L: cu[cu.length - 1], t, km, ds, first, last, base: 0 }; R.ids = new Set(ds.map(d => d >> 1)); R.long = !part && R.L > FULL; R.man = manoeuvres(R, R.long); R.opp = new Set(); R.of = new Map(); R.no = R.half = R.cross = []; if (!R.long) detail(R); return R;
}
function detail(R) {
  R.no = noEntry(R); for (const z of R.segs) if (z.e.one && !z.e.ring && !z.e.link && z.e.n) for (let t = Math.min(z.s0 + 10, z.s1); t <= z.s1; t += 50) { const f = opposite(R, t, z.e, true); if (f && !R.ids.has(f.i)) R.opp.add(f); } finishOpp(R); lanes(R); heights(R);
}
// the stretch of a long trip that starts s0 metres in; it ends on a calm piece of road
async function stretch(T0, s0) {
  let i = T0.segs.findIndex(z => z.s1 > s0 + 1); if (i < 0) i = T0.segs.length - 1; let j = i; while (j < T0.segs.length - 1 && T0.segs[j].s1 < s0 + 24000) j++;
  while (j < T0.segs.length - 1 && (T0.segs[j].e.ring || T0.segs[j].e.link || T0.segs[j + 1].e.ring || T0.segs[j].s1 - T0.segs[j].s0 < 60)) j++;
  const P = T0.segs.slice(i, j + 1), a = P[0], z = P[P.length - 1], end = j === T0.segs.length - 1; let to = end ? T0.last : z.e.L, first = (i ? 0 : T0.first) + Math.max(0, s0 - a.s0);
  if (z.s1 - s0 > 40000 && (j > i || z.s1 - z.s0 > 40000) && !end) to = Math.min(to, (j > i ? 0 : first) + Math.max(300, 32000 - Math.max(0, z.s0 - s0)));
  const L = new Set(); { let last = -1e9; for (let k = 1; k < T0.cu.length; k++) { if (T0.cu[k] < s0 - 500 || T0.cu[k - 1] > s0 + 45000) continue; const p = T0.pts[k - 1], q = T0.pts[k], n = Math.max(1, Math.ceil((T0.cu[k] - T0.cu[k - 1]) / 1500)); for (let m = 0; m <= n; m++) { const s = T0.cu[k - 1] + (T0.cu[k] - T0.cu[k - 1]) * m / n; if (s - last < 700 || s < s0 - 500 || s > s0 + 45000) continue; last = s; for (const t of around({ x: p.x + (q.x - p.x) * m / n, y: p.y + (q.y - p.y) * m / n }, 700)) L.add(t); } } }
  await ensure([...L].filter(t => t.s < 9e4)); const R = assemble(P.map(z => z.d), first, to, true); if (!R) return null; R.base = s0; R.whole = T0; R.fin = end; if (!end) { const m = R.man[R.man.length - 1]; m.k = 'on'; } return R;
}

// close gaps in the oncoming carriageway, and note where it ends so the red can fade out there
// runs away from my way instead of next to it
function goesAway(f, R) {
  const near = (x, y) => { let b = [1e9]; for (let i = 1; i < R.pts.length; i++) { const p = R.pts[i - 1], q = R.pts[i]; if (Math.min(Math.abs(p.x - x), Math.abs(q.x - x)) > 400 && Math.abs(p.x - q.x) < 400) continue; const X = q.x - p.x, Y = q.y - p.y, l = hyp(X, Y) || 1, u = ((x - p.x) * X + (y - p.y) * Y) / l, t = Math.max(0, Math.min(l, u)), d = hyp(x - p.x - t * X / l, y - p.y - t * Y / l); if (d < b[0]) b = [d, X / l, Y / l, (x - p.x - t * X / l) * X / l + (y - p.y - t * Y / l) * Y / l]; } return b; };
  let ok = 0; for (let i = 0; i < 8; i++) { const m = at(f, 0, f.L * (i + .5) / 8), b = near(m.x, m.y); if (b[0] < 50 && Math.abs(b[3]) < 5 && b[1] * m.dx + b[2] * m.dy < -.5) ok++; }
  if (ok >= 4) return false; const a = at(f, 0, 0), z = at(f, 0, f.L); return near(a.x, a.y)[0] < near(z.x, z.y)[0];
}
function finishOpp(R) {
  // only where it really runs next to me, against me and on my right: past a junction the same street may be fine to enter
  const beside = f => { const m = at(f, 0, f.L / 2); for (let i = 1; i < R.pts.length; i++) { const p = R.pts[i - 1], q = R.pts[i]; if (Math.abs(p.x - m.x) > 400 || Math.abs(p.y - m.y) > 400) continue; const X = q.x - p.x, Y = q.y - p.y, l = hyp(X, Y) || 1, a = ((m.x - p.x) * X + (m.y - p.y) * Y) / l, rt = ((m.x - p.x) * Y - (m.y - p.y) * X) / l; if (a > -4 && a < l + 4 && rt > 3 && rt < 50 && (X * m.dx + Y * m.dy) / l < -.7) return true; } return false; };
  const inn = new Map(); for (let k = 0; k < 3; k++) for (const e of [...R.opp]) for (const x of outE.get(e.b) || []) { const f = E[x >> 1]; if (f.one && !f.ring && !f.link && f.n === e.n && !R.ids.has(f.i) && !(x & 1) && !R.opp.has(f) && beside(f)) R.opp.add(f); }
  // a road that runs my way is never red
  for (const f of [...R.opp]) { const m = at(f, 0, f.L / 2); let bd = 50, v = 0; for (let i = 1; i < R.pts.length; i++) { const p = R.pts[i - 1], q = R.pts[i], X = q.x - p.x, Y = q.y - p.y, l = hyp(X, Y) || 1, t = Math.max(0, Math.min(1, ((m.x - p.x) * X + (m.y - p.y) * Y) / (l * l))), h = hyp(m.x - p.x - t * X, m.y - p.y - t * Y); if (h < bd) { bd = h; v = (X * m.dx + Y * m.dy) / l; } } if (v > .5) R.opp.delete(f); }
  for (const f of [...R.opp]) if (goesAway(f, R)) R.opp.delete(f);
  const st = new Set(), en = new Set(); for (const e of R.opp) { st.add(e.a); en.add(e.b); } R.of = new Map(); for (const e of R.opp) R.of.set(e, [!en.has(e.a), !st.has(e.b)]);
}
// how tricky is this junction, and how do I get through it in three small steps
function hard(m, R) {
  if (m.k !== 'ring' && m.k !== 'turn') return; const e = Math.max(m.end, m.s), c = onRoute((m.s + e) / 2, R), near = new Set(), i = R.man.indexOf(m), nx = R.man[i + 1], big = Math.abs(m.a) > 2.6;
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (const id of grid.get((Math.floor(c.x / CELL) + x) + ',' + (Math.floor(c.y / CELL) + y)) || []) { const f = E[id]; if (f.c < 7 && !f.tun) for (const [n, q] of [[f.a, f.p[0]], [f.b, f.p[f.p.length - 1]]]) if (hyp(q[0] - c.x, q[1] - c.y) < 38 && (outE.get(n) || []).length + 0 > 1) near.add(n); }
  const no = R.no.filter(q => q.s > m.s - 20 && q.s < e + 20).length; m.hard = (m.dual && m.a > 0 ? 2 : 0) + (m.k === 'ring' ? 1 + (m.ex > 2) : 0) + (near.size > 4 ? 1 : 0) + (no > 1 ? 1 : 0) + (nx && nx.k !== 'end' && nx.k !== 'on' && nx.s - e < 60 ? 1 : 0) + (big ? 2 : 0);
  m.go = m.sg ? m.k !== 'ring' && m.a > 0 ? T('Čekaj zeleno. Pusti aute koji idu prema tebi.') : T('Čekaj zeleno svjetlo.') : m.k === 'ring' || m.a < 0 ? T('Uspori. Pusti aute zdesna.') : m.dual ? T('Uspori. Čekaj da bude prazno.') : T('Uspori. Pusti aute koji idu prema tebi.');
  m.how = [m.go, ...(m.k === 'ring' ? [T('Uđi ulijevo i vozi ukrug.'), lang === 'en' ? `Take the ${oen[m.ex] || m.ex + 'th'} exit.` : `Izađi na ${ord3(m.ex)} izlazu.`] : big ? [T('Okreni se udesno, u krug.'), T('Uđi u lijevu stranu ceste.')] : m.a > 0 ? [m.dual ? T('Prijeđi ravno preko prve ceste.') : T('Vozi do sredine, pa desno.'), m.dual ? T('Skreni desno u drugu cestu.') : T('Uđi u lijevu stranu ulice.')] : [T('Skreni lijevo, uz sam rub.'), T('Ostani na lijevoj strani.')])];
  m.at = [Math.max(0, m.s - 13), m.k === 'ring' || e > m.s + 6 ? (m.s + e) / 2 : m.s + 1, Math.min(R.L, e + 15)];
}
const ord3 = n => ['', 'prvom', 'drugom', 'trećem', 'četvrtom', 'petom'][n] || n + '.';
// one point every 2 m: the middle of my lane, and the middle of the oncoming half, both rounded off
const STEP = 2;
// which lane to be in (0 = far left). Stay left, unless the road ahead needs another lane
function which(R, n) {
  const tg = new Float32Array(n), I = s => Math.max(0, Math.min(n - 1, Math.round(s / STEP))), S = R.segs, N = z => z.d & 1 ? z.e.nk || 1 : z.e.nf, TL = z => z.d & 1 ? z.e.tk : z.e.tf; R.pick = [];
  const side = m => m.k === 'turn' ? m.a > 0 ? 'r' : 'l' : m.k === 'fork' ? m.side === 'desno' ? 'r' : 'l' : m.k === 'ring' ? m.a > .8 || m.a < -2.6 ? 'r' : m.a < -.8 ? 'l' : 't' : m.k === 'merge' ? 't' : null;
  for (let j = 0; j < S.length; j++) { const z = S[j], c = N(z); if (c < 2 || z.e.ring) continue; let q = j; while (q + 1 < S.length && N(S[q + 1]) === c && TL(S[q + 1]) === TL(z) && !S[q + 1].e.ring && (outE.get(endN(S[q].d)) || []).length < 3 && !R.man.some(m => Math.abs(m.s - S[q].s1) < 4)) q++;
    const end = S[q].s1, m = R.man.find(m => m.k !== 'on' && m.k !== 'end' && m.k !== 'two' && Math.abs(m.s - end) < 9), T = TL(z).split('|'), known = T.length === c && c > 1 && T.some(Boolean), w = m ? side(m) : 't', last = R.man.reduce((t, m) => m.k !== 'on' && m.k !== 'end' && m.s < end - 12 && (m.k === 'turn' || m.k === 'ring') ? Math.max(t, m.end || m.s) : t, 0); let i = 0, sure = false;
    if (known && w) { const f = T.findIndex(t => t.includes(w) || w === 't' && !t); if (f >= 0) { i = f; sure = true; } else if (w === 'r') i = c - 1; } else if (w === 'r') i = c - 1;
    if (q + 1 < S.length || i) { const show = known || i > 0; if (show) R.pick.push({ s: end, a: Math.max(S[j].s0 - 140, end - 420, last), n: c, i, w, T: known ? T : null, m: m || null, sure }); if (m && i > 0) m.lane = i === c - 1 ? 'r' : 'm'; for (let x = I(Math.max(S[j].s0, end - 190)); x <= I(end - 2); x++) tg[x] = i;
      // the pocket for turning right opens beside the road: be in its right lane already before that
      if (i === c - 1) for (let y = j - 1; y >= 0 && S[y].s1 > Math.max(last, end - 190) && !S[y].e.ring; y--) for (let x = I(Math.max(S[y].s0, last, end - 190)); x < I(S[y].s1); x++) tg[x] = N(S[y]) - 1; } j = q; }
  // a lane before that one: move over early, on the stretch leading up to it
  const o = new Float32Array(n), cut = new Uint8Array(n); for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') cut[I(m.s)] = 1; for (const z of S) if (z.e.ring) for (let x = I(z.s0); x <= I(z.s1); x++) tg[x] = N(z) > 1 && R.man.some(m => m.k === 'ring' && m.s < z.s0 + 9 && m.end > z.s0 && (m.a > .8 || m.a < -2.6)) ? N(z) - 1 : 0;
  const nn = new Uint8Array(n); for (const z of S) for (let x = I(z.s0); x <= I(z.s1); x++) nn[x] = N(z);
  let v = 0; for (let x = 0; x < n; x++) { if (x && nn[x] !== nn[x - 1]) v = nn[x] > nn[x - 1] ? tg[x] > v ? Math.min(tg[x], v + nn[x] - nn[x - 1]) : v : Math.min(v, nn[x] - 1); v = cut[x] ? 0 : v + Math.max(-.06, Math.min(.06, tg[x] - v)); o[x] = v; } return o;
}
// a line that folds, jumps or breaks gets a clean curve there: the shortest one that a car could really drive
function iron(P, a, b, lim, dev) {
  const n = P.length; a = Math.max(4, a); b = Math.min(n - 6, b); if (b <= a) return P; const H = (p, q) => Math.atan2(q[0] - p[0], q[1] - p[1]);
  const bad = i => { const p = P[i - 1], q = P[i], r = P[i + 1], d = hyp(r[0] - q[0], r[1] - q[1]); return d < .55 || d > 4.2 || Math.abs(wrap(H(q, r) - H(p, q))) > lim(i); };
  for (let pass = 0; pass < 3; pass++) { let any = false; for (let i = a; i <= b; i++) { if (!bad(i)) continue; let v = i; for (let k = i + 1; k <= Math.min(b, v + 5); k++) if (bad(k)) v = k; const lm = Math.min(lim(i), lim(v)), dv = Math.max(dev(i), dev(v));
    const score = Q => { let m = 0; for (let k = 1; k < Q.length - 1; k++) { const x = hyp(Q[k + 1][0] - Q[k][0], Q[k + 1][1] - Q[k][1]); m = Math.max(m, Math.abs(wrap(H(Q[k], Q[k + 1]) - H(Q[k - 1], Q[k]))), x < .9 ? (1 - x) * 3 : x > 3.4 ? (x - 3.2) * 2 : 0); } return m; };
    let best = null, bs = score(P.slice(Math.max(0, i - 3), Math.min(n, v + 4))) * .9;
    for (let w = 2; w <= 34; w += w < 12 ? 1 : 2) { const i0 = i - w, i1 = v + w; if (i0 < 3 || i1 > n - 4) break; const p = P[i0], q = P[i1], h0 = H(P[i0 - 2], p), h1 = H(q, P[i1 + 2]), D = hyp(q[0] - p[0], q[1] - p[1]); if (D < 1) continue; const f = Math.min(2.7, Math.abs(wrap(h1 - h0))), h = D * (f < .05 ? 1 / 3 : 2 / 3 * Math.tan(f / 4) / Math.sin(f / 2)), c0 = [p[0] + Math.sin(h0) * h, p[1] + Math.cos(h0) * h], c1 = [q[0] - Math.sin(h1) * h, q[1] - Math.cos(h1) * h];
      const F = [], N = 60; for (let k = 0; k <= N; k++) { const t = k / N, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C1 = 3 * u * t * t, E1 = t * t * t; F.push([A * p[0] + B * c0[0] + C1 * c1[0] + E1 * q[0], A * p[1] + B * c0[1] + C1 * c1[1] + E1 * q[1]]); } const cu = [0]; for (let k = 1; k <= N; k++) cu.push(cu[k - 1] + hyp(F[k][0] - F[k - 1][0], F[k][1] - F[k - 1][1]));
      const m = i1 - i0, Q = [P[i0 - 2], P[i0 - 1]]; for (let k = 0, j = 1; k <= m; k++) { const s = cu[N] * k / m; while (j < N && cu[j] < s) j++; const t = (s - cu[j - 1]) / (cu[j] - cu[j - 1] || 1); Q.push([F[j - 1][0] + (F[j][0] - F[j - 1][0]) * t, F[j - 1][1] + (F[j][1] - F[j - 1][1]) * t]); } Q.push(P[i1 + 1], P[i1 + 2]);
      let far = 0; for (let k = 2; k < Q.length - 2 && far <= dv; k += 2) { let d = 1e9; for (let g = i0; g < i1; g++) { const X = P[g + 1][0] - P[g][0], Y = P[g + 1][1] - P[g][1], t = Math.max(0, Math.min(1, ((Q[k][0] - P[g][0]) * X + (Q[k][1] - P[g][1]) * Y) / (X * X + Y * Y || 1))); d = Math.min(d, hyp(Q[k][0] - P[g][0] - X * t, Q[k][1] - P[g][1] - Y * t)); } far = Math.max(far, d); } if (far > dv) break;
      const sc = score(Q); if (sc < bs) { bs = sc; best = [i0, Q]; if (sc < lm * .85) break; } }
    if (best) { any = true; const [i0, Q] = best; for (let k = 2; k < Q.length - 2; k++) P[i0 + k - 2] = [Q[k][0], Q[k][1]]; } i = v + 1; } if (!any) break; }
  return P;
}
// how sharp the line may bend from one point to the next, and how far it may leave the drawn one for that
function ironed(R, P, s0 = 0, s1 = R.L, fine = 0) {
  const n = P.length, lm = R.lm && R.lm.length === n ? R.lm : null, L = lm || new Float32Array(n), V = lm ? R.dv : new Float32Array(n); if (!lm) { let g = 0; for (let i = 0; i < n; i++) { const s = i * STEP; while (g < R.segs.length - 1 && R.segs[g].s1 < s) g++; const e = R.segs[g].e, v = e.v || (e.c < 2 ? 80 : 50); L[i] = e.ring ? .26 : v >= 80 ? .035 : v >= 60 ? .08 : .16; V[i] = e.ring ? 1.6 : 1.1; } for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') for (let i = Math.max(0, Math.floor((m.s - 24) / STEP)); i <= Math.min(n - 1, Math.ceil(((m.end || m.s) + 24) / STEP)); i++) { L[i] = .3; V[i] = m.k === 'ring' ? 2 : 3; } const M = R.mid || P; for (let i = 6; i < n - 6; i++) { const u = brg(M[i - 2][0] - M[i - 6][0], M[i - 2][1] - M[i - 6][1]), v = brg(M[i + 6][0] - M[i + 2][0], M[i + 6][1] - M[i + 2][1]); const g0 = Math.abs(wrap(v - u)); if (g0 > .3 && g0 <= .6) for (let k = Math.max(0, i - 7); k <= Math.min(n - 1, i + 7); k++) { L[k] = Math.max(L[k], .1); V[k] = Math.max(V[k], 1.4); } if (g0 > .6) for (let k = Math.max(0, i - 6); k <= Math.min(n - 1, i + 6); k++) { L[k] = Math.max(L[k], .3); V[k] = Math.max(V[k], 1.7); } } if (R.qs && R.qs.length === n) { const K = new Float32Array(n); for (let i = 3; i < n - 3; i++) { const u = R.qs[i - 3], v = R.qs[i + 3]; K[i] = Math.abs(wrap(brg(v.dx, v.dy) - brg(u.dx, u.dy))) / 6; } for (let i = 0; i < n; i++) { let m = 0; for (let k = Math.max(0, i - 4); k <= Math.min(n - 1, i + 4); k++) m = Math.max(m, K[k]); L[i] = Math.min(.32, Math.max(L[i], m * 1.7 + .01)); } } R.lm = L; R.dv = V; }
  return iron(P, Math.floor(s0 / STEP), Math.ceil(s1 / STEP), i => L[i], i => fine && !R.fr[i] ? V[i] > 1.3 ? 1 : fine : V[i]);
}
const crv = e => { if (e.cv) return e.cv; const P = curve(e.p), cu = [0]; let i = 1, a = 0; for (let k = 1; k < P.length; k++) if (P[k] === e.p[i]) { let len = 0; const l = []; for (let j = a + 1; j <= k; j++) l.push(len += hyp(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); for (const v of l) cu.push(e.cu[i - 1] + (e.cu[i] - e.cu[i - 1]) * v / (len || 1)); a = k; i++; } return e.cv = cu.length === P.length ? { p: P, cu, L: e.L } : e; };
function onC(s, R) {
  const q = onRoute(s, R), S = R.segs; let a = 0, b = S.length - 1; while (a < b) { const m = a + b >> 1; S[m].s1 < s ? a = m + 1 : b = m; } const z = S[a], e = z.e; if (e.p.length < 3) return q; const t = Math.max(0, Math.min(e.L, s - z.s0 + (a ? 0 : R.first))), c = at(crv(e), z.d & 1, t); if (hyp(c.x - q.x, c.y - q.y) > 9) return q; q.x = c.x; q.y = c.y; q.dx = c.dx; q.dy = c.dy; return q;
}
function keepIn(R, P, s0 = 0, s1 = R.L) {
  const n = P.length, Q = R.qs; if (!Q || Q.length !== n) return P; const a = Math.max(3, Math.floor(s0 / STEP)), b = Math.min(n - 4, Math.ceil(s1 / STEP));
  if (!R.tight) { const K = R.tight = new Uint8Array(n); for (let i = 2; i < n - 2; i++) { const u = Q[i - 2], v = Q[i + 2]; if (Math.abs(wrap(brg(v.dx, v.dy) - brg(u.dx, u.dy))) / 8 * Q[i].w * .5 > .8) for (let k = Math.max(0, i - 5); k <= Math.min(n - 1, i + 5); k++) K[k] = 1; } }
  const out = i => { if (R.fr[i] || R.tight[i]) return 0; const q = Q[i], l = -(P[i][0] - q.x) * q.dy + (P[i][1] - q.y) * q.dx, hi = q.w / 2 - Math.min(1.25, q.w * .25), lo = q.w / 2 - q.m + Math.min(1.15, q.m * .3); return l > hi ? hi - l : l < lo ? lo - l : 0; }, put = i => { const v = out(i); if (v) { P[i][0] -= Q[i].dy * v; P[i][1] += Q[i].dx * v; } };
  // only near places that need it: smooth and hold back in turn, so that the line leans on the limit and does not bounce off it
  let i = a; while (i <= b) { if (Math.abs(out(i)) < .03) { i++; continue; } let v = i; for (let k = i; k <= Math.min(b, v + 24); k++) if (Math.abs(out(k)) >= .03) v = k; const u0 = Math.max(a, i - 16), u1 = Math.min(b, v + 16); for (let r = 0; r < 50; r++) { let x = P[u0 - 1][0], y = P[u0 - 1][1]; for (let k = u0; k <= u1; k++) { if (R.tight[k]) { x = P[k][0]; y = P[k][1]; continue; } const w = .5 * Math.min(1, (k - u0 + 1) / 8, (u1 - k + 1) / 8), px = P[k][0], py = P[k][1]; P[k][0] += ((x + P[k + 1][0]) / 2 - px) * w; P[k][1] += ((y + P[k + 1][1]) / 2 - py) * w; x = px; y = py; put(k); } } i = v + 17; }
  return P;
}
// metres left of the road's middle for the middle of my lane, between the paint I see: the edge line or gutter takes .4 m
const laneO = (q, k) => { k = Math.min(q.n - 1, k); return q.w / 2 - (k + .5) * q.m / q.n - (q.one && q.n === 1 ? 0 : .2 * Math.max(0, 1 - k)) + (q.one && q.n > 1 ? .2 * Math.max(0, k - q.n + 2) : 0); };
// push the smoothed line back to the middle; the push itself is smooth, so no new corners appear
function middle(R, P, s0 = 0, s1 = R.L) {
  const n = P.length, Q = R.qs, O = R.off; if (!Q || Q.length !== n) return P; const a = Math.max(3, Math.floor(s0 / STEP)), b = Math.min(n - 4, Math.ceil(s1 / STEP)); if (b - a < 12) return P;
  for (let r = 0; r < 2; r++) { let C = new Float32Array(n); for (let i = a; i <= b; i++) { if (R.fr[i] || R.tight && R.tight[i]) continue; const q = Q[i], l = -(P[i][0] - q.x) * q.dy + (P[i][1] - q.y) * q.dx; C[i] = Math.max(-1.6, Math.min(1.6, O[i] - l)) * Math.min(1, (i - a) / 12, (b - i) / 12); }
    for (let k = 0; k < (r ? 14 : 34); k++) { const D = C.slice(); for (let i = a + 1; i < b; i++) D[i] = (C[i - 1] + 2 * C[i] + C[i + 1]) / 4; C = D; }
    for (let i = a; i <= b; i++) if (C[i]) { P[i][0] -= Q[i].dy * C[i]; P[i][1] += Q[i].dx * C[i]; } }
  return P;
}
function lanes(R) {
  const n = Math.max(2, Math.ceil(R.L / STEP) + 1), held = new Uint8Array(n), me = [], op = [], off = [], Qs = [], LI = which(R, n);
  for (let i = 0; i < n; i++) { const s = Math.min(R.L, i * STEP), q = onC(s, R), o = laneO(q, LI[i]), v = q.one ? 0 : q.m / 2; off.push(o); Qs.push(q); me.push([q.x - q.dy * o, q.y + q.dx * o]); op.push([q.x + q.dy * v, q.y - q.dx * v]); }
  // where the road gets narrower or wider, drift across; no hop. Never further right than the last lane of my side
  { const cut = new Uint8Array(n + 1); for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') cut[Math.max(0, Math.min(n, Math.round(m.s / STEP)))] = 1; const rate = q => (q.mw ? .045 : .09) * STEP, lo = q => laneO(q, q.n - 1);
    for (let i = 1; i < n; i++) if (!cut[i]) off[i] = Math.max(lo(Qs[i]), Math.min(off[i], off[i - 1] + rate(Qs[i]))); for (let i = n - 2; i >= 0; i--) if (!cut[i + 1]) off[i] = Math.max(lo(Qs[i]), Math.min(off[i], off[i + 1] + rate(Qs[i])));
    for (let i = 0; i < n; i++) { const q = Qs[i], o = off[i]; me[i] = [q.x - q.dy * o, q.y + q.dx * o]; } }
  // where a ramp joins or leaves, its middle line runs into the middle of the big road: hold my own lane there instead
  for (let j = 1; j < R.segs.length; j++) { const p = R.segs[j - 1], q = R.segs[j], N = endN(p.d); if (!p.e.one || !q.e.one || p.e.ring || q.e.ring) continue; const u = at(p.e, p.d & 1, p.e.L), w = at(q.e, q.d & 1, 0); if (u.dx * w.dx + u.dy * w.dy < .7) continue;
    for (const f of new Set([...(outE.get(N) || []).map(x => E[x >> 1]), ...(inc.get(N) || [])])) { if (f === p.e || f === q.e || !f.one || f.ring) continue; const join = f.b === N; if (!join && f.a !== N || f.a === f.b) continue; const mine = join ? p : q, k = join ? 1 : 0, sg = join ? -1 : 1, d0 = at(f, k, 0); if ((d0.dx * u.dx + d0.dy * u.dy) * sg < .7) continue;
      const far = Math.min(40, f.L, mine.e.L), a = at(f, k, far), b = at(mine.e, join ? 1 - (mine.d & 1) : mine.d & 1, far), side = ((b.y - a.y) * a.dx - (b.x - a.x) * a.dy) * sg; if (side < 1 && (join || side > -1)) continue;
      const o = off[Math.max(0, Math.min(n - 1, Math.round((q.s0 - sg * 6) / STEP)))], D = Math.min(120, f.L, mine.s1 - mine.s0);
      for (let t = 0; t <= D; t += STEP) { const i = Math.round((q.s0 + sg * t) / STEP); if (i < 1 || i >= n - 1) continue; const c = at(f, k, Math.abs(i * STEP - q.s0)), m0 = onRoute(i * STEP, R); if (hyp(m0.x - c.x, m0.y - c.y) > f.w / 2 + mine.e.w / 2 + 1) break; const X = c.dx * sg, Y = c.dy * sg, l = (me[i][1] - c.y) * X - (me[i][0] - c.x) * Y; if (side > 0 ? l < o : l > o) { me[i] = [c.x - Y * o, c.y + X * o]; held[i] = 1; } } } }
  const soft = P => { for (let k = 0; k < 4; k++) { const Q = P.map(p => [p[0], p[1]]); for (let i = 1; i < P.length - 1; i++) { P[i][0] = (Q[i - 1][0] + Q[i][0] + Q[i + 1][0]) / 3; P[i][1] = (Q[i - 1][1] + Q[i][1] + Q[i + 1][1]) / 3; } } return P; };
  R.qs = Qs; R.off = off; { const F = R.fr = new Uint8Array(n), mark = (u, v) => { for (let i = Math.max(0, Math.floor(u / STEP)); i <= Math.min(n - 1, Math.ceil(v / STEP)); i++) F[i] = 1; }; for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') mark(m.s - 26, (m.end || m.s) + 26); R.segs.forEach((z, j) => { const y = R.segs[j - 1]; if (z.e.ring) mark(z.s0 - 20, z.s1 + 20); if (y && y.e.one && z.e.one && (y.e.link || z.e.link) && !(y.e.link && z.e.link)) { const join = y.e.link, J = y.d & 1 || z.d & 1 ? null : join ? rampJ(y.e, 1) : rampJ(z.e, 0); if (J && J.h === (join ? z.e : y.e)) { const a = rampT(J) + 26, b = J.T + 26; join ? mark(z.s0 - a, z.s0 + b) : mark(z.s0 - b, z.s0 + a); } else mark(z.s0 - 14, z.s0 + 14); } }); for (let i = 0; i < n; i++) if (held[i]) mark(i * STEP - 12, i * STEP + 12); }
  R.mid = soft(Array.from({ length: n }, (_, i) => { const q = Qs[i]; return [q.x, q.y]; })); R.lane = soft(me); { const still = new Uint8Array(n); for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') for (let i = Math.max(0, Math.floor((m.s - 16) / STEP)); i <= Math.min(n - 1, Math.ceil(((m.end || m.s) + 16) / STEP)); i++) still[i] = 1; for (let i = 0; i < n; i++) if (!onRoute(Math.min(R.L, i * STEP), R).one) for (let k = Math.max(0, i - 8); k <= Math.min(n - 1, i + 8); k++) still[k] = 1; const P = R.lane, B0 = P.map(p => [p[0], p[1]]); for (let k = 0; k < 14; k++) { const Q = P.map(p => [p[0], p[1]]); for (let i = 1; i < n - 1; i++) if (!still[i]) { P[i][0] = (Q[i - 1][0] + Q[i][0] + Q[i + 1][0]) / 3; P[i][1] = (Q[i - 1][1] + Q[i][1] + Q[i + 1][1]) / 3; } } for (let i = 0; i < n; i++) { const X = P[i][0] - B0[i][0], Y = P[i][1] - B0[i][1], d = hyp(X, Y); if (d > .9) { P[i][0] = B0[i][0] + X / d * .9; P[i][1] = B0[i][1] + Y / d * .9; } } ironed(R, R.lane); keepIn(R, R.lane); middle(R, R.lane); ironed(R, R.lane, 0, R.L, .3); } soft(op); ironed(R, op);
  // where I drive across the oncoming carriageway
  R.cross = []; for (const e of R.of.keys()) { let a = 1e9, b = -1; for (let s = 0; s <= R.L; s += 5) { const q = onRoute(s, R); if (q.x < e.bb[0] - 9 || q.x > e.bb[2] + 9 || q.y < e.bb[1] - 9 || q.y > e.bb[3] + 9) continue; for (let i = 1; i < e.p.length; i++) { const u = e.p[i - 1], v = e.p[i], X = v[0] - u[0], Y = v[1] - u[1], t = Math.max(0, Math.min(1, ((q.x - u[0]) * X + (q.y - u[1]) * Y) / (X * X + Y * Y || 1))); if (hyp(q.x - u[0] - t * X, q.y - u[1] - t * Y) < 5) { a = Math.min(a, s); b = Math.max(b, s); break; } } } if (b >= 0) R.cross.push([e, a - 24, b + 24]); }
  // stretches of two-way road, with a gap through each turn
  for (const m of R.man) hard(m, R);
  R.half = []; let run = null; const gap = new Uint8Array(n); for (const m of R.man) if (m.k !== 'end' && m.k !== 'on') for (let i = Math.max(0, Math.floor((m.s - 5) / STEP)); i <= Math.min(n - 1, Math.ceil((Math.max(m.end || m.s, m.s) + 5) / STEP)); i++) if (Math.abs(m.a || 0) > .5 || m.k === 'ring') gap[i] = 1;
  for (let i = 0; i < n; i++) { const q = onRoute(Math.min(R.L, i * STEP), R), ok = !q.one && !gap[i], hw = 2 * (q.w - q.m); if (!ok) { run = null; continue; } if (!run || run.w !== hw) { const c = run && run.p[run.p.length - 1]; run = { w: hw, a: i, b: i, p: c ? [c] : [], j: !!c }; if (c) R.half[R.half.length - 1].jn = true; R.half.push(run); } run.p.push(op[i]); run.b = i; }
}
// one-way streets that come towards you at each junction of the route
function noEntry(R) {
  const out = [], done = new Set();
  R.segs.slice(0, -1).forEach(z => { const u = at(z.e, z.d & 1, z.e.L), u2 = onRoute(Math.max(0, z.s1 - 7), R), withMe = e => { if (e.ring) return false; const a = at(e, 1, 0), b = at(e, 1, Math.min(12, e.L)), l = hyp(a.x - b.x, a.y - b.y) || 1; return [u, u2].some(v => ((a.x - b.x) * v.dx + (a.y - b.y) * v.dy) / l > .5); }; for (const e of inc.get(endN(z.d)) || []) if (!R.ids.has(e.i) && !done.has(e.i) && e.L > 6 && !withMe(e)) { done.add(e.i); const l = Math.min(e.L, 60), p = []; for (let t = 0; t <= l; t += 3) { const q = at(e, 1, t); p.push([q.x, q.y]); } const m = at(e, 1, Math.min(e.L * .6, 15)); out.push({ s: z.s1, x: m.x, y: m.y, p, c: e.c, w: z.e.w, ew: e.w, e }); } });
  return out;
}
const nm = e => names[e.n];
// on a divided road, find the oncoming carriageway to the right of the route
function opposite(R, s, e, edge) {
  const p = onRoute(s, R); let best = null, bd = 50;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const id of grid.get((Math.floor(p.x / CELL) + i) + ',' + (Math.floor(p.y / CELL) + j)) || []) {
    const f = E[id]; if (!f.one || f.ring || f.link || f.n !== e.n) continue;
    if (p.x < f.bb[0] - 55 || p.x > f.bb[2] + 55 || p.y < f.bb[1] - 55 || p.y > f.bb[3] + 55) continue;
    for (let m = 1; m < f.p.length; m++) { const u = f.p[m - 1], v = f.p[m], a = (u[0] - p.x) * p.dx + (u[1] - p.y) * p.dy, b = (v[0] - p.x) * p.dx + (v[1] - p.y) * p.dy; if (a > 4 && b > 4 || a < -4 && b < -4) continue; const k = a === b ? 0 : Math.max(0, Math.min(1, a / (a - b))), x = u[0] + (v[0] - u[0]) * k, y = u[1] + (v[1] - u[1]) * k, right = (x - p.x) * p.dy - (y - p.y) * p.dx, l = hyp(v[0] - u[0], v[1] - u[1]) || 1; if (right > 4 && right < bd && ((v[0] - u[0]) * p.dx + (v[1] - u[1]) * p.dy) / l < -.7) bd = right, best = edge ? f : [x, y]; }
  }
  return best;
}
function manoeuvres(R, rough) {
  const S = R.segs, raw = [];
  const nextName = i => { for (let j = i, l = 0; j < S.length && l < 150; l += S[j].e.L, j++) if (!S[j].e.ring && nm(S[j].e)) return nm(S[j].e); return ''; };
  for (let i = 1; i < S.length; i++) {
    const p = S[i - 1], q = S[i], n = endN(p.d);
    if (q.e.ring && !p.e.ring) {
      let j = i, ex = 0;
      for (; j < S.length && S[j].e.ring; j++) { const m = endN(S[j].d); if (j === S.length - 1) break; if ((outE.get(m) || []).some(x => !E[x >> 1].ring)) ex++; }
      if (j >= S.length || S[j].e.ring) break;
      raw.push({ k: 'ring', s: q.s0, end: S[j].s0, ex: Math.max(1, ex), a: wrap(outB(S[j].d) - inB(p.d)), n: nextName(j), to: S[j].e }); i = j; continue;
    }
    const outs = (outE.get(n) || []).filter(x => x >> 1 !== p.d >> 1), a = wrap(outB(q.d) - inB(p.d));
    let deg = outs.length;
    if (Math.abs(a) > .6 && (deg > 1 || nm(q.e) !== nm(p.e))) raw.push({ k: 'turn', s: q.s0, end: q.s0, a, n: nextName(i), to: q.e, i, sg: sig.has(n) });
    else if (deg > 1 && (q.e.link && !p.e.link || q.e.link && p.e.link)) { const o = outs.find(x => x !== q.d); const side = wrap(outB(q.d) - outB(o)) < 0 ? 'lijevo' : 'desno'; raw.push({ k: 'fork', s: q.s0, end: q.s0, a: side === 'lijevo' ? -.5 : .5, side, n: nextName(i), to: q.e }); }
    else if (p.e.link && q.e.c === 0 && !q.e.link) raw.push({ k: 'merge', s: q.s0, end: q.s0, a: 0, n: nextName(i), to: q.e });
    else if (p.e.one && !q.e.one) {
      let b = 0, f = 0; for (let j = i - 1; j >= 0 && S[j].e.one && !S[j].e.ring; j--) b += S[j].s1 - S[j].s0; for (let j = i; j < S.length && !S[j].e.one; j++) f += S[j].s1 - S[j].s0;
      if (b > 120 && f > 80) raw.push({ k: 'two', s: q.s0, end: q.s0, a: 0, n: nm(q.e), to: q.e });
    }
  }
  // crossing a divided road is two short turns in the data: join them
  const out = [];
  for (const m of raw) {
    const l = out[out.length - 1];
    if (l && l.k === 'turn' && m.k === 'turn' && m.s - l.end < 32) { l.a += m.a; l.end = m.s; l.n = m.n; l.to = m.to; l.sg = l.sg || m.sg; if (Math.abs(l.a) < .5) out.pop(); }
    else out.push(m);
  }
  // the road entered: is it two-way just after the turn?
  for (const m of out) { const z = S.find(z => m.end + 12 < z.s1) || S[S.length - 1]; m.two = !z.e.one; m.lim = limit(z.e); if (!rough && m.k === 'turn' && z.e.one) m.dual = opposite(R, m.end + 20, z.e); }
  out.push({ k: 'end', s: R.L, end: R.L, a: 0, n: '' });
  return out;
}
const oen = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
const ord = ['', 'prvi', 'drugi', 'treći', 'četvrti', 'peti', 'šesti', 'sedmi', 'osmi'];
// plain words: [what to do, street, one short hint]
// which side of the road the house stands on
function door() { const R = route && (route.whole || route); if (!R || !B || !B.st || R.L < 12) return ''; const q = onRoute(R.L - 1, R), p = onRoute(R.L - 9, R), X = q.x - p.x, Y = q.y - p.y, c = (X * (B.y - q.y) - Y * (B.x - q.x)) / (hyp(X, Y) || 1); return Math.abs(c) < 5 ? '' : T(c > 0 ? 'S lijeve strane' : 'S desne strane'); }
function text(m) { const r = text1(m); if (m.k === 'turn' && m.a > 0 && route && inMel(m)) r[2] = T('Piše „Right turn from left only”? Skreni iz lijeve trake.'); return r; }
function text1(m) {
  if (m.k === 'end') return [T('Stigao si'), door(), T('Parkiraj uz lijevi rub.')];
  if (m.k === 'on') return [T('Vozi ravno'), nm(m.to || route.segs[route.segs.length - 1].e), T('Drži se uz lijevi rub.')];
  if (m.k === 'ring') return [lang === 'en' ? `Roundabout, ${oen[m.ex] || m.ex + 'th'} exit` : `Kružni tok, ${ord[m.ex] || m.ex + '.'} izlaz`, m.n, T('Propusti aute koji su već unutra.')];
  if (m.k === 'fork') return [lang === 'en' ? 'Keep ' + (m.side === 'desno' ? 'right' : 'left') : `Drži se ${m.side}`, m.n, T('Prati znakove.')];
  if (m.k === 'merge') return [T('Uključi se u promet'), m.n, T('Auti dolaze s tvoje desne strane.')];
  if (m.k === 'two') return [T('Ostani lijevo'), m.n, T('Od sada ti auti dolaze ususret.')];
  if (Math.abs(m.a) > 2.6) return [T('Okreni se udesno'), m.n, T('Samo ako znak dopušta.')];
  if (m.a > 0) return [T('Skreni desno'), m.n, m.dual ? T('Propusti aute, pa uđi u dalji kolnik.') : T('Propusti aute iz suprotnog smjera.')];
  return [T('Skreni lijevo'), m.n, m.dual ? T('Uđi u bliži kolnik.') : T('Drži se uz lijevi rub.')];
}
const inMel = m => { if (m.mel === undefined) { const q = onRoute(m.s), la = latOf(q.y), lo = (q.x + OX) / RE + 153.10; m.mel = la > -37.8225 && la < -37.8055 && lo > 144.9485 && lo < 144.9755; } return m.mel; };
const spoken = m => text(m).filter(Boolean).join('. ');
function icon(m) {
  const s = 'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"', L = Math.sin(m.a), C = Math.cos(m.a);
  if (m.k === 'end') return `<path d="M14 42V8h22l-6 8 6 8H14" ${s}/>`;
  if (m.k === 'go' || m.k === 'on') return `<path d="M24 42V8M12 20 24 8l12 12" ${s}/>`;
  if (m.k === 'two') return `<path d="M15 42V10m-7 8 7-8 7 8M34 6v32m-7-8 7 8 7-8" ${s.replace('"5"', '"4"')}/>`;
  if (m.k === 'merge') return `<path d="M30 42V8m-8 8 8-8 8 8M12 40c0-10 16-10 18-20" ${s.replace('"5"', '"4"')}/>`;
  const x = 24 + 17 * L, y = 22 - 15 * C, h = Math.atan2(L, -C), q = (d) => `${(x - 10 * Math.cos(Math.atan2(-C, L) + d)).toFixed(1)} ${(y - 10 * Math.sin(Math.atan2(-C, L) + d)).toFixed(1)}`; void h;
  const head = `M${q(.6)} L${x.toFixed(1)} ${y.toFixed(1)} L${q(-.6)}`;
  if (m.k === 'ring') { const p = r => `${(24 + r * L).toFixed(1)} ${(22 - r * C).toFixed(1)}`; const e = [24 + 20 * L, 22 - 20 * C], hd = d => `${(e[0] - 7 * Math.sin(m.a + d)).toFixed(1)} ${(e[1] + 7 * Math.cos(m.a + d)).toFixed(1)}`; return `<circle cx="24" cy="22" r="8" ${s.replace('"5"', '"4"')}/><path d="M24 45V31M${p(9)}L${p(20)}M${hd(.75)}L${p(20)}L${hd(-.75)}" ${s.replace('"5"', '"4"')}/>`; }
  // back past my shoulder: up, round and down again
  if (Math.abs(m.a) > 1.9) { const t = Math.min(Math.abs(m.a), PI), X = q => (m.a > 0 ? q : 48 - q).toFixed(1), ex = 32 + 8 * Math.sin(t), ey = 32, ux = (ex - 30) / hyp(ex - 30, 17), uy = 17 / hyp(ex - 30, 17), w = b => X(ex - 9 * (ux * Math.cos(b) - uy * Math.sin(b))) + ' ' + (ey - 9 * (uy * Math.cos(b) + ux * Math.sin(b))).toFixed(1); return `<path d="M${X(14)} 43V17A8 8 0 0 1 ${X(30)} 15L${X(ex)} ${ey}M${w(.7)}L${X(ex)} ${ey}L${w(-.7)}" ${s}/>`.replace('0 0 1', m.a > 0 ? '0 0 1' : '0 0 0'); }
  return `<path d="M24 44V22L${x.toFixed(1)} ${y.toFixed(1)} ${head}" ${s}/>`;
}
const dist = (u, k = KR) => { const d = u * k; return d >= 1000 ? (d < 1e5 ? (d / 1000).toFixed(1).replace('.', lang === 'en' ? '.' : ',') : Math.round(d / 1000)) + ' km' : Math.max(0, Math.round(d / 10) * 10) + ' m'; };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

let shA = null;
function view(v) { document.body.classList.remove('mini');
  const sh = $('sheet'), h0 = sh.offsetHeight; if (shA) shA.cancel(); document.body.dataset.view = v; sh.scrollTop = 0; if (META && !sim) { draw(); setTimeout(draw, 460); } if (calm || v === 'drive' || !h0) return;
  requestAnimationFrame(() => { const h1 = sh.offsetHeight; if (h1 && h0 !== h1) shA = sh.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 420, easing: 'cubic-bezier(.22,1,.3,1)' }); });
}
let alts = [];
let job = 0, isle = false;
async function compute() {
  const my = ++job; route = null; alts = []; $('steps').innerHTML = ''; $('opts').textContent = ''; $('go').disabled = true; $('none').hidden = true; $('gow').hidden = $('dets').hidden = true; view('route'); fields(); $('busy').hidden = false; draw();
  const live = () => my === job;
  try {
    await full; if (!live()) return; const Z = statesFor(A, B); await rebase(A, Z || []); if (!live()) return; if (Z) await Promise.all(Z.map(openS)); if (!live()) return; const D = hyp(A.x - B.x, A.y - B.y), near = D < 32000;
    await ensure(near ? tilesIn(Math.min(A.x, B.x) - 2500, Math.min(A.y, B.y) - 2500, Math.max(A.x, B.x) + 2500, Math.max(A.y, B.y) + 2500).filter(open1) : [...around(A, 5000), ...around(B, 5000)]); if (!live()) return;
    const same = (p, q) => { let t = 0; for (const z of q.segs) if (p.ids.has(z.d >> 1)) t += z.s1 - z.s0; return t / Math.max(p.L, q.L); }; let a, b, e = null; const add = (r, max) => { if (r && r.L >= 5 && alts.every(o => same(o, r) < max)) { alts.push(r); return r; } }, mins = o => Math.max(1, Math.round(o.t / 60)), rest = () => new Promise(r => setTimeout(r));
    for (const m of [0, 15000, 45000]) { if (m) { await ensure([...around(A, m), ...around(B, m)]); if (!live()) return; } a = snap(A.x, A.y, A.exact, null, A.st); b = snap(B.x, B.y, B.exact, null, B.st); if (!a || !b || a.e === b.e && Math.abs(a.s - b.s) < 15) { if (a && b) break; continue; } e = add(makeRoute(a, b, true), 1.1); if (e) break; }
    if (!e && a && b && Z) { const t0 = performance.now(); let q = performance.now(); makeRoute(a, b, true); let side = performance.now() - q < 250 ? 0 : 1; const base = [[A, a], [B, b]];
      find1: for (const k of [side, 1 - side]) for (const r of [90, 200, 400]) for (let w = 0; w < 8; w++) { if (performance.now() - t0 > 5000) break find1; const [o, s0] = base[k], n = snap(o.x + r * Math.cos(w * PI / 4), o.y + r * Math.sin(w * PI / 4), true); if (!n || n.e === s0.e || E[n.e].c > 5) continue; await rest(); if (!live()) return; const u = k ? a : n, v = k ? n : b; if ((e = add(makeRoute(u, v, true), 1.1))) { a = u; b = v; break find1; } } }
    isle = !e && (!a || !b || !Z);
    if (e) {
      await rest(); if (!live()) return; const f = makeRoute(a, b, false); add(f, f && mins(f) < mins(e) ? .97 : .72);
      for (const k of e.long ? [2.2] : [1.6, 2.6]) { if (alts.length > 2) break; await rest(); if (!live()) return; const pen = new Set(alts.flatMap(o => [...o.ids])); pen.k = k; const r = makeRoute(a, b, true, pen); if (r && r.t < e.t * 1.7 + 120 && r.L < e.L * 1.8 + 500) add(r, .72); }
      const best = alts.reduce((p, o) => mins(o) < mins(p) ? o : p, e);
      for (const r of alts) { if (r === e) { r.name = best === e ? 'Najlakša i najbrža' : 'Najlakša'; continue; } if (r === best) { r.name = 'Najbrža'; continue; }
        const w = {}; for (const z of r.segs) if (nm(z.e) && alts.every(o => o === r || !o.ids.has(z.d >> 1))) w[nm(z.e)] = (w[nm(z.e)] || 0) + z.s1 - z.s0; const n = Object.entries(w).sort((p, q) => q[1] - p[1])[0]; r.via = n && n[0]; r.name = 'Druga ruta'; }
    }
  } catch (e) { console.error(e); if (live()) { $('busy').hidden = true; $('none').hidden = false; $('none').textContent = T('Karta se nije učitala. Provjeri internet i pokušaj ponovno.'); } return; }
  $('busy').hidden = true; $('gow').hidden = $('dets').hidden = !alts.length; $('none').hidden = !!alts.length; $('none').textContent = T(isle ? 'Do ovog mjesta ne vodi cesta s kopna. Možda ide trajekt.' : 'Ovdje nema rute. Promijeni polazak ili odredište.');
  if (!alts.length) return draw();
  if (A.n !== 'Moja lokacija') try { const [la, lo] = [latOf(A.y), (A.x + OX) / RE + 153.10]; localStorage.setItem('left-from2', JSON.stringify({ n: A.n, la, lo, exact: A.exact, st: A.st })); } catch { }
  options(); pickRoute(alts[0], true);
}
function options() {
  $('opts').textContent = ''; alts.forEach(o => { const c = o.man, R = c.filter(m => m.k === 'turn' && m.a > 0).length, K = c.filter(m => m.k === 'ring').length, b = document.createElement('button'), pl = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c), x = lang === 'en' ? [R + (R === 1 ? ' right turn' : ' right turns'), K ? K + (K === 1 ? ' roundabout' : ' roundabouts') : '', o.pts.some(p => p.mw) ? 'motorway' : ''].filter(Boolean).join(' · ') : [pl(R, 'desno skretanje', 'desna skretanja', 'desnih skretanja'), K ? pl(K, 'kružni tok', 'kružna toka', 'kružnih tokova') : '', o.pts.some(p => p.mw) ? 'autocesta' : ''].filter(Boolean).join(' · ');
    b.type = 'button'; b.className = 'opt'; b.innerHTML = `<span><b>${esc(o.via ? T('Preko ') + o.via : T(o.name))}</b><span>${x}</span></span><span class="tm"><b>${hours(o.t)}</b><span>${dist(o.km, 1)}</span></span>`; b.onclick = () => pickRoute(o); o.btn = b; $('opts').append(b); });
}
const hours = t => { const m = Math.max(1, Math.round(t / 60)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 + ' min' : ''); };
function pickRoute(o, fresh) {
  route = o; for (const a of alts) a.btn.setAttribute('aria-pressed', a === o); $('go').disabled = false;
  $('steps').innerHTML = o.man.slice(0, 120).map((m, i) => { const [t, n] = text(m); return `<li><button data-i="${i}"><svg viewBox="0 0 48 48">${icon(m)}</svg><span><b>${esc(t)}</b><span class="soft">${esc(n)}</span></span><span class="soft">${dist(m.s)}</span></button></li>`; }).join('');
  setGoal(); requestAnimationFrame(() => fitRoute()); drawIn(); draw();
}
// smooth camera move, and the route draws itself in
function glide(to) {
  if (hyp(to.x - cam.x, to.y - cam.y) * Math.max(cam.z, to.z) > 9000) cam = { ...to, z: to.z * .8 };
  const id = ++fly, a = { ...cam }, t0 = performance.now(), ms = calm || !moved0 ? 1 : 750; moved0 = true;
  const f = now => { if (id !== fly || sim) return; const t = Math.min(1, (now - t0) / ms), k = ease(t); cam = { x: a.x + (to.x - a.x) * k, y: a.y + (to.y - a.y) * k, z: a.z * (to.z / a.z) ** k, r: wrap(a.r + wrap(to.r - a.r) * k) }; paint(); if (t < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
let moved0 = false;
const soften = o => { o.t = performance.now(); };
function drawIn() { if (calm) { grow = 1; return; } const t0 = performance.now() + 250, me = route; grow = 0; const f = now => { if (route !== me) return; grow = ease(Math.max(0, Math.min(1, (now - t0) / 1000))); draw(); if (grow < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
const homeView = () => { const c = A || (() => { const [x, y] = toXY(-28.02, 153.41); return { x, y }; })(); return [{ x: c.x - 6500, y: c.y - 8500 }, { x: c.x + 6500, y: c.y + 8500 }]; };
function fitRoute() {
  vw = cv.clientWidth; vh = cv.clientHeight; room();
  const P = route ? (alts.length ? alts.flatMap(o => o.pts) : route.pts) : homeView(); let b = [1e9, 1e9, -1e9, -1e9]; for (const p of P) b = [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], p.x), Math.max(b[3], p.y)];
  glide({ x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, r: 0, z: Math.max(.00025, Math.min(3, .84 * Math.min((vw - pl - (pl ? 40 : 110)) / (b[2] - b[0] + 50), (vh - pb - 60) / (b[3] - b[1] + 50)))) });
}

/* ---------- drawing ---------- */
// themes: a few colours each, the rest is mixed from them. Red always means "not your side".
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const THEMES = {
  navy: { n: 'Tamno plava', me: '#5cb3ff', btn: '#2b7bf3', land: '#1c2d38', sea: '#0f4377', road: '#434b5b', roof: '#33405b', park: '#28664b', wood: '#1f5441', sand: '#6b6249', low: '#3f4d6c', high: '#7f95bf', card: '#151c2b', opp: '#ff5248' }
};
const rgba = (c, a) => { const [x, y, z] = hex(c); return `rgba(${x},${y},${z},${a})`; };
const C = {}; let theme = 'navy';
let leafy = null; const toned = new Map();
function setTheme(k) {
  const t = THEMES[k] || THEMES.navy, L = !!t.light, day = false, ink = L ? '#16181d' : '#ffffff', D = '#000000'; theme = THEMES[k] ? k : 'navy';
  Object.assign(C, { land: t.land, sea: t.sea, road: t.road, big: L ? '#ffdc84' : mix(t.road, ink, .1), edge: L ? '#b7bda9' : mix(t.land, D, .38), low: t.low, bigLow: t.high, ink: L ? '#2b3039' : mix(t.land, ink, .9), halo: L ? '#ffffff' : mix(t.land, D, .3), alt: L ? '#93a5c4' : '#6d83ab', arrow: L ? '#8a93a3' : '#a9b7d0', line: L ? '#a3a8b2' : '#c3cde0', me: t.me, meD: mix(t.me, D, .35), opp: t.opp, no: mix(t.road, t.opp, L ? .55 : .62), rim: mix(t.roof, '#ffffff', L ? .9 : .16), lr: L ? '#1f9db3' : '#4fb3c4', lawn: mix(t.land, t.park, .36), shore: mix(t.sea, '#7cc4ff', .22), roofs: day ? ['#e3b088', '#f3e9d6', '#bccfdc', '#d6bfa2', '#93b3c9', '#ecd193', '#f7f4ec'] : ['#56617c', '#4f5d7b', '#4c6280', '#5f627a', '#4a5b7a', '#54677e', '#525c7e'], walls: day ? ['#fbf3e2', '#f4e5cc', '#eef1ef', '#f8eddc'] : ['#3d4964', '#414a63', '#3a4a64', '#404760'], tall: day ? ['#d5e6f2', '#f5e6cd', '#c3dbea', '#efd9c0', '#e2e8ea'] : ['#3f5880', '#46557c', '#3c5c80', '#4c587d', '#425c88'], glass: day ? '#5e9dc8' : '#16263f', lines: '#f4f7fc', kerb: '#dbe2eecc', lamp: '#ffd27a', day, rail: mix(t.land, L ? D : ink, .25), green: [t.park, t.wood, t.sand, mix(t.park, '#ffffff', .14), L ? '#f6ebd3' : mix(t.land, t.sand, .22), L ? '#f7dfb9' : mix(t.land, '#d9a24e', .15)], tree: [mix(t.wood, D, L ? .12 : .3), mix(t.park, L ? D : '#ffffff', L ? .1 : .06), mix(t.park, '#ffffff', L ? .25 : .24)], tube: L ? '#a9a598' : '#5a6a8c', bore: L ? '#e4e0d6' : '#232c40', deck: L ? '#ffffff' : mix(t.road, ink, .1), deckBig: L ? '#ffd46c' : mix(t.road, ink, .18), wallTop: L ? '#b4ae9f' : mix(t.road, ink, .38), pier: L ? '#8f8a7d' : mix(t.land, D, .55), roof: t.roof, roof2: L ? '#f6f3ec' : mix(t.roof, ink, .09), wall: mix(t.roof, D, L ? .1 : .2), wall2: mix(t.roof, D, L ? .17 : .36), light: L });
  const S = document.documentElement.style, V = { '--solid': t.card, '--ink': ink, '--soft': L ? '#5b626e' : mix(t.land, ink, .66), '--fill': L ? '#0f172a0f' : '#ffffff14', '--line': L ? '#0f172a1a' : '#ffffff17', '--blue': t.me, '--btn': t.btn, '--good': t.btn, '--land': t.land, '--road': L ? '#ffffff' : t.road, '--roof': t.roof, '--on': '#ffffff', '--off': L ? '#b6bcc6' : mix(t.land, ink, .3), '--opp': t.opp };
  for (const k in V) S.setProperty(k, V[k]); S.colorScheme = L ? 'light' : 'dark';
  leafy = grain.w = null; toned.clear();
}
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const lonOf = x => (x + OX) / RE + 153.10;

// how high the sun stands over the middle of the map right now (degrees)
function sunUp(la, lo, t = Date.now()) { const d = t / 864e5 - 10957.5, r = PI / 180, m = (357.529 + .98560028 * d) * r, l = (280.459 + .98564736 * d + 1.915 * Math.sin(m) + .02 * Math.sin(2 * m)) * r, e = 23.439 * r, dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), H = (280.46062 + 360.98564737 * d + lo) * r - ra; return Math.asin(Math.sin(la * r) * Math.sin(dec) + Math.cos(la * r) * Math.cos(dec) * Math.cos(H)) / r; }
C.night = true; setTheme('navy');
function glassy(v) { const S = document.documentElement.style, k = v / 100; S.setProperty('--ga', Math.round(98 - 48 * k) + '%'); S.setProperty('--gb', (34 - 14 * k).toFixed(1) + 'px'); S.setProperty('--gd', (1 - .3 * k).toFixed(2)); S.setProperty('--gt', (.75 * k).toFixed(2)); S.setProperty('--gv', v + '%'); }
{ const v = keep('left-glass'), n = v === null ? 60 : Math.max(0, Math.min(100, +v || 0)); $('glass').value = n; glassy(n); $('glass').oninput = e => { glassy(+e.target.value); keep('left-glass', e.target.value); }; }
const FONT = '-apple-system,BlinkMacSystemFont,system-ui,"Segoe UI",Roboto,sans-serif';
let vw, vh, queued = false, painted = 0, crisp = 0;
// texture: treetops in the forest, tufts on grass, ripples on water; made once per theme, repeats every 128 m
function grain() {
  const make = f => { const S = 512, e = document.createElement('canvas'); e.width = e.height = S; const x = e.getContext('2d'); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647; f(x, R, (X, Y, r, d) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) if (X + a > -r && X + a < S + r && Y + b > -r && Y + b < S + r) d(X + a, Y + b); }, S); const P = g.createPattern(e, 'repeat'); P.setTransform(new DOMMatrix().scale(.3)); return P; };
  const soft = (n, r0, r1, cols) => make((x, R, wrap, S) => { for (let i = 0; i < n; i++) { const r = r0 + R() * (r1 - r0), c = cols[i % cols.length]; wrap(R() * S, R() * S, r, (X, Y) => { const G = x.createRadialGradient(X, Y, 0, X, Y, r); for (let q = 0; q <= 4; q++) G.addColorStop(q / 4, rgba(c[0], c[1] * (1 - ease(q / 4)))); x.fillStyle = G; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }); } });
  grain.w = soft(300, 26, 62, [['#0c3327', .5], ['#4d9a6c', .3], ['#0f3a2c', .42], ['#3a8460', .34]]);
  grain.p = soft(46, 70, 170, [['#6cc48a', .17], ['#123f2e', .24]]);
  grain.s = soft(34, 80, 190, [['#4f9be0', .16], ['#051d3a', .2]]);
}
function draw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paint(); }); } }
// the map is centred in the part of the screen the card leaves free
let pl = 0, pb = 0, blds = new Map(), trees = new Map(), sites = [], siteTop = [], grow = 1, fly = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
// phone held sideways: cards stand on the left, the road gets the right side
const broad = () => flat() ? 400 : innerWidth;
const flat = () => innerHeight <= 520 && innerWidth > innerHeight, SW = 344, fx = () => flat() ? (innerWidth + SW) / 2 : innerWidth / 2, fy = () => innerHeight * (flat() ? .74 : .62);
const cx0 = () => (vw + (sim ? 0 : pl)) / 2, cy0 = () => sim ? 1200 : (vh - pb) / 2;
function room() { const b = $('sheet').getBoundingClientRect(), m = innerWidth <= 600; pl = m ? 0 : b.width + 16; pb = m ? Math.min($('sheet').offsetHeight, vh * .7) + 8 : 0; }
function scr(x, y) { const X = (x - cam.x) * cam.z, Y = -(y - cam.y) * cam.z, c = Math.cos(cam.r), s = Math.sin(cam.r); return [cx0() + X * c + Y * s, cy0() - X * s + Y * c]; }
function prj(x, y, hz = 0) {
  if (eye.vis) return eyePrj(x, y, hz);
  const [u, v] = scr(x, y); if (!sim) return [u, v, 1]; const t = sim.tilt * PI / 180, d = v - 1200, k = 900 / (900 - d * Math.sin(t));
  return [fx() + (u - vw / 2) * k, fy() + d * Math.cos(t) * k, d * Math.sin(t) > 860 ? 0 : k];
}
function wor(px, py) { const X = px - cx0(), Y = py - cy0(), c = Math.cos(cam.r), s = Math.sin(cam.r); return [cam.x + (X * c - Y * s) / cam.z, cam.y - (X * s + Y * c) / cam.z]; }
function chev(x, y, dx, dy, k) { g.moveTo(x - dx * k - dy * k * .8, y - dy * k + dx * k * .8); g.lineTo(x, y); g.lineTo(x - dx * k + dy * k * .8, y - dy * k - dx * k * .8); }
// bends are drawn as curves, never as corners
function trace(p, flat) {
  g.moveTo(p[0][0], p[0][1]); if (flat || p.length < 3) { for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); return; }
  for (let i = 1; i < p.length - 1; i++) { const [ax, ay] = p[i - 1], [x, y] = p[i], [bx, by] = p[i + 1], la = hyp(ax - x, ay - y) || 1, lb = hyp(bx - x, by - y) || 1, d = Math.min(11, la / 2, lb / 2); g.lineTo(x + (ax - x) * d / la, y + (ay - y) * d / la); g.quadraticCurveTo(x, y, x + (bx - x) * d / lb, y + (by - y) * d / lb); }
  const l = p[p.length - 1]; g.lineTo(l[0], l[1]);
}
// polyline moved sideways; off > 0 is LEFTWISE of travel
function side(pts, off) {
  return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = hyp(b.x - a.x, b.y - a.y) || 1, o = typeof off === 'function' ? off(p) : off; return [p.x - (b.y - a.y) / l * o, p.y + (b.x - a.x) / l * o]; });
}
// everything you must not drive on, in the road's own shape: solid colour, so overlaps never show, soft at the ends
function softRed(p, w, fs, fe, H) {
  const cu = [0]; for (let i = 1; i < p.length; i++) cu.push(cu[i - 1] + hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = cu[cu.length - 1]; if (L < 2) return; fs = Math.min(fs, L * .45); fe = Math.min(fe, L * .45); const fs0 = fs, fe0 = fe;
  const at2 = t => { let i = 1; while (i < cu.length - 1 && cu[i] < t) i++; const f = (t - cu[i - 1]) / (cu[i] - cu[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]; }, cut = (a, b) => [at2(a), ...p.filter((q, i) => cu[i] > a + .01 && cu[i] < b - .01), at2(b)];
  let K = []; for (const h of H || []) { let d = 1e9, t = 0; for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], X = v[0] - u[0], Y = v[1] - u[1], f = Math.max(0, Math.min(1, ((h.x - u[0]) * X + (h.y - u[1]) * Y) / (X * X + Y * Y || 1))), e = hyp(h.x - u[0] - f * X, h.y - u[1] - f * Y); if (e < d) d = e, t = cu[i - 1] + (cu[i] - cu[i - 1]) * f; } if (d < h.r + h.f + w / 2) K.push({ x: h.x, y: h.y, r: h.r, f: h.f, t }); }
  K.sort((a, b) => a.t - b.t); for (let i = 1; i < K.length;) { const a = K[i - 1], b = K[i]; if (b.t - a.t < a.r + b.r + a.f + b.f) { const d = hyp(b.x - a.x, b.y - a.y); K.splice(i - 1, 2, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: Math.max(a.r, b.r) + d / 2, f: Math.max(a.f, b.f), t: (a.t + b.t) / 2 }); } else i++; }
  for (const k of K) { if (fs && k.t - k.r - k.f < fs) { if (k.t < 26) { k.r = Math.max(k.r, k.t); fs = 0; } else fs = Math.max(0, k.t - k.r - k.f); } if (fe && L - k.t - k.r - k.f < fe) { if (L - k.t < 26) { k.r = Math.max(k.r, L - k.t); fe = 0; } else fe = Math.max(0, L - k.t - k.r - k.f); } }
  g.lineWidth = w; const seg = (a, b, col) => { if (b - a < .05) return; const q = cut(a, b); g.beginPath(); trace(q); g.strokeStyle = col(q[0], q[q.length - 1]); g.stroke(); }, fill = (k, x, y) => { for (let i = 0; i <= 8; i++) k.addColorStop(i / 8, rgba(C.no, x + (y - x) * ease(i / 8))); return k; }, G = (x, y) => (a, b) => fill(g.createLinearGradient(a[0], a[1], b[0], b[1]), x, y);
  if (fe0) fe = Math.max(fe, Math.min(12, L * .35)); if (fs0) fs = Math.max(fs, Math.min(12, L * .35));
  const av = t => { const q = at2(t); return Math.min(1, ...K.map(k => ease(Math.max(0, Math.min(1, (hyp(q[0] - k.x, q[1] - k.y) - k.r) / k.f))))); };
  g.lineCap = 'butt'; if (fs) seg(0, fs + .3, G(0, av(fs))); if (fe) seg(L - fe - .3, L, G(av(L - fe), 0)); g.lineCap = K.length || fs || fe ? 'butt' : 'round';
  let a = fs; K.forEach((k, i) => { const b = i + 1 < K.length ? (k.t + k.r + K[i + 1].t - K[i + 1].r) / 2 : L - fe; seg(a, b + (i + 1 < K.length ? .3 : 0), () => fill(g.createRadialGradient(k.x, k.y, k.r, k.x, k.y, k.r + k.f), 0, 1)); a = b; }); if (!K.length) seg(fs, L - fe, () => C.no); g.lineCap = 'round';
}
// where the red has to open: over my way across the oncoming lanes, and at the mouth of every street I must not enter
function holes(R) {
  if (R.hx) return R.hx; const M = R.mid, N = M.length, pt = s => M[Math.max(0, Math.min(N - 1, Math.round(s / STEP)))];
  for (const q of R.no) q.go = q.e.L <= 60 && [...R.of.keys()].some(f => f.b === q.e.a);
  R.hx = R.cross.map(([, a, b]) => { const q = pt((a + b) / 2); return { x: q[0], y: q[1], r: Math.max(3.5, Math.min(9, (b - a - 48) / 2)), f: 8 }; });
  for (const q of R.no) { let bd = 1e9, c = q.p[0]; const lo = Math.max(0, Math.floor((q.s - 60) / STEP)), hi = Math.min(N - 1, Math.ceil((q.s + 60) / STEP)); for (let i = lo; i <= hi; i++) { const d = hyp(M[i][0] - q.p[0][0], M[i][1] - q.p[0][1]); if (d < bd) bd = d, c = M[i]; }
    let r = (q.w + 1) / 2; for (const u of q.p) { let d = 1e9; for (let i = lo; i <= hi; i++) d = Math.min(d, hyp(M[i][0] - u[0], M[i][1] - u[1])); r = Math.max(r, hyp(u[0] - c[0], u[1] - c[1])); if (d > q.ew / 2 + q.w / 2) break; } q.h = [{ x: c[0], y: c[1], r: Math.min(r, 40), f: 14 }]; }
  return R.hx;
}
const line = (P, w, c, a = 1) => { g.beginPath(); for (const p of P) trace(p); g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.stroke(); g.globalAlpha = 1; };
// tunnels lie under everything: a faint tube with dashed edges
function bores(list, z, wd) {
  g.lineCap = 'butt'; for (const e of list) if (e.q) for (const o of e.up) if (o.k === 2) { const w = wd(e, e.c); g.setLineDash([5 / z, 4 / z]); line([o.p], w + 2.4 / z, C.tube); g.setLineDash([]); line([o.p], w, C.bore); } g.lineCap = 'round';
}
// the stretch of my own route from a to b, where f says yes
function mine(f, far = 330) {
  const N = route.lane.length, a = sim && sim.f >= 1 ? Math.max(0, Math.floor(lo() / STEP)) : 0, b = sim && sim.ask ? Math.floor(sim.s / STEP) : sim && sim.f >= 1 ? Math.min(N - 1, Math.ceil((far > 330 ? sim.s + far : hi()) / STEP)) : Math.floor((N - 1) * grow), P = []; let c = null;
  for (let i = a; i <= b; i++) { if (f(i)) { if (!c) P.push(c = i > a ? [route.lane[i - 1]] : []); c.push(route.lane[i]); } else c = null; } return P.filter(p => p.length > 1);
}
// bridges lie over everything: shadow, wall, deck, and my line again when I am the one on top
function lift(list, z, wd, vis) {
  const by = new Map(); for (const e of list) if (e.up) for (const o of e.up) if (o.k === 1) { const l = by.get(o.l); l ? l.push(o) : by.set(o.l, [o]); }
  const R = route && route.lev && z >= .45 ? route : null, me = R && sim && sim.f >= 1 ? pose(sim.s) : null, now = me ? R.lev[Math.min(R.lev.length - 1, Math.floor(sim.s / STEP))] : 0, mw = Math.max(1.6, 5 / z); g.lineCap = 'butt'; g.lineJoin = 'round';
  for (const l of [...by.keys()].sort((a, b) => a - b)) {
    const D = by.get(l), w = o => wd(o.e, o.e.c), k = 1.1 * l;
    // the bridge I am just passing under turns to glass, so I never lose myself
    for (const o of D) { const near = me && l > now && !R.ids.has(o.e.i) && apart(me.x, me.y, o.p) < w(o) / 2 + 26; o.v = (o.v === undefined ? 1 : o.v) + ((near ? .34 : 1) - (o.v === undefined ? 1 : o.v)) * (sim ? .12 : 1); }
    for (const o of D) { g.save(); g.translate(k * 1.5, -k * 1.1); line([o.p], w(o) + 1.8, '#000', (C.light ? .13 : .34) * o.v); g.restore(); }
    for (const o of D) { const h = Math.max(.9, 1.3 / z); g.save(); g.translate(-Math.sin(cam.r) * h, -Math.cos(cam.r) * h); line([o.p], w(o) + 1.5 + 1 / z, C.pier, o.v); g.restore(); line([o.p], w(o) + 1.2 + 1.4 / z, C.wallTop, o.v); }
    for (const o of D) line([o.p], w(o), o.e.c < 3 ? C.deckBig : C.deck, o.v);
    if (R) { for (const o of D) if (R.of.has(o.e) && !(sim && sim.ask)) line([o.p], w(o), C.no, o.v); if (!(sim && sim.ask)) for (const h of R.half) { const P = []; let c = null; for (let i = h.a; i <= h.b; i++) { const p = h.p[i - h.a + (h.j ? 1 : 0)]; if (p && R.lev[i] === l && (!sim || Math.abs(i * STEP - sim.s - 120) < 210)) { if (!c) P.push(c = []); c.push(p); } else c = null; } for (const p of P) if (p.length > 1) line([p], h.w / 2, C.no); } }
    if (z > 1.4) { g.setLineDash([3.6, 3.6]); for (const o of D) if (!o.e.one && !o.e.many && o.e.c < 7 && !o.e.ring) line([o.p], .32, C.lines, o.v); g.setLineDash([]); for (const o of D) if (o.e.c < 5 && !o.e.ring) for (const s of [1, -1]) line([beside(o.p, s * (o.e.w / 2 - .42))], .2, C.kerb, o.v); g.setLineDash([3.6, 4.4]); for (const o of D) if (o.e.many && !o.e.ring) { const t = o.e.nf + o.e.nk; for (let i = 1; i < t; i++) line([beside(o.p, o.e.w / 2 - i * o.e.w / t)], !o.e.one && i === o.e.nf ? .6 : .34, C.lines, o.v); } g.setLineDash([]); }
    if (R) { const P = mine(i => R.lev[i] === l && !R.tun[i]); if (P.length) line(P, mw, C.me); }
  }
  if (R) { const P = mine(i => R.und[i] || R.tun[i]); if (P.length) { g.setLineDash([Math.max(2.4, 6 / z), Math.max(1.8, 4.5 / z)]); line(P, mw * .8, C.me, .75); g.setLineDash([]); } }
  // inside a tunnel the world above goes dark and only the tube stays lit
  if (me) {
    const inside = R.tun[Math.min(R.tun.length - 1, Math.floor((sim.s + 6) / STEP))]; const tn = performance.now(), el = Math.min(300, tn - (sim.dt0 || tn)); sim.dt0 = tn; sim.dark = Math.max(0, Math.min(1, (sim.dark || 0) + (inside ? el : -el) / 700));
    if (sim.dark > .02) {
      const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = sim.dark * .8; g.fillStyle = '#060a13'; g.fillRect(0, 0, cv.width, cv.height); g.restore(); g.setTransform(m); const a = sim.dark, T0 = [];
      for (const z0 of R.segs) if (z0.s1 > sim.s - 90 && z0.s0 < sim.s + 900 && z0.e.up) for (const o of z0.e.up) if (o.k === 2) T0.push(o); const op = []; for (const e of R.of.keys()) if (e.up && vis(e.bb)) for (const o of e.up) if (o.k === 2) op.push(o);
      for (const S of [op, T0]) { const c = S === op ? mix('#2b3550', C.opp, .55) : '#2b3550'; for (const o of S) { const w = wd(o.e, o.e.c); line([o.p], w + 5, '#7fa6e8', .1 * a); line([o.p], w + 1.6, '#93a9d3', a); } for (const o of S) line([o.p], wd(o.e, o.e.c), c, a); }
      g.setLineDash([4, 6]); for (const o of T0) if (o.e.c < 7) { const t = Math.max(o.e.many || !o.e.one ? o.e.nf + o.e.nk : 1, 1); for (let i = 1; i < t; i++) line([beside(o.p, o.e.w / 2 - i * o.e.w / t)], .28, '#c3cde0', a); } g.setLineDash([]); const P = mine(i => R.tun[i], 900); if (P.length) line(P, mw, C.light ? '#3d8dff' : C.me, a);
    }
  }
  g.lineCap = 'round';
}
// which part of the route is drawn: around the car, or around the place the driver is looking at
const lo = () => sim.free ? sim.free.s - Math.max(330, 1700 / cam.z) : sim.s - 90, hi = () => sim.free ? sim.free.s + Math.max(330, 1700 / cam.z) : sim.s + 330;
let redC = null;
function sheet(L, H, vis) {
  const m = g.getTransform(), g0 = g; if (!redC) redC = document.createElement('canvas').getContext('2d'); const k = redC, c = k.canvas; if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } else { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); }
  k.setTransform(m); k.lineJoin = 'round'; g = k; for (const a of L) softRed(...a); g = g0;
  const Q = [...H]; H.forEach((a, i) => { for (const b of H.slice(i + 1)) { const d = hyp(a.x - b.x, a.y - b.y); if (d > Math.max(a.r, b.r) && d < a.r + b.r + a.f + b.f) Q.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: Math.max(a.r, b.r), f: Math.max(a.f, b.f) }); } });
  k.globalCompositeOperation = 'destination-out'; for (const h of Q) { const R = h.r + h.f; if (!vis([h.x - R, h.y - R, h.x + R, h.y + R])) continue; const G = k.createRadialGradient(h.x, h.y, h.r, h.x, h.y, R); for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, `rgba(0,0,0,${1 - ease(i / 8)})`); k.fillStyle = G; k.beginPath(); k.arc(h.x, h.y, R, 0, 7); k.fill(); } k.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
}
function reds(z, vis, wd) {
  if (!route.lane) return;
  const q0 = sim && sim.ask && sim.ask.m.k !== 'lane';
  if (z > 1.2) { const H = holes(route), L = [], Z = [];
    for (const q of route.no) if (!(sim && sim.ask && q.s > sim.s - 5) && (!sim || q.s > lo() && q.s < hi()) && q.p.length > 1) { L.push([q.p, wd({ w: q.ew }, q.c), 0, q.go ? 0 : 34]); Z.push(...q.h); }
    if (!q0) for (const [e, [a, b]] of route.of) if (vis(e.bb)) { const Q = e.q || [e.p]; Q.forEach((p, i) => L.push([p, wd(e, e.c), a && !i ? 34 : 0, b && i === Q.length - 1 ? 34 : 0])); } if (L.length) sheet(L, [...H, ...Z], vis);
  }
  if (z >= .45) for (const h of route.half) { if (sim && (h.b * STEP < lo() || h.a * STEP > hi())) continue; if (q0 && h.b * STEP > sim.s) { const n = Math.floor(sim.s / STEP) - h.a; if (n > 2) softRed(h.p.slice(0, n), h.w / 2, h.j ? 0 : 18, 8); } else { let p = h.p, fs = h.j ? 0 : 20, fe = h.jn ? 0 : 20; if (sim) { const i = Math.max(0, Math.floor((lo()) / STEP) - h.a), k = Math.floor((hi()) / STEP) - h.a; if (i > 0) fs = 0; if (k < p.length) fe = 40; p = p.slice(i, k + 1); } if (p.length > 1) softRed(p, h.w / 2, fs, fe); } }
}
// rounded street corners: fill the notch between two neighbouring arms of a junction with a curve
const corner = new Map();
// the arms of a junction, in order around it
const turnOf = n => (arms.get(n) || []).map(([e, k]) => { const o = at(e, k, 0), q = at(e, k, Math.min(9, e.L * .7)); return [e, k, Math.atan2(q.y - o.y, q.x - o.x)]; }).sort((a, b) => a[2] - b[2]);
// small closed gaps between the roads of one junction are asphalt too
function voids(n) {
  const out = []; for (const [e0, k0] of arms.get(n) || []) {
    if (e0.L > 34) continue; let e = e0, k = k0, len = 0, i = 0, ok = false; const pts = [], es = [];
    for (; i < 9; i++) { if (e.L > 34 || (len += e.L) > 110) break; const q = k ? [...e.p].reverse() : e.p; for (let j = 0; j < q.length - 1; j++) pts.push(q[j]); es.push(e); const m = k ? e.a : e.b, S = turnOf(m), j = S.findIndex(a => a[0] === e && a[1] === 1 - k); if (j < 0) break; const t = S[(j + S.length - 1) % S.length]; e = t[0]; k = t[1]; if (e === e0 && k === k0) { ok = m === n; break; } if (m === n) break; }
    if (!ok || pts.length < 3 || new Set(es).size < es.length) continue; let A = 0; pts.forEach((a, j) => { const b = pts[(j + 1) % pts.length]; A += a[0] * b[1] - b[0] * a[1]; }); if (A < 8) continue;
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x1 = Math.max(...xs), y1 = Math.max(...ys); let open = 0;
    for (let x = Math.min(...xs) + 1; x < x1 && open < 3.5; x += 2) for (let y = Math.min(...ys) + 1; y < y1; y += 2) { let inn = false, d = 1e9; pts.forEach((a, j) => { const b = pts[(j + 1) % pts.length]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; }); if (!inn) continue; for (const f of es) for (let j = 1; j < f.p.length; j++) { const u = f.p[j - 1], v = f.p[j], X = v[0] - u[0], Y = v[1] - u[1], t = Math.max(0, Math.min(1, ((x - u[0]) * X + (y - u[1]) * Y) / (X * X + Y * Y || 1))); d = Math.min(d, hyp(x - u[0] - t * X, y - u[1] - t * Y) - f.w / 2); } open = Math.max(open, d); }
    if (open < 3.5) out.push(pts);
  } return out;
}
function corners(n) {
  const A = arms.get(n) || []; if (A.length < 2) return null; const P = new Path2D(), Q = new Path2D(), T = []; let c = 0, any = false, X, Y;
  const D = A.map(([e, k]) => { const o = at(e, k, 0), q = at(e, k, Math.min(9, e.L * .7)), l = hyp(q.x - o.x, q.y - o.y) || 1; X = o.x; Y = o.y; c = Math.max(c, e.c < 7 ? e.c : 0); return { e, k, x: (q.x - o.x) / l, y: (q.y - o.y) / l, h: e.w / 2, L: e.L, t: Math.atan2(q.y - o.y, q.x - o.x) }; }).sort((a, b) => a.t - b.t);
  // both kerbs follow the real bend of their street; where they meet, a smooth curve
  const kerb = (u, s) => { const o = []; let e = u.e, k = u.k, h = u.h, left = 46; for (let hop = 0; hop < 5; hop++) { const T = Math.min(e.L, left); for (let t = hop ? 1 : 0; ; t = Math.min(T, t + 1)) { const c = at(e, k, Math.min(t, T)); o.push([c.x - c.dy * h * s, c.y + c.dx * h * s, c.x, c.y]); if (t >= T) break; } left -= T; if (left < 1) break;
    // the same street goes on in another piece, with nothing joining on this side
    const N = k ? e.a : e.b, z = at(e, k, e.L); let nx = null, free = N !== n; for (const [f, m] of arms.get(N) || []) { if (f === e && m !== k) continue; const v = at(f, m, 0), dot = v.dx * z.dx + v.dy * z.dy, side = (z.dx * v.dy - z.dy * v.dx) * s; if (dot > .85 && !nx && !f.ring) nx = [f, m]; else if (side > -.1) free = false; } if (!nx || !free) break; e = nx[0]; k = nx[1]; h = Math.min(h + 1, e.w / 2); } return o; };
  D.forEach((u, i) => { const v = D[(i + 1) % D.length]; let a = v.t - u.t; if (a <= 0) a += 2 * PI; if (u === v || a < .1 || a > 2.75) return; const U = kerb(u, 1), V = kerb(v, -1); let I = null, best = 1e9;
    for (let m = 1; m < U.length; m++) for (let k = 1; k < V.length && m + k < best; k++) { const p = U[m - 1], q = U[m], r = V[k - 1], s = V[k], ax = q[0] - p[0], ay = q[1] - p[1], bx = s[0] - r[0], by = s[1] - r[1], d = ax * by - ay * bx; if (Math.abs(d) < 1e-6) continue; const f = ((r[0] - p[0]) * by - (r[1] - p[1]) * bx) / d, h = ((r[0] - p[0]) * ay - (r[1] - p[1]) * ax) / d; if (f < 0 || f > 1 || h < 0 || h > 1) continue; best = m + k; I = [m, k, p[0] + ax * f, p[1] + ay * f]; }
    if (!I) return; const R = a < .5 ? 5 : Math.round(Math.max(6, Math.min(22, (u.e.c > 5 || v.e.c > 5 ? 5 : 6.4) / Math.tan(a / 2)))), m = Math.min(U.length - 1, I[0] + R), k = Math.min(V.length - 1, I[1] + R), b = U[m], e = V[k]; any = true;
    T.push([...[0, .17, .33, .5, .67, .83, 1].map(t => [b[0] * (1 - t) * (1 - t) + 2 * I[2] * t * (1 - t) + e[0] * t * t, b[1] * (1 - t) * (1 - t) + 2 * I[3] * t * (1 - t) + e[1] * t * t]), ...V.slice(0, k + 1).reverse().map(q => [q[2], q[3]]), ...U.slice(1, m + 1).map(q => [q[2], q[3]])]); P.moveTo(b[0], b[1]); P.quadraticCurveTo(I[2], I[3], e[0], e[1]); for (let j = k; j >= 0; j--) P.lineTo(V[j][2], V[j][3]); for (let j = 0; j <= m; j++) P.lineTo(U[j][2], U[j][3]); P.closePath(); Q.moveTo(b[0], b[1]); Q.quadraticCurveTo(I[2], I[3], e[0], e[1]); });
  for (const f of voids(n)) { T.push(f); f.forEach((q, i) => i ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); any = true; }
  // a wide road that goes on narrower: ease its edges in, no step
  const T2 = T; if (A.length < 4) for (const u of D) for (const v of D) { const d = u.h - v.h; if (u === v || d < .6 || u.e.ring || v.e.ring || v.e.link && !u.e.link || u.x * v.x + u.y * v.y > -.9) continue; const T = Math.min(v.L * .9, Math.max(16, d * 8)); if (T < 12) continue; const l = [], z = []; for (let i = 0; i <= 10; i++) { const f = i / 10, c = at(v.e, v.k, T * f), h = v.h + d * (1 - f * f * (3 - 2 * f)); l.push([c.x - c.dy * h, c.y + c.dx * h]); z.push([c.x + c.dy * h, c.y - c.dx * h]); } any = true; T2.push([...l, ...[...z].reverse()]); for (const [K, pts] of [[Q, l], [Q, z], [P, [...l, ...z.reverse()]]]) { pts.forEach((q, i) => i ? K.lineTo(q[0], q[1]) : K.moveTo(q[0], q[1])); } P.closePath(); }
  return any ? { P, Q, T, big: c < 3 } : null;
}
function paint() {
  if (!META) return;
  vw = cv.clientWidth; vh = cv.clientHeight; if (me1) meDot(); const t0 = performance.now(), D = devicePixelRatio || 1, moving = !sim && t0 - painted < 90; painted = t0;
  // every dot of the screen is used; only while the finger moves the map it is drawn a little lighter, then sharp again
  const dpr = Math.min(D, Math.sqrt(14e6 / (vw * vh)), sim ? sim.f < 1 ? Math.min(2, sharp) : sharp : moving ? 2 : 3); clearTimeout(crisp); if (moving && D > 2) crisp = setTimeout(() => { painted = 0; draw(); }, 140);
  if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(vh * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
  if (!eyeWant()) { if (eye.vis) { eye.vis = false; eye.t0 = 0; document.body.classList.remove('eye'); } }
  else try {
    eyeStart(); if (!eye.dead) { const now = performance.now(), dt = Math.min(.1, (now - (eye.t0 || now)) / 1000); eye.t0 = now; eyePaint(dt); eye.vis = true; document.body.classList.add('eye'); const L = [], seen = new Set(), k = v => Math.floor(v / CELL); for (let i = k(cam.x - 180); i <= k(cam.x + 180); i++) for (let j = k(cam.y - 180); j <= k(cam.y + 180); j++) for (const id of grid.get(i + ',' + j) || []) if (!seen.has(id)) { seen.add(id); const e = E[id], b = e.bb; if (b[0] < cam.x + 180 && b[2] > cam.x - 180 && b[1] < cam.y + 180 && b[3] > cam.y - 180) L.push(e); } upright(L, cam.z); return; }
  } catch (e) { console.error(e); eye.dead = true; eye.vis = false; document.body.classList.remove('eye'); }
  const z = cam.z, BIG = z > 1.2 ? C.road : z > .7 ? mix(C.big, C.road, (z - .7) / .5) : C.big;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = C.land; g.fillRect(0, 0, vw, vh);
  const cs = [wor(0, 0), wor(vw, 0), wor(0, vh), wor(vw, vh)], x0 = Math.min(...cs.map(c => c[0])), x1 = Math.max(...cs.map(c => c[0])), y0 = Math.min(...cs.map(c => c[1])), y1 = Math.max(...cs.map(c => c[1]));
  const vis = b => b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0;
  g.save(); g.translate(cx0(), cy0()); g.rotate(-cam.r); g.scale(z, -z); g.translate(-cam.x, -cam.y); g.lineCap = g.lineJoin = 'round';
  const TV = z > .03 ? tiles.filter(t => t.x < x1 && t.x + t.s > x0 && t.y < y1 && t.y + t.s > y0) : [], VT = TV.filter(t => t.on), now = performance.now(); if (z > .03) { let n = 0; for (const t of TV) { t.used = now; if (whole && !t.on && (t.S.pr || t.S === midS()) && n++ < 10) need(t).catch(() => { }); if (z > .22 && t.on) dress(t); } }
  const tx = Math.max(0, Math.min(1, (z - .35) / .5)); if (tx && !grain.w) grain();
  g.fillStyle = C.sea; g.fillRect(x0 - 9, y0 - 9, x1 - x0 + 18, y1 - y0 + 18); g.fillStyle = C.land; for (const w of over.land) if (vis(w.b)) g.fill(w.P, 'evenodd');
  for (const t of VT) g.fillRect(t.x - .5, t.y - .5, t.s + 1, t.s + 1);
  // green areas fade into the ground: all soft rims first, then the areas themselves
  if (z > .3) { g.lineJoin = 'round'; for (const [wd0, a] of [14, 11.5, 9, 6.5, 4, 2].map((w, i) => [w / z, .09 + i * .035])) { g.globalAlpha = a; g.lineWidth = wd0; for (const t of VT) for (const w of t.g) if (w.k < 2 && vis(w.b) && (w.b[2] - w.b[0]) * z > 14) { g.strokeStyle = C.green[w.k]; g.stroke(w.P); } } g.globalAlpha = 1; }
  for (const t of VT) for (const w of t.g) if (vis(w.b) && (w.b[2] - w.b[0]) * z > 3) { g.fillStyle = C.green[w.k]; g.fill(w.P, 'evenodd'); if (tx && (w.k < 2 || w.k === 3)) { g.globalAlpha = tx; g.fillStyle = w.k === 1 ? grain.w : grain.p; g.fill(w.P, 'evenodd'); g.globalAlpha = 1; } }
  if (z > .5) { g.strokeStyle = g.fillStyle = C.lawn; g.lineJoin = 'round'; const la = Math.min(1, (z - .5) / .4); for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) { const c = blds.get(i + ',' + j); if (!c) continue; if (!c.lawn) { c.lawn = new Path2D(); for (const b of c) { if (b.r === undefined) look(b); if (b.small) { b.p0.forEach((q, n) => n ? c.lawn.lineTo(q[0], q[1]) : c.lawn.moveTo(q[0], q[1])); c.lawn.closePath(); } } } const f = la * (calm ? 1 : Math.min(1, (now - (c.born || 0)) / 700)); for (const [w, a] of sim ? [[31 + 4 / z, .4], [31, 1]] : [[31 + 9 / z, .2], [31 + 6 / z, .3], [31 + 3 / z, .4], [31, 1]]) { g.globalAlpha = a * f; g.lineWidth = w; g.stroke(c.lawn); } } g.globalAlpha = 1; }
  g.fillStyle = C.sea; if (z < .06) for (const w of over.lakes) if (vis(w.b)) g.fill(w.P, 'evenodd');
  if (z > .5) { g.strokeStyle = C.shore; for (const [q, a] of [12, 9.5, 7, 4.5, 2].map((w, i) => [w / z, .1 + i * .05])) { g.globalAlpha = a; g.lineWidth = q; for (const t of VT) for (const w of t.w) if (vis(w.b)) g.stroke(w.P); } g.globalAlpha = 1; }
  for (const t of VT) for (const w of t.w) if (vis(w.b) && (w.b[2] - w.b[0]) * z > 2) { g.fillStyle = C.sea; g.fill(w.P, 'evenodd'); if (tx) { g.globalAlpha = tx; g.fillStyle = grain.s; g.fill(w.P, 'evenodd'); g.globalAlpha = 1; } }
  const maxC = z < .035 ? 3 : z < .07 ? 4 : z < .2 ? 6 : 7, list = [], seen = new Set();
  // until the network is here (and while it fades in) the first picture stands in for it
  const hk = whole ? Math.max(0, 1 - (now - (over.home.t || -1e9)) / 500) : 1; if (hk && z >= .012 && !sim) { g.globalAlpha = hk; for (const [c, o] of over.home) if (c < 3 || z > .02) { g.strokeStyle = c < 3 ? C.bigLow : C.low; g.lineWidth = Math.max([3.4, 3, 2.6, 2.2, 1.6][c] / z, W[c]); g.stroke(o.P); } if (!whole && Math.abs(cam.x) + Math.abs(cam.y) > 3e4) { g.strokeStyle = C.low; g.lineWidth = 1.6 / z; for (const o of over.mid) if (vis(o.b)) g.stroke(o.P); g.strokeStyle = C.bigLow; g.lineWidth = 3 / z; for (const o of over.big) if (vis(o.b)) g.stroke(o.P); } g.globalAlpha = 1; if (whole) draw(); }
  if (z < .012) { const k = Math.min(1, .35 + z * 90); g.strokeStyle = C.low; g.lineWidth = 1.5 * k / z; if (z > .0012) for (const o of over.mid) if (vis(o.b)) g.stroke(o.P); g.strokeStyle = C.bigLow; g.lineWidth = 2.8 * k / z; for (const o of over.big) if (vis(o.b)) g.stroke(o.P); }
  else if (z < .05) { if (whole && !sim) { const S = midS(); if (!S.pr) openS(S).catch(() => { }); } for (const e of mainE) if (e.c <= maxC && vis(e.bb)) list.push(e); }
  else for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) for (const id of grid.get(i + ',' + j) || []) if (!seen.has(id)) { seen.add(id); if (E[id].c <= maxC && vis(E[id].bb)) list.push(E[id]); }
  const by = [[], [], [], [], [], [], [], []]; for (const e of list) by[e.c].push(e);
  const minPx = [3.4, 3, 2.6, 2.2, 1.6, 1, .8, .6], wd = (e, c) => Math.max(minPx[c] / z, e ? e.w || (e.one ? .62 : 1) * W[c] : W[c]);
  const bw = by.map(l => { const m = new Map(); for (const e of l) { const k = Math.round((e.w || W[e.c]) * 10), o = m.get(k); o ? o.push(e) : m.set(k, [e]); } return [...m.values()]; });
  if (z >= .3) bores(list, z, wd);
  if (z >= .3) for (let c = 7; c >= 0; c--) for (const o of bw[c]) { g.beginPath(); for (const e of o) for (const q of e.q || [e.p]) trace(q, z < .3); g.strokeStyle = C.edge; g.lineWidth = wd(o[0], c) + 2 / z; g.stroke(); }
  if (z > 1.2) { const did = new Set(), T = []; for (const e of list) if (!e.tun) for (const n of [e.a, e.b]) if (!did.has(n)) { did.add(n); let o = corner.get(n); if (o === undefined) corner.set(n, o = corners(n)); if (o) T.push(o); } g.strokeStyle = C.edge; g.lineWidth = 2 / z; for (const o of T) g.stroke(o.Q); for (const o of T) { g.fillStyle = o.big ? BIG : C.road; g.fill(o.P); } }
  for (let c = 7; c >= 0; c--) for (const o of bw[c]) { g.beginPath(); for (const e of o) for (const q of e.q || [e.p]) trace(q, z < .3); g.strokeStyle = z < .3 ? (c < 3 ? C.bigLow : C.low) : c < 3 ? BIG : C.road; g.lineWidth = wd(o[0], c); g.stroke(); }
  if (route) reds(z, vis, wd);
  if (z > .05) for (const t of VT) for (const r of t.r) if (vis(r.b)) { g.strokeStyle = r.lr ? C.lr : C.rail; g.lineWidth = Math.max(1.2 / z, .8); g.setLineDash(r.lr ? [] : [6 / z, 4 / z]); g.stroke(r.P); g.setLineDash([]); }
  lanelines(list, z);
  if (z > .26) city(z, x0, y0, x1, y1);
  // route: my line on the left, oncoming half tinted red
  if (!sim) for (const o of alts) if (o !== route) { g.beginPath(); trace(o.pts.map(p => [p.x, p.y]), 1); g.lineCap = 'round'; g.strokeStyle = mix(C.alt, '#000000', C.light ? .22 : .4); g.lineWidth = 7 / z; g.stroke(); g.strokeStyle = C.alt; g.lineWidth = 5 / z; g.stroke(); }
  if (route) {
    // while a question is open, show the route only up to the car so the colours don't give the answer away
    let S = route.pts; if (sim && sim.ask) { const n = route.cu.findIndex(c => c >= sim.s); S = [...S.slice(0, Math.max(1, n)), onRoute(sim.s)]; }
    if (sim && sim.f >= 1) { const a = Math.max(0, route.cu.findIndex(c => c > lo()) - 1); let b = route.cu.findIndex(c => c > hi()); if (b < 0) b = 1e9; S = S.slice(Math.min(a, S.length - 2), b + 1); }
    if (z < .45 || !route.lane) { g.beginPath(); trace(S.map(p => [p.x, p.y]), 1); g.setLineDash([route.L * grow + 1, route.L * 2]); g.strokeStyle = C.me; g.globalAlpha = .2; g.lineWidth = 16 / z; g.stroke(); g.globalAlpha = 1; g.strokeStyle = C.meD; g.lineWidth = 8.6 / z; g.stroke(); g.strokeStyle = C.me; g.lineWidth = 6 / z; g.stroke(); g.setLineDash([]); }
    else {
      const N = route.lane.length, a = sim && sim.f >= 1 ? Math.max(0, Math.floor(lo() / STEP)) : 0, b = sim && sim.ask ? Math.floor(sim.s / STEP) : sim && sim.f >= 1 ? Math.min(N - 1, Math.ceil(hi() / STEP)) : Math.floor((N - 1) * grow);
      g.beginPath(); let on = false; for (let i = a; i <= b; i++) { const p = route.lane[i], v = p[0] > x0 - 9 && p[0] < x1 + 9 && p[1] > y0 - 9 && p[1] < y1 + 9; if (v && !(route.und[i] === 2 || route.tun[i])) { if (on) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); on = true; } else on = false; } if (sim && sim.ask) { const p = lane(sim.s); g.lineTo(p[0], p[1]); }
      g.lineCap = 'round'; g.strokeStyle = C.me; g.globalAlpha = .045; for (let i = 5; i; i--) { g.lineWidth = Math.max(1.6, 5 / z) + i * Math.max(.55, 1.6 / z); g.stroke(); } g.globalAlpha = 1; g.lineWidth = Math.max(1.6, 5 / z); g.stroke();
    }
  }
  if (z >= .3) lift(list, z, wd, vis);
  // direction arrows: every two-way street gets one on each left side
  if (z > .7 && !sim) {
    g.beginPath(); const gap = Math.max(26, 70 / z), k = Math.min(1.7, 7 / z);
    for (const e of list) { if (!e.f && !e.k || z > 1.7 && e.many) continue; const n = Math.max(1, Math.round(e.L / gap)); if (e.L < 9) continue; for (let i = 0; i < n; i++) { const q = at(e, 0, e.L * (i + .5) / n), o = e.one ? 0 : e.w / 4; const D = e.one || !e.k || !e.f ? 0 : Math.min(gap * .25, e.L / n * .25), kk = k * .72; if (e.f) chev(q.x - q.dy * o + q.dx * D, q.y + q.dx * o + q.dy * D, q.dx, q.dy, kk); if (e.k) chev(q.x + q.dy * o - q.dx * D, q.y - q.dx * o - q.dy * D, -q.dx, -q.dy, kk); } }
    g.strokeStyle = C.halo; g.lineWidth = 1.1; g.lineCap = 'round'; g.stroke(); g.strokeStyle = C.arrow; g.lineWidth = .55; g.stroke();
  }
  if (sim) cars(C);
  g.restore();
  upright(list, z);
}
// in the windscreen view a no-entry sign only stands beside my line, never on it, and only when it is near
const offMine = (q, x) => { const d = hyp(q.x - eye.x, q.y - eye.y); if (d > 75) return false; for (let s = sim.s + Math.max(2, d - 30); s < sim.s + d + 30; s += 4) { const l = lane(Math.min(route.L, s)), a = prj(l[0], l[1]); if (a[2] && Math.abs(a[0] - x) < 24) return false; } return true; };
function upright(list, z) {
  const w = innerWidth, h = innerHeight, dpr = Math.min(3, devicePixelRatio || 1); g = O;
  if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  if (sim && sim.dark > 0) { g.globalAlpha = 1; } if (!(sim && sim.dark > .4)) labels(C, list, z, w, h); else fades.clear();
  if (sim) for (const q of route.no) if (q.s > sim.s - 5 && q.s < sim.s + 170 && !(sim.ask && q.s > sim.s - 5)) { const [x, y, k] = prj(q.x, q.y, 1.9), R = 13 * Math.min(1.2, k); if (y < 60 || y > h || eye.vis && !offMine(q, x)) continue; g.globalAlpha = Math.min(1, Math.max(0, (k - .4) * 5)); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#e5382b'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - R * .6, y - R * .18, R * 1.2, R * .36, 1.5); g.fill(); g.globalAlpha = 1; }
  if (sim && !sim.ask) { const m = nextM(), w = sim.show; if (m.how && (w || sim.big)) { const on = w ? w.n : sim.s >= m.at[2] - 3 ? 2 : sim.s >= Math.min(m.at[1], m.s) - 4 ? 1 : 0; m.at.forEach((s, i) => { const p = lane(s), [x, y, k] = prj(p[0], p[1]); if (k < .45 || y < 90) return; const a = i === on, R = (a ? 19 : 14) * (w ? 1 : Math.min(1.1, k)); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = a ? C.me : '#fff'; g.strokeStyle = '#17211f'; g.lineWidth = 5; g.stroke(); g.fill(); g.fillStyle = '#17211f'; g.font = `800 ${Math.round(R * 1.15)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y + 1); }); } }
  if (route && !sim) { const p = route.pts[0], [x, y] = prj(p.x, p.y); for (const [R, c, d] of [[13, '#00000014', 1.5], [11.6, '#0000002e', 1.5], [10, '#fff', 0], [6.4, C.light ? C.me : '#2b7bf3', 0]]) { g.beginPath(); g.arc(x, y + d, R, 0, 7); g.fillStyle = c; g.fill(); } }
  const D = $('dest'); if (route && grow > .85) { const p = route.pts[route.pts.length - 1], [x, y, k] = prj(p.x, p.y), on = k > .38 && y > -30 && y < h + 60; D.hidden = !on; if (on) { D.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(sim ? Math.min(1.25, k + .15) : 1).toFixed(3)})`; D.style.setProperty('--sq', sim ? Math.cos(sim.tilt * PI / 180).toFixed(2) : 1); } } else D.hidden = true;
  if (sim && sim.ask && sim.ask.pts) askAt().forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, 18, 0, 7); g.fillStyle = sim.ask.ok && i === sim.ask.right ? C.me : sim.ask.bad === i ? C.opp : '#fff'; g.strokeStyle = '#17211f'; g.lineWidth = 6; g.stroke(); g.fill(); g.fillStyle = '#17211f'; g.font = '700 19px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AB'[i], x, y + 1); });
  g = G;
}
// colour and glyph per kind of place
const KIND = [['#f28b30', 'M4.500 5v3.500a3 3 0 0 0 6 0V5M7.500 11.500V19M16.800 5.600a.9 1.900 0 1 0 .01 0zM16.800 11V19'], ['#a87350', 'M6 9h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 10h1.500a2 2 0 0 1 0 4.500H16M9 4.500v2M13 4.500v2'], ['#3f8cff', 'M6 9h12l.8 10H5.200zM9 9a3 3 0 0 1 6 0'], ['#3f8cff', 'M4 6h2.500l2 9h8l1.800-6.500H7.500M9.500 18.500v.01M15.500 18.500v.01'], ['#5d739c', 'M6 19V6h7v13M5 19h9M8.500 9h2M13 12h2v4a1.500 1.500 0 0 0 3 0V9l-2.500-2.500'], ['#ee4f4a', 'M12 6v12M6 12h12'], ['#6f7df0', 'M5 7v11M5 15h14v3M19 15v-2a3 3 0 0 0-3-3H9v5'], ['#e59a1c', 'M12 5l2 4.500 5 .5-3.800 3.200 1.200 4.800-4.400-2.600L7.600 18l1.200-4.800L5 10l5-.5z'], ['#a07a55', 'M3.500 10 12 6l8.500 4-8.500 4zM7 12v4c3 2 7 2 10 0v-4'], ['#35a058', 'M12 19v-5M12 14c-4 0-5.500-2.500-5-5 1-3 3-4.500 5-4.500s4 1.500 5 4.500c.5 2.500-1 5-5 5z'], ['#3a6fe0', 'M9 19V6h4a4 4 0 0 1 0 8H9'], ['#3a9c8c', 'M5 10h14M6 10l6-4 6 4M7.500 10v6M12 10v6M16.500 10v6M5 18h14'], ['#2b9fc4', 'M7 5h10v10H7zM7 10h10M9 15l-2 4M15 15l2 4M9.500 12.800v.01M14.500 12.800v.01'], ['#6b7c93', 'M12 4.500l6 2.500v4.500c0 3.500-2.500 6-6 7.500-3.500-1.500-6-4-6-7.500V7z'], ['#6b7c93', 'M5 16v-4l2-5h10l2 5v4zM5 12h14M8 16v2M16 16v2'], ['#6b7c93', 'M7 20V5h10v15M5 20h14M10 8.500v.01M14 8.500v.01M10 12v.01M14 12v.01M12 20v-4'], ['#7cc8f0', ''], ['#b9773a', 'M5 13c0-4 3-7 7-7s7 3 7 7c0 2-1 3-2.500 3h-9C6 16 5 15 5 13zM9.500 8.500l1.500 3M13.500 8.500l1.500 3'], ['#b5652e', 'M7 5h10l-1 6a4 4 0 0 1-8 0zM12 15v4M9 19h6'], ['#c5628a', 'M8 8.500a2 2 0 1 0-.01 0zM8 19.500a2 2 0 1 0-.01 0zM9.500 8l8.500 9M9.500 16 18 7'], ['#5d739c', 'M18 7.500a4 4 0 0 1-5.500 4.700L7.500 17.500a1.500 1.500 0 0 1-2-2l5.300-5A4 4 0 0 1 15.500 5L13.500 7.500l2 2z'], ['#8a6f4d', 'M7 7.500l3-2.500h5l2.500 3H14l-3 0zM12 8.500V19'], ['#2f9a63', 'M15.500 8c-1-1.200-2.200-1.500-3.500-1.500-2 0-3.300 1-3.300 2.600 0 3.600 6.800 1.900 6.800 5.500 0 1.700-1.500 2.700-3.500 2.700-1.500 0-2.800-.5-3.700-1.700M12 4.500v15'], ['#2fa56b', 'M12 6v12M6 12h12'], ['#a5713f', 'M8 12c-1.200-.6-2-2-1.500-3M16 12c1.200-.6 2-2 1.500-3M10 8c-.6-.8-.6-2 0-2.800M14 8c.6-.8.6-2 0-2.800M12 11.500c-2.500 0-4 2.500-4 4.500 0 2.500 2.500 1.500 4 1.500s4 1 4-1.500c0-2-1.500-4.500-4-4.500z'], ['#4d7fd9', 'M5 9.500v5M8 7.500v9M16 7.500v9M19 9.500v5M8 12h8'], ['#d8433c', 'M5 7.500h14v9.500H5zM5 8l7 5.500L19 8'], ['#7d88a3', 'M12 4v5M10 6h4M7 19v-7l5-3.500 5 3.500v7zM12 19v-3.500'], ['#e0709a', 'M8.500 11.500 12 19l3.500-7.500zM8 11a4 4 0 1 1 8 0'], ['#3fa7c4', 'M8 5.500c1.500 0 2.500.8 4 .8s2.500-.8 4-.8c2 0 3 1.800 2.500 4.500-.7 3.500-1.500 8.500-3 8.500S14 14 12 14s-2 4.500-3.500 4.500-2.300-5-3-8.500C5 7.300 6 5.500 8 5.500z'], ['#7487a8', 'M5 9h14v9H5zM9.500 9V6.500h5V9M5 13h14']].map(([c, d]) => ({ c, P: new Path2D(d) }));
let shown = [], stamp0 = 0, lastL = 0; const fades = new Map();
// every name has its own softness: it comes in slowly, stays where it is, and melts away when there is no room
function keepName(key, fn, o) { let f = fades.get(key); if (!f) fades.set(key, f = { a: calm ? 1 : 0 }); f.on = stamp0; f.fn = fn; f.o = o; return f; }
const gone = new Map(), fresh = key => !sim || had(key) || !fades.has(key) && !(performance.now() - gone.get(key) < 7000);
const had = key => { const f = fades.get(key); return f && f.on === stamp0 - 1; };
function melted() {
  const now = performance.now(), dt = Math.min(60, now - lastL); lastL = now; let busy = false;
  for (const [k, f] of fades) { const on = f.on === stamp0, to = sim ? on ? 650 : 520 : on ? 260 : 200; f.a = calm ? +on : Math.max(0, Math.min(1, f.a + (on ? dt : -dt) / to)); if (f.a <= 0 && !on) { fades.delete(k); gone.set(k, now); if (gone.size > 600) gone.clear(); continue; } if (f.a < 1 || !on) busy = true; }
  for (const p of [0, 1]) for (const f of fades.values()) if ((f.on === stamp0) === !!p) { const a = f.a * f.a * (3 - 2 * f.a); g.save(); f.fn(a); g.restore(); }
  if (busy && !sim) draw();
}
function labels(C, list, z, w, h) {
  g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; shown = []; stamp0++;
  const used = sim ? [[w / 2, h * .62, 30, 40]] : [], free = (x, y, hw, hh) => !used.some(u => Math.abs(u[0] - x) < u[2] + hw && Math.abs(u[1] - y) < u[3] + hh);
  if (!sim) { const b = $('att').getBoundingClientRect(); used.push([b.x + b.width / 2, b.y + b.height / 2, b.width / 2, b.height / 2]); for (const id of ['zoom', 'sheet']) { const q = $(id).getBoundingClientRect(); used.push([q.x + q.width / 2, q.y + q.height / 2, q.width / 2 + 2, q.height / 2]); } } else for (const id of ['ctl', 'ban', 'lim']) { const q = $(id).getBoundingClientRect(); if (q.width) used.push([q.x + q.width / 2, q.y + q.height / 2, q.width / 2 + 2, q.height / 2]); }
  if (route) { const p = route.pts[route.pts.length - 1], [x, y] = prj(p.x, p.y); used.push([x, y - 16, 22, 30]); if (!sim) { const q = route.pts[0], [a, b] = prj(q.x, q.y); used.push([a, b, 13, 13]); } }
  if (sim && sim.ask && sim.ask.pts) for (const [x, y] of askAt()) { used.push([x, y, 24, 24]); }
  if (sim && !sim.ask) for (const q of route.no) if (q.s > sim.s - 5 && q.s < sim.s + 170) { const [x, y] = prj(q.x, q.y); used.push([x, y, 15, 15]); }
  if (sim) { const t = $('ban').offsetTop + $('ban').offsetHeight; used.push([64, t + 60, 66, 60]); }
  if (sim && !sim.ask) for (let t = -45; t < 130; t += 9) { const [x, y, k] = prj(...lane(Math.min(route.L, sim.s + t))); used.push([x, y, 13 * k, 12 * k]); }
  // where: gives the place on the screen now, so a name that is leaving keeps moving with the map
  const put = (key, t, x, y, a, f, tw, col, where) => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), m = had(key) ? 0 : sim ? 7 : 2, hw = (tw * c + 16 * s) / 2 + 3, hh = (tw * s + 16 * c) / 2 + 2; if (!fresh(key) || x - (a ? 0 : hw) < 2 || y < 0 || x + (a ? 0 : hw) > w - 2 || y > h || !free(x, y, hw + m, hh + m)) return false; used.push([x, y, hw, hh]);
    keepName(key, q => { const p = where(); if (!p) return; g.translate(p[0], p[1]); g.rotate(p[2] || 0); g.font = f; g.strokeStyle = C.halo; g.globalAlpha = .82 * q * (p[3] === undefined ? 1 : p[3]); g.lineWidth = 3; g.strokeText(t, 0, 0); g.globalAlpha = q * (p[3] === undefined ? 1 : p[3]); g.fillStyle = col; g.fillText(t, 0, 0); }); return true; };
  const haze = k => sim ? Math.max(0, Math.min(1, (k - .46) / .16)) : 1;
  // keep room for the well-known places, so suburb names step aside for them
  const kept = []; if (shops && !sim && z < .06 && z > .006) for (const o of shops.top) { if (o.v < 20) break; const [x, y] = prj(o.x, o.y); if (free(x, y, 12, 12)) { const u = [x, y, 12, 12]; used.push(u); kept.push(u); } }
  if (!sim && z < 1.6) { const f = '600 14px ' + FONT; g.font = f; let n = 0; const S = z < .0065 ? META.cities : z < .02 ? siteTop : sites; for (const s of S) { const [x, y] = prj(s.x, s.y); if (x < 0 || y < 0 || x > w || y > h) continue; const tw = s.tw || (s.tw = g.measureText(s.n).width); for (const [ox, oy] of z < .06 ? [...(s.at && had(s) ? [s.at] : []), [0, 0], [0, 17], [0, -17], [-tw / 2 - 17, 0], [tw / 2 + 17, 0]] : [[0, 0]]) if (put(s, s.n, x + ox, y + oy, 0, f, tw, C.ink, () => { const p = prj(s.x, s.y); return [p[0] + ox, p[1] + oy]; })) { s.at = [ox, oy]; n++; break; } if (n > 28) break; } }
  for (const u of kept) used.splice(used.indexOf(u), 1);
  if (z > .1) {
    const f = '500 13px ' + FONT, cnt = {}; g.font = f;
    for (const e of [...list].sort((a, b) => (had('s' + b.i) || had('r' + b.i)) - (had('s' + a.i) || had('r' + a.i)) || a.c - b.c || b.L - a.L)) {
      if (!e.n || sim && route.ids.has(e.i) || (cnt[e.n] || 0) > (z > .7 ? 3 : 1)) continue; const tw = g.measureText(names[e.n]).width; if (e.L * z < tw * .8) continue;
      const q = at(e, 0, e.L / 2), [x, y, k] = prj(q.x, q.y); if (sim && (k < .5 || y < 110)) continue; const [x2, y2] = prj(q.x + q.dx * 4, q.y + q.dy * 4); let a = Math.atan2(y2 - y, x2 - x), fl = 0; if (a > PI / 2) a -= PI, fl = 1; if (a < -PI / 2) a += PI, fl = 1;
      if (put((fl ? 'r' : 's') + e.i, names[e.n], x, y, a, f, tw, C.ink, () => { const [x, y, k] = prj(q.x, q.y); if (sim && k < .4) return null; const [u, v] = prj(q.x + q.dx * 4, q.y + q.dy * 4); return [x, y, Math.atan2(v - y, u - x) + (fl ? PI : 0), haze(k)]; })) cnt[e.n] = (cnt[e.n] || 0) + 1;
    }
  }
  // no shop sign on the blue line or on the road I drive on
  if (sim && !sim.ask) for (let t = -40; t < 150; t += 8) { const q = onRoute(Math.min(route.L, sim.s + t)), [x, y, k] = prj(q.x, q.y); if (k > .3) used.push([x, y, Math.min(60, (q.w || 7) * z * k * .5), 11 * k]); }
  else if (route && z > .05) { let l = null; for (const p of route.pts) { const c = prj(p.x, p.y); if (l) { const d = hyp(c[0] - l[0], c[1] - l[1]), n = Math.min(60, Math.ceil(d / 9)); if (Math.max(c[0], l[0]) > 0 && Math.min(c[0], l[0]) < w && Math.max(c[1], l[1]) > 0 && Math.min(c[1], l[1]) < h) for (let i = 0; i < n; i++) used.push([l[0] + (c[0] - l[0]) * i / n, l[1] + (c[1] - l[1]) * i / n, 4, 4]); } l = c; } }
  // shops and places: the important ones first, the rest as you zoom in
  if (shops && z > .006) {
    const min = sim ? 0 : z < .06 ? 20 : z < .12 ? 10 : z < .22 ? 8 : z < .45 ? 5 : z < .8 ? 3 : z < 1.3 ? 1 : 0, f = '600 12.5px ' + FONT, max = sim ? 14 : z < .8 ? 90 : 220, C4 = z < .06 ? null : 1; let n = 0; g.font = f;
    const see = o => {
      if (n >= max || o.v < min) return; const [x, y, k] = prj(o.x, o.y, 3.4); if (x < 14 || x > w - 14 || y < (sim ? 100 : 10) || y > h - 10 || sim && k < (had(o) ? .46 : .5)) return;
      if (o.g === 16) { if (z > .1) put(o, o.n, x, y, 0, 'italic 500 13px ' + FONT, g.measureText(o.n).width, '#9ad8f7', () => { const p = prj(o.x, o.y); return p[2] ? [p[0], p[1], 0, haze(p[2])] : null; }) && n++; return; }
      if (!fresh(o)) return; const was = had(o), pad = sim && !was ? 4 : 0; if (!free(x, y, 6 + pad, 6 + pad)) return;
      const K = KIND[o.g], col = K.t || (K.t = {}), kl = C.light ? 'l' : 'd'; col[kl] = col[kl] || (C.light ? mix(K.c, '#101318', .42) : mix(K.c, '#ffffff', .52));
      if (!o.ls || o.ll !== lang) { const on = T(o.n), cut = t => t.length > 20 ? t.slice(0, 19).trim() + '…' : t; let a = on, b = ''; if (on.length > 15) { let m = -1, bd = 1e9; for (let i = 1; i < on.length; i++) if (on[i] === ' ' && Math.abs(i - on.length / 2) < bd) bd = Math.abs(i - on.length / 2), m = i; if (m > 0) a = on.slice(0, m), b = on.slice(m + 1); } o.ls = b ? [cut(a), cut(b)] : [cut(a)]; o.ll = lang; o.tw = Math.max(...o.ls.map(t => g.measureText(t).width)); }
      const L2 = o.ls, tw = o.tw, hh = L2.length * 7.5 + 1, icon = free(x, y, 12 + pad, 12 + pad); let at0 = null; if (sim && !icon) return;
      if (icon) for (const [dx, dy, al] of [...(was && o.at ? [o.at] : []), [17, 0, 'left'], [-17, 0, 'right'], [0, 14 + hh, 'center'], [0, -14 - hh, 'center']]) { const cx = x + dx + (al === 'left' ? tw / 2 : al === 'right' ? -tw / 2 : 0), cy = y + dy; if (cx - tw / 2 < 4 || cx + tw / 2 > w - 4 || cy - hh < 2 || cy + hh > h - 2 || !free(cx, cy, tw / 2 + 3 + pad, hh + pad / 2)) continue; at0 = [cx, cy, al, x + dx]; o.at = [dx, dy, al]; break; }
      n++; shown.push([x, y, o]);
      const dot = !icon || !at0 && o.v < 8 && !free(x, y, 17, 17), side0 = at0 ? o.at : null; used.push(dot ? [x, y, 7, 7] : [x, y, 13, 13]); if (at0) used.push([at0[0], at0[1], tw / 2 + 3, hh]);
      const f0 = keepName(o, q0 => {
        const [x, y, k] = prj(o.x, o.y, 3.4); if (!k) return; const q = q0 * haze(k), S = .6 + .4 * q0; if (q <= 0) return; g.translate(x, y); g.scale(S, S);
        // between a dot and a full sign it grows, it never jumps
        const R = 5 + 7 * f0.big; g.globalAlpha = q * .22; g.beginPath(); g.arc(0, 1.2, R + .6, 0, 7); g.fillStyle = '#000'; g.fill(); g.globalAlpha = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, R - 1.2, 0, 7); g.fillStyle = K.c; g.fill();
        if (f0.big > .3) { const m = .7 * R / 12; g.save(); g.globalAlpha = q * (f0.big - .3) / .7; g.scale(m, m); g.translate(-12, -12); g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke(K.P); g.restore(); }
        if (f0.side && f0.txt > 0) { const [dx, dy, al] = f0.side, a = q * f0.txt; g.font = f; g.textAlign = al; L2.forEach((t, i) => { const ty = dy + (i - (L2.length - 1) / 2) * 15; g.strokeStyle = C.halo; g.globalAlpha = .82 * a; g.lineWidth = 3; g.strokeText(t, dx, ty); g.globalAlpha = a; g.fillStyle = col[kl]; g.fillText(t, dx, ty); }); }
      }, o);
      const st = calm ? 1 : Math.min(60, performance.now() - lastL) / 220, go = (v, to) => v === undefined ? to : v < to ? Math.min(to, v + st) : Math.max(to, v - st); f0.big = go(f0.big, dot ? 0 : 1);
      if (side0 && (!f0.side || f0.side[2] === side0[2] && f0.side[1] === side0[1])) { f0.side = side0; f0.txt = go(f0.txt, 1); } else { f0.txt = go(f0.txt || 0, 0); if (!f0.txt) f0.side = side0; } if (!sim && (f0.big % 1 || f0.txt % 1)) draw();
    };
    if (!C4) shops.top.forEach(see);
    else { const cs = [wor(0, 0), wor(vw, 0), wor(0, vh), wor(vw, vh)], L = [], ax = Math.min(...cs.map(c => c[0])), bx = Math.max(...cs.map(c => c[0])), ay = Math.min(...cs.map(c => c[1])), by = Math.max(...cs.map(c => c[1])); for (let i = Math.floor(ax / CELL); i <= Math.floor(bx / CELL); i++) for (let j = Math.floor(ay / CELL); j <= Math.floor(by / CELL); j++) for (const o of shops.get(i + ',' + j) || []) if (o.v >= min) L.push(o); if (sim) { const p = onRoute(sim.s); for (const o of L) o.d = hyp(o.x - p.x, o.y - p.y); for (const o of L) o.d -= Math.min(o.v, 8) * 9 + (had(o) ? 90 : 0); L.sort((a, b) => a.d - b.d); } else { for (const o of L) o.d = o.v + (had(o) ? 1.5 : 0); L.sort((a, b) => b.d - a.d || a.i - b.i); } L.forEach(see); }
  }
  melted();
}
let shops = null;
function setShops(d, tile, S = tile.S) {
  const m = shops, sub = tile ? tilesIn(tile.x, tile.y, tile.x + tile.s, tile.y + tile.s) && S.sub.filter(s => s.x > tile.x - 9e3 && s.x < tile.x + tile.s + 9e3 && s.y > tile.y - 9e3 && s.y < tile.y + tile.s + 9e3) : null;
  d.forEach(([n, k, X, Y, v, si]) => {
    const x = X / 2 - OX, y = Y / 2 - OY, c = Math.floor(x / CELL) + ',' + Math.floor(y / CELL), q = m.get(c); if (q && q.some(o => o.n === n && Math.abs(o.x - x) < 2 && Math.abs(o.y - y) < 2)) return;
    const o = { n, g: k, x, y, v, i: m.n = (m.n || 0) + 1, t: 'objekt', k: norm(n) }; if (si !== undefined && si >= 0) o.sub = S.sub[si].n; else if (sub) { let bd = 1e12; for (const s of sub) { const q = (s.x - x) ** 2 + (s.y - y) ** 2; if (q < bd) bd = q, o.sub = s.n; } }
    q ? q.push(o) : m.set(c, [o]); if (v >= 20) m.top.push(o); if (k !== 16) idx.push(o);
  });
}

/* ---------- drive simulation ---------- */
function onRoute(s, R = route) {
  const c = R.cu, P = R.pts; s = Math.max(0, Math.min(R.L, s)); let lo = 1, hi = c.length - 1; while (lo < hi) { const m = lo + hi >> 1; c[m] < s ? lo = m + 1 : hi = m; }
  const p = P[lo - 1], q = P[lo], l = c[lo] - c[lo - 1] || 1, k = (s - c[lo - 1]) / l; return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, dx: (q.x - p.x) / l, dy: (q.y - p.y) / l, one: q.one, w: q.w, mw: q.mw, n: q.n, m: q.m };
}
const LANE = 2.1; // motorway: metres from the middle of the carriageway to the left lane
// smoothed pose, off = metres to the left of the centre line
function lane(s, R = route) { const k = Math.max(0, Math.min(R.lane.length - 1.001, s / STEP)), i = Math.floor(k), a = R.lane[i], b = R.lane[i + 1], f = k - i; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
function pose(s, sgn = 1) {
  if (sgn > 0) { const [x, y] = lane(s), a = lane(s - 3), b = lane(s + 3); return { x, y, h: brg(b[0] - a[0], b[1] - a[1]) }; }
  const a = onRoute(s - 4), b = onRoute(s + 4), m = onRoute(s), h = brg(b.x - a.x || m.dx, b.y - a.y || m.dy), off = q => q.one ? 0 : q.m / 2, o = (off(a) + off(b)) / 2 * sgn + (m.mw || a.mw || b.mw ? [-24, -12, 0, 12, 24].reduce((t, d) => t + (onRoute(s + d).mw ? LANE : 0), 0) / 5 : 0); return { x: (a.x + b.x + 2 * m.x) / 4 - Math.cos(h) * o, y: (a.y + b.y + 2 * m.y) / 4 + Math.sin(h) * o, h };
}
function car(p, col, me) {
  g.save(); g.translate(p.x, p.y); g.rotate(-p.h); g.scale(1.25, 1.25); g.fillStyle = '#0005'; g.beginPath(); g.roundRect(-.75, -2.4, 2, 4.5, .6); g.fill();
  g.fillStyle = col; g.beginPath(); g.roundRect(-.95, -2.2, 1.9, 4.4, .6); g.fill(); g.fillStyle = '#17323a'; g.beginPath(); g.roundRect(-.72, .3, 1.44, .85, .32); g.roundRect(-.68, -1.65, 1.36, .55, .25); g.fill();
  if (me) { g.fillStyle = '#111'; g.beginPath(); g.arc(.42, -.35, .34, 0, 7); g.fill(); } g.restore();
}
// a colour in light (q > 0) or shade (q < 0), in small steps so each is worked out once
function tone(c, q) { q = Math.round(q * 8); const k = c + q; let v = toned.get(k); if (!v) toned.set(k, v = q > 0 ? mix(c, '#ffffff', q / 8 * (C.day ? .5 : .2)) : mix(c, C.day ? '#3b3f66' : '#02060f', -q / 8 * (C.day ? .42 : .55))); return v; }
const SUN = [-.87, .5];
// what a building looks like never changes, so it is decided once
// a house is one or more rectangles that share a direction; every one gets its own roof
function homeRects(b) {
  const p = b.p0 || b.p, n = p.length; if (n < 4 || n > 14) return null; let ar = 0, best = 0, ux = 1, uy = 0; for (let i = 0; i < n; i++) { const a = p[i], c = p[(i + 1) % n], X = c[0] - a[0], Y = c[1] - a[1], l = hyp(X, Y); ar += a[0] * c[1] - c[0] * a[1]; if (l > best) { best = l; ux = X / l; uy = Y / l; } }
  ar = Math.abs(ar) / 2; if (b.h > 9 || ar < 12 || n === 4 && !b.small || n > 4 && ar > 420) return null; const Q = p.map(c => [(c[0] - b.x) * ux + (c[1] - b.y) * uy, (c[1] - b.y) * ux - (c[0] - b.x) * uy]);
  const mk = (x0, y0, x1, y1) => { const w = x1 - x0, h = y1 - y0, f = w >= h, X = (x0 + x1) / 2, Y = (y0 + y1) / 2; return { x: b.x + X * ux - Y * uy, y: b.y + X * uy + Y * ux, ux: f ? ux : -uy, uy: f ? uy : ux, a: Math.max(w, h) / 2, s: Math.min(w, h) / 2 }; };
  const cut = k => { const v = Q.map(q => q[k]).sort((a, c) => a - c), o = []; for (const t of v) { const l = o[o.length - 1]; if (l && t - l[0] < .7) { l[0] = (l[0] * l[1] + t) / (l[1] + 1); l[1]++; } else o.push([t, 1]); } return o.map(t => t[0]); }, U = cut(0), V = cut(1); if (n === 4) return [mk(Math.min(...U), Math.min(...V), Math.max(...U), Math.max(...V))];
  const inn = (X, Y) => { let o = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((Q[i][1] > Y) !== (Q[j][1] > Y) && X < (Q[j][0] - Q[i][0]) * (Y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) o = !o; return o; }, C = U.slice(1).map((u, i) => V.slice(1).map((v, j) => inn((u + U[i]) / 2, (v + V[j]) / 2) ? 1 : 0)); let sum = 0, left = 0; const A = (i, j) => (U[i + 1] - U[i]) * (V[j + 1] - V[j]); C.forEach((r, i) => r.forEach((c, j) => { if (c) sum += A(i, j), left++; })); if (Math.abs(sum - ar) > ar * .09) return null;
  const R = []; while (left && R.length < 4) { let g = 0, w = null; for (let i = 0; i < C.length; i++) for (let j = 0; j < C[i].length; j++) for (let k = i; k < C.length; k++) for (let m = j; m < C[i].length; m++) { let v = 0, t = 0, ok = true; for (let a = i; a <= k && ok; a++) for (let c = j; c <= m; c++) { if (!C[a][c]) { ok = false; break; } t += A(a, c); if (C[a][c] === 1) v += A(a, c); } if (ok && v && v + t * .12 > g) { g = v + t * .12; w = [i, j, k, m]; } } if (!w) break; const [i, j, k, m] = w; for (let a = i; a <= k; a++) for (let c = j; c <= m; c++) if (C[a][c] === 1) C[a][c] = 2, left--; const r = mk(U[i], V[j], U[k + 1], V[m + 1]); if (r.s > .6) R.push(r); }
  return left ? null : R;
}
// one wall piece of the picture sheet: material, piece, how much of its height is used
const hcell = (m, i, f0, f1, top) => { const k = m * 7 + i, x = k % 4, y = k >> 2, e = .004, X = f => (x + e + f * (1 - 2 * e)) / 4, Y0 = (y + .985) / 5, Y1 = (y + 1 - top) / 5; return [[X(f0), Y0], [X(f1), Y0], [X(f1), Y1], [X(f0), Y1]]; };
const HW = [[[.98, .95, .87], [1.02, 1.02, 1], [.86, .80, .70], [.72, .74, .74], [1, .90, .74], [.80, .87, .86], [.93, .82, .72], [.60, .63, .65]], [[1.02, 1, .97], [1.18, 1.02, .84], [.78, .70, .66], [1.35, 1.28, 1.10], [1.04, .86, .76], [.92, .94, .96]], [[1, 1, 1], [.85, .91, .95], [.96, .93, .82], [.80, .86, .80], [.88, .89, .90], [.95, .86, .80], [.62, .68, .73]]];
const HR = [[.62, .30, .20], [.30, .32, .35], [.48, .26, .19], [.42, .44, .46], [.66, .44, .30], [.24, .27, .31], [.55, .55, .53], [.36, .24, .20], [.36, .42, .38], [.70, .68, .62]];
function houseGeo(o, b, R, D, road, onR, other) {
  const ox = eye.ox, oy = eye.oy, p = b.p0 || b.p, n = p.length, sg = b.cw > 0 ? 1 : -1, r = b.r, m = [0, 1, 0, 1, 2, 1, 0][r % 7], wc = HW[m][(r >> 2) % HW[m].length], rc = HR[(r >> 1) % 10], rk = r % 9 < 5 ? 3 : 6, two = b.h * .62 > 4.3, Hw = two ? 5.7 : 2.85, fl = two ? 2 : 1, white = [.93, .92, .89], trim = [white, white, [.30, .32, .34], [.80, .76, .66]][r % 4];
  const W = p.map((a, k) => { const q = p[(k + 1) % n], X = q[0] - a[0], Y = q[1] - a[1], l = hyp(X, Y) || .01; return { a, q, l, ux: X / l, uy: Y / l, nx: Y / l * sg, ny: -X / l * sg }; });
  if (!b.fd) { let bd = 1e9, w = null; for (const q of W) { if (q.l < 3) continue; const d = road((q.a[0] + q.q[0]) / 2 + q.nx * 2, (q.a[1] + q.q[1]) / 2 + q.ny * 2) - Math.min(q.l, 14) * .25; if (d < bd) bd = d, w = q; } if (!w) w = W.reduce((a, c) => c.l > a.l ? c : a); const f = [w.nx, w.ny]; if (bd < 60) b.fd = f; else W.fd = f; }
  const F = b.fd || W.fd; let mainW = null; for (const q of W) if (q.nx * F[0] + q.ny * F[1] > .7 && (!mainW || q.l > mainW.l)) mainW = q; const swap = r & 8;
  const quad = (w, t0, t1, z0, z1, off, c, k, uv) => { const P = (t, z) => [w.a[0] + w.ux * t + w.nx * off - ox, w.a[1] + w.uy * t + w.ny * off - oy, z]; face(o, [P(t0, z0), P(t1, z0), P(t1, z1), P(t0, z1)], [w.nx, w.ny, 0], c, k, uv); };
  let gar = null, door = null;
  for (const w of W) { const dot = w.nx * F[0] + w.ny * F[1]; if ((eye.ox - w.a[0]) * w.nx + (eye.oy - w.a[1]) * w.ny < -70) continue; const N = w.l < 1.9 ? 0 : Math.max(1, Math.round(w.l / 3.5)), s = w.l / (N || 1), H1 = Hw / fl;
    for (let f = 0; f < fl; f++) { const top = f === fl - 1 ? .985 : .80; if (!N) { quad(w, 0, w.l, f * H1, (f + 1) * H1, 0, wc, 2, hcell(m, 5, .1, .1 + w.l / 3.5 * .8, top)); continue; }
      for (let i = 0; i < N; i++) { const j = swap ? N - 1 - i : i, h = (r * 7 + i * 13 + f * 5 + (w.l * 10 | 0)) % 97; let c;
        if (w === mainW && !f) { c = N === 1 ? 0 : N === 2 ? [2, 0][j] : j === 0 ? 3 : j === 1 ? 2 : j === 2 ? (r % 3 && m < 2 ? 6 : 0) : [1, 0, 5][h % 3]; if (c === 3) gar = [w, i * s, s]; if (c === 2) door = [w, i * s, s]; }
        else if (dot > .7) c = [0, 1, 0, 1][h % 4]; else if (dot < -.7) c = [0, 1, m < 2 && !f ? 6 : 1, 4, 5][h % 5]; else c = [4, 5, 1, 5, 4, 5][h % 6];
        if (gar && gar[0] === w && gar[1] === i * s && D < 170 && w.l > 10.5) { let ok = true; const e = 1.7; for (const t of [i * s, (i + 1) * s]) if (onR(w.a[0] + w.ux * t + w.nx * (e + 1), w.a[1] + w.uy * t + w.ny * (e + 1), 1.5)) ok = false; if (ok) { gar.push(e); continue; } }
        quad(w, i * s, (i + 1) * s, f * H1, (f + 1) * H1, 0, wc, 2, hcell(m, c, 0, 1, top)); } } }
  const dirs = (ux, uy, x, y) => (e, f, z) => [x + ux * e - uy * f - ox, y + uy * e + ux * f - oy, z];
  const roof = (x, y, ux, uy, a, s, z, gable, open) => { const P = dirs(ux, uy, x, y), ov = .55, A = a + (gable ? .35 : ov), B = s + ov, h = B * .50, z0 = z - .10, top = z0 + h, e = gable ? A : Math.max(.15, a - s), sl = hyp(B, h), pl = (V, uv) => { let q = norm3(V[0], V[1], V[2]); if (q[2] < 0) q = q.map(v => -v); face(o, V, q, rc, rk, uv); }, c0 = P(-A, -B, z0), c1 = P(A, -B, z0), c2 = P(A, B, z0), c3 = P(-A, B, z0), r0 = P(-e, 0, top), r1 = P(e, 0, top);
    pl([c0, c1, r1, r0], [[0, 0], [2 * A, 0], [A + e, sl], [A - e, sl]]); pl([c2, c3, r0, r1], [[0, 0], [2 * A, 0], [A + e, sl], [A - e, sl]]);
    if (gable) { const G = [[-1, c3, c0, r0], [1, c1, c2, r1]]; for (const [d, u, v, t] of G) { if (open === -d) continue; const g = d * a, k = [0, 1, 2].map(i => 0); face(o, [P(g, -s, z - .02), P(g, s, z - .02), P(g, 0, z - .02 + s * .50)], [ux * d, uy * d, 0], wc, 2, [hcell(m, 5, 0, 1, .4)[0], hcell(m, 5, 0, 1, .4)[1], [(hcell(m, 5, .5, 1, .4)[3][0]), hcell(m, 5, 0, 1, Math.min(.72, s * .5 / 2.95))[2][1]]]); if (D < 200) for (const f of [-1, 1]) { const w0 = P(d * (A + .01), f * B, z0 + .03), w1 = P(d * (A + .01), 0, top + .03); face(o, [w0, w1, [w1[0], w1[1], w1[2] - .22], [w0[0], w0[1], w0[2] - .22]], [ux * d, uy * d, 0], trim, 0); } } }
    else { const q = hyp(A - e, h); pl([c1, c2, r1], [[0, 0], [2 * B, 0], [B, q]]); pl([c3, c0, r0], [[0, 0], [2 * B, 0], [B, q]]); }
    if (D < 240) { const g = (u, v, nx, ny) => { face(o, [[u[0], u[1], z0 - .19], [v[0], v[1], z0 - .19], [v[0], v[1], z0 + .02], [u[0], u[1], z0 + .02]], [nx, ny, 0], trim, 0); }; g(c0, c1, uy, -ux); g(c2, c3, -uy, ux); if (!gable) { g(c1, c2, ux, uy); g(c3, c0, -ux, -uy); } face(o, [c0, c1, c2, c3].map(v => [v[0], v[1], z0 - .19]), [0, 0, -1], [.80, .79, .76], 0); }
    if (D < 170 && !gable && e > .8) { const w = .13; for (const d of [-1, 1]) { const q = [P(-e, d * w, top - .02), P(e, d * w, top - .02), P(e, 0, top + .07), P(-e, 0, top + .07)]; face(o, q, [-uy * d * .4, ux * d * .4, .9], rc.map(v => v * .86), 0); } }
    return P; };
  R.forEach((q, i) => { const gable = (r >> 3) % 5 < 2 && R.length < 3; const P = roof(q.x, q.y, q.ux, q.uy, q.a, q.s, Hw - i * .03, gable); if (i || D > 200) return; const B = q.s + .55, at = (e, f, u) => P(e, f * B * (1 - u), Hw - .10 + B * .5 * u + .07);
    // solar panels on the side that looks north
    if (r % 11 < 4 && q.a > 4.5) { const f = q.ux > 0 ? 1 : -1, nn = norm3(at(0, f, .2), at(1, f, .2), at(0, f, .6)), N2 = nn[2] < 0 ? nn.map(v => -v) : nn, c = Math.min(6, Math.floor((q.a - 1.8) * 1.4)); for (let k = 0; k < c; k++) for (const [u0, u1] of [[.16, .46], [.48, .78]]) { const e = -c * .52 + k * 1.04; if (Math.abs(e + .5) > q.a - B * u1 * (gable ? 0 : 1)) continue; face(o, [at(e, f, u0), at(e + 1, f, u0), at(e + 1, f, u1), at(e, f, u1)], N2, [.05, .08, .16], 15); } }
    if (r % 13 === 3 && m === 1) { const t = P(q.a * .45, q.s * .4, 0), z = Hw + q.s * .32; box(o, t[0] - .42, t[1] - .32, z, t[0] + .42, t[1] + .32, z + 1.7, [.46, .25, .19]); box(o, t[0] - .5, t[1] - .4, z + 1.7, t[0] + .5, t[1] + .4, z + 1.82, [.7, .68, .64]); } });
  // the garage stands forward under its own gable
  if (gar && gar[3]) { const [w, t, s, e] = gar, C = (u, f) => [w.a[0] + w.ux * u + w.nx * f, w.a[1] + w.uy * u + w.ny * f], z1 = Math.min(Hw, 2.85); quad(w, t, t + s, 0, z1, e, wc, 2, hcell(m, 3, 0, 1, .985)); for (const [u, d] of [[t, -1], [t + s, 1]]) { const A = C(u, 0), B = C(u, e); face(o, [[A[0] - ox, A[1] - oy, 0], [B[0] - ox, B[1] - oy, 0], [B[0] - ox, B[1] - oy, z1], [A[0] - ox, A[1] - oy, z1]], [w.ux * d, w.uy * d, 0], wc, 2, hcell(m, 5, 0, .5, .985)); } if (two) quad(w, t, t + s, z1, Hw, 0, wc, 2, hcell(m, 1, 0, 1, .985)); const dp = e / 2 + (two ? 0 : 1.2), c = C(t + s / 2, e - dp); roof(c[0], c[1], w.nx, w.ny, dp, s / 2, z1 + .01, true, 1); }
  // a porch over the door
  if (door && D < 170) { const [w, t, s] = door, e = 1.55, g = gar && gar[0] === w && gar[3] ? 1 : 0, t0 = t + .1, t1 = t + s - .1, P = (u, f, z) => [w.a[0] + w.ux * u + w.nx * f - ox, w.a[1] + w.uy * u + w.ny * f - oy, z], z = 2.52; face(o, [P(t0, 0, z + .26), P(t1, 0, z + .26), P(t1, e, z + .08), P(t0, e, z + .08)], [w.nx * .12, w.ny * .12, .99], rc, rk, [[0, 0], [s, 0], [s, e], [0, e]]); face(o, [P(t0, e, z - .12), P(t1, e, z - .12), P(t1, e, z + .09), P(t0, e, z + .09)], [w.nx, w.ny, 0], trim, 0); for (const [u, d] of [[t0, -1], [t1, 1]]) face(o, [P(u, 0, z - .12), P(u, e, z - .12), P(u, e, z + .09), P(u, 0, z + .25)], [w.ux * d, w.uy * d, 0], trim, 0); face(o, [P(t0, 0, z - .12), P(t1, 0, z - .12), P(t1, e, z - .12), P(t0, e, z - .12)], [0, 0, -1], [.84, .83, .80], 0); for (const u of [t0 + .12, t1 - .12]) { const c = P(u, e - .12, 0); box(o, c[0] - .07, c[1] - .07, 0, c[0] + .07, c[1] + .07, z - .1, trim); } face(o, [P(t0, 0, .12), P(t1, 0, .12), P(t1, e, .12), P(t0, e, .12)], [0, 0, 1], [.70, .68, .64], 0); quad(w, t0, t1, 0, .12, e, [.60, .58, .55], 0); }
  // steel fences to the neighbours
  if (mainW && D < 170) { if (!b.fe) { b.fe = []; const G = W.filter(w => w.nx * F[0] + w.ny * F[1] > .7), X = [-F[1], F[0]]; let lo = null, hi = null; for (const w of G) for (const c of [w.a, w.q]) { const t = c[0] * X[0] + c[1] * X[1]; if (!lo || t < lo[2]) lo = [...c, t]; if (!hi || t > hi[2]) hi = [...c, t]; } for (const [c, d] of [[lo, -1], [hi, 1]]) { const x0 = c[0] - F[0] * 1.6, y0 = c[1] - F[1] * 1.6; let L = 0; while (L < 4.2) { L += .6; const x = x0 + X[0] * d * L, y = y0 + X[1] * d * L; if (onR(x, y, 2.2)) { L = Math.max(0, L - 1.2); break; } if (other(x, y, b)) break; } if (L > .9) b.fe.push([x0 + X[0] * d * .05, y0 + X[1] * d * .05, x0 + X[0] * d * L, y0 + X[1] * d * L, L]); } }
    const fc = [[.62, .58, .48], [.40, .43, .42], [.74, .72, .64], [.30, .34, .36]][(r >> 2) % 4]; for (const [a, c, d, e, L] of b.fe) { face(o, [[a - ox, c - oy, 0], [d - ox, e - oy, 0], [d - ox, e - oy, 1.75], [a - ox, c - oy, 1.75]], [F[0], F[1], 0], fc, 6, [[0, 0], [L, 0], [L, 1.7], [0, 1.7]]); face(o, [[a - ox, c - oy, 1.75], [d - ox, e - oy, 1.75], [d - ox - F[0] * .06, e - oy - F[1] * .06, 1.80], [a - ox - F[0] * .06, c - oy - F[1] * .06, 1.80]], [F[0] * .5, F[1] * .5, .8], fc.map(v => v * 1.12), 0); } }
  return Hw;
}
function look(b) {
  const P0 = b.p, m = P0.length; sides(b); b.p0 = P0; b.w0 = b.w; let mn = 1e9; for (const w of b.w) mn = Math.min(mn, w.l);
  if (m === 4) { b.s = Math.min(b.w[0].l, b.w[1].l); b.small = b.h <= 9 && b.s < 17 && Math.max(b.w[0].l, b.w[1].l) < 42; }
  const R = b.big ? 5 : b.h > 13 ? Math.min(4.5, mn * .24) : Math.min(2.6, mn * .27), K = m > 14 ? 1 : 3, o = [];
  P0.forEach((c, i) => { const a = P0[(i + m - 1) % m], e = P0[(i + 1) % m], la = hyp(a[0] - c[0], a[1] - c[1]) || 1, lb = hyp(e[0] - c[0], e[1] - c[1]) || 1, d = Math.min(R, la * .42, lb * .42), A = [c[0] + (a[0] - c[0]) * d / la, c[1] + (a[1] - c[1]) * d / la], B = [c[0] + (e[0] - c[0]) * d / lb, c[1] + (e[1] - c[1]) * d / lb]; if (d < .3) return o.push(c); o.push(A); for (let q = 1; q <= K; q++) { const t = q / (K + 1), v = 1 - t; o.push([A[0] * v * v + 2 * c[0] * v * t + B[0] * t * t, A[1] * v * v + 2 * c[1] * v * t + B[1] * t * t]); } o.push(B); });
  b.p = o; sides(b); let lo = o[0], hi = o[0]; for (const c of o) { const v = c[0] * SUN[0] + c[1] * SUN[1]; if (v > hi[0] * SUN[0] + hi[1] * SUN[1]) hi = c; if (v < lo[0] * SUN[0] + lo[1] * SUN[1]) lo = c; } b.hi = hi; b.lo = lo;
}
function sides(b) {
  const p = b.p, n = p.length; b.cw = p.reduce((s, c, i) => { const q = p[(i + 1) % n]; return s + c[0] * q[1] - q[0] * c[1]; }, 0) > 0 ? 1 : -1; b.r = Math.abs(Math.round(b.x * 7.3) * 31 + Math.round(b.y * 5.1) * 17) % 997;
  b.w = p.map((a, i) => { const q = p[(i + 1) % n], nx = (q[1] - a[1]) * b.cw, ny = -(q[0] - a[0]) * b.cw, l = hyp(nx, ny) || 1; return { nx: nx / l, ny: ny / l, l, lit: nx / l * SUN[0] + ny / l * SUN[1] }; });
  { let a = 0; p.forEach((c, i) => { const q = p[(i + 1) % n]; a += c[0] * q[1] - q[0] * c[1]; }); b.big = Math.abs(a) > 3600; }
}
// one soft shadow for all: the outline around the footprint and the moved footprint, worked out once per building
function cast(b, k) {
  const X = k, Y = -k * .57, mv = p => p.map(c => [c[0] + X, c[1] + Y]); b.ck = k;
  if (b.p0.length > 4) { const p = b.cw > 0 ? b.p0 : b.p0.slice().reverse(), Q = [p, mv(p)]; b.p0.forEach((a, i) => { const q = b.p0[(i + 1) % b.p0.length], c = [a, q, [q[0] + X, q[1] + Y], [a[0] + X, a[1] + Y]]; Q.push((q[0] - a[0]) * Y - X * (q[1] - a[1]) > 0 ? c : c.reverse()); }); return b.sh = Q; }
  const P = [...b.p, ...mv(b.p)].sort((a, c) => a[0] - c[0] || a[1] - c[1]), half = L => { const o = []; for (const q of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (q[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (q[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return b.sh = [[...half(P), ...half(P.reverse())]];
}
let seen0 = 0, plan0 = 0;
function clearView(L, lift, sx, sy) {
  const now = performance.now(), dt = Math.min(.1, (now - seen0) / 1000), step = calm || now - seen0 > 1500 ? 1 : 1 - Math.exp(-dt * 5); seen0 = now; if (!route || lift < .05) { for (const b of L) b.low = b.h; return; }
  // where they must end up is worked out ten times a second, the movement runs in every picture
  const fresh1 = now - plan0 > 100 || step === 1; if (!fresh1) { let nu = false; for (const b of L) { if (b.aim === undefined) { nu = true; break; } } if (!nu) { for (const b of L) b.low = b.up < .1 ? b.aim : b.low + (b.aim - b.low) * step; return; } }
  plan0 = now; const P = [], put = (x, y) => P.push([x * sy - y * sx, x * sx + y * sy]);
  for (let s = Math.max(0, sim.s - 50); s < Math.min(route.L, sim.s + 240); s += 4) { const q = onRoute(s), a = onRoute(Math.max(0, s - 2)), c = onRoute(Math.min(route.L, s + 2)), X = c.x - a.x, Y = c.y - a.y, l = hyp(X, Y) || 1; for (const o of [-7, -3, 1, 5, 8]) put(q.x + Y / l * o, q.y - X / l * o); }
  for (const e of route.opp) { const m = e.bb; if (m[0] > cam.x + 240 || m[2] < cam.x - 240 || m[1] > cam.y + 240 || m[3] < cam.y - 240) continue; for (let t = 0; t <= e.L; t += 5) { const q = at(e, 0, t); if (hyp(q.x - cam.x, q.y - cam.y) < 240) for (const o of [-e.w / 2, 0, e.w / 2]) put(q.x + q.dy * o, q.y - q.dx * o); } }
  P.sort((a, b) => a[0] - b[0]); const A = P.map(p => p[0]);
  for (const b of L) {
    let k = b.h; if (k > 6) k = Math.min(k, Math.max(8, (leeway(b, sx, sy) - .4) / lift)); if (k > 2) {
      const Q = b.p0.map(([x, y]) => [x * sy - y * sx, x * sx + y * sy]); let lo = 1e9, hi = -1e9, f0 = 1e9; for (const q of Q) { if (q[0] < lo) lo = q[0]; if (q[0] > hi) hi = q[0]; if (q[1] < f0) f0 = q[1]; }
      let i = 0, j = A.length; while (i < j) { const m = i + j >> 1; A[m] < lo ? i = m + 1 : j = m; }
      for (; i < A.length && A[i] <= hi; i++) { const [a, f] = P[i]; if (f < f0) continue; let top = -1e9; for (let n = 0; n < Q.length; n++) { const u = Q[n], v = Q[(n + 1) % Q.length]; if (u[0] > a === v[0] > a) continue; const y = u[1] + (v[1] - u[1]) * (a - u[0]) / (v[0] - u[0]); if (y <= f && y > top) top = y; } if (top > -1e9) k = Math.min(k, Math.max(1.4, (f - top - .5) / lift)); }
    }
    b.aim = k; if (b.low === undefined || b.up < .1) b.low = k; else b.low += (k - b.low) * step;
  }
}
function shade(L, cap) {
  g.fillStyle = '#040a16'; for (const [m, a] of sim && slow > 20 ? [[.62, .3]] : [[.72, .15], [.5, .2]]) { g.beginPath(); for (const b of L) { const k = Math.round(Math.min(cap * .7, b.h, sim ? b.low : b.top === undefined ? 1e9 : b.top) * m * b.up * 8) / 8, key = m === .5 ? 'sh2' : 'sh1'; let S = b[key]; if (!S || S.k !== k) { cast(b, k); S = b[key] = b.sh; S.k = k; } for (const p of S) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); } } g.globalAlpha = a; g.fill(); } g.globalAlpha = 1;
}
// trees in the gardens of small houses, never on a road or inside a neighbour; one map square at a time
let sown = 0;
function gardens(c, i, j) {
  if (c.y || sown > 0) return c.y || []; sown++; const o = c.y = [], ids = [...new Set([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => [...grid.get(i + a + ',' + (j + b)) || []]))].map(k => E[k]).filter(e => e && !e.tun);
  for (const b of c) { if (b.r === undefined) look(b); if (b.h > 9 || !b.small || b.r % 5 > 3) continue; const w = b.w0[b.r % 4], q = b.p0[b.r % 4], d = 3.2 + b.r % 3, x = q[0] + w.nx * d, y = q[1] + w.ny * d; if (c.some(n => hyp(n.x - x, n.y - y) < Math.max(n.w0 ? Math.max(n.w0[0].l, n.w0[1].l) * .5 : 9, 6) + 2.2)) continue; if (ids.some(e => x > e.bb[0] - 14 && x < e.bb[2] + 14 && y > e.bb[1] - 14 && y < e.bb[3] + 14 && apart(x, y, e.p) < W[e.c] * .5 + 4)) continue; o.push(x, y, 2 + b.r % 7 * .17); }
  return o;
}
// four soft round crowns, drawn once and then stamped
function leaves() {
  return leafy = [['#1d5340', '#2f7a58', '#6db98a'], ['#20583a', '#3a8553', '#82c58b'], ['#1a4f45', '#2b7768', '#66b5a0'], ['#2a5a38', '#478650', '#93c588']].map(([a, b, c], k) => { const e = document.createElement('canvas'), S = 128; e.width = e.height = S; const x = e.getContext('2d'), G = x.createRadialGradient(50, 44, 4, 64, 64, 56); G.addColorStop(0, c); G.addColorStop(.45, b); G.addColorStop(.93, a); G.addColorStop(1, a + '00'); x.fillStyle = G; x.beginPath();
    for (let q = 0; q <= 72; q++) { const t = q / 72 * 2 * PI, r = 54; x.lineTo(64 + r * Math.cos(t), 64 + r * Math.sin(t)); } x.fill(); return e; });
}
// streets around one map square in small buckets, to ask how far a roof may lean before it covers asphalt
const SQ = 50; let nets = new Map(), netN = 0;
function streetsAt(i, j) {
  const k = i + ',' + j; let m = nets.get(k); if (m && m.n === netN) return m; m = new Map(); m.n = netN; nets.set(k, m); if (nets.size > 160) nets.delete(nets.keys().next().value);
  const X0 = i * CELL - 90, X1 = X0 + CELL + 180, Y0 = j * CELL - 90, Y1 = Y0 + CELL + 180, ids = new Set(); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const id of grid.get((i + a) + ',' + (j + b)) || []) ids.add(id);
  for (const id of ids) { const e = E[id]; if (!e || e.tun || e.c > 6 || e.bb[0] > X1 || e.bb[2] < X0 || e.bb[1] > Y1 || e.bb[3] < Y0) continue; const w = e.w / 2; for (let n = 1; n < e.p.length; n++) { const [ax, ay] = e.p[n - 1], [bx, by] = e.p[n], lx = Math.min(ax, bx) - w, hx = Math.max(ax, bx) + w, ly = Math.min(ay, by) - w, hy = Math.max(ay, by) + w; if (lx > X1 || hx < X0 || ly > Y1 || hy < Y0) continue; const S = [ax, ay, bx, by, w]; for (let u = Math.floor(Math.max(lx, X0) / SQ); u <= Math.floor(Math.min(hx, X1) / SQ); u++) for (let v = Math.floor(Math.max(ly, Y0) / SQ); v <= Math.floor(Math.min(hy, Y1) / SQ); v++) { const q = u * 1e5 + v, l = m.get(q); l ? l.push(S) : m.set(q, [S]); } } }
  return m;
}
function leeway(b, sx, sy) {
  const bin = Math.round(Math.atan2(sx, sy) / PI * 18) + 18; if (b.lb === bin && b.ln === netN) return b.ll; b.lb = bin; b.ln = netN; const P = b.p0 || b.p; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, best = 60;
  for (const [x, y] of P) { x0 = Math.min(x0, x, x + sx * 45); x1 = Math.max(x1, x, x + sx * 45); y0 = Math.min(y0, y, y + sy * 45); y1 = Math.max(y1, y, y + sy * 45); }
  const m = streetsAt(Math.floor(b.x / CELL), Math.floor(b.y / CELL)), did = new Set(), Q = P.length < 9 ? P.concat(P.map((a, i) => { const c = P[(i + 1) % P.length]; return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; })) : P;
  for (let u = Math.floor(x0 / SQ); u <= Math.floor(x1 / SQ); u++) for (let v = Math.floor(y0 / SQ); v <= Math.floor(y1 / SQ); v++) for (const S of m.get(u * 1e5 + v) || []) { if (did.has(S)) continue; did.add(S);
    const [ax, ay, bx, by, w] = S, X = bx - ax, Y = by - ay, l = hyp(X, Y) || 1, nx = -Y / l, ny = X / l, f = nx * sx + ny * sy, e = (X * sx + Y * sy) / l; if (Math.abs(f) < .05) continue;
    for (const [x, y] of Q) { const d = nx * (x - ax) + ny * (y - ay); if (d * f > 0 && Math.abs(d) > w || Math.abs(d) <= w && d * f > 0) continue; const t = Math.max(0, (Math.abs(d) - w) / Math.abs(f)); if (t >= best) continue; const o = ((x - ax) * X + (y - ay) * Y) / l + e * t; if (o > -w * .6 && o < l + w * .6) best = t; } }
  return b.ll = best;
}
function city(z, x0, y0, x1, y1) {
  const I0 = Math.floor(x0 / CELL), I1 = Math.floor(x1 / CELL), J0 = Math.floor(y0 / CELL), J1 = Math.floor(y1 / CELL), goal = route && route.goal;
  if (sim ? (sim.f < 1 || sim.free) && z < 2.6 : z < .8) { // further out: flat roofs in their colours over one shadow, ready-made per map square
    const Q = [], N = C.roofs.length; for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) { const c = blds.get(i + ',' + j); if (!c) continue; if (!c.lo) { c.lo = C.roofs.map(() => new Path2D()); c.hi = new Path2D(); c.all = new Path2D(); c.forEach(b => { if (b.r === undefined) look(b); for (const P of [b.h > 13 ? c.hi : c.lo[b.r % N], c.all]) { b.p.forEach((q, n) => n ? P.lineTo(q[0], q[1]) : P.moveTo(q[0], q[1])); P.closePath(); } }); } Q.push(c); }
    g.globalAlpha = Math.min(1, (z - .26) / .12); g.save(); g.translate(2.6, -1.5); g.fillStyle = '#040a1650'; for (const c of Q) g.fill(c.all); g.restore(); C.roofs.forEach((k, n) => { g.fillStyle = tone(k, -.12); for (const c of Q) g.fill(c.lo[n]); }); g.fillStyle = '#6484b4'; for (const c of Q) g.fill(c.hi);
    if (goal) { g.fillStyle = C.me; g.beginPath(); goal.p.forEach((q, n) => n ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill(); } g.globalAlpha = 1; if (z < .5 || sim) return;
  }
  const far = z < .8, lift = sim ? Math.tan(sim.tilt * PI / 180) : .62 * Math.min(1, Math.max(0, (z - .8) / .5)), sx = Math.sin(cam.r), sy = Math.cos(cam.r), ux = sx * lift, uy = sy * lift, cap = sim ? 42 : 40, L = [], TR = [], R = sim ? 230 : 1e9, near = (x, y) => !sim || hyp(x - cam.x, y - cam.y) < R, clock = performance.now(), up0 = (t, x, y) => { let v = calm ? 1 : Math.min(1, (clock - (t || 0)) / 700); if (v < 1 && !sim) draw(); if (sim) v *= Math.max(0, Math.min(1, (R + 25 - hyp(x - cam.x, y - cam.y)) / 70)); return v * (2 - v); }; sown = 0;
  for (let i = I0; i <= I1; i++) for (let j = J0; j <= J1; j++) {
    const k = i + ',' + j, c = blds.get(k), a = trees.get(k); if (c && !far) for (const b of c) if (b.x > x0 - 40 && b.x < x1 + 40 && b.y > y0 - 60 && b.y < y1 + 40) { if (b.r === undefined) look(b); b.d = b.x * sx + b.y * sy; b.up = up0(c.born, b.x, b.y); if (b.up > .02) L.push(b); }
    const add = (x, y, s) => { if (x > x0 - 9 && x < x1 + 9 && y > y0 - 14 && y < y1 + 9 && near(x, y) && (s *= up0(c && c.born, x, y)) > .1) TR.push({ x, y, s, d: x * sx + y * sy, t: 1 }); };
    if (a) for (let n = 0; n < a.length; n += 2) add(i * CELL + a[n], j * CELL + a[n + 1], 2.7 + (a[n] * 7 + a[n + 1] * 3) % 5 * .42);
    if (c && !far) { const y = gardens(c, i, j); for (let n = 0; n < y.length; n += 3) add(y[n], y[n + 1], y[n + 2]); if (!c.y && !sim) { clearTimeout(city.t); city.t = setTimeout(draw, 30); } }
  }
  if (sim) clearView(L, lift, sx, sy); else if (lift > .02) { const t0 = performance.now(); let late = false; for (const b of L) { if (b.h < 3) { b.top = b.h; continue; } if ((b.ln !== netN || b.lb === undefined) && performance.now() - t0 > 7) { late = true; if (b.top === undefined) b.top = 2; continue; } b.aim1 = Math.min(b.h, Math.max(1.6, (leeway(b, sx, sy) - .4) / .62)); if (b.top === undefined || b.up < .3) b.top = b.aim1; else if (Math.abs(b.aim1 - b.top) > .1) { b.top += (b.aim1 - b.top) * (calm ? 1 : .22); late = true; } } if (late) draw(); } if (!far) shade(L, cap);
  g.beginPath(); for (const t of TR) { const X = t.x + t.s * .9, Y = t.y - t.s * .55; g.moveTo(X + t.s, Y); g.arc(X, Y, t.s, 0, 6.3); } g.fillStyle = '#040a1640'; g.fill();
  if (!leafy) leaves(); const M = g.getTransform(), cr = Math.cos(-cam.r), sr = Math.sin(-cam.r), ma = M.a * cr + M.c * sr, mb = M.b * cr + M.d * sr, mc = M.a * sr - M.c * cr, md = M.b * sr - M.d * cr, sec = Math.sqrt(1 + lift * lift), stand = Math.min(1, lift / .5);
  const stamp = t => { const w = t.s * 2.3, h = w * sec, up = t.s * (lift * 1.5) + h / 2; g.setTransform(ma, mb, mc, md, M.a * t.x + M.c * t.y + M.e, M.b * t.x + M.d * t.y + M.f); g.drawImage(leafy[Math.abs(Math.round(t.x * 3 + t.y)) % 4], -w / 2, -h / 2 - (up - h / 2) * stand, w, h); g.setTransform(M); };
  L.push(...TR); L.sort((a, b) => b.d - a.d); g.lineJoin = 'round'; const hair = Math.max(.12, .5 / z), poly = (P, c) => { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = g.strokeStyle = c; g.fill(); g.lineWidth = hair; g.stroke(); };
  for (const b of L) {
    if (b.t) { stamp(b); continue; }
    const hot = b === goal, tall = b.h > 13, k = Math.min(cap, b.h, sim ? b.low : b.top === undefined ? 1e9 : b.top) * b.up, p = b.p, N = p.length, dx = ux * k, dy = uy * k, wall = hot ? C.me : tall ? C.tall[b.r % 5] : C.walls[b.r % 4], roof = hot ? mix(C.me, '#ffffff', .22) : b.big ? '#4a5775' : tall ? mix(wall, '#ffffff', .2) : C.roofs[b.r % C.roofs.length], fine = z > 1.7 && near(b.x, b.y) && (!sim || hyp(b.x - cam.x, b.y - cam.y) < 170);
    if (lift > .02) {
      for (let i = 0; i < N; i++) { const w = b.w[i]; if (w.nx * sx + w.ny * sy >= 0) continue; const a = p[i], q = p[(i + 1) % N]; poly([a, q, [q[0] + dx, q[1] + dy], [a[0] + dx, a[1] + dy]], tone(wall, w.lit * .75 - .2)); }
      if (fine && tall) for (let i = 0; i < N; i++) { // floors as fine lines; at night some rooms glow
        const w = b.w[i]; if (w.nx * sx + w.ny * sy >= 0) continue; const a = p[i], q = p[(i + 1) % N], n = Math.min(16, Math.max(2, Math.floor(k / 3.4))); g.beginPath(); for (let v = 1; v < n; v++) { const t = v / n; g.moveTo(a[0] + dx * t, a[1] + dy * t); g.lineTo(q[0] + dx * t, q[1] + dy * t); } g.lineCap = 'butt'; g.strokeStyle = '#0b1730'; g.globalAlpha = .3; g.lineWidth = .55; g.stroke(); g.globalAlpha = 1; g.lineCap = 'round';
        if (!C.night || w.l < 5) continue; const m = Math.floor(w.l / 3.2); g.beginPath(); for (let v = 0; v < n; v++) for (let u = 0; u < m; u++) if ((b.r + u * 37 + v * 61 + i * 13) * 7919 % 100 < 24) { const t0 = (u + .38) / m, t1 = (u + .62) / m, h = (v + .5) / n; g.moveTo(a[0] + (q[0] - a[0]) * t0 + dx * h, a[1] + (q[1] - a[1]) * t0 + dy * h); g.lineTo(a[0] + (q[0] - a[0]) * t1 + dx * h, a[1] + (q[1] - a[1]) * t1 + dy * h); } g.strokeStyle = C.lamp; g.globalAlpha = .2; g.lineWidth = 2; g.stroke(); g.globalAlpha = .85; g.lineWidth = .8; g.stroke(); g.globalAlpha = 1;
      }
      else if (fine && C.night && b.r % 3) for (let i = 0; i < N; i++) { const w = b.w[i]; if (w.nx * sx + w.ny * sy >= 0 || w.l < 6) continue; const a = p[i], q = p[(i + 1) % N]; g.beginPath(); for (const t of b.r % 2 ? [.3] : [.35, .68]) { const X = a[0] + (q[0] - a[0]) * t + dx * .5, Y = a[1] + (q[1] - a[1]) * t + dy * .5, e = .55 / w.l; g.moveTo(X - (q[0] - a[0]) * e, Y - (q[1] - a[1]) * e); g.lineTo(X + (q[0] - a[0]) * e, Y + (q[1] - a[1]) * e); } g.strokeStyle = C.lamp; g.globalAlpha = .2; g.lineWidth = 2.4; g.stroke(); g.globalAlpha = .85; g.lineWidth = .95; g.stroke(); g.globalAlpha = 1; }
    }
    const T = p.map(c => [c[0] + dx, c[1] + dy]); let f = tone(roof, .1); if (fine) { f = g.createLinearGradient(b.hi[0] + dx, b.hi[1] + dy, b.lo[0] + dx, b.lo[1] + dy); f.addColorStop(0, tone(roof, .75)); f.addColorStop(1, tone(roof, -.15)); } poly(T, f);
    if (fine) { g.strokeStyle = tone(roof, 1); g.globalAlpha = .55; g.lineWidth = .3; g.stroke(); g.globalAlpha = 1; }
  }
}
function setBlocks(bl, t) {
  for (const [i, j, R, Q] of bl) {
    const a = [], I = i - OX / CELL, J = j - OY / CELL, X = I * CELL, Y = J * CELL;
    for (let n = 0; n < R.length; n += 6) { const x = X + R[n + 1] / 2, y = Y + R[n + 2] / 2, w = Math.max(1.5, R[n + 3] / 4 - .8), d = Math.max(1.5, R[n + 4] / 4 - .8), t = R[n + 5] * PI / 180, c = Math.cos(t), s = Math.sin(t); a.push({ h: R[n], x, y, p: [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]) }); }
    for (const q of Q) { const p = []; for (let n = 1; n < q.length; n += 2) p.push([X + q[n] / 2, Y + q[n + 1] / 2]); a.push({ h: q[0], x: p.reduce((s, c) => s + c[0], 0) / p.length, y: p.reduce((s, c) => s + c[1], 0) / p.length, p }); }
    const k = I + ',' + J, o = blds.get(k); if (o) { o.push(...a); o.lo = o.y = o.lawn = null; } else { blds.set(k, a); a.born = performance.now(); } t.ck.push(k);
  }
}
// light up the building you are going to
function setGoal() { if (!route || !B) return; let bd = 45; route.goal = null; const i = Math.floor(B.x / CELL), j = Math.floor(B.y / CELL); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const b of blds.get(i + a + ',' + (j + c)) || []) { const d = hyp(b.x - B.x, b.y - B.y); if (d < bd) bd = d, route.goal = b; } }
/* ---------- the view through the windscreen ---------- */
const eye = { on: 0, z: 1, H: 2.6 };
// cut any outline into triangles
function ears(P) {
  const n = P.length; if (n < 3) return []; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const I = []; for (let i = 0; i < n; i++) I.push(A > 0 ? i : n - 1 - i); const out = [], C3 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let g0 = n * 3;
  while (I.length > 3 && g0-- > 0) { let cut = false; for (let i = 0; i < I.length; i++) { const m = I.length, u = I[(i + m - 1) % m], v = I[i], w = I[(i + 1) % m], a = P[u], b = P[v], c = P[w]; if (C3(a, b, c) <= 1e-7) { if (Math.abs(C3(a, b, c)) < 1e-7) { I.splice(i, 1); cut = true; break; } continue; } let ok = true; for (const q of I) if (q !== u && q !== v && q !== w) { const p = P[q]; if (C3(a, b, p) > 1e-9 && C3(b, c, p) > 1e-9 && C3(c, a, p) > 1e-9) { ok = false; break; } } if (ok) { out.push(u, v, w); I.splice(i, 1); cut = true; break; } } if (!cut) break; }
  if (I.length === 3) out.push(...I); return out;
}
const DAY = { shoulder: [.52, .50, .45], path: [.70, .69, .66], road: [.265, .275, .295], big: [.285, .295, .315], paint: [.97, .97, .95], red: [.88, .16, .13], blue: [.10, .50, 1], rail: [.42, .40, .38], sky0: [.25, .47, .76], sky1: [.785, .835, .865] };
function eyeStart() {
  if (eye.gl || eye.dead) return; const c = $('eye'), gl = eye.gl = c.getContext('webgl', { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance' }); if (!gl) { eye.dead = true; return; }
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); eye.dead = true; });
  gl.getExtension('OES_standard_derivatives'); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; };
  const HEAD = '#extension GL_OES_standard_derivatives : enable\nprecision highp float;uniform vec3 cam;uniform vec3 sky1;uniform float dim;const vec3 S=vec3(-.48,.42,.77);const vec3 ZEN=vec3(.34,.52,.74);',
    NOISE = 'float h2(vec2 p){p=mod(p,1024.);p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
    // one gentle film curve for everything, so nothing looks flat or chalky
    TONE = 'vec3 tone(vec3 c){c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.46);float l=dot(c,vec3(.3,.59,.11));return clamp(mix(vec3(l),c,1.17),0.,1.);}',
    FOG = TONE + 'vec3 air(vec3 c,float d){float f=1.-exp(-pow(d/980.,1.6));return tone(mix(c,sky1,clamp(f,0.,.97)))*dim;}vec3 sun(vec3 c,vec3 n,float s){return c*(mix(vec3(.38,.365,.35),vec3(.51,.56,.63),n.z*.5+.5)*1.36+vec3(1.12,.98,.76)*max(dot(n,S),0.)*.72*s);}',
    // a stripe from a to b, properly averaged when it gets smaller than a pixel
    BAR = 'float bar(float a,float b,float x,float w){w=max(w,.0005);float v=clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);return mix(v,b-a,smoothstep(.45,1.,w));}vec3 skyr(vec3 r){vec3 c=mix(sky1,ZEN,clamp(r.z*1.7,0.,1.));return r.z<.0?mix(c,vec3(.33,.37,.36),.75):c;}';
  const V = 'uniform mat4 M;';
  // flat things on the ground: grass, asphalt, paint
  eye.flat = prog('precision highp float;' + V + 'attribute vec3 p;attribute vec4 c;attribute float m;varying vec3 w;varying vec4 k;varying float q;void main(){w=p;k=c;q=m;gl_Position=M*vec4(p,1.);}',
    HEAD + 'uniform vec2 org;uniform sampler2D ground;uniform vec3 box;varying vec3 w;varying vec4 k;varying float q;uniform sampler2D pr;uniform sampler2D pg;uniform sampler2D ps;uniform sampler2D we;' + NOISE + FOG + BAR + 'void main(){vec3 c=k.rgb;float al=k.a;float d=distance(w,cam);vec2 g=w.xy+org;vec3 v=(w-cam)/d;float px=d*d/max(cam.z,1.)*.0011+d*.0004;'
    + 'if(q<.5){vec4 t=texture2D(ground,(w.xy-box.xy)/box.z);c=t.rgb;float wet=smoothstep(1.05,1.25,c.b/max(c.g,.01));'
    + 'float a=vn(g*.09)*.6+vn(g*.31)*.4;float m=.5;float f1=clamp(1.-px*3.,0.,1.),f2=clamp(1.-px*9.,0.,1.),f3=clamp(1.-px*24.,0.,1.);vec3 gr=c*(.70+.42*a);gr=mix(gr,gr*vec3(1.16,1.03,.70),smoothstep(.5,.8,a)*.4);vec3 p1=texture2D(pg,g/2.3).rgb*2.,p2=texture2D(pg,g/9.7+.37).rgb*2.;vec3 we1=texture2D(we,g/16.3+.4).rgb,we2=texture2D(we,vec2(g.y,-g.x)/53.+.1).rgb;float lu=dot(gr,vec3(.33));gr=mix(vec3(lu),gr,.88)*vec3(.88,.92,.72);gr=mix(gr,lu*vec3(1.30,1.19,.86),clamp(.06+.70*we2.g+.50*(a-.45),0.,.60));gr=mix(gr,vec3(.42,.35,.26),we1.g*(.25+.6*we2.g)*.75);gr*=mix(p1,p2,.36)*(1.+.22*(m-.5)*f1);gr*=mix(1.,.80+.42*p2.g,.8)*.98;'
    + 'vec3 n=normalize(vec3((vn(g*.7+cam.x*.03)-.5)*.10+(vn(g*2.6-cam.y*.05)-.5)*.10*f1,(vn(g*.8+9.)-.5)*.10+(vn(g*2.3+5.)-.5)*.10*f1,1.));vec3 r=reflect(v,n);r.z=abs(r.z);float fr=.05+.95*pow(1.-max(-v.z,0.),4.);vec3 wa=mix(vec3(.06,.30,.36),skyr(r),clamp(fr,.12,.85))+vec3(1.,.95,.8)*pow(max(dot(r,S),0.),140.)*.8;c=mix(gr,wa,wet);}'
    // asphalt: k = metres along, metres across, brightness, lane width
    + 'else if(q<1.5){al=1.;float f1=clamp(1.-px*2.2,0.,1.),f2=clamp(1.-px*22.,0.,1.),f3=clamp(1.-px*60.,0.,1.);float b=.385+.05*k.b;b*=.90+.20*vn(g*.13);if(k.a>.5){float x=fract(k.g/k.a);float tr=smoothstep(.13,.02,abs(x-.25))+smoothstep(.13,.02,abs(x-.75));float oil=smoothstep(.16,.0,abs(x-.5));b*=1.+.085*tr*(.6+.8*vn(vec2(k.r*.05,k.g)))-.10*oil*(.4+vn(vec2(k.r*.16,3.)));float sl=vn(vec2(k.r*.021,floor(k.g/k.a)*7.));b*=1.-.13*smoothstep(.70,.72,sl);}'
    + 'vec3 a1=texture2D(pr,g/1.9).rgb*2.,a2=texture2D(pr,g/6.1+.31).rgb*2.;c=vec3(b*1.01,b*1.0,b*.985)*mix(a1,a2,.30);vec3 wa=texture2D(we,g/16.3).rgb,wb=texture2D(we,vec2(g.y,-g.x)/61.7+.23,4.).rgb;c*=wa.r*2.*mix(1.,wb.r*2.,.8);c*=1.-.16*wa.b*wb.b;c=mix(c,c*vec3(1.035,1.,.94),wb.g);float gl=pow(1.-max(-v.z,0.),6.);c=mix(c,sky1*.86,gl*.40);}'
    + 'else if(q<2.5){float f1=clamp(1.-px*3.,0.,1.),f3=clamp(1.-px*30.,0.,1.);c*=(.92+.15*vn(g*.8))*mix(texture2D(ps,g/2.3).rgb*2.,texture2D(pr,g/1.1).rgb*2.,.45);}'
    + 'else if(q<3.5){float f2=clamp(1.-px*14.,0.,1.);float wr=vn(g*17.)*.6+vn(g*43.)*.4;c*=.97+.05*vn(g*2.);c*=mix(vec3(1.),texture2D(pr,g/1.35).rgb*2.,.55);al*=1.-.30*smoothstep(.62,.9,wr)*f2;}'
    + 'else if(q<4.5){}'
    // light through leaves: k = place inside the crown
    + 'else if(q<5.5){float r=length(k.rg);float n=vn(g*1.7)*.55+vn(g*4.7)*.45;float a=smoothstep(.98,.62,r+.35*(n-.5))*mix(1.,smoothstep(.20,.42,n),clamp(1.-px*2.,0.,1.));if(a<.03)discard;al*=a;c=vec3(.03,.05,.09);}'
    // footpath and kerb: k = metres along, metres across, brightness
    + 'else {float f1=clamp(1.-px*3.,0.,1.),f3=clamp(1.-px*30.,0.,1.);float st=q<6.5?1.5:2.4;float u=k.r/st;float fw=fwidth(u);float jo=bar(.0,.018,fract(u),fw);float pl=h2(vec2(floor(u),q));vec2 kg=w.z<.149&&q>6.5?vec2(k.r,w.z*1.2):g;c=vec3(.70,.685,.65)*k.b*(.93+.10*mix(.5,pl,clamp(1.-fw*1.5,0.,1.)))*(.92+.15*vn(g*.7))*mix(texture2D(ps,kg/2.1).rgb*2.,texture2D(pr,kg/.9).rgb*2.,.35);c*=1.-.55*jo;}'
    + 'gl_FragColor=vec4(air(c,d),al);}');
  // buildings, bridges, poles, cars
  eye.solid = prog('precision highp float;' + V + 'uniform vec4 at;attribute vec3 p;attribute vec3 n;attribute vec2 uv;attribute vec4 c;varying vec3 w;varying vec3 N;varying vec2 t;varying vec4 k;void main(){vec3 q=vec3(p.x*at.z+p.y*at.w,-p.x*at.w+p.y*at.z,p.z)+vec3(at.xy,0.);w=q;N=vec3(n.x*at.z+n.y*at.w,-n.x*at.w+n.y*at.z,n.z);t=uv;k=c;gl_Position=M*vec4(q,1.);}',
    HEAD + 'varying vec3 w;varying vec3 N;varying vec2 t;varying vec4 k;uniform sampler2D pb;uniform sampler2D pt;uniform sampler2D ps;uniform sampler2D pg;uniform sampler2D sg;uniform sampler2D sw;uniform sampler2D f1;uniform sampler2D f2;uniform sampler2D f3;uniform sampler2D ho;uniform sampler2D so;' + NOISE + FOG + BAR + 'void main(){vec3 n=normalize(N);float d=distance(w,cam);vec3 v=(w-cam)/d;vec3 c=k.rgb;float K=floor(k.a+.5);vec2 fw=fwidth(t);vec3 o=sun(c,n,1.);vec3 r=reflect(v,n);float fr=pow(1.-abs(dot(v,n)),3.);float ao=.66+.34*smoothstep(0.,2.6,w.z);'
    // windows look into a dim room and mirror the sky and the street
    + 'if(K>9.5&&K<14.5){vec2 g=vec2(t.x,t.y/3.15);vec2 e=vec2(fw.x,fw.y/3.15);vec2 f=fract(g),i=floor(g);float nf=clamp(1.3-max(e.x,e.y)*2.,0.,1.);float h=mix(.5,h2(i+vec2(7.,3.)),nf),h3=mix(.5,h2(i*1.7+vec2(2.,11.)),nf);vec3 rm=mix(vec3(.07,.09,.11),vec3(.34,.32,.28),step(.62,h)*.75*nf);rm=mix(rm,vec3(.62,.60,.55),step(.80,h3)*bar(.45,1.,f.y,e.y)*nf);vec3 rf=skyr(r)*(.80+.25*vn(vec2(t.x*.37,w.z*.09)));vec3 gl=mix(rm,rf,clamp(.30+.62*fr,0.,.94));'
    + 'if(K<10.5){vec4 p=texture2D(pb,vec2(g.x*.25,-g.y*.25));float gs=1.-smoothstep(.0,.2,abs(p.a-.75));o=sun(mix(p.rgb*1.10,p.rgb*c*1.28,smoothstep(.85,.95,p.a)),n,1.);o=mix(o,rf,gs*clamp(.10+.62*fr,0.,.85));o+=vec3(1.,.93,.8)*pow(max(dot(r,S),0.),60.)*.35*gs;}'
    + 'else if(K<11.5||K>13.5){vec3 p;float gs;if(K>13.5){p=texture2D(f1,vec2(g.x/7.,-g.y/8.)).rgb;gs=1.-smoothstep(.45,.62,p.r);}else{p=texture2D(f3,vec2(g.x/8.,-g.y/10.)).rgb*1.15;gs=smoothstep(.10,.22,p.b);}o=sun(mix(p*c*1.12,p*1.1,gs),n,1.);o=mix(o,rf*(.72+.7*p.g),gs*clamp(.34+.55*fr,0.,.9));o+=vec3(1.,.93,.8)*pow(max(dot(r,S),0.),60.)*.4*gs;}'
    + 'else if(K<12.5){vec3 p=texture2D(f2,vec2(g.x/6.,-g.y/6.)).rgb;float br=smoothstep(.025,.075,p.r-p.b),lu=dot(p,vec3(.33));float pa=step(.4,fract(c.r*37.+c.b*17.));vec3 wl=mix(p*1.25,c*(.55+.95*lu),pa);float gs=(1.-br)*(1.-smoothstep(.52,.62,lu));o=sun(mix(p*1.15,wl,br),n,1.);o=mix(o,rf*(.55+.8*lu),gs*clamp(.24+.55*fr,0.,.85));}'
    + 'else if(K<11.6){float mu=max(bar(.0,.035,f.x,e.x),bar(.5,.53,f.x,e.x)),sp=bar(.0,.20,f.y,e.y);vec3 q=mix(rf,rm,.22*(1.-fr));q=mix(q,rf*.60+c*.10,sp);o=mix(q,sun(c*.8,n,1.),max(mu,bar(.20,.225,f.y,e.y))*.85);o+=vec3(1.,.93,.8)*pow(max(dot(r,S),0.),60.)*.5;}'
    + 'else {float W=bar(.16,.84,f.x,e.x)*bar(.27,.84,f.y,e.y),I=bar(.19,.81,f.x,e.x)*bar(.30,.81,f.y,e.y);float mu=bar(.485,.515,f.x,e.x);float sh=bar(.72,.84,f.y,e.y);vec3 wl=o*(.95+.09*vn(t*vec2(2.,1.3)));wl*=1.-.10*bar(.0,.035,f.y,e.y);wl=mix(wl,wl*1.10,bar(.22,.27,f.y,e.y)*bar(.13,.87,f.x,e.x));vec3 fm=sun(vec3(.86),n,.8);o=mix(wl,mix(fm,gl*(1.-.45*sh),I),W);o=mix(o,fm,mu*I);}'
    // the street floor: shop windows
    + 'if(K>12.5||K<10.5){float z=t.y;if(z<3.5){vec4 p=texture2D(so,vec2(t.x*.2,1.-z/3.6));float gs=1.-smoothstep(.0,.2,abs(p.a-.75));o=sun(p.rgb*1.15,n,1.);o=mix(o,rf,gs*clamp(.08+.6*fr,0.,.8));}}o*=ao;}'
    // houses: every wall piece was modelled with real depth and lit by the sun
    + 'else if(K>1.5&&K<2.5){vec4 p=texture2D(ho,t,-.35);float gs=1.-smoothstep(.0,.2,abs(p.a-.75)),wl=smoothstep(.85,.95,p.a);o=sun(mix(p.rgb*1.12,p.rgb*c*1.18,wl),n,1.);vec3 rf=skyr(r)*(.75+.3*vn(vec2(w.x+w.y,w.z)*.9));o=mix(o,rf,gs*clamp(.10+.62*fr,0.,.85));o*=.78+.22*smoothstep(0.,.9,w.z);}'
    + 'else if(K>14.5&&K<15.5){vec2 q=fract(w.xy*3.);o=mix(o,skyr(r),.16+.5*fr)+vec3(1.,.95,.85)*pow(max(dot(r,S),0.),50.)*.5;}'
    + 'else if(K>2.5&&K<3.5){o*=texture2D(pt,t*vec2(.4167,.39)).rgb*2.;o*=.86+.26*vn(t*.6);}'
    + 'else if(K>5.5&&K<6.5){float a=fract(t.x*4.4);o*=1.-.24*bar(.0,.28,a,fw.x*4.4)+.10*bar(.28,.5,a,fw.x*4.4);o+=vec3(.9,.88,.8)*pow(max(dot(r,S),0.),18.)*.22;o=mix(o,skyr(r),.08+.18*fr);}'
    + 'else if(K>15.5&&K<16.5){vec4 q=texture2D(sg,vec2(t.x*.25,t.y));if(q.a<.5)discard;o=q.rgb/q.a*(.72+.3*max(dot(n,S),0.));}'
    + 'else if(K>17.5){vec4 q=texture2D(sw,t,-.6);if(q.a<.5)discard;o=q.rgb/q.a*(.76+.28*max(dot(n,S),0.));}'
    + 'else if(K>16.5){o*=texture2D(pg,t*.8).rgb*texture2D(pg,t*vec2(.23,.31)+.4).rgb*4.*(.55+.45*smoothstep(0.,1.3,w.z));}'
    + 'else if(K>3.5&&K<4.5){o=c;}'
    + 'else if(K>4.5&&K<5.5){o=o*.92+skyr(r)*(.09+.38*fr)+vec3(1.,.95,.85)*pow(max(dot(r,S),0.),90.)*.9;}'
    + 'else if(K>6.5&&K<7.5){o=mix(vec3(.05,.06,.07),skyr(r),clamp(.26+.6*fr,0.,.92))+vec3(1.,.95,.85)*pow(max(dot(r,S),0.),120.)*.8;}'
    + 'else if(K>8.5&&K<9.5){o=mix(vec3(.30,.40,.44),skyr(r),clamp(.35+.5*fr,0.,.9));}'
    + 'else if(K>7.5&&K<8.5){float a=max(0.,1.-length(max(abs(t)-vec2(.45,.72),0.)/vec2(.55,.28)));gl_FragColor=vec4(vec3(.015,.02,.035)*dim,a*a*(3.-2.*a)*.68);return;}'
    + 'else {vec2 cu=abs(n.z)>.5?w.xy:vec2(w.x+w.y,w.z);o*=mix(vec3(1.),texture2D(ps,cu/3.).rgb*2.,.7)*mix(1.,ao,.6*(1.-abs(n.z)));}'
    + 'gl_FragColor=vec4(air(o,d),1.);}');
  // trees always face me
  eye.tree = prog('precision highp float;' + V + 'uniform vec3 cam;attribute vec3 p;attribute vec4 q;varying vec2 t;varying float d;varying vec3 tn;void main(){float h=fract(sin(dot(floor(p.xy*4.),vec2(12.99,78.23)))*4375.5);tn=mix(vec3(.84,.87,.84),vec3(1.10,1.05,.98),h);vec2 f=normalize(p.xy-cam.xy+vec2(.001));vec3 w=vec3(p.xy+vec2(f.y,-f.x)*q.x*q.z,p.z*q.z*2.);d=distance(w,cam);float row=fract(h*7.31)>.5?.5:0.;t=vec2((q.w+q.x*(h>.5?.492:-.492)+.5)*.25,row+.002+.496*(1.-p.z));gl_Position=M*vec4(w,1.);}',
    HEAD + 'uniform sampler2D leaf;varying vec2 t;varying float d;varying vec3 tn;' + FOG + 'void main(){vec4 c=texture2D(leaf,t,-.7);float a=clamp((c.a-.42)/max(fwidth(c.a),.06)+.5,0.,1.);if(a<.08)discard;gl_FragColor=vec4(air(c.rgb/max(c.a,.01)*tn,d),a);}');
  eye.sky = prog('attribute vec2 p;varying vec2 t;void main(){t=p;gl_Position=vec4(p,1.,1.);}', 'precision highp float;varying vec2 t;uniform vec4 v;uniform vec3 sky0;uniform vec3 sky1;uniform float dim;uniform sampler2D ph;uniform sampler2D fa;uniform vec4 wd0;uniform vec4 wd1;' + NOISE + TONE + 'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(1.7,9.2);a*=.5;}return s;}void main(){float y=(t.y-v.x)*v.y,x=t.x*v.w;float a=v.z+atan(x),h=atan(y,sqrt(1.+x*x));vec3 c=texture2D(ph,vec2(.4976+(a+.852)*.1591549,1.-max(h,.004)*.63662)).rgb;c=pow(c,vec3(.92))*1.08;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.22);c=mix(sky1,c,smoothstep(-.01,.10,h));if(h<.075){float u=a*.1591549;vec4 f=texture2D(fa,vec2(fract(u)*1.,1.-clamp(h/.066,0.,1.)),-.4);vec4 f2=texture2D(fa,vec2(fract(u*2.+.31),1.-clamp(h/.034,0.,1.)));vec3 lf=mix(vec3(.40,.44,.34),sky1,.38);float al=smoothstep(.0135,.0085,h+.004*vn(vec2(u*900.,1.)));vec3 t=lf*al;t=mix(t,mix(f2.rgb,sky1*f2.a,.46),0.)*(1.-f2.a)+mix(f2.rgb,sky1*f2.a,.46);al=al*(1.-f2.a)+f2.a;t=t*(1.-f.a)+mix(f.rgb*1.05,sky1*f.a,.30);al=al*(1.-f.a)+f.a;float k=fract(u)*8.;vec4 i=vec4(k);vec4 q0=max(0.,1.-1.)*i;float w=dot(wd0,max(vec4(0.),1.-min(abs(i-vec4(0.,1.,2.,3.)),8.-abs(i-vec4(0.,1.,2.,3.)))))+dot(wd1,max(vec4(0.),1.-min(abs(i-vec4(4.,5.,6.,7.)),8.-abs(i-vec4(4.,5.,6.,7.)))));w=smoothstep(.25,.75,w)*smoothstep(-.004,.0,h);c=c*(1.-al*w)+t*w;}c=tone(c);gl_FragColor=vec4(c*dim,1.);}');
  eye.b = { stat: gl.createBuffer(), dyn: gl.createBuffer(), solid: gl.createBuffer(), tree: gl.createBuffer(), sky: gl.createBuffer(), car: gl.createBuffer(), shade: gl.createBuffer(), up: gl.createBuffer() };
  gl.bindBuffer(gl.ARRAY_BUFFER, eye.b.sky); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  eye.max = gl.getParameter(gl.MAX_TEXTURE_SIZE); eyeLeaves(); eyePhotos();
  const more = (f, px, alpha) => { const t = gl.createTexture(), m = new Image(), F = alpha ? gl.RGBA : gl.RGB; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, F, 1, 1, 0, F, gl.UNSIGNED_BYTE, new Uint8Array(px)); m.onload = () => { try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alpha === true); gl.texImage2D(gl.TEXTURE_2D, 0, F, F, gl.UNSIGNED_BYTE, m); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (alpha === true) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); else { const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); } } catch { } }; m.src = f; return t; };
  eye.wear = more('p-wear.jpg', [128, 0, 0]); eye.ho = more('p-house.webp', [205, 203, 198, 255], 2); eye.so = more('p-shops.webp', [90, 88, 84, 255], 2); eye.pic[3] = more('p-flats.webp', [170, 170, 166, 255], 2); eye.far = more('p-far.webp', [0, 0, 0, 0], true);
}
// photographs of asphalt, grass, concrete, brick and roof tiles; plain grey until they are here
function eyePhotos() {
  const gl = eye.gl, an = gl.getExtension('EXT_texture_filter_anisotropic'); eye.pic = ['road', 'grass', 'stone', 'brick', 'roof', 'sky', 'f1', 'f2', 'f3'].map(f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(f === 'sky' ? [165, 185, 198] : [128, 128, 128])); const m = new Image(); m.onload = () => { try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m); if (f === 'sky') { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return; } gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); } catch { } }; if (f !== 'brick') m.src = 'p-' + f + '.jpg'; return t; });
  // road signs: give way, stop, bus
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const k = c.getContext('2d'), t = gl.createTexture(), poly = P => { k.beginPath(); P.forEach(([a, b], i) => i ? k.lineTo(a, b) : k.moveTo(a, b)); k.closePath(); }; k.lineJoin = 'round'; k.textAlign = 'center'; k.textBaseline = 'middle';
  poly([[10, 16], [118, 16], [64, 112]]); k.fillStyle = '#f6f6f4'; k.fill(); k.lineWidth = 15; k.strokeStyle = '#c4201f'; k.stroke(); k.fillStyle = '#111'; k.font = '700 15px sans-serif'; k.fillText('GIVE', 64, 38); k.fillText('WAY', 64, 55);
  poly(Array.from({ length: 8 }, (_, i) => [192 + 60 * Math.cos(PI / 8 + i * PI / 4), 64 + 60 * Math.sin(PI / 8 + i * PI / 4)])); k.fillStyle = '#f6f6f4'; k.fill(); poly(Array.from({ length: 8 }, (_, i) => [192 + 54 * Math.cos(PI / 8 + i * PI / 4), 64 + 54 * Math.sin(PI / 8 + i * PI / 4)])); k.fillStyle = '#bf1d1d'; k.fill(); k.fillStyle = '#fff'; k.font = '800 38px sans-serif'; k.fillText('STOP', 192, 67, 92);
  k.fillStyle = '#f3c318'; k.beginPath(); k.roundRect ? k.roundRect(268, 6, 104, 116, 12) : k.rect(268, 6, 104, 116); k.fill(); k.fillStyle = '#141414'; k.fillRect(288, 26, 64, 50); k.fillStyle = '#f3c318'; k.fillRect(295, 34, 50, 22); k.fillStyle = '#141414'; k.fillRect(294, 76, 12, 9); k.fillRect(334, 76, 12, 9); k.font = '800 19px sans-serif'; k.fillText('BUS', 320, 105);
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); eye.pic.push(t);
}
// painted crowns: gum, fig, bush, palm
function eyeLeaves() {
  const gl = eye.gl, t = eye.leaf = gl.createTexture(), m = new Image(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  m.onload = () => { try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } catch { } }; m.src = 'p-tree.webp';
}
// solid vertices: place, facing, wall place, colour + kind (0 plain, 1 tower, 2 house, 3 roof, 4 glow, 5 car paint)
function face(o, P, n, c, kind, uv) { for (const i of P.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) o.push(P[i][0], P[i][1], P[i][2], n[0], n[1], n[2], uv ? uv[i][0] : 0, uv ? uv[i][1] : 0, c[0], c[1], c[2], kind); }
function norm3(a, b, c) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l); }
function box(o, x0, y0, z0, x1, y1, z1, c, kind = 0) { const p = (x, y, z) => [x, y, z]; face(o, [p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)], [0, -1, 0], c, kind); face(o, [p(x1, y1, z0), p(x0, y1, z0), p(x0, y1, z1), p(x1, y1, z1)], [0, 1, 0], c, kind); face(o, [p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)], [1, 0, 0], c, kind); face(o, [p(x0, y1, z0), p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1)], [-1, 0, 0], c, kind); face(o, [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], [0, 0, 1], c, kind); }
// a curve that runs through every point: bends are round, straight parts stay cheap, sharp corners stay corners
function curve(p, fine = 1) {
  const n = p.length; if (n < 3) return p; const D = [], L = []; for (let i = 1; i < n; i++) { const X = p[i][0] - p[i - 1][0], Y = p[i][1] - p[i - 1][1], l = hyp(X, Y) || 1e-6; L.push(l); D.push([X / l, Y / l]); }
  const T = p.map((_, i) => { if (!i) return [D[0], D[0]]; if (i === n - 1) return [D[n - 2], D[n - 2]]; const a = D[i - 1], b = D[i]; if (a[0] * b[0] + a[1] * b[1] < .5) return [a, b]; const wa = 1 / L[i - 1], wb = 1 / L[i], X = a[0] * wa + b[0] * wb, Y = a[1] * wa + b[1] * wb, l = hyp(X, Y) || 1; return [[X / l, Y / l], [X / l, Y / l]]; });
  const o = [p[0]]; for (let i = 1; i < n; i++) { const a = p[i - 1], b = p[i], l = L[i - 1], u = T[i - 1][1], v = T[i][0], d = D[i - 1], hx = c => Math.min(l, 45, 2.7 / Math.max(.001, Math.sqrt(Math.max(0, 1 - Math.min(1, c) ** 2)))), hu = hx(u[0] * d[0] + u[1] * d[1]), hv = hx(v[0] * d[0] + v[1] * d[1]), bend = Math.acos(Math.max(-1, Math.min(1, u[0] * d[0] + u[1] * d[1]))) + Math.acos(Math.max(-1, Math.min(1, v[0] * d[0] + v[1] * d[1]))), m = l < .5 ? 1 : Math.min(24, Math.max(1, Math.ceil(Math.min(bend / .022, l / .55) * fine))); for (let k = 1; k <= m; k++) { const t0 = k / m, t = l > 60 ? t0 + (t0 * (1 - t0) * (2 * t0 - 1)) * .9 : t0, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2; o.push(k === m ? b : [h1 * a[0] + h2 * hu * u[0] + h3 * b[0] + h4 * hv * v[0], h1 * a[1] + h2 * hu * u[1] + h3 * b[1] + h4 * hv * v[1]]); } } return o;
}
// how high my road lies, metre by metre: it climbs to a bridge and comes down again, and is flat where other streets join
function climb(R) {
  const n = R.lev.length, br = R.br = new Uint8Array(n), h = new Float32Array(n), D = new Float32Array(n).fill(1e9); for (let i = 0; i < n; i++) if (R.lev[i] > 0 && !R.tun[i]) { let j = i; while (j < n && R.lev[j] > 0 && !R.tun[j]) j++; for (let k = i; k < j; k++) { br[k] = 1; if ((j - i) * STEP > 22) D[k] = 0; } i = j; }
  for (let i = 1; i < n; i++) D[i] = Math.min(D[i], D[i - 1] + STEP); for (let i = n - 2; i >= 0; i--) D[i] = Math.min(D[i], D[i + 1] + STEP); if (!D.some(d => d < 90)) return R.hz = h;
  const J = [0, R.L]; for (const z of R.segs) if ((arms.get(z.d & 1 ? z.e.a : z.e.b) || []).length > 2) J.push(z.s1); J.sort((a, b) => a - b); let q = 0; for (let i = 0; i < n; i++) { const s = i * STEP; while (q < J.length - 1 && Math.abs(J[q + 1] - s) <= Math.abs(J[q] - s)) q++; h[i] = R.tun[i] ? 0 : Math.min(5.6 * ease(Math.max(0, 1 - D[i] / 90)), .07 * Math.max(0, Math.abs(J[q] - s) - 14)); }
  for (let k = 0; k < 24; k++) { const c = h.slice(); for (let i = 1; i < n - 1; i++) h[i] = (c[i - 1] + c[i] * 2 + c[i + 1]) / 4; } for (let i = 0; i < n; i++) if (h[i] < .03) h[i] = 0; return R.hz = h;
}
// where a ramp joins (k 1) or leaves (k 0) a bigger one-way road: which road, on which side, how far from its middle
const TAPER = 110;
function rampJ(e, k) {
  if (!e.one || !e.link || e.ring || e.up) return null; const N = k ? e.b : e.a, A = arms.get(N) || []; if (A.length < 3) return null; const t = Math.min(34, e.L * .8), u = at(e, k, t), o = at(e, k, 0), l = hyp(u.x - o.x, u.y - o.y) || 1; let f = null, h = null;
  for (const [q, m] of A) { if (q === e || !q.one || q.ring || q.link || q.c > e.c) continue; const v = at(q, m, Math.min(34, q.L * .8)), g = hyp(v.x - o.x, v.y - o.y) || 1, c = ((v.x - o.x) * (u.x - o.x) + (v.y - o.y) * (u.y - o.y)) / g / l; if (m === k && c > .88) f = q; else if (m !== k && c < -.85) h = q; }
  if (!f || !h || f.up || h.up || f.L < 40 || h.L < 60 || e.L < 60) return null; const c = at(f, k, t), sg = k ? -1 : 1, lat = ((u.y - c.y) * c.dx - (u.x - c.x) * c.dy) * sg; if (Math.abs(lat) < 1.5) return null; return { e, f, h, k, side: Math.sign(lat), Lx: f.w / 2 + e.w / 2 - 1.2, sg, T: Math.min(TAPER, h.L * .8) };
}
const besideF = (J, r, k, t, L) => { const c = at(r, k, t), g = k ? -1 : 1; return [c.x - c.dy * g * L, c.y + c.dx * g * L]; };
const rampL = (J, T) => { const lat = t => { const u = at(J.e, J.k, t), c = at(J.f, J.k, t); return ((u.y - c.y) * c.dx - (u.x - c.x) * c.dy) * J.sg * J.side; }, l0 = Math.max(J.Lx * .9, lat(T)), l1 = lat(Math.min(T + 12, J.e.L)), sl = (l1 - lat(T)) / 12 * T; return t => { const x = t / T, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * J.Lx + (3 * x2 - 2 * x3) * l0 + (x3 - x2) * Math.max(-6, Math.min(6, sl)); }; };
const rampT = J => Math.min(95, J.e.L * .6, J.f.L * .9);
// the ramp as it is really built: beside the big road, not into the middle of it
function rampP(e, Js) {
  let p = e.p; for (const J of Js) { const V = [], T = rampT(J), lf = rampL(J, T); let t = 0; for (; t <= T; t += 4) V.push(besideF(J, J.f, J.k, t, J.side * lf(t)));
    const cu = cum(p), L = cu[cu.length - 1], keep = p.filter((_, i) => J.k ? cu[i] < L - t - 6 : cu[i] > t + 6); p = J.k ? [...keep, ...V.reverse()] : [...V, ...keep]; } return p.length > 1 ? p : e.p;
}
// my own line follows that, only in the view from the car
function mergeLane(R, s) {
  const P = R.lane.map(p => [p[0], p[1]]), n = P.length; for (let j = 1; j < R.segs.length; j++) { const a = R.segs[j - 1], b = R.segs[j]; if (b.s0 < s - 400 || b.s0 > s + 900 || a.d & 1 || b.d & 1) continue; const join = a.e.link && !b.e.link, J = join ? rampJ(a.e, 1) : !a.e.link && b.e.link ? rampJ(b.e, 0) : null; if (!J || J.h !== (join ? b.e : a.e)) continue; const i0 = Math.round(b.s0 / STEP), d = join ? -1 : 1; let i1 = i0;
    const TT = rampT(J), lf = rampL(J, TT); for (let t = 0; t <= TT; t += STEP) { const i = i0 + d * t / STEP; if (i < 1 || i > n - 2) break; P[i] = besideF(J, J.f, J.k, t, J.side * lf(t)); i1 = i; }
    let i2 = i0; for (let t = STEP; t < J.T; t += STEP) { const i = i0 - d * t / STEP; if (i < 1 || i > n - 2) break; const w = ease(1 - t / J.T), q = besideF(J, J.h, 1 - J.k, t, J.side * J.Lx); P[i] = [P[i][0] + (q[0] - P[i][0]) * w, P[i][1] + (q[1] - P[i][1]) * w]; i2 = i; }
    for (let k = 0; k < 10; k++) for (let i = Math.max(1, Math.min(i1, i2) - 12); i < Math.min(n - 1, Math.max(i1, i2) + 12); i++) P[i] = [(P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4]; }
  const a = Math.max(1, Math.round((s - 500) / STEP)), b = Math.min(n - 2, Math.round((s + 1000) / STEP)); if (b - a < 20) return P; const wt = new Float32Array(b + 2).fill(1), B = P.map(p => p.slice());
  for (const m of R.man) if (m.k === 'turn' || m.k === 'ring') { const u = m.s - 10, v = (m.end || m.s) + 10; for (let i = Math.max(a, Math.floor((u - 40) / STEP)); i <= Math.min(b, Math.ceil((v + 40) / STEP)); i++) { const t = i * STEP, d = t < u ? u - t : t > v ? t - v : 0; wt[i] = Math.min(wt[i], d / 40); } }
  for (let i = a; i < Math.min(b, a + 30); i++) wt[i] *= (i - a) / 30; for (let i = b; i > Math.max(a, b - 30); i--) wt[i] *= (b - i) / 30; for (let i = 0; i < 20; i++) { const j = n - 2 - i; if (j <= b && j >= a) wt[j] *= i / 20; if (i + 1 >= a) wt[i + 1] *= i / 20; }
  for (let k = 0; k < 130; k++) { let px = P[a - 1][0], py = P[a - 1][1]; for (let i = a; i <= b; i++) { const p = P[i], x = p[0], y = p[1], w = wt[i] * .5; p[0] += ((px + P[i + 1][0]) / 2 - x) * w; p[1] += ((py + P[i + 1][1]) / 2 - y) * w; px = x; py = y; if (k % 10 === 9) { const X = p[0] - B[i][0], Y = p[1] - B[i][1], d = hyp(X, Y); if (d > 1.15) { p[0] = B[i][0] + X * 1.15 / d; p[1] = B[i][1] + Y * 1.15 / d; } } } }
  ironed(R, P, s - 460, s + 960); keepIn(R, P, s - 460, s + 960); middle(R, P, s - 460, s + 960); return ironed(R, P, s - 460, s + 960, .3);
}
const hill = s => { const H = route.hz || climb(route), k = Math.max(0, Math.min(H.length - 1.001, s / STEP)), i = Math.floor(k); return H[i] + (H[i + 1] - H[i]) * (k - i); };
const hillAt = (x, y) => { let d = 2025, h = 0, b = 0; for (const q of eye.hills || []) { const e = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (e < d) { d = e; h = q[2]; b = q[3]; } } eye.onBr = b; return h; };
// smooth the bends of a street
const bendy = p => { if (p.length < 3) return p; const o = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], c = p[i], b = p[i + 1], la = hyp(a[0] - c[0], a[1] - c[1]) || 1, lb = hyp(b[0] - c[0], b[1] - c[1]) || 1, ra = Math.min(6, la * .4) / la, rb = Math.min(6, lb * .4) / lb, A = [c[0] + (a[0] - c[0]) * ra, c[1] + (a[1] - c[1]) * ra], B = [c[0] + (b[0] - c[0]) * rb, c[1] + (b[1] - c[1]) * rb]; o.push(A, [(A[0] + 2 * c[0] + B[0]) / 4, (A[1] + 2 * c[1] + B[1]) / 4], B); } o.push(p[p.length - 1]); return o; };
// a band along a line. flat vertices: place, colour + alpha, kind (0 ground, 1 asphalt, 2 concrete, 3 paint, 4 plain)
function band(o, p, w, c, m, z = 0, al = null, d0 = 0) {
  const n = p.length; if (n < 2) return; let L = null, s = 0; const uv = c.length < 3; for (let i = 0; i < n; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], X = v[0] - u[0], Y = v[1] - u[1], l = hyp(X, Y) || 1, ax = -Y / l, ay = X / l, a = al ? al[i] : uv && c.length > 1 ? c[1] : 1, h = w / 2, H = typeof z === 'function' ? z(i) : z; if (i) s += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const N = [p[i][0] + ax * (d0 + h) - eye.ox, p[i][1] + ay * (d0 + h) - eye.oy, p[i][0] + ax * (d0 - h) - eye.ox, p[i][1] + ay * (d0 - h) - eye.oy, a, H, s];
    if (L && (a > 0 || L[4] > 0 || uv)) { const q = (N, k) => uv ? o.push(N[k], N[k + 1], N[5], N[6], k ? w : 0, c[0], N[4], m) : o.push(N[k], N[k + 1], N[5], c[0], c[1], c[2], N[4], m); q(L, 0); q(L, 2); q(N, 2); q(L, 0); q(N, 2); q(N, 0); } L = N; }
}
// the upright side of a kerb
function lip(o, p, d, c, z = KERB, zs = null) { const n = p.length; if (n < 2) return; let L = null, s = 0; for (let i = 0; i < n; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], X = v[0] - u[0], Y = v[1] - u[1], l = hyp(X, Y) || 1; if (i) s += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const N = [p[i][0] - Y / l * d - eye.ox, p[i][1] + X / l * d - eye.oy, s, zs ? zs[i] : 0]; if (L) for (const [q, h] of [[L, z], [N, z], [N, 0], [L, z], [N, 0], [L, 0]]) o.push(q[0], q[1], h + q[3], q[2], h, c, 1, 7); L = N; } }
const KERB = .15;
function fan(o, P, c, m, z = 0) { const T = ears(P), uv = c.length < 3; for (const i of T) uv ? o.push(P[i][0] - eye.ox, P[i][1] - eye.oy, z, 0, 0, c[0], 0, m) : o.push(P[i][0] - eye.ox, P[i][1] - eye.oy, z, c[0], c[1], c[2], 1, m); }
const dense2 = (p, g) => { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], n = Math.ceil(hyp(v[0] - u[0], v[1] - u[1]) / g); for (let k = 1; k <= n; k++) q.push([u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n]); } return q; };
const disc = (x, y, r) => Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * PI / 6) * r, y + Math.sin(i * PI / 6) * r]);
function dashes(p, on, off) { const o = []; let c = null, left = on, ink = true; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = hyp(b[0] - a[0], b[1] - a[1]); let t = 0; while (t < L) { const s = Math.min(left, L - t), A = [a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L], B = [a[0] + (b[0] - a[0]) * (t + s) / L, a[1] + (b[1] - a[1]) * (t + s) / L]; if (ink) { if (!c) o.push(c = [A]); c.push(B); } t += s; left -= s; if (left < 1e-6) { ink = !ink; left = ink ? on : off; c = null; } } } return o; }
// how high a bridge lies above the level I drive on
const mineToo = (e, o) => { if (route.ids.has(e.i)) return true; const w = (e.w || 8) / 2, n = o.p.length - 1; for (const [x, y, l] of route.near || []) { if (hyp(o.p[0][0] - x, o.p[0][1] - y) < w + 3.5 || hyp(o.p[n][0] - x, o.p[n][1] - y) < w + 3.5) return true; if (l >= o.l && Math.abs(o.p[0][0] - x) < 900 && apart(x, y, o.p) < w + 16) return true; } return false; };
const deckZ = l => { const h = eye.lev > 0 && eye.Hb > 1 ? (l - eye.lev) * 6 + eye.Hb : (l - eye.lev) * 6; return h < .3 ? 0 : h; };
const disc8 = z => [[-.10, z - .10], [.10, z - .10], [.10, z + .10], [-.10, z + .10]];
function post(o, x, y, r0, r1, z0, z1, c, k = 0) { for (let i = 0; i < 8; i++) { const a = i * PI / 4, b = a + PI / 4, f = (t, r, z) => [x + Math.cos(t) * r, y + Math.sin(t) * r, z], P = [f(a, r0, z0), f(b, r0, z0), f(b, r1, z1), f(a, r1, z1)]; [0, 1, 2, 0, 2, 3].forEach(j => { const t = j === 0 || j === 3 ? a : b; o.push(...P[j], Math.cos(t), Math.sin(t), 0, 0, 0, ...c, k); }); } }
const late = () => performance.now() - eye.t1 > 5;
// one slice; the scene on screen keeps its own zero point until the new one is ready
function eyeStep(all) { const B = eye.job, o = [eye.ox, eye.oy]; if (!B) return false; eye.ox = B.x; eye.oy = B.y; eye.t1 = all ? Infinity : performance.now(); const t = performance.now(), r = B.it.next(); eye.slice = performance.now() - t; if (r.done) { eye.job = null; eyeRoute(); return true; } eye.ox = o[0]; eye.oy = o[1]; return false; }
const at0 = (e, f) => { const q = at(e, 0, e.L * f); return [q.x, q.y]; };
function* eyeBuild(x, y, h) {
  const t0 = performance.now(), gl = eye.gl, ox = eye.ox = x, oy = eye.oy = y, fxx = Math.sin(h), fyy = Math.cos(h), R0 = 430, inn = eye.inn, list = [], seen = new Set(), K = k => Math.floor(k / CELL);
  const keepB = (X, Y, r, far = R0, back = 110) => { const dx = X - x, dy = Y - y, d = hyp(dx, dy); return d < far + r && (d < back + r || dx * fxx + dy * fyy > d * .45 - r); };
  for (let i = K(x - R0); i <= K(x + R0); i++) for (let j = K(y - R0); j <= K(y + R0); j++) for (const id of grid.get(i + ',' + j) || []) if (!seen.has(id)) { seen.add(id); const e = E[id], b = e.bb; if (b[0] < x + R0 && b[2] > x - R0 && b[1] < y + R0 && b[3] > y - R0 && (e.L > 150 || keepB((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, e.L / 2))) list.push(e); }
  const LT = [], SG = [], SV = [], KT = [], KF = [], GU = [], town = e => { if (e.tn === undefined) { const m = e.p[e.p.length >> 1]; let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) n += (blds.get((K(m[0]) + a) + ',' + (K(m[1]) + b)) || []).length; if (n > 5) e.tn = true; return n > 5; } return e.tn; }, S = [], W2 = [], RD = [], PT = [], NM = [], solid = [], up = [], upP = []; const nodes = new Map(), wd = e => e.w || (e.one ? .62 : 1) * W[e.c];
  const stuff = (k, R, fn) => { for (const t of tiles) if (t.on && t.x3 && t.x3[k] && t.x < x + R && t.x + t.s > x - R && t.y < y + R && t.y + t.s > y - R) { const A = t.x3[k]; if (typeof A[0] === 'number') { for (let i = 0; i < A.length; i += 2) { const X = t.x + A[i] / 2, Y = t.y + A[i + 1] / 2; if (Math.abs(X - x) < R && Math.abs(Y - y) < R) fn(X, Y); } } else for (const q of A) { let X = t.x + q[0] / 2, Y = t.y + q[1] / 2; if (Math.abs(X - x) > R + 250 || Math.abs(Y - y) > R + 250) continue; const p = [[X, Y]]; for (let i = 2; i < q.length; i += 2) p.push([X += q[i] / 2, Y += q[i + 1] / 2]); if (p.some(v => hyp(v[0] - x, v[1] - y) < R)) fn(p); } } };
  const inPoly = (P, X, Y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y) && X < (P[j][0] - P[i][0]) * (Y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; }, bbx = P => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [X, Y] of P) { a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y); } return [a, b, c, d]; }, LOT = [], PK = [], AR = [], hitP = (S, X, Y) => S.some(([P, b]) => X > b[0] && X < b[2] && Y > b[1] && Y < b[3] && inPoly(P, X, Y));
  if (!inn) { stuff('k', 420, p => { if (p.length > 2) LOT.push([p, bbx(p)]); }); stuff('pk', 1000, p => { if (p.length > 2) PK.push([p, bbx(p)]); }); stuff('ar', 600, p => { if (p.length > 2) AR.push([p, bbx(p)]); }); }
  const HI = new Set(); if (inn) list.splice(0, list.length, ...list.filter(e => route.ids.has(e.i)));
  const US = [], UK = [], UF = [], UR = [], UG = [], UP = [], LIFT = new Set(), anyH = (eye.hills || []).some(q => q[2] > .02);
  const lifted = e => { if (!anyH || inn || e.tun) return false; if (route.ids.has(e.i)) return e.p.some(p => hillAt(p[0], p[1]) > .02) || hillAt(...at0(e, .5)) > .02; if (!e.one || e.link || e.ring) return false; const m = at(e, 0, e.L / 2); let d = 28, c = 0, k = -1; (route.near || []).forEach((q, i, A) => { const g = hyp(q[0] - m.x, q[1] - m.y); if (g < d && i + 1 < A.length) { d = g; k = i; const X = A[i + 1][0] - q[0], Y = A[i + 1][1] - q[1]; c = Math.abs(X * m.dx + Y * m.dy) / (hyp(X, Y) || 1); } }); return k >= 0 && c > .95 && e.p.every(p => hyp(p[0] - x, p[1] - y) > 380 || route.near.some(q => hyp(q[0] - p[0], q[1] - p[1]) < 34)) && e.p.some(p => hillAt(p[0], p[1]) > .02); };
  // the body of a raised road: grass banks on the way up, a concrete edge with a rail on the bridge itself
  const body = (p, w, zs, B) => { const n = p.length; for (const sd of [1, -1]) { let L = null; for (let i = 0; i < n; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], X = v[0] - u[0], Y = v[1] - u[1], l = hyp(X, Y) || 1, ax = -Y / l * sd, ay = X / l * sd, z = zs[i], a = w / 2 + 1.1, f = a + (B[i] ? .02 : 1 + z * 1.7), N = { a: [p[i][0] + ax * a - ox, p[i][1] + ay * a - oy, z + .1], f: [p[i][0] + ax * f - ox, p[i][1] + ay * f - oy, B[i] ? Math.max(0, z - 1.3) : 0], q: d => [p[i][0] + ax * d - ox, p[i][1] + ay * d - oy], z, n: [ax, ay, 0], b: B[i] };
        if (L) { const c = L.b && N.b; if (L.z > .02 || N.z > .02) for (const v of [L.a, N.a, N.f, L.a, N.f, L.f]) c ? US.push(...v, .60, .59, .56, 1, 2) : US.push(...v, 0, 0, 0, 1, 0);
          if (c && hyp(p[i][0] - x, p[i][1] - y) < 330) { const cn = [.74, .73, .70], P = (M, d, z) => [...M.q(d), M.z + z], e0 = w / 2 + .62, e1 = w / 2 + .92, inw = N.n.map(v => -v); face(solid, [P(L, e0, 0), P(N, e0, 0), P(N, e0, .82), P(L, e0, .82)], inw, cn, 0); face(solid, [P(L, e0, .82), P(N, e0, .82), P(N, e1, .82), P(L, e1, .82)], [0, 0, 1], cn, 0); face(solid, [P(L, e1, -1.2), P(N, e1, -1.2), P(N, e1, .82), P(L, e1, .82)], N.n, cn, 0); for (const h of [1.02, 1.26]) face(solid, [P(L, e0 + .14, h), P(N, e0 + .14, h), P(N, e0 + .14, h + .075), P(L, e0 + .14, h + .075)], inw, [.70, .72, .74], 5); } }
        L = N; } let s = 0, last = -9; for (let i = 1; i < n; i++) { const X = p[i][0] - p[i - 1][0], Y = p[i][1] - p[i - 1][1], l = hyp(X, Y) || 1; if (B[i] && B[i - 1]) for (let t = 0; t < l; t += .5) if (s + t - last > 3) { last = s + t; const a = sd * (w / 2 + .76), X0 = p[i - 1][0] + X * t / l - Y / l * a, Y0 = p[i - 1][1] + Y * t / l + X / l * a, z = zs[i - 1] + (zs[i] - zs[i - 1]) * t / l; if (hyp(X0 - x, Y0 - y) < 150) box(solid, X0 - ox - .05, Y0 - oy - .05, z + .8, X0 - ox + .05, Y0 - oy + .05, z + 1.3, [.62, .64, .66]); } s += l; } }
    for (let i = 1; i < n; i++) if (B[i] !== B[i - 1]) { const X = p[i][0] - p[i - 1][0], Y = p[i][1] - p[i - 1][1], l = hyp(X, Y) || 1; band(UP, [[p[i][0] - Y / l * w / 2, p[i][1] + X / l * w / 2], [p[i][0] + Y / l * w / 2, p[i][1] - X / l * w / 2]], .28, [.10, .10, .11], 4, zs[i]); } };
  const TP = [], RJ = new Map(); if (!inn) for (const e of list) if (e.one && e.link) { const J = [rampJ(e, 0), rampJ(e, 1)].filter(Boolean); if (J.length) { RJ.set(e.i, rampP(e, J)); for (const j of J) { const o = [], i = [], g = []; for (let t = 0; t <= j.T; t += 5) { const x = 1 - t / j.T, m = j.h.w / 2, L = j.Lx + e.w / 2; o.push(besideF(j, j.h, 1 - j.k, t, j.side * (m + (L - m) * x))); i.push(besideF(j, j.h, 1 - j.k, t, j.side * (m - .6))); g.push(besideF(j, j.h, 1 - j.k, t, j.side * (m - .1))); } const P = [...o, ...i.reverse()]; TP.push([P, bbx(P), o, g, j, e]); } } }
  const pOf = e => RJ.get(e.i) || e.p;
  const RG = new Map(), rk = v => Math.floor(v / 24); for (const e of list) if (!e.tun && e.c < 7) { if (late()) yield; const ep = pOf(e); for (let i = 1; i < ep.length; i++) { const u = ep[i - 1], v = ep[i], m = e.w / 2 + 1; for (let a = rk(Math.min(u[0], v[0]) - m); a <= rk(Math.max(u[0], v[0]) + m); a++) for (let b = rk(Math.min(u[1], v[1]) - m); b <= rk(Math.max(u[1], v[1]) + m); b++) { const k = a + ',' + b, l = RG.get(k), o = [e, u[0], u[1], v[0] - u[0], v[1] - u[1]]; l ? l.push(o) : RG.set(k, [o]); } } }
  const onRoad = (X, Y, pad, me) => { for (const [e, a, b, A, B] of RG.get(rk(X) + ',' + rk(Y)) || []) { if (e === me || me && (e.up || me.up) && e.a !== me.a && e.a !== me.b && e.b !== me.a && e.b !== me.b) continue; const t = Math.max(0, Math.min(1, ((X - a) * A + (Y - b) * B) / (A * A + B * B || 1))); if (hyp(X - a - A * t, Y - b - B * t) < e.w / 2 + pad) return true; } return false; };
  // the edge line of a road stops where another road runs over it
  const edges = (p, e) => { let any = TP.some(t => { const b = t[1], c = bbx(p); return c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1]; }); if (!any) for (const v of p) if ((RG.get(rk(v[0]) + ',' + rk(v[1])) || []).some(o => o[0] !== e)) { any = true; break; } if (!any) return [p]; const q = dense2(p, 1.5), o = []; let c = null; for (const v of q) { if (onRoad(v[0], v[1], -.45, e) || TP.length && hitP(TP, v[0], v[1])) c = null; else { if (!c) o.push(c = []); c.push(v); } } return o.filter(c => c.length > 3); };
  for (const e of list) { if (late()) yield;
    const w = wd(e), lw = e.many ? w / (e.nf + e.nk) : e.one ? w : w / 2, col = [e.c < 3 ? 1 : .55, lw], foot = e.c >= 7; const high = inn ? [] : (e.up || []).filter(o => o.k === 1 && deckZ(o.l) > 0 && !mineToo(e, o)).sort((a, b) => a.a - b.a); if (high.length) HI.add(e.i); let run = route.ids.has(e.i) ? [e.p] : e.q || [e.p]; if (high.length) { run = []; let s0 = 0; for (const o of high) { if (o.a - s0 > 1) run.push(part(e, s0, o.a)); s0 = o.b; } if (e.L - s0 > 1) run.push(part(e, s0, e.L)); } if (RJ.has(e.i) && !high.length) run = [RJ.get(e.i)]; e.sm = run.map(p => curve(p));
    for (const p of e.sm) { if (inn) { band(S, p, w + 7, [.4, 0], 1); band(RD, p, w, col, 1); continue; } if (foot) { band(SV, p, w, [.75, 0], 1); fan(SV, disc(p[0][0], p[0][1], w / 2), [.75, 0], 1); fan(SV, disc(p[p.length - 1][0], p[p.length - 1][1], w / 2), [.75, 0], 1); continue; } if (lifted(e)) { LIFT.add(e.i); const P = dense2(p, 6), B = [], zs = P.map(v => { const h = hillAt(v[0], v[1]); B.push(eye.onBr); return h; }), Z = k => i => zs[i] + k; body(P, w, zs, B); band(US, P, w + 2.4, B.some(v => v) ? [.62, .61, .58] : [.47, .455, .40], 2, Z(.02)); if (e.c < 1 || e.many) band(US, P, w + .8, [.35, 0], 1, Z(.02)); band(UR, P, w, col, 1, Z(0)); continue; }
      // a street that climbs to its own bridge above me
      if (high.length && !e.link) { const A = p[0], Zp = p[p.length - 1], c = cum(p), L = c[c.length - 1], near = (o, k) => { const q = o.p[k ? o.p.length - 1 : 0]; return [A, Zp].map(v => hyp(v[0] - q[0], v[1] - q[1]) < 1.5); }; let z0 = 0, z1 = 0; for (const o of high) { const a = near(o, 1), b = near(o, 0); if (a[0]) z0 = deckZ(o.l); if (b[1]) z1 = deckZ(o.l); } if ((z0 || z1) && L > 25) { const P = dense2(p, 5), d = cum(P), R = Math.min(75, L), zs = d.map(v => Math.max(z0 * ease(Math.max(0, 1 - v / R)), z1 * ease(Math.max(0, 1 - (L - v) / R)))); body(P, w, zs, zs.map(() => 0)); band(US, P, w + 1.6, [.62, .61, .58], 2, i => zs[i]); band(UR, P, w, col, 1, i => zs[i]); continue; } }
      const kb = e.c > 0 && !(e.link && e.c < 2) && (town(e) || e.ring || e.c < 3 && e.many); if (kb) { band(KT, p, w + .62, [1.10], 7, KERB); for (const s of [1, -1]) lip(KF, p, s * w / 2, .80); if (!e.ring) for (const s of [1, -1]) { const c = cum(p), L = c[c.length - 1]; if (L > 20) for (const t of edges(beside(dense2(p, 4), s * (w / 2 - .19)), e)) { const u = cum(t), M = u[u.length - 1]; if (M > 6) band(GU, t, .38, [.52, .515, .50], 2, 0, t.map((v, i) => .85 * Math.max(0, Math.min(1, (Math.min(u[i], M - u[i]) - 2) / 6)))); } } } else { const g1 = w + (e.c < 1 ? 8 : 3.2), g2 = w + (e.c < 1 ? 5.4 : .9); band(SG, p, g1, [.47, .455, .40], 2, KERB); band(S, p, g2, [.35, 0], 1, KERB / 2); for (const v of [p[0], p[p.length - 1]]) { fan(SG, disc(v[0], v[1], g1 / 2), [.47, .455, .40], 2, KERB); fan(S, disc(v[0], v[1], g2 / 2), [.35, 0], 1, KERB / 2); } } if (e.c > 2 && !e.link && !e.ring && town(e)) for (const s of [1, -1]) band(S, p, 1.6, [1], 6, KERB, null, s * (w / 2 + 2.7)); band(RD, p, w, col, 1); }
    if (!e.tun && !foot) for (const [n, k] of [[e.a, 0], [e.b, 1]]) { if (RJ.has(e.i) && rampJ(e, k)) continue; const q = nodes.get(n), P = k ? e.p[e.p.length - 1] : e.p[0]; if (!q) nodes.set(n, [P, w, [col[0], 0], 1, e.c > 0 && town(e), LIFT.has(e.i)]); else { if (LIFT.has(e.i)) q[5] = true; if (w > q[1]) q[1] = w; if (!(e.c > 0 && town(e))) q[4] = false; q[3]++; } }
    if (e.tun && !e.q || foot || high.length) { if (!high.length) continue; } else { const m = e.mk || marks(e), ink = DAY.paint; const up = LIFT.has(e.i), pt = up ? UP : PT, put = (p, w, d0 = 0) => { if (!up) return band(pt, p, w, ink, 3, 0, null, d0); const P = dense2(p, 4), zs = P.map(v => hillAt(v[0], v[1])); band(pt, P, w, ink, 3, i => zs[i], null, d0); }; for (const p of RJ.has(e.i) ? [1, -1].map(s => beside(e.sm[0], s * (w / 2 - .42))) : m.X) for (const c of up ? [curve(p)] : edges(curve(p), e)) put(c, .16); for (const p of m.S) for (const d of dashes(curve(p), 3, 6)) put(d, .17); for (const p of m.M) for (const d of dashes(curve(p), 3.5, 3.5)) put(d, .16); for (const p of m.D) for (const s of [.16, -.16]) put(curve(p), .13, s); for (const p of m.B) put(p, .5); }
    // painted arrows
    if (e.many && !e.ring && !e.tun && !high.length && !LIFT.has(e.i)) for (const k of [0, 1]) { const n = k ? e.nk : e.nf; if (n < 2 || e.L < 22 || e.one && k) continue; const lw = e.w / (e.nf + e.nk), T = (k ? e.tk : e.tf).split('|'), t = T.length === n, m = Math.max(1, Math.round(e.L / 62)), keep = g; let c = []; g = { moveTo(a, b) { c.push([[a, b]]); }, lineTo(a, b) { c[c.length - 1].push([a, b]); } }; try { for (let i = 0; i < m; i++) { const q = at(e, k, t && i === m - 1 ? e.L - Math.min(24, e.L * .4) : e.L * (i + .5) / m); for (let j = 0; j < n; j++) { const f = laneO({ w: e.w, m: n * lw, n, one: e.one }, j); glyph(q.x - q.dy * f, q.y + q.dx * f, q.dx, q.dy, t ? T[j] || 't' : 't'); } } } finally { g = keep; } for (const p of c) band(PT, p, .24, DAY.paint, 3); }
    // bridges above me: a slab with walls, on ramps at both ends, and pillars
    for (const o of high) { const H = deckZ(o.l), P = curve(o.p), h1 = w / 2 + .5, n = P.length; const side = d => beside(P, d), A = side(h1), B = side(-h1); for (let i = 1; i < n; i++) { const q = (p, z) => [p[0] - ox, p[1] - oy, z], a = A[i - 1], b = A[i], c = B[i - 1], d = B[i], X = b[0] - a[0], Y = b[1] - a[1], l = hyp(X, Y) || 1, cn = [.66, .65, .62]; face(solid, [q(a, H - 1.1), q(b, H - 1.1), q(b, H + 1), q(a, H + 1)], [-Y / l, X / l, 0], cn, 0); face(solid, [q(c, H - 1.1), q(d, H - 1.1), q(d, H + 1), q(c, H + 1)], [Y / l, -X / l, 0], cn, 0); face(solid, [q(a, H - 1.1), q(b, H - 1.1), q(d, H - 1.1), q(c, H - 1.1)], [0, 0, -1], [.36, .36, .37], 0); face(solid, [q(a, H), q(b, H), q(d, H), q(c, H)], [0, 0, 1], [.27, .28, .30], 0); }
      for (const [a, c] of [[A[0], B[0]], [A[n - 1], B[n - 1]]]) face(solid, [[a[0] - ox, a[1] - oy, 0], [c[0] - ox, c[1] - oy, 0], [c[0] - ox, c[1] - oy, H + .2], [a[0] - ox, a[1] - oy, H + .2]], [0, 0, 1], [.58, .57, .54], 0); }
  }
  for (const [P, , o, g, j, e] of TP) { if (LIFT.has(j.h.i) || HI.has(j.h.i) || LIFT.has(e.i)) continue; fan(RD, P, [1, 0], 1); band(SG, o, 8, [.47, .455, .40], 2, KERB); band(S, o, 5.4, [.35, 0], 1, KERB / 2); band(PT, o.map((v, i) => { const c = g[i], l = hyp(v[0] - c[0], v[1] - c[1]) || 1, k = Math.min(.42, l * .5) / l; return [v[0] + (c[0] - v[0]) * k, v[1] + (c[1] - v[1]) * k]; }), .16, DAY.paint, 3); for (const d of dashes(g, 1.5, 3)) band(PT, d, .2, DAY.paint, 3); }
  for (const [n, q] of nodes) { if (late()) yield; const hz = q[5] ? hillAt(q[0][0], q[0][1]) : 0; if (q[3] > 1) fan(hz > .02 ? UR : RD, disc(q[0][0], q[0][1], q[1] / 2), q[2], 1, hz); if (hz > .3) continue; let o = corner.get(n); if (o === undefined) corner.set(n, o = corners(n)); if (o && o.T) for (const P of o.T) { fan(RD, P, q[2], 1); if (q[4] && P.length > 2) { const c = [...P, P[0]]; for (let i = 1; i < c.length; i++) { const a = c[i - 1], b = c[i]; if (hyp(a[0] - b[0], a[1] - b[1]) < .02) continue; band(KT, [a, b], .62, [1.10], 7, KERB); lip(KF, [a, b], 0, .80); } } } }
  // railway and tram tracks
  if (!inn) for (const t of tiles) if (t.on && t.x < x + R0 && t.x + t.s > x - R0 && t.y < y + R0 && t.y + t.s > y - R0) { for (const r of t.r) for (const p of r.L || []) if (p.length > 1) { const near = p.filter(q => hyp(q[0] - x, q[1] - y) < R0 + 100); if (near.length < 2) continue; if (!r.lr) band(W2, near, 3.2, DAY.rail, 2); for (const s of [.72, -.72]) band(PT, near, .09, [.55, .56, .58], 4, 0, null, s); } }
  // buildings
  const tr = [], lamp = [.47, .49, .51], shade = [], WL = [[.90, .87, .80], [.82, .76, .66], [.93, .92, .89], [.74, .52, .42], [.78, .80, .80], [.86, .80, .72]], RF = [[.60, .33, .25], [.36, .37, .40], [.50, .30, .24], [.44, .46, .49], [.62, .58, .53], [.30, .33, .37]], TW = [[.88, .88, .87], [.80, .83, .86], [.92, .89, .83], [.70, .75, .80], [.84, .80, .75]];
  const roadD = (X, Y) => { let m = 1e9; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) for (const [e, a, b, A, B] of RG.get((rk(X) + i) + ',' + (rk(Y) + j)) || []) { const t = Math.max(0, Math.min(1, ((X - a) * A + (Y - b) * B) / (A * A + B * B || 1))), d = hyp(X - a - A * t, Y - b - B * t) - e.w / 2; if (d < m) m = d; } return m; }, inOther = (X, Y, me) => { const i = K(X), j = K(Y); for (const b of blds.get(i + ',' + j) || []) if (b !== me && Math.abs(b.x - X) < 30 && Math.abs(b.y - Y) < 30 && inPoly(b.p0 || b.p, X, Y)) return true; return false; };
  let slabs = 0; const homes1 = []; const Sx = .48 / .77 * .75, Sy = -.42 / .77 * .75;
  if (!inn) for (let i = K(x - 800); i <= K(x + 800); i++) for (let j = K(y - 800); j <= K(y + 800); j++) {
    if (late()) yield; const c = blds.get(i + ',' + j), near = Math.abs((i + .5) * CELL - x) < 700 && Math.abs((j + .5) * CELL - y) < 700; if (c) for (const b of c) {
      if (b.r === undefined) look(b); const D = hyp(b.x - x, b.y - y), tall = b.h > 13; if (!keepB(b.x, b.y, 20, b.h > 24 ? 850 : tall ? 520 : 330, 90)) continue; const p = b.p0 || b.p, n = p.length, H = b.h < 3 ? 3 : b.h, sg = b.cw > 0 ? 1 : -1, pk = PK.length && (b.pk === undefined ? b.pk = hitP(PK, b.x, b.y) : b.pk), hr = pk ? null : b.hr === undefined ? b.hr = homeRects(b) : b.hr, small = !!hr, wall = b === route.goal ? [.25, .56, .98] : pk ? [[.88, .52, .30], [.93, .78, .42], [.38, .60, .66], [.80, .40, .36], [.90, .87, .78], [.52, .62, .42], [.60, .48, .66]][b.r % 7] : (tall ? TW[b.r % 5] : b.h > 9 || !small ? WL[b.r % 6].map(v => v * .97) : WL[b.r % 6]), st = pk && H <= 13 ? 13 : tall || H > 9 ? [10, 14, 11, 12, 10][(b.r * 5 + n) % 5] : small ? 2 : 13, kind = st, bay = small ? 3.4 : st === 11 ? 2.4 : st === 13 ? 4 : 3.4, base = (b.r % 97) * 64, Hw = small ? Math.max(2.7, H * .62) : pk ? Math.max(5.6, H) : H; let u = 0;
      if (!small && !tall && D > 60 && n > 40) continue;
      if (small && b !== route.goal) houseGeo(solid, b, hr, D, roadD, onRoad, inOther); else for (let k = 0; k < n; k++) { const a = p[k], q = p[(k + 1) % n], X = q[0] - a[0], Y = q[1] - a[1], l = hyp(X, Y); if (l < .05) continue; const nx = Y / l * sg, ny = -X / l * sg; if ((x - a[0]) * nx + (y - a[1]) * ny < -62) continue; const N = l < bay * .55 ? 0 : Math.max(1, Math.round(l / bay)), A = (p, z, o = 0) => [p[0] - ox + nx * o, p[1] - oy + ny * o, z], u0 = base + k * 7 % 57; face(solid, [A(a, 0), A(q, 0), A(q, Hw), A(a, Hw)], [nx, ny, 0], wall, kind, [[u0, 0], [u0 + N, 0], [u0 + N, Hw], [u0, Hw]]);
        if (!small && D < 300) { const cp = tall ? wall : [.88, .87, .84], zt = Hw + .55; face(solid, [A(a, Hw - .25, .14), A(q, Hw - .25, .14), A(q, zt, .14), A(a, zt, .14)], [nx, ny, 0], cp, 0); face(solid, [A(a, zt, .14), A(q, zt, .14), A(q, zt, -.3), A(a, zt, -.3)], [0, 0, 1], cp, 0); }
        if (D < 240 && N > 1) { const w = (t, z, o) => [a[0] + X * t - ox + nx * o, a[1] + Y * t - oy + ny * o, z];
          // real balconies on the closer towers, awnings over the shops
          if (st === 10 && l > 6 && slabs < 1100) for (let f = 2, F = Math.min(40, Math.floor(H / 3.15)); f < F; f++) { slabs++; const z = f * 3.15, o = .42, c = wall.map(v => v * .98); face(solid, [w(0, z - .27, 0), w(1, z - .27, 0), w(1, z - .27, o), w(0, z - .27, o)], [0, 0, -1], [.55, .55, .53], 0); face(solid, [w(0, z - .27, o), w(1, z - .27, o), w(1, z, o), w(0, z, o)], [nx, ny, 0], c, 0); face(solid, [w(0, z, o), w(1, z, o), w(1, z, 0), w(0, z, 0)], [0, 0, 1], c, 0); }
          if ((st === 13 || st === 10) && l > 8) { const t0 = .25 / l, t1 = 1 - t0, o = 1.9, ac = [[.20, .27, .33], [.55, .20, .17], [.86, .84, .78], [.17, .33, .29]][(b.r + k) % 4]; face(solid, [w(t0, 3.05, 0), w(t1, 3.05, 0), w(t1, 2.95, o), w(t0, 2.95, o)], [0, 0, -1], [.45, .45, .44], 0); face(solid, [w(t0, 2.95, o), w(t1, 2.95, o), w(t1, 3.30, o), w(t0, 3.30, o)], [nx, ny, 0], ac, 0); face(solid, [w(t0, 3.45, 0), w(t1, 3.45, 0), w(t1, 3.30, o), w(t0, 3.30, o)], [0, 0, 1], ac, 0); } } }
      if (tall && H > 24) { const r = Math.min(7, Math.sqrt(n) * 2.2), a = b.x - ox, c = b.y - oy; box(solid, a - r, c - r * .7, H, a + r, c + r * .7, H + 3.6, [.74, .74, .72]); }
      const rc = tall ? [.62, .63, .64] : RF[b.r * 7 % 6];
      if (small && D < 190) homes1.push([b, D]); if (small && b !== route.goal) {
      } else { const T = b.ear || (b.ear = ears(p)); for (let k = 0; k < T.length; k += 3) face(solid, [T[k], T[k + 1], T[k + 2]].map(v => [p[v][0] - ox, p[v][1] - oy, H]), [0, 0, 1], rc, 0); }
      if (D < 260) { const h2 = Math.min(H, 40), P = p.map(q => [q[0] - ox, q[1] - oy]), dx = Sx * h2, dy = Sy * h2, z = 0; for (let k = 0; k < n; k++) { const a = P[k], q = P[(k + 1) % n]; for (const v of [a, q, [q[0] + dx, q[1] + dy], a, [q[0] + dx, q[1] + dy], [a[0] + dx, a[1] + dy]]) shade.push(v[0], v[1], z, .03, .05, .10, .44, 4); } const T = b.ear || (b.ear = ears(p)); for (const k of T) shade.push(P[k][0] + dx, P[k][1] + dy, z, .03, .05, .10, .44, 4); }
    }
    if (!near) continue; const a = trees.get(i + ',' + j), put = (X, Y, s) => { if (!keepB(X, Y, 5, 300, 60) || onRoad(X, Y, .8) || LOT.length && hitP(LOT, X, Y)) return; for (const o of route.near || []) if (hyp(o[0] - X, o[1] - Y) < s * .8 + 3) return; const v = Math.abs(Math.round(X * 3.7 + Y * 5.3)) % 10, k = v < 4 ? 0 : v < 6 ? 1 : v < 7 ? 2 : 3, r = s * [1.35, 1.35, .8, 1.25][k]; for (const [ux, uy] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) tr.push(X - ox, Y - oy, uy ? 1 : 0, ux, 0, r, k); const q = disc(X - ox + r * .45, Y - oy - r * .4, r * .9); for (let m = 1; m < 11; m++) for (const t of [0, m, m + 1]) shade.push(q[t][0], q[t][1], 0, Math.cos(t * PI / 6), Math.sin(t * PI / 6), 0, .42, 5); };
    if (a) for (let m = 0; m < a.length; m += 2) put(i * CELL + a[m], j * CELL + a[m + 1], 2.7 + (a[m] * 7 + a[m + 1] * 3) % 5 * .42);
    if (c) { sown = 0; const q = gardens(c, i, j); for (let m = 0; m < q.length; m += 3) put(q[m], q[m + 1], q[m + 2]); }
  }
  // trees along the streets, only where there is room for them
  if (!inn) { const G4 = eye.G4 = new Set(), mark = (X, Y) => G4.add(Math.floor(X / 3) + ',' + Math.floor(Y / 3)); for (const e of list) { if (late()) yield; const h = wd(e) / 2 + 1.2; for (let t = 0; t <= e.L; t += 2.5) { const q = at(e, 0, t); if (hyp(q.x - x, q.y - y) > 330) continue; for (let d = -h; d <= h; d += 2.4) mark(q.x - q.dy * d, q.y + q.dx * d); } }
    const inB = (X, Y) => (blds.get(K(X) + ',' + K(Y)) || []).some(b => { if (Math.abs(b.x - X) > 60 || Math.abs(b.y - Y) > 60) return false; const p = b.p0 || b.p; let o = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > Y) !== (p[j][1] > Y) && X < (p[j][0] - p[i][0]) * (Y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) o = !o; return o || hyp(b.x - X, b.y - Y) < 4; }), wet = (X, Y) => tiles.some(t => t.on && X >= t.x && X < t.x + t.s && Y >= t.y && Y < t.y + t.s && t.w.some(w => X > w.b[0] && X < w.b[2] && Y > w.b[1] && Y < w.b[3] && eye.pip.isPointInPath(w.P, X, Y, 'evenodd')));
    const pts = []; for (const e of list) if (e.c > 2 && e.c < 7 && !e.tun && !e.ring && !e.link) for (let t = 5; t < e.L - 4; t += 2.5) { const q = at(e, 0, t); if (hyp(q.x - x, q.y - y) < 230) pts.push([q.x, q.y, wd(e) / 2]); }
    const plant = (X, Y, r, k) => { if (G4.has(Math.floor(X / 3) + ',' + Math.floor(Y / 3)) || (route.near || []).some(o => hyp(o[0] - X, o[1] - Y) < r + 3.4)) return; for (const [ux, uy] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) tr.push(X - ox, Y - oy, uy ? 1 : 0, ux, 0, r, k); };
    for (const [b, D] of homes1) { if (late()) yield; const p = b.p0 || b.p; let m = null, md = 34; for (const q of pts) { const d = hyp(q[0] - b.x, q[1] - b.y); if (d < md) { md = d; m = q; } } if (m) { const X = b.x - m[0], Y = b.y - m[1], l = hyp(X, Y) || 1, o = (b.r % 3 - 1) * 2.4, u = -Y / l * o, v = X / l * o; band(S, [[m[0] + u, m[1] + v], [b.x + u, b.y + v]], 3.1, [b.r % 2 ? 1.02 : .86], 6, KERB); }
      if (D < 150) for (let k = 0; k < p.length; k++) { const a = p[k], c = p[(k + 1) % p.length], X = c[0] - a[0], Y = c[1] - a[1], l = hyp(X, Y), sg = b.cw > 0 ? 1 : -1; if (l < 5) continue; for (let i = 0; i < 3; i++) { const v = Math.abs(Math.sin(b.x * 3.1 + k * 7.7 + i * 2.3) * 917.3) % 1; if (v < .42) continue; const t = (i + .2 + .6 * v) / 3, d = .75 + v * .5; plant(a[0] + X * t + Y / l * sg * d, a[1] + Y * t - X / l * sg * d, .45 + v * .55, 2); } } }
    if (!eye.pip) eye.pip = document.createElement('canvas').getContext('2d'); let n = 0;
    for (const e of list) { if (late()) yield; if (e.tun || e.ring || e.link || e.c > 6) continue; const big = e.c < 1, w = wd(e) / 2 + (big ? 9 : 5.2), gap = big ? 21 : 17; for (let t = 9, i = 0; t < e.L - 8; t += gap, i++) for (const sd of [1, -1]) { const v = Math.abs(Math.sin(e.i * 12.9898 + i * 78.233 + sd * 3.7) * 43758.5453) % 1; if (v < .25 || n > 470) continue; const q = at(e, 0, Math.min(e.L, t + v * 8)), d = (w + v * (big ? 9 : 2.6)) * sd, X = q.x - q.dy * d, Y = q.y + q.dx * d; if (!keepB(X, Y, 5, 300, 50) || G4.has(Math.floor(X / 3) + ',' + Math.floor(Y / 3)) || inB(X, Y) || LOT.length && hitP(LOT, X, Y) || wet(X, Y) || (route.near || []).some(o => hyp(o[0] - X, o[1] - Y) < 5.6)) continue; n++; const k = big ? (v < .75 ? 0 : 1) : Math.abs(Math.sin(e.n * 7.7 + e.c)) < .45 ? 3 : v < .55 ? 1 : v < .8 ? 0 : 2, r = (2.4 + v * 1.7) * [1.4, 1.2, .75, 1.35][k];
      for (const [ux, uy] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) tr.push(X - ox, Y - oy, uy ? 1 : 0, ux, 0, r, k); const D = disc(X - ox + r * .45, Y - oy - r * .4, r * .9); for (let m = 1; m < 11; m++) for (const t of [0, m, m + 1]) shade.push(D[t][0], D[t][1], 0, Math.cos(t * PI / 6), Math.sin(t * PI / 6), 0, .42, 5); } } }
  // theme parks: walkways, coasters, slides, rides
  if (PK.length) { stuff('pw', 500, p => { const c = curve(p); band(SV, c, 4.6, [.64, .60, .55], 2, KERB); }); if (late()) yield;
    const CC = [[.20, .46, .78], [.45, .20, .62], [.84, .16, .14], [.95, .50, .12], [.52, .38, .26], [.20, .62, .30], [.92, .30, .22]], SC = [[.86, .86, .84], [.95, .78, .16], [.16, .30, .66], [.90, .90, .88], [.60, .46, .33], [.30, .32, .34], [.30, .34, .38]];
    const trail = (k, R, fn) => { for (const t of tiles) if (t.on && t.x3 && t.x3[k] && t.x < x + R && t.x + t.s > x - R && t.y < y + R && t.y + t.s > y - R) for (const q of t.x3[k]) { let X = t.x + q[1] / 2, Y = t.y + q[2] / 2, Z = q[3] / 2; if (hyp(X - x, Y - y) > R) continue; const p = [[X - ox, Y - oy, Z]]; for (let i = 4; i < q.length; i += 3) p.push([(X += q[i] / 2) - ox, (Y += q[i + 1] / 2) - oy, Z += q[i + 2] / 2]); fn(q[0], p); } };
    const tube = (a, b, na, nb, o, dz, h, c) => { const P = (v, n, s, z) => [v[0] + n[0] * (o + s), v[1] + n[1] * (o + s), v[2] + dz + z]; for (const s of [h, -h]) face(solid, [P(a, na, s, -h), P(b, nb, s, -h), P(b, nb, s, h), P(a, na, s, h)], [na[0] * Math.sign(s), na[1] * Math.sign(s), 0], c, 5); face(solid, [P(a, na, h, h), P(b, nb, h, h), P(b, nb, -h, h), P(a, na, -h, h)], [0, 0, 1], c, 5); face(solid, [P(a, na, h, -h), P(b, nb, h, -h), P(b, nb, -h, -h), P(a, na, -h, -h)], [0, 0, -1], c, 0); };
    const N2 = p => p.map((v, i) => { const u = p[Math.max(0, i - 1)], w = p[Math.min(p.length - 1, i + 1)], X = w[0] - u[0], Y = w[1] - u[1], l = hyp(X, Y) || 1; return [-Y / l, X / l]; });
    const leg = (a, b, z, r, c) => { for (const [X, Y] of [[1, 0], [0, 1]]) face(solid, [[a[0] - X * r, a[1] - Y * r, 0], [a[0] + X * r, a[1] + Y * r, 0], [b[0] + X * r, b[1] + Y * r, z], [b[0] - X * r, b[1] - Y * r, z]], [Y, X, 0], c, 0); };
    trail('cs', 950, (k, p) => { const n = N2(p), c = CC[k % 7], sc = SC[k % 7], far = hyp(p[0][0], p[0][1]) > 420, wood = k === 4; for (let i = 1; i < p.length; i++) { tube(p[i - 1], p[i], n[i - 1], n[i], 0, -.45, .24, c); if (!far) for (const o of [.62, -.62]) tube(p[i - 1], p[i], n[i - 1], n[i], o, 0, .09, wood ? [.70, .68, .66] : c); if (i % (wood ? 2 : 4) || p[i][2] < 1.6) continue; const v = p[i], z = v[2] - .6, sp = Math.min(5, .5 + z * .13), a = [v[0] + n[i][0] * sp, v[1] + n[i][1] * sp], b = [v[0] - n[i][0] * sp, v[1] - n[i][1] * sp]; if (onRoad(v[0] + ox, v[1] + oy, 1)) continue; if (z < 9 && !wood) leg(v, v, z, .17, sc); else { leg(a, v, z, .16, sc); leg(b, v, z, .16, sc); if (wood) for (let h = 3; h < z; h += 3) { const t = 1 - h / z; face(solid, [[v[0] + n[i][0] * sp * t, v[1] + n[i][1] * sp * t, h], [v[0] - n[i][0] * sp * t, v[1] - n[i][1] * sp * t, h], [v[0] - n[i][0] * sp * t, v[1] - n[i][1] * sp * t, h + .22], [v[0] + n[i][0] * sp * t, v[1] + n[i][1] * sp * t, h + .22]], [n[i][1], -n[i][0], 0], sc, 0); } } } }); if (late()) yield;
    const TC = [[.18, .56, .82], [.95, .74, .16], [.22, .66, .42], [.90, .34, .24], [.55, .36, .72]]; trail('sl', 700, (k, p) => { const n = N2(p), c = TC[k % 5]; for (let i = 1; i < p.length; i++) { const R8 = [0, 1, 2, 3, 4, 5, 6, 7].map(j => [Math.cos(j * PI / 4 + .39) * .75, Math.sin(j * PI / 4 + .39) * .75]), P = (v, m, j) => [v[0] + m[0] * R8[j % 8][0], v[1] + m[1] * R8[j % 8][0], v[2] + .75 + R8[j % 8][1]]; for (let j = 0; j < 8; j++) { const e = j * PI / 4 + .78; face(solid, [P(p[i - 1], n[i - 1], j), P(p[i], n[i], j), P(p[i], n[i], j + 1), P(p[i - 1], n[i - 1], j + 1)], [n[i][0] * Math.cos(e), n[i][1] * Math.cos(e), Math.sin(e)], c, 5); } if (i % 5 === 2 && p[i][2] > 1.5) leg(p[i], p[i], p[i][2] + .2, .14, [.80, .81, .82]); } }); if (late()) yield; }
  if (late()) yield; { const cv = eye.sc || (eye.sc = document.createElement('canvas')), SZ = 1024; cv.width = cv.height = SZ; const k = cv.getContext('2d'); k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = k.lineCap = 'round'; const FT = 'px "Arial Narrow", "Helvetica Neue", Arial, sans-serif', slots = new Map(); let sx = 0, sy = 0, sh = 0;
    const slot = (id, w, h, fn) => { let o = slots.get(id); if (o) return o; if (sx + w > SZ) { sx = 0; sy += sh + 4; sh = 0; } if (sy + h > SZ) return null; k.save(); k.translate(sx, sy); k.beginPath(); k.rect(0, 0, w, h); k.clip(); fn(w, h); k.restore(); o = [(sx + 1) / SZ, (sy + 1) / SZ, (sx + w - 1) / SZ, (sy + h - 1) / SZ]; slots.set(id, o); sx += w + 4; sh = Math.max(sh, h); return o; };
    const rr = (a, b, w, h, r, c, st, lw) => { k.beginPath(); k.moveTo(a + r, b); k.arcTo(a + w, b, a + w, b + h, r); k.arcTo(a + w, b + h, a, b + h, r); k.arcTo(a, b + h, a, b, r); k.arcTo(a, b, a + w, b, r); k.closePath(); if (c) { k.fillStyle = c; k.fill(); } if (st) { k.strokeStyle = st; k.lineWidth = lw; k.stroke(); } };
    // a plate at X, Y that looks along nx, ny
    const plate = (o, X, Y, z, w, h, nx, ny, back = [.58, .60, .62]) => { if (!o) return; const P = (a, e, t) => [X - ox - ny * a + nx * e, Y - oy + nx * a + ny * e, t]; face(solid, [P(-w / 2, .04, z), P(w / 2, .04, z), P(w / 2, .04, z + h), P(-w / 2, .04, z + h)], [nx, ny, 0], [1, 1, 1], 18, [[o[0], o[3]], [o[2], o[3]], [o[2], o[1]], [o[0], o[1]]]); if (back) face(solid, [P(-w / 2, 0, z), P(w / 2, 0, z), P(w / 2, 0, z + h), P(-w / 2, 0, z + h)], [-nx, -ny, 0], back, 0); }, stick = (X, Y, z, r = .04) => post(solid, X - ox, Y - oy, r, r, 0, z, [.62, .64, .66]);
    const free = (X, Y) => !onRoad(X, Y, .35) && !(TP.length && hitP(TP, X, Y)) && !(route.near || []).some(q => hyp(q[0] - X, q[1] - Y) < 2.2), side = (s, d) => { for (const o of [0, -7, 7, -14, 14]) { const t = Math.max(1, Math.min(route.L - 1, s + o)), q = onRoute(t), g = q.w / 2 + d, X = q.x - q.dy * g, Y = q.y + q.dx * g; if (free(X, Y) && hill(t) < .3 && !(route.tun && route.tun[Math.floor(t / STEP)])) return [X, Y, -q.dx, -q.dy]; } return null; };
    const S0 = sim.s - 25, S1 = sim.s + 430;
    // speed limits: where the limit changes on my way, and again now and then
    let last = null, at0s = -1e9; for (const z of route.segs) { if (z.s1 < S0 - 900) { continue; } if (z.s0 > S1) break; const l = limit(z.e), v = l.sure && +l.v; if (!v) { last = null; continue; } for (let s = v !== last ? z.s0 + 14 : at0s + (v > 79 ? 420 : 230); s < z.s1; s += v > 79 ? 420 : 230) { if (s < z.s0) continue; last = v; at0s = s; if (s < S0 || s > S1) continue; const o = slot('v' + v, 112, 138, (w, h) => { rr(1, 1, w - 2, h - 2, 9, '#f7f7f5', '#222', 2); k.beginPath(); k.arc(w / 2, 56, 43, 0, 7); k.strokeStyle = '#c81e1e'; k.lineWidth = 11; k.stroke(); k.fillStyle = '#111'; k.font = '700 ' + (v > 99 ? 43 : 53) + FT; k.fillText(v, w / 2, 59); k.fillStyle = '#111'; k.font = '600 20' + FT; k.fillText('km/h', w / 2, 121); }), big = v > 79, S = big ? 2.1 : 1.45; const p = side(s, z.e.c < 1 ? 3.4 : 1.2); if (p) { stick(p[0], p[1], 2.1 + S); plate(o, p[0], p[1], 2, .81 * S, S, p[2], p[3]); } } last = v; }
    if (late()) yield;
    // green boards with the real road name before every turn on my way
    const arrow = (cx, cy, r, a) => { k.save(); k.translate(cx, cy); k.rotate(a); k.strokeStyle = '#fff'; k.lineWidth = r * .30; k.beginPath(); k.moveTo(0, r); k.lineTo(0, -r * .6); k.stroke(); k.fillStyle = '#fff'; k.beginPath(); k.moveTo(0, -r * 1.25); k.lineTo(r * .62, -r * .25); k.lineTo(-r * .62, -r * .25); k.closePath(); k.fill(); k.restore(); };
    const nameOf = m => { const n = typeof m.n === 'number' ? names[m.n] : m.n; return n || m.to && nm(m.to) || m.to && m.to.link && (x => x ? nameOf(x) : '')(route.man[route.man.indexOf(m) + 1]) || ''; }, fit = (t, w, f, c = '700 ') => { do { k.font = c + f + FT; } while (k.measureText(t).width > w && --f > 14); };
    for (const m of route.man) { if (m.s < S0 || m.s > S1 + 300 || !['turn', 'fork', 'ring', 'merge'].includes(m.k)) continue; const q0 = onRoute(Math.max(0, m.s - 6)), fast = q0.mw || q0.one && q0.w > 9.5, t = nameOf(m), a = m.k === 'turn' ? (m.a > 0 ? 1 : -1) * Math.min(1.57, Math.max(.7, Math.abs(m.a))) : m.k === 'fork' ? (m.side === 'desno' ? .6 : -.6) : m.a || 0;
      const pic = (w, h, d) => { rr(2, 2, w - 4, h - 4, 14, '#00613c', '#fff', 5); if (m.k === 'ring') { const cx = 62, cy = h / 2 + 6; k.strokeStyle = '#fff'; k.lineWidth = 11; k.beginPath(); k.arc(cx, cy, 24, 0, 7); k.stroke(); k.beginPath(); k.moveTo(cx, h - 14); k.lineTo(cx, cy + 24); k.stroke(); k.save(); k.translate(cx, cy); k.rotate(a); k.fillStyle = '#fff'; k.fillRect(-5, -50, 10, 28); k.beginPath(); k.moveTo(0, -66); k.lineTo(15, -44); k.lineTo(-15, -44); k.fill(); k.restore(); } else arrow(62, h / 2 + 4, 38, a); k.fillStyle = '#fff'; k.textAlign = 'left'; const wo = t.split(' '), two = t.length > 13 && wo.length > 1, A = two ? wo.slice(0, Math.ceil(wo.length / 2)).join(' ') : t, B = two ? wo.slice(Math.ceil(wo.length / 2)).join(' ') : '', W = w - 142; const y0 = d ? -14 : 0; if (A) { fit(A.length > B.length ? A : B, W, 44); if (two) { k.fillText(A, 122, h / 2 - 22 + y0); k.fillText(B, 122, h / 2 + 22 + y0); } else k.fillText(A, 122, h / 2 + y0); } if (d) { k.font = '600 26' + FT; k.fillText(d, 122, h - 25); } k.textAlign = 'center'; };
      if (t && m.k !== 'merge') for (const [d, txt] of fast ? [[320, '300 m'], [45, '']] : [[m.k === 'ring' ? 85 : 65, '']]) { const s = m.s - d; if (s < S0 || s > S1) continue; const w = fast ? 7 : 4.2, p = side(s, w / 2 + (fast ? 3 : .9)); if (!p) continue; const o = slot('m' + m.s + txt, 432, 168, (a, b) => pic(a, b, txt)), h = w * 168 / 432, z = fast ? 2.4 : 2; for (const e of [-.36, .36]) stick(p[0] - p[3] * w * e, p[1] + p[2] * w * e, z + h, fast ? .08 : .05); plate(o, p[0], p[1], z, w, h, p[2], p[3]); }
      // yellow warning: roundabout ahead, or lanes joining
      if (m.k === 'ring' || m.k === 'merge') { const p = side(m.s - (m.k === 'ring' ? 115 : 70), 1.6); if (p && m.s - 60 > S0 && m.s - 115 < S1) { const o = slot('d' + m.k, 130, 130, w => { k.save(); k.translate(w / 2, w / 2); k.rotate(PI / 4); rr(-44, -44, 88, 88, 9, '#f6c21a', '#111', 4); k.restore(); k.strokeStyle = k.fillStyle = '#111'; k.lineWidth = 7; if (m.k === 'ring') for (let i = 0; i < 3; i++) { const b = i * 2.094; k.beginPath(); k.arc(65, 65, 21, b, b + 1.45); k.stroke(); const e = b + 1.55, X = 65 + 21 * Math.cos(e), Y = 65 + 21 * Math.sin(e); k.save(); k.translate(X, Y); k.rotate(e + PI); k.beginPath(); k.moveTo(0, -11); k.lineTo(10, 5); k.lineTo(-10, 5); k.fill(); k.restore(); } else { k.beginPath(); k.moveTo(72, 100); k.lineTo(72, 44); k.stroke(); k.beginPath(); k.moveTo(46, 98); k.lineTo(50, 82); k.lineTo(70, 64); k.stroke(); k.beginPath(); k.moveTo(72, 26); k.lineTo(84, 48); k.lineTo(60, 48); k.fill(); } }); stick(p[0], p[1], 3.6); plate(o, p[0], p[1], 1.8, 1.9, 1.9, p[2], p[3], null); } }
      // the island of a roundabout: arrows to the left
      if (m.k === 'ring') { const b = route.segs.filter(z => z.e.ring && z.s0 > m.s - 4 && z.s0 < (m.end || m.s) + 4).flatMap(z => z.e.p); const near = new Set(), R = list.filter(e => e.ring && b.some(v => hyp(v[0] - e.p[0][0], v[1] - e.p[0][1]) < 70)); let X = 0, Y = 0, c = 0; for (const e of R) for (let t = 0; t < e.L; t += 2) { const q = at(e, 0, t); X += q.x; Y += q.y; c++; } void near; if (c > 8) { X /= c; Y /= c; const q = onRoute(Math.max(0, m.s - 1)), l = hyp(q.x - X, q.y - Y) || 1, nx = (q.x - X) / l, ny = (q.y - Y) / l, d = l - 8.5, U = X + nx * d, V = Y + ny * d; if (d > 1.2 && free(U, V)) { const o = slot('chev', 250, 84, (w, h) => { rr(1, 1, w - 2, h - 2, 4, '#111'); k.fillStyle = '#f7f7f5'; for (let i = 0; i < 4; i++) { const a = 14 + i * 60; k.beginPath(); k.moveTo(a, h / 2); k.lineTo(a + 26, 9); k.lineTo(a + 48, 9); k.lineTo(a + 22, h / 2); k.lineTo(a + 48, h - 9); k.lineTo(a + 26, h - 9); k.fill(); } }); stick(U + ny * .7, V - nx * .7, 1.5); stick(U - ny * .7, V + nx * .7, 1.5); plate(o, U, V, .7, 2.2, .74, nx, ny); } } } }
    if (late()) yield;
    // no entry on both sides where a one-way road comes out towards me
    const NE = slot('no', 120, 150, (w, h) => { rr(1, 1, w - 2, h - 2, 8, '#f7f7f5', '#222', 2); k.fillStyle = '#c81e1e'; k.beginPath(); k.arc(w / 2, 58, 48, 0, 7); k.fill(); k.fillStyle = '#fff'; k.fillRect(24, 49, 72, 18); k.fillStyle = '#111'; k.font = '800 25' + FT; k.fillText('NO ENTRY', w / 2, 129, 108); });
    for (const e of list) { if (!e.one || route.ids.has(e.i) || e.ring || e.c > 6 || e.tun || HI.has(e.i) || e.L < 14 || LIFT.has(e.i)) continue; const q = at(e, 0, e.L); if (hyp(q.x - x, q.y - y) > 170 || !keepB(q.x, q.y, 0, 170, 20)) continue; const A = arms.get(e.b) || []; if (A.length < 3 || A.some(([f, k]) => { if (f === e) return false; const u = at(f, k, Math.min(6, f.L / 2)), l = hyp(u.x - q.x, u.y - q.y) || 1; return f.one && !k && ((u.x - q.x) * q.dx + (u.y - q.y) * q.dy) / l > .75; })) continue; const p = at(e, 0, e.L - Math.min(12, e.L * .4)); for (const sd of [1, -1]) { const g = e.w / 2 + 1, X = p.x - p.dy * g * sd, Y = p.y + p.dx * g * sd; if (!free(X, Y)) continue; stick(X, Y, 2.9); plate(NE, X, Y, 1.8, 1.12, 1.4, p.dx, p.dy); } }
    // street names on the corners
    const seen2 = new Set(); let blades = 0; for (const e of list) { if (blades > 16) break; for (const n of [e.a, e.b]) { if (seen2.has(n) || e.c > 6) continue; const A = (arms.get(n) || []).filter(([f]) => f.c < 7 && !f.tun && !f.ring); if (A.length < 3) continue; const o0 = n === e.a ? e.p[0] : e.p[e.p.length - 1]; if (hyp(o0[0] - x, o0[1] - y) > 170 || !keepB(o0[0], o0[1], 0, 170, 10) || !(route.near || []).some(q => hyp(q[0] - o0[0], q[1] - o0[1]) < 14)) continue; seen2.add(n); const two = []; for (const [f, d] of A) if (f.n && names[f.n] && !two.some(t => t[0].n === f.n)) two.push([f, d]); if (two.length < 2) continue; const D = two.slice(0, 2).map(([f, d]) => { const u = at(f, d, Math.min(8, f.L / 2)), l = hyp(u.x - o0[0], u.y - o0[1]) || 1; return [(u.x - o0[0]) / l, (u.y - o0[1]) / l, f]; }); let P = null; for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (const r of [9, 12, 16]) { const X = o0[0] + (D[0][0] * a + D[1][0] * b) * r * .75, Y = o0[1] + (D[0][1] * a + D[1][1] * b) * r * .75; if (!P && hyp(X - o0[0], Y - o0[1]) > 5 && !onRoad(X, Y, 1)) P = [X, Y]; } if (!P) continue; stick(P[0], P[1], 3.1); D.forEach(([dx, dy, f], i) => { const t = names[f.n], W = Math.min(384, 70 + t.length * 17), o = slot('n' + f.n, W, 46, (w, h) => { rr(1, 1, w - 2, h - 2, 7, '#00613c', '#fff', 3); k.fillStyle = '#fff'; fit(t, w - 24, 30); k.fillText(t, w / 2, h / 2 + 2); }), w = W / 46 * .4; if (!o) return; blades++; const z = 2.45 + i * .44; for (const s of [1, -1]) plate(o, P[0] + dx * w * .5, P[1] + dy * w * .5, z, w, .4, -dy * s, dx * s, null); }); } }
    eye.sgN = true; eye.sgNew = cv; } if (late()) yield;
  // street lamps and traffic lights
  const lampAt = (a, b, z, ux, uy) => { post(solid, a, b, .11, .06, z, z + 7.6, lamp); post(solid, a, b, .17, .17, z, z + .5, [.36, .38, .40]); const A = [ux * 2.1, uy * 2.1]; for (const d of [.045, -.045]) face(solid, [[a - uy * d, b + ux * d, z + 7.5], [a + A[0] - uy * d, b + A[1] + ux * d, z + 7.9], [a + A[0] - uy * d, b + A[1] + ux * d, z + 8.0], [a - uy * d, b + ux * d, z + 7.62]], [-uy, ux, 0], lamp, 0); box(solid, a + A[0] - .24, b + A[1] - .24, z + 7.84, a + A[0] + .24, b + A[1] + .24, z + 7.97, [.82, .83, .82]); };
  const LK = new Set(), kl = (X, Y) => Math.floor(X / 45) + ',' + Math.floor(Y / 45), knownL = (X, Y) => { for (let a = -45; a <= 45; a += 45) for (let b = -45; b <= 45; b += 45) if (LK.has(kl(X + a, Y + b))) return true; return false; };
  const nearE = (X, Y, max, ok) => { let b = null, d = max; for (const e of list) { const q = e.bb; if (X < q[0] - max || X > q[2] + max || Y < q[1] - max || Y > q[3] + max || e.tun || e.c > 6 || HI.has(e.i) || ok && !ok(e)) continue; for (let i = 1; i < e.p.length; i++) { const u = e.p[i - 1], v = e.p[i], A = v[0] - u[0], B = v[1] - u[1], l = A * A + B * B || 1, t = Math.max(0, Math.min(1, ((X - u[0]) * A + (Y - u[1]) * B) / l)), g = hyp(X - u[0] - A * t, Y - u[1] - B * t); if (g < d) { d = g; b = { e, t: e.cu[i - 1] + (e.cu[i] - e.cu[i - 1]) * t, d: g }; } } } return b; };
  if (!inn) { stuff('l', 300, (X, Y) => { LK.add(kl(X, Y)); if (!keepB(X, Y, 0, 270, 50)) return; const n = nearE(X, Y, 16); let ux = 1, uy = 0; if (n) { const q = at(n.e, 0, n.t), A = q.x - X, B = q.y - Y, l = hyp(A, B) || 1; if (l < wd(n.e) / 2 + .3 || onRoad(X, Y, .3) || TP.length && hitP(TP, X, Y)) return; ux = A / l; uy = B / l; } lampAt(X - ox, Y - oy, n && LIFT.has(n.e.i) ? hillAt(X, Y) : 0, ux, uy); }); if (late()) yield;
    // crossings: white stripes at a zebra, two lines at the lights
    const layP = (n, f) => { const q = at(n.e, 0, n.t), w = wd(n.e), up = LIFT.has(n.e.i), z = up ? hillAt(q.x, q.y) : 0, P = (a, l) => [q.x + q.dx * a - q.dy * l, q.y + q.dy * a + q.dx * l]; f(up ? UP : PT, P, w, z); };
    stuff('z', 260, (X, Y) => { const n = nearE(X, Y, 4.5); if (n) layP(n, (o, P, w, z) => { band(o, [P(-2.3, 0), P(2.3, 0)], w - .3, [.55, 0], 1, z); const m = Math.max(3, Math.floor((w - .5) / 1.05)); for (let i = 0; i < m; i++) { const l = (i - (m - 1) / 2) * (w - .9) / (m - .4); band(o, [P(-1.7, l), P(1.7, l)], .54, DAY.paint, 3, z); } }); });
    stuff('y', 260, (X, Y) => { const n = nearE(X, Y, 4.5); if (n) layP(n, (o, P, w, z) => { for (const a of [-1.6, 1.6]) band(o, [P(a, w / 2 - .3), P(a, .3 - w / 2)], .2, DAY.paint, 3, z); }); });
    // give way and stop signs, with their line on the road
    const signAt = (X, Y, z, dx, dy, k, s, h) => { post(solid, X, Y, .035, .035, z, z + h + s, [.60, .62, .64]); const nx = -dx, ny = -dy, A = [-ny * s, nx * s], B = [nx * .05, ny * .05]; face(solid, [[X - A[0] + B[0], Y - A[1] + B[1], z + h - s], [X + A[0] + B[0], Y + A[1] + B[1], z + h - s], [X + A[0] + B[0], Y + A[1] + B[1], z + h + s], [X - A[0] + B[0], Y - A[1] + B[1], z + h + s]], [nx, ny, 0], [1, 1, 1], 16, [[k + .01, 1], [k + .99, 1], [k + .99, 0], [k + .01, 0]]); };
    for (const [key, k] of [['v', 0], ['t', 1]]) stuff(key, 230, (X, Y) => { const n = nearE(X, Y, 4.5); if (!n) return; const e = n.e, dir = e.one || e.L - n.t < n.t ? 0 : 1, q = at(e, dir, dir ? e.L - n.t : n.t), w = wd(e), up = LIFT.has(e.i), z = up ? hillAt(q.x, q.y) : 0, P = l => [q.x - q.dy * l, q.y + q.dx * l], a = w / 2 - .3, b = e.one ? .3 - w / 2 : .2; for (const d of k ? [[P(a), P(b)]] : dashes([P(a), P(b)], .6, .5)) band(up ? UP : PT, d, .34, DAY.paint, 3, z); const S0 = P(w / 2 + 1.1); signAt(S0[0] - ox, S0[1] - oy, z, q.dx, q.dy, k, k ? .40 : .42, 2.3); }); if (late()) yield;
    // bus stops
    stuff('u', 220, (X, Y) => { const n = nearE(X, Y, 14); if (!n) return; const q = at(n.e, 0, n.t), A = q.x - X, B = q.y - Y, l = hyp(A, B) || 1, u = [A / l, B / l], w = wd(n.e) / 2; if (LIFT.has(n.e.i)) return; const d = Math.max(l, w + 2.6), cx = q.x - u[0] * d - ox, cy = q.y - u[1] * d - oy, P = (a, b, z) => [cx - u[1] * a + u[0] * b, cy + u[0] * a + u[1] * b, z], fr = [.30, .33, .36]; signAt(...P(2.6, .9, 0).slice(0, 2), 0, u[1], -u[0], 2, .34, 2.5); signAt(...P(2.6, .9, 0).slice(0, 2), 0, -u[1], u[0], 2, .34, 2.5); for (const [a, b] of [[-1.9, -.7], [1.9, -.7], [-1.9, .6], [1.9, .6]]) { const c = P(a, b, 0); post(solid, c[0], c[1], .045, .045, 0, 2.45, fr); } const T = [P(-2.15, -.95, 2.45), P(2.15, -.95, 2.45), P(2.15, .95, 2.55), P(-2.15, .95, 2.55)]; face(solid, T, [0, 0, 1], [.62, .65, .67], 6, [[0, 0], [4, 0], [4, 2], [0, 2]]); face(solid, T.map(v => [v[0], v[1], v[2] - .09]), [0, 0, -1], [.75, .76, .76], 0); face(solid, [P(-2.15, .95, 2.44), P(2.15, .95, 2.44), P(2.15, .95, 2.57), P(-2.15, .95, 2.57)], [u[0], u[1], 0], fr, 0); face(solid, [P(-1.9, -.7, .35), P(1.9, -.7, .35), P(1.9, -.7, 2.2), P(-1.9, -.7, 2.2)], [u[0], u[1], 0], [.5, .6, .66], 9); face(solid, [P(-1.4, -.55, .46), P(1.4, -.55, .46), P(1.4, -.12, .46), P(-1.4, -.12, .46)], [0, 0, 1], [.50, .36, .24], 0); face(solid, [P(-1.4, -.12, .38), P(1.4, -.12, .38), P(1.4, -.12, .46), P(-1.4, -.12, .46)], [u[0], u[1], 0], [.45, .32, .21], 0); });
    // car parks with their bays
    const bays = []; stuff('d', 260, p => { const c = [...p, p[0]]; bays.push(p[0]); band(PT, c, .12, DAY.paint, 3, KERB); }); let nb = 0;
    const inP = (P, X, Y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > Y) !== (P[j][1] > Y) && X < (P[j][0] - P[i][0]) * (Y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
    const lots = []; stuff('k', 280, p => { if (p.length > 2) lots.push(p); }); for (const p of lots) { if (late()) yield; fan(LT, p, [.5, 0], 1, KERB); band(LT, [...p, p[0]], .32, [1.05], 7, KERB); if (bays.some(b => inP(p, b[0], b[1]))) continue; let m = 0, ux = 1, uy = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = hyp(b[0] - a[0], b[1] - a[1]); if (l > m) { m = l; ux = (b[0] - a[0]) / l; uy = (b[1] - a[1]) / l; } } const o = p[0], U = p.map(v => (v[0] - o[0]) * ux + (v[1] - o[1]) * uy), V = p.map(v => (v[1] - o[1]) * ux - (v[0] - o[0]) * uy), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V), W = v1 - v0, at2 = (u, v) => [o[0] + ux * u - uy * v, o[1] + uy * u + ux * v], ok = (a, b) => [.04, .5, .96].every(t => { const X = a[0] + (b[0] - a[0]) * t, Y = a[1] + (b[1] - a[1]) * t; return inP(p, X, Y) && !eye.G4.has(Math.floor(X / 3) + ',' + Math.floor(Y / 3)); });
      const rows = []; if (W < 8.5) rows.push([v0 + .3, v1 - .3]); else for (let v = v0 + .3; v < v1 - 4; v += 16.4) { rows.push([v, v + 5]); if (v + 16.2 < v1 + .6) rows.push([v + 11.2, v + 16.2]); } for (const [a, b] of rows) { let was = false; for (let u = u0 + 1; u < u1 - .5 && nb < 1400; u += 2.6) { const A = at2(u, a), B = at2(u, b), g = ok(A, B); if (g) { nb++; band(PT, [A, B], .11, DAY.paint, 3, KERB); } was = g; } void was; } } if (late()) yield;
    // fences, walls, hedges, guard rails
    const run = (p, h, c, kind, th = 0, z0 = 0) => { let s = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], X = b[0] - a[0], Y = b[1] - a[1], l = hyp(X, Y); if (l < .1 || Math.min(hyp(a[0] - x, a[1] - y), hyp(b[0] - x, b[1] - y)) > 260 + l) { s += l; continue; } const nx = -Y / l, ny = X / l; for (const d of th ? [th / 2, -th / 2] : [0]) { const sg = d < 0 ? -1 : d > 0 ? 1 : (x - a[0]) * nx + (y - a[1]) * ny > 0 ? 1 : -1, q = (v, z) => [v[0] + nx * d - ox, v[1] + ny * d - oy, z]; face(solid, [q(a, z0), q(b, z0), q(b, z0 + h), q(a, z0 + h)], [nx * sg, ny * sg, 0], c, kind, [[s, 0], [s + l, 0], [s + l, h], [s, h]]); } if (th) { const q = (v, d) => [v[0] + nx * d - ox, v[1] + ny * d - oy, z0 + h]; face(solid, [q(a, th / 2), q(b, th / 2), q(b, -th / 2), q(a, -th / 2)], [0, 0, 1], c, kind, [[s, 0], [s + l, 0], [s + l, th], [s, th]]); } s += l; } };
    const FC = [[.74, .70, .60], [.46, .50, .47], [.62, .60, .56], [.36, .39, .42]]; stuff('f', 200, p => run(p, 1.55, FC[Math.abs(Math.round(p[0][0] + p[0][1])) % 4], 6)); stuff('w', 220, p => run(p, 1.25, [.74, .72, .67], 0, .24)); stuff('h', 200, p => run(p, 1.4, [.40, .50, .28], 17, .9)); stuff('r', 260, p => { run(p, .32, [.74, .76, .78], 5, 0, .48); let s = 0; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; for (; s < l; s += 2.5) { const X = a[0] + (b[0] - a[0]) * s / l, Y = a[1] + (b[1] - a[1]) * s / l; if (hyp(X - x, Y - y) < 130) box(solid, X - ox - .05, Y - oy - .05, 0, X - ox + .05, Y - oy + .05, .82, [.56, .58, .60]); } s -= l; } }); if (late()) yield;
    // power poles where they really stand, with their wires; the big lines with their towers
    const wire = (a, b, za, zb, sag, th) => { let pr = null; for (let j = 0; j <= 6; j++) { const t = j / 6, P = [a[0] + (b[0] - a[0]) * t - ox, a[1] + (b[1] - a[1]) * t - oy, za + (zb - za) * t - 4 * sag * t * (1 - t)]; if (pr) face(solid, [pr, P, [P[0], P[1], P[2] + th], [pr[0], pr[1], pr[2] + th]], [0, 0, -1], [.12, .12, .13], 4); pr = P; } }, armP = new Map();
    stuff('m', 260, p => { for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; armP.set(Math.round(p[i][0]) + ',' + Math.round(p[i][1]), [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]); if (i && hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) < 160 && hyp(p[i][0] - x, p[i][1] - y) < 280) { const u = p[i - 1], v = p[i], L = hyp(v[0] - u[0], v[1] - u[1]) || 1, nx = -(v[1] - u[1]) / L, ny = (v[0] - u[0]) / L; for (const o of [-.75, 0, .75]) wire([u[0] + nx * o, u[1] + ny * o], [v[0] + nx * o, v[1] + ny * o], 9.0, 9.0, .5, .045); } } });
    stuff('o', 260, (X, Y) => { if (!keepB(X, Y, 0, 250, 60) || onRoad(X, Y, .2) || (route.near || []).some(o => hyp(o[0] - X, o[1] - Y) < 1.6)) return; let c = null; for (let a = -1; a < 2 && !c; a++) for (let b = -1; b < 2 && !c; b++) c = armP.get(Math.round(X) + a + ',' + (Math.round(Y) + b)); if (!c) { const n = nearE(X, Y, 20); if (n) { const q = at(n.e, 0, n.t); c = [-q.dy, q.dx]; } else c = [1, 0]; } const a = X - ox, b = Y - oy, t = [.42, .35, .28], P = (d, e, z) => [a + c[0] * d - c[1] * e, b + c[1] * d + c[0] * e, z]; post(solid, a, b, .16, .10, 0, 9.6, t); for (const e of [.07, -.07]) face(solid, [P(-1, e, 8.8), P(1, e, 8.8), P(1, e, 8.93), P(-1, e, 8.93)], [-c[1] * Math.sign(e), c[0] * Math.sign(e), 0], t, 0); face(solid, [P(-1, -.07, 8.8), P(1, -.07, 8.8), P(1, .07, 8.8), P(-1, .07, 8.8)], [0, 0, -1], t, 0); for (const o of [-.75, .75]) { const q = P(o, 0, 0); box(solid, q[0] - .04, q[1] - .04, 8.93, q[0] + .04, q[1] + .04, 9.06, [.75, .72, .68]); } });
    const TW = new Set(), tk = (X, Y) => Math.round(X) + ',' + Math.round(Y); stuff('e', 1000, (X, Y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) TW.add(tk(X + a, Y + b)); }); stuff('q', 800, p => { for (let i = 0; i < p.length; i++) { const v = p[i], a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, st = [.62, .64, .66]; if (hyp(v[0] - x, v[1] - y) > 900) continue; const tw = TW.has(tk(v[0], v[1])), P = (d, e, z) => [v[0] + nx * d + ny * e - ox, v[1] + ny * d - nx * e - oy, z], bar3 = (A, B, t) => { for (const [dx, dy] of [[nx * t, ny * t], [ny * t, -nx * t]]) face(solid, [[A[0] - dx, A[1] - dy, A[2]], [A[0] + dx, A[1] + dy, A[2]], [B[0] + dx, B[1] + dy, B[2]], [B[0] - dx, B[1] - dy, B[2]]], [-dy / t, dx / t, 0], st, 0); }; const c4 = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; if (tw) { for (const [s, t] of c4) bar3(P(s * 2.8, t * 2.8, 0), P(s * .7, t * .7, 33), .13); for (let k = 0; k < 5; k++) { const z0 = k * 6.5, z1 = z0 + 6.5, r = z => 2.8 - 2.1 * z / 33; for (let c = 0; c < 4; c++) { const A = c4[c], B = c4[(c + 1) % 4]; bar3(P(A[0] * r(z0), A[1] * r(z0), z0), P(B[0] * r(z1), B[1] * r(z1), z1), .06); } } for (const z of [21, 26, 31]) { bar3(P(-4.6, 0, z), P(4.6, 0, z + .01), .1); face(solid, [P(-4.6, 0, z), P(4.6, 0, z), P(4.6, 0, z + .3), P(-4.6, 0, z + .3)], [ny, -nx, 0], st, 0); } } if (i && hyp(v[0] - p[i - 1][0], v[1] - p[i - 1][1]) < 700) { const u = p[i - 1]; if (!tw && !TW.has(tk(u[0], u[1]))) { for (const o of [-1.1, 0, 1.1]) wire([u[0] + nx * o, u[1] + ny * o], [v[0] + nx * o, v[1] + ny * o], 9.2, 9.2, .6, .05); continue; } for (const z of [20, 25, 30]) for (const o of [-4.4, 4.4]) wire([u[0] + nx * o, u[1] + ny * o], [v[0] + nx * o, v[1] + ny * o], z, z, 5, .10); } } }); if (late()) yield; }
  if (!inn) for (const e of list) { if (late()) yield; if (e.tun || e.link && e.c < 2 || e.c > 5 || e.ring) continue; const hiE = LIFT.has(e.i), w = wd(e) / 2 + 1.5; for (let t = 18; t < e.L - 12; t += 42) { const q = at(e, 0, t), X = q.x - q.dy * w, Y = q.y + q.dx * w; if (!keepB(X, Y, 0, 260, 40) || (arms.get(e.a) || []).length > 2 && t < 14 || knownL(X, Y) || onRoad(X, Y, .5) || TP.length && hitP(TP, X, Y)) continue; const a = X - ox, b = Y - oy, z0 = hiE ? hillAt(X, Y) : 0; lampAt(a, b, z0, q.dy, -q.dx); continue; const A = [q.dy * 2.1, -q.dx * 2.1]; face(solid, [[a, b, 7.5], [a + A[0], b + A[1], 7.9], [a + A[0], b + A[1], 8.02], [a, b, 7.62]], [q.dx, q.dy, 0], lamp, 0); box(solid, a + A[0] - .22, b + A[1] - .22, 7.84, a + A[0] + .22, b + A[1] + .22, 7.96, [.80, .81, .80]); }
    if (e.mk && e.mk.B) for (const [a, b] of e.mk.B) { const l = hyp(a[0] - b[0], a[1] - b[1]) || 1, X = a[0] + (a[0] - b[0]) / l * 1.1 - ox, Y = a[1] + (a[1] - b[1]) / l * 1.1 - oy; if (!keepB(a[0], a[1], 0, 260, 60)) continue; post(solid, X, Y, .075, .07, 0, 3.9, [.62, .64, .65]); box(solid, X - .17, Y - .17, 2.80, X + .17, Y + .17, 3.85, [.05, .05, .055]); const ux = (a[0] - b[0]) / l, uy = (a[1] - b[1]) / l; for (const [z, c] of [[3.62, [.34, .07, .06]], [3.32, [.36, .25, .06]], [3.02, [.05, .27, .15]]]) for (const s of [1, -1]) face(solid, disc8(z).map(([h, v]) => [X + ux * h - uy * s * .19, Y + uy * h + ux * s * .19, v]).slice(0, 4), [-uy * s, ux * s, 0], c, 5); } }
  // tubes
  if (route.tun && !inn) { const n = route.mid.length, i0 = Math.max(0, Math.floor(sim.s / STEP)); for (let i = i0; i < Math.min(n - 2, i0 + 200); i++) if (route.tun[i]) { const p = onRoute(i * STEP), w = (p.w || 9) / 2 + 1, q = (a, z, b = 0) => [p.x - p.dy * a + p.dx * b - ox, p.y + p.dx * a + p.dy * b - oy, z], N = [-p.dx, -p.dy, 0], cn = [.60, .59, .56]; face(solid, [q(w, 0), q(-w, 0), q(-w, 5.2), q(w, 5.2)], N, [.035, .04, .05], 4); face(solid, [q(w + 5, 0, -.05), q(w, 0, -.05), q(w, 8, -.05), q(w + 5, 6.4, -.05)], N, cn, 0); face(solid, [q(-w, 0, -.05), q(-w - 5, 0, -.05), q(-w - 5, 6.4, -.05), q(-w, 8, -.05)], N, cn, 0); face(solid, [q(w, 5.2, -.05), q(-w, 5.2, -.05), q(-w, 8, -.05), q(w, 8, -.05)], N, cn, 0); break; } }
  if (route.tun && inn) { let c = null; const n = route.mid.length, i0 = Math.max(0, Math.floor((sim.s - 120) / STEP)), i1 = Math.min(n - 1, Math.floor((sim.s + 460) / STEP)); for (let i = i0; i < i1; i++) if (route.tun[i] && route.tun[i + 1]) { const s = i * STEP, w = (onRoute(s).w || 9) / 2 + 1, a = route.mid[i], b = route.mid[i + 1], X = b[0] - a[0], Y = b[1] - a[1], l = hyp(X, Y) || 1, nx = -Y / l * w, ny = X / l * w, q = (p, s, z) => [p[0] + nx * s - ox, p[1] + ny * s - oy, z], cn = [.62, .63, .62]; for (const s of [1, -1]) { face(solid, [q(a, s, 0), q(b, s, 0), q(b, s, 4.6), q(a, s, 4.6)], [-nx * s / w, -ny * s / w, 0], cn, 0); if (i % 6 < 3) face(solid, [q(a, s * .72, 5.55), q(b, s * .72, 5.55), q(b, s * .62, 5.55), q(a, s * .62, 5.55)], [0, 0, -1], [1.6, 1.5, 1.25], 4); face(solid, [q(a, s, 4.6), q(b, s, 4.6), q(b, s * .75, 5.6), q(a, s * .75, 5.6)], [0, 0, -1], cn, 0); } face(solid, [q(a, 1, 5.6), q(b, 1, 5.6), q(b, -1, 5.6), q(a, -1, 5.6)], [0, 0, -1], [.40, .41, .42], 0); } void c; }
  const G = []; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) G.push(a * 2600, b * 2600, KERB, 0, 0, 0, 1, 0);
  if (late()) yield; const parts = [G, SG, S, LT, W2, KT, KF, SV, RD, GU], up9 = [US, UK, UF, UR, UG], uL = up9.reduce((s, q) => s + q.length, 0), UA = new Float32Array(uL + UP.length); { let k = 0; for (const q of [...up9, UP]) { UA.set(q, k); k += q.length; } } const n0x = 0, n0 = parts.reduce((s, q) => s + q.length, 0), F = new Float32Array(n0 + PT.length); let k = 0; for (const q of [...parts, PT]) { F.set(q, k); k += q.length; }
  const SO = new Float32Array(solid), TR = new Float32Array(tr), SH = new Float32Array(shade); if (late()) yield; eye.high = HI; const load = (b, d) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); }; load(eye.b.stat, F); load(eye.b.up, UA); eye.lift = LIFT; load(eye.b.solid, SO); if (eye.sgNew) { if (!eye.st) { eye.st = gl.createTexture(); eye.pic.push(eye.st); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, eye.st); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, eye.sgNew); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); eye.sgNew = null; } load(eye.b.tree, TR); load(eye.b.shade, SH);
  eye.n = { base: n0 / 8, paint: PT.length / 8, solid: solid.length / 12, tree: tr.length / 7, shade: shade.length / 8, up: uL / 8, upp: UP.length / 8 }; eye.at = [x, y, h, eye.lev, inn]; eye.ms = performance.now() - t0; eye.stampB = blds.size + tiles.filter(t => t.on).length * 1e4;
}
// the soft ground (parks, water, sand) as one picture around me
function eyeGround(x, y) {
  if (over.all && over.land.length) { const q = eye.lc || (eye.lc = document.createElement('canvas').getContext('2d')); eye.land = Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4; let n = 0; for (const r of [900, 1800, 3500]) { const X = x + Math.sin(a) * r, Y = y + Math.cos(a) * r; if (over.land.some(w => X > w.b[0] && X < w.b[2] && Y > w.b[1] && Y < w.b[3] && q.isPointInPath(w.P, X, Y, 'evenodd'))) n++; } return n > 1 ? 1 : 0; }); }
  const S = 1024, R = 640, c = eye.gc || (eye.gc = document.createElement('canvas')), gl = eye.gl; c.width = c.height = S; const k = c.getContext('2d', { willReadFrequently: false }), z = S / (2 * R); k.setTransform(z, 0, 0, z, 0, 0); k.translate(R - x, R - y); const vis = b => b[0] < x + R && b[2] > x - R && b[1] < y + R && b[3] > y - R;
  k.fillStyle = over.all || !over.land.length ? '#3f86a8' : '#7f9155'; k.fillRect(x - R, y - R, 2 * R, 2 * R); k.fillStyle = '#7f9155'; for (const w of over.land) if (vis(w.b)) k.fill(w.P, 'evenodd'); const V = tiles.filter(t => t.on && t.x < x + R && t.x + t.s > x - R && t.y < y + R && t.y + t.s > y - R); for (const t of V) k.fillRect(t.x - .5, t.y - .5, t.s + 1, t.s + 1);
  const col = ['#728a4c', '#526e3e', '#dccda6', '#768f50']; for (const t of V) for (const w of t.g) if (vis(w.b)) { k.fillStyle = col[w.k] || '#7fa257'; k.fill(w.P, 'evenodd'); if (w.k < 2) { k.strokeStyle = k.fillStyle; k.globalAlpha = .4; k.lineWidth = 4; k.stroke(w.P); k.globalAlpha = 1; } }
  for (const t of V) for (const w of t.w) if (vis(w.b)) { k.strokeStyle = '#c9bd97'; k.lineWidth = 2.5; k.stroke(w.P); k.fillStyle = '#3f86a8'; k.fill(w.P, 'evenodd'); }
  if (!eye.gt) eye.gt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, eye.gt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); eye.box = [x - R, y - R, 2 * R];
}
// red where I must not go, blue where I go
function eyeRoute() {
  const o = [], b = [], s = sim.s, H = [...holes(route), ...route.no.flatMap(q => q.h || [])], open = (x, y) => { let a = 1; for (const h of H) { const d = hyp(x - h.x, y - h.y); if (d < h.r + h.f) a *= ease(Math.max(0, Math.min(1, (d - h.r) / h.f))); } return a; }, slope = (route.hz || climb(route)).slice(Math.max(0, Math.floor((s - 70) / STEP)), Math.floor((s + 360) / STEP)).some(v => v > .02), zed = P => { if (!slope) return 0; const z = P.map(v => hillAt(v[0], v[1])); return i => z[i]; }, oU = [], dense = p0 => { const p = curve(p0), q = [p[0]]; for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i], n = Math.ceil(hyp(v[0] - u[0], v[1] - u[1]) / 3); for (let k = 1; k <= n; k++) q.push([u[0] + (v[0] - u[0]) * k / n, u[1] + (v[1] - u[1]) * k / n]); } return q; }, near = p => p.some(q => hyp(q[0] - eye.x, q[1] - eye.y) < 420), up = e => eye.high.has(e.i), A = .52;
  const red = (p, w, fs, fe, hole, hi) => { const q = dense(p), c = cum(q), L = c[c.length - 1]; band(hi && slope ? oU : o, q, w, DAY.red, 3, hi ? zed(q) : 0, q.map((v, i) => A * (hole ? open(v[0], v[1]) : 1) * (fs ? Math.min(1, c[i] / fs) : 1) * (fe ? Math.min(1, (L - c[i]) / fe) : 1))); };
  for (const q of route.no) if (q.s > s - 60 && q.s < s + 330 && q.p.length > 1 && !up(q.e) && !route.of.has(q.e)) red(q.p, q.ew, 0, q.go ? 0 : 34, true, eye.lift && eye.lift.has(q.e.i));
  for (const [e, [a, z]] of route.of) if (!e.tun && !up(e) && near([...e.p, [(e.bb[0] + e.bb[2]) / 2, (e.bb[1] + e.bb[3]) / 2]])) for (const p of e.sm || [e.p]) red(p, e.w, a ? 34 : 0, z ? 34 : 0, true, eye.lift && eye.lift.has(e.i));
  for (const h of route.half) { const i0 = Math.max(0, Math.floor((s - 60) / STEP) - h.a), i1 = Math.floor((s + 330) / STEP) - h.a; if (i1 < 1 || i0 >= h.p.length - 1) continue; const p = h.p.slice(i0, i1 + 1); if (p.length > 1) red(p, h.w / 2 - .3, i0 || h.j ? 0 : 20, i1 < h.p.length ? 40 : h.jn ? 0 : 20, false, true); }
  const i0 = Math.max(0, Math.floor((s - 4) / STEP)), i1 = Math.min(route.lane.length - 1, Math.floor((s + 340) / STEP)), P = route.lane.slice(i0, i1 + 1); if (P.length > 1) { const q = dense(P); const a0 = i => Math.min(1, (q.length - i) / 40) * Math.min(1, Math.max(0, (i - 2) / 3)); const Zb = zed(q); band(b, q, .96, DAY.blue, 4, Zb, q.map((v, i) => .46 * a0(i))); for (const d of [.48, -.48]) band(b, q, .08, [.62, .84, 1], 4, Zb, q.map((v, i) => .9 * a0(i)), d);
    // arrowheads on my line show the way
    const c = cum(P); for (let k = Math.ceil(s / 14) * 14; k < s + 170; k += 14) { const m = pose(Math.min(route.L, k)), fx = Math.sin(m.h), fy = Math.cos(m.h), w = .4; if (k > route.L - 2) break; for (const e of [1, -1]) { const v = [[0, .42], [w, -.42], [w, -.66], [0, .18]].map(([a, f]) => [m.x + e * a * fy + f * fx, m.y - e * a * fx + f * fy]); for (const k of [0, 1, 2, 0, 2, 3]) b.push(v[k][0] - eye.ox, v[k][1] - eye.oy, slope ? hillAt(v[k][0], v[k][1]) : 0, 1, 1, 1, .92, 4); } } void c; }
  const gl = eye.gl, F = new Float32Array(o.length + oU.length + b.length); F.set(o); F.set(oU, o.length); F.set(b, o.length + oU.length); eye.nu = oU.length / 8; gl.bindBuffer(gl.ARRAY_BUFFER, eye.b.dyn); gl.bufferData(gl.ARRAY_BUFFER, F, gl.DYNAMIC_DRAW); eye.nr = o.length / 8; eye.nb = b.length / 8; eye.rs = s; eye.rr = route;
}
const eyeWant = () => sim && sim.f >= 1 && !sim.free && !sim.show && !sim.ask && !eye.dead && eyeOn && !(sim.live && sim.live.off);
let eyeOn = true; try { eyeOn = localStorage.getItem('left-eye') !== '0'; } catch { }
// where a point of the world lies on the glass
function eyePrj(x, y, z = 0) { const dx = x - eye.x, dy = y - eye.y, d = dx * eye.fx + dy * eye.fy; if (d < 1.5) return [-999, -999, 0]; const r = dx * eye.fy - dy * eye.fx; return [eye.cx + r * eye.F / d, eye.hy + (eye.cz - z) * eye.F / d, Math.min(1.25, 78 / d)]; }
function eyePaint(dt) { const R = route, keep = R.lane; if (R.laneE) R.lane = R.laneE; try { eyePaint1(dt, keep); } finally { R.lane = keep; } }
function eyePaint1(dt, lane0) {
  const gl = eye.gl, w = innerWidth, h = innerHeight, D = Math.min(devicePixelRatio || 1, sharp > 2.6 ? 2.5 : sharp > 2 ? 2 : 1.6), c = $('eye'); if (c.width !== Math.round(w * D) || c.height !== Math.round(h * D)) { c.width = Math.round(w * D); c.height = Math.round(h * D); }
  const V = sim.live, p = V && V.off && V.h !== null ? { x: V.x, y: V.y, h: V.h } : pose(sim.s), i = Math.min(route.lane.length - 1, Math.floor(sim.s / STEP)), lev = route.lev ? route.lev[i] : 0, a = lane(Math.min(route.L, sim.s + 3)), b = lane(Math.min(route.L, sim.s + 15)), want = hyp(b[0] - a[0], b[1] - a[1]) > 3 ? brg(b[0] - a[0], b[1] - a[1]) : p.h;
  if (eye.h0 === undefined || Math.abs(wrap(want - eye.h0)) > 2.4 || eye.rr !== route) eye.h0 = want; if (eye.h0 === undefined || eye.rr !== route) eye.h0 = want; eye.h0 = wrap(eye.h0 + wrap(want - eye.h0) * (1 - Math.exp(-dt * 3.4))); eye.h = eye.h0; eye.lev = lev; eye.inn = !!(route.tun && route.tun[Math.min(i + 1, route.tun.length - 1)]);
  const up0 = V && V.off ? 0 : hill(sim.s), sl = V && V.off ? 0 : (hill(sim.s + 9) - hill(Math.max(0, sim.s - 3))) / 12; eye.Hb = lev > 0 ? up0 : 0; eye.pt = (eye.pt || 0) + (sl - (eye.pt || 0)) * Math.min(1, dt * 3); eye.x = p.x; eye.y = p.y; eye.cz = eye.H + up0; if (eye.yaw) { if (!ptr.size && performance.now() - eye.yt > 2200) { eye.yaw *= Math.exp(-dt * 3.2); if (Math.abs(eye.yaw) < .002) eye.yaw = 0; } eye.h = wrap(eye.h0 + eye.yaw); } eye.fx = Math.sin(eye.h); eye.fy = Math.cos(eye.h); const land = w > h; eye.F = land ? Math.max(w * .55, 380) : w * .98; eye.cx = fx(); eye.hy = h * (land ? .36 : .405) + eye.F * eye.pt * .8;
  const loaded = blds.size + tiles.filter(t => t.on).length * 1e4, now = performance.now(); for (const t of tiles) if (t.x < p.x + 900 && t.x + t.s > p.x - 900 && t.y < p.y + 900 && t.y + t.s > p.y - 900) { t.used = now; if (!t.on) need(t).catch(() => { }); else dress(t); }
  if (!eye.at || eye.rr !== route || hyp(p.x - eye.at[0], p.y - eye.at[1]) > 55 || Math.abs(wrap(eye.h - eye.at[2])) > .45 || eye.at[3] !== lev || eye.at[4] !== eye.inn || loaded !== eye.stampB && now - (eye.tb || 0) > 900) if (eye.job && eye.job.r === route && eye.job.lev === lev && eye.job.inn === eye.inn && hyp(eye.job.x - p.x, eye.job.y - p.y) < 90) eyeStep(false); else { route.lane = lane0; route.lane = route.laneE = mergeLane(route, sim.s); route.near = []; for (let k = Math.max(0, i - 40); k < Math.min(route.lane.length, i + 260); k++) route.near.push([route.lane[k][0], route.lane[k][1], route.lev[k]]); eye.hills = []; for (let k = Math.max(0, i - 60); k < Math.min(route.mid.length, i + 280); k++) eye.hills.push([route.mid[k][0], route.mid[k][1], hill(k * STEP), route.br[k]]); if (!eye.box || hyp(eye.box[0] + 640 - p.x, eye.box[1] + 640 - p.y) > 160 || loaded !== eye.stampB) eyeGround(p.x, p.y); eye.job = { it: eyeBuild(p.x, p.y, eye.h), x: p.x, y: p.y, r: route, lev, inn: eye.inn }; eye.tb = now; eyeStep(!eye.at || eye.rr !== route || eye.at[3] !== lev || eye.at[4] !== eye.inn || hyp(p.x - eye.at[0], p.y - eye.at[1]) > 120); } else if (Math.abs(sim.s - eye.rs) > 3) eyeRoute();
  // everything is measured from the point where the scene was built
  const ox = eye.at[0], oy = eye.at[1], X = p.x - ox, Y = p.y - oy, n = .5, f = 3000, sx = 2 * eye.F / w, sy = 2 * eye.F / h, tx = 2 * eye.cx / w - 1, ty = 1 - 2 * eye.hy / h, r = [eye.fy, -eye.fx, 0], d = [eye.fx, eye.fy, 0], T = v => -(v[0] * X + v[1] * Y + v[2] * eye.cz), A = (f + n) / (f - n), B = -2 * f * n / (f - n), M = new Float32Array(16), row = (k, v) => { M[k] = v[0]; M[4 + k] = v[1]; M[8 + k] = v[2]; M[12 + k] = v[3]; }, td = T(d), tr = T(r), tu = -eye.cz;
  row(0, [r[0] * sx + d[0] * tx, r[1] * sx + d[1] * tx, 0, tr * sx + td * tx]); row(1, [d[0] * ty, d[1] * ty, sy, tu * sy + td * ty]); row(2, [d[0] * A, d[1] * A, 0, td * A + B]); row(3, [d[0], d[1], 0, td]);
  const dark = sim.dark = Math.max(0, Math.min(1, (sim.dark || 0) + (route.tun && route.tun[Math.min(i + 3, route.tun.length - 1)] ? dt : -dt) / .7)), dim = 1 - .45 * dark, use = P => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.M, false, M); gl.uniform3f(P.u.cam, X, Y, eye.cz); gl.uniform3f(P.u.sky1, ...DAY.sky1.map(v => v * (1 - .8 * dark))); gl.uniform1f(P.u.dim, dim); }, ptr3 = (P, b, L, S) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const k in P.a) { gl.enableVertexAttribArray(P.a[k]); gl.vertexAttribPointer(P.a[k], L[k][0], gl.FLOAT, false, S * 4, L[k][1] * 4); } };
  gl.viewport(0, 0, c.width, c.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearStencil(0); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.BLEND); for (let k = 0; k < 4; k++) gl.disableVertexAttribArray(k);
  let P = eye.sky; eye.pic.forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0); gl.useProgram(P.p); gl.uniform4f(P.u.v, ty, h / w * w / (2 * eye.F) * 1, eye.h, w / (2 * eye.F)); gl.uniform1i(P.u.ph, 6); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, eye.far); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.u.fa, 13); { const W = eye.land || [1, 1, 1, 1, 1, 1, 1, 1]; gl.uniform4f(P.u.wd0, W[0], W[1], W[2], W[3]); gl.uniform4f(P.u.wd1, W[4], W[5], W[6], W[7]); } gl.uniform3f(P.u.sky1, ...DAY.sky1); gl.uniform1f(P.u.dim, 1 - .92 * dark); ptr3(P, eye.b.sky, { p: [2, 0] }, 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const FL = { p: [3, 0], c: [4, 3], m: [1, 7] }; P = eye.flat; use(P); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, eye.wear); gl.uniform1i(P.u.we, 12); gl.uniform1i(P.u.pr, 1); gl.uniform1i(P.u.pg, 2); gl.uniform1i(P.u.ps, 3); gl.uniform2f(P.u.org, ox % 997, oy % 997); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, eye.gt); gl.uniform1i(P.u.ground, 0); gl.uniform3f(P.u.box, eye.box[0] - ox, eye.box[1] - oy, eye.box[2]); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  ptr3(P, eye.b.stat, FL, 8); gl.drawArrays(gl.TRIANGLES, 0, eye.n.base); const dynX = eye.b.dyn; if (eye.nr) { ptr3(P, dynX, FL, 8); gl.drawArrays(gl.TRIANGLES, 0, eye.nr); } ptr3(P, eye.b.stat, FL, 8); gl.drawArrays(gl.TRIANGLES, eye.n.base, eye.n.paint);
  // one even shadow, however many overlap
  if (eye.n.shade && dark < 1) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); ptr3(P, eye.b.shade, FL, 8); gl.drawArrays(gl.TRIANGLES, 0, eye.n.shade); gl.disable(gl.STENCIL_TEST); }
  if (eye.n.up) { ptr3(P, eye.b.up, FL, 8); gl.drawArrays(gl.TRIANGLES, 0, eye.n.up); if (eye.nu) { ptr3(P, dynX, FL, 8); gl.drawArrays(gl.TRIANGLES, eye.nr, eye.nu); } ptr3(P, eye.b.up, FL, 8); if (eye.n.upp) gl.drawArrays(gl.TRIANGLES, eye.n.up, eye.n.upp); }
  if (eye.nb) { ptr3(P, dynX, FL, 8); gl.drawArrays(gl.TRIANGLES, eye.nr + eye.nu, eye.nb); }
  // a raised road hides what stands behind and below it
  if (eye.n.up) { gl.enable(gl.DEPTH_TEST); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4); ptr3(P, eye.b.up, FL, 8); gl.drawArrays(gl.TRIANGLES, 0, eye.n.up); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); }
  for (let k = 0; k < 4; k++) gl.disableVertexAttribArray(k); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const SL = { p: [3, 0], n: [3, 3], uv: [2, 6], c: [4, 8] }; P = eye.solid; use(P); gl.uniform1i(P.u.ps, 3); gl.uniform1i(P.u.pb, 4); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, eye.ho); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, eye.so); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.u.ho, 14); gl.uniform1i(P.u.so, 15); gl.uniform1i(P.u.pt, 5); gl.uniform1i(P.u.f1, 7); gl.uniform1i(P.u.f2, 8); gl.uniform1i(P.u.f3, 9); gl.uniform1i(P.u.pg, 2); gl.uniform1i(P.u.sg, 10); gl.uniform1i(P.u.sw, 11); gl.uniform4f(P.u.at, 0, 0, 1, 0); if (eye.n.solid) { ptr3(P, eye.b.solid, SL, 12); gl.drawArrays(gl.TRIANGLES, 0, eye.n.solid); }
gl.disable(gl.BLEND); for (let k = 0; k < 4; k++) gl.disableVertexAttribArray(k); if (eye.n.tree && dark < .9) { P = eye.tree; use(P); gl.bindTexture(gl.TEXTURE_2D, eye.leaf); gl.uniform1i(P.u.leaf, 0); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); ptr3(P, eye.b.tree, { p: [3, 0], q: [4, 3] }, 7); gl.drawArrays(gl.TRIANGLES, 0, eye.n.tree); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
}
function puck(p) {
  g.save(); g.translate(p.x, p.y); g.rotate(-p.h); const k = Math.max(1, 13 / cam.z / 2.6); g.scale(k, k); const G = g.createRadialGradient(0, 0, 0, 0, 0, 6.5); G.addColorStop(0, C.me + '77'); G.addColorStop(1, C.me + '00'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fill();
  g.shadowColor = '#000a'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.beginPath(); g.moveTo(0, 3); g.lineTo(2.1, -2.2); g.lineTo(0, -1.1); g.lineTo(-2.1, -2.2); g.closePath(); g.lineJoin = 'round';
  g.strokeStyle = C.meD; g.lineWidth = 1.1; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fill(); g.restore();
}
function cars() {
  if (sim.show) return puck(pose(Math.min(route.L, sim.show.g)));
  const V = sim.live; if (V) return puck(V.off && V.h !== null ? { x: V.x, y: V.y, h: V.h } : pose(sim.s)); // never invented traffic in a real drive
  const s = sim.s;
  puck(pose(s));
}
const nextM = () => route.man.find(m => m.end > sim.s + .5) || route.man[route.man.length - 1];
let banM = null;
// posted limit from the map; 50 is the default on local streets with no sign everywhere but the Northern Territory
const limit = e => e.v ? { v: e.v, sure: true } : !e.far && !e.nt && e.c >= 5 && e.c < 7 ? { v: 50, sure: false } : { v: '?', sure: false };
let limK = '';
function speed() {
  let i = sim.seg || 0; const Q = route.segs; if (Q[i] && Q[i].s0 > sim.s) i = 0; while (i < Q.length - 1 && Q[i].s1 <= sim.s) i++; sim.seg = i;
  let l = limit(Q[i].e); if (l.v === '?' && Q[i].e.ring && sim.lim) l = sim.lim; sim.lim = l; const k = l ? l.v + '' + l.sure : ''; if (k === limK) return; const had = limK; limK = k; const el = $('lim'); el.hidden = !l; if (!l) return;
  $('limv').textContent = l.v; $('limt').textContent = l.sure ? 'km/h' : l.v === '?' ? T('prati znak') : T('ako nema znaka'); el.setAttribute('aria-label', l.v === '?' ? T('Ograničenje nije poznato, prati znak') : T('Ograničenje ') + l.v + ' km/h'); if (!calm) $('limv').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.22,1,.3,1)' });
  if (had && l.v !== '?' && parseInt(had) !== l.v && !sim.ask) say(T('Ograničenje ') + l.v, 0);
}
function laneIcon(t) { let d = ''; if (/t/.test(t) || !t) d += 'M12 21V4M7.500 8.500 12 4l4.500 4.500'; if (t.includes('l')) d += 'M12 21v-6c0-3-2-4-6-4M9 7.500 5.500 11 9 14.500'; if (t.includes('r')) d += 'M12 21v-6c0-3 2-4 6-4M15 7.500 18.500 11 15 14.500'; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; }
let rowK = ''; function laneRow() {
  const p = sim.ask || !route.pick ? null : route.pick.find(p => p.s > sim.s + 3 && p.a <= sim.s && p.s - sim.s < 420), k = p ? p.s + ':' + p.i : ''; if (k === rowK) return; rowK = k; const el = $('lrow'); el.hidden = !p; banM = null; if (!p) return;
  el.innerHTML = Array.from({ length: p.n }, (_, i) => { const t = p.T ? p.T[i] : i === p.n - 1 && p.w === 'r' ? 'r' : 't', ok = p.T && p.sure ? t.includes(p.w) || p.w === 't' && !t : i === p.i; return `<i${ok ? ' class="on"' : ''}>${laneIcon(t)}</i>`; }).join(''); el.setAttribute('role', 'img'); el.setAttribute('aria-label', p.i === 0 ? T('Vozi lijevom trakom.') : p.i === p.n - 1 ? T('Koristi desnu traku') : T('Koristi srednju traku'));
}
// the driver moved the map: it stays there until the button is tapped or nothing was touched for 12 seconds
function loose() { if (!sim || sim.f < 1 || sim.show || sim.ask || !sim.run) return false; if (!sim.free) { sim.free = { t: 0, s: sim.s }; sim.back = null; } sim.free.t = performance.now(); return true; }
function recentre() { if (!sim || !sim.free) return; const p = pose(sim.s), x = cam.x - p.x, y = cam.y - p.y, l = hyp(x, y), k = Math.min(1, 400 / (l || 1)); sim.free = null; sim.back = [x * k, y * k]; }
// from a finger on the tilted map to the place under it
function under(px, py) { const t = sim.tilt * PI / 180, Y = Math.max(-fy() * .8, py - fy()), d = Math.max(-900, 900 * Y / Math.max(120, 900 * Math.cos(t) + Y * Math.sin(t))), k = 900 / (900 - d * Math.sin(t)); return wor((px - fx()) / k + vw / 2, d + 1200); }
function grab(from, to, f = 1, turn = 0) {
  if (!loose()) return; const a = under(...from); cam.z = Math.max(.3, Math.min(12, cam.z * f)); cam.r = wrap(cam.r - turn); const b = under(...to), x = a[0] - b[0], y = a[1] - b[1], l = hyp(x, y), k = Math.min(1, 1200 / cam.z / (l || 1)); cam.x += x * k; cam.y += y * k;
  let bd = 1e18; for (let i = 0; i < route.mid.length; i += 4) { const q = route.mid[i], d = (q[0] - cam.x) ** 2 + (q[1] - cam.y) ** 2; if (d < bd) bd = d, sim.free.s = i * STEP; }
}
function banner() { $('vw').style.top = (flat() ? 12 : $('ban').offsetTop + $('ban').offsetHeight + 12) + 'px'; { const b = $('rec'), on = !!sim.free; if (b.hidden === on) { b.hidden = !on; if (on) b.style.bottom = innerHeight - $('ctl').getBoundingClientRect().top + 10 + 'px'; } }
  laneRow();
  speed(); const mw = onRoute(sim.s).mw && onRoute(sim.s + 40).mw;
  const m = sim.ask && sim.ask.m === 'start' ? null : nextM(), d = m ? m.s - sim.s : 0, st = m && m.how && sim.big && !sim.ask ? sim.s >= m.at[2] - 3 ? 2 : sim.s >= Math.min(m.at[1], m.s) - 4 ? 1 : 0 : -1, key = (sim.ask ? 'ask' : '') + st + (m ? route.man.indexOf(m) + ':' + (d > 12 ? dist(d) : 'sad') : 'start') + (mw ? 'mw' : '');
  if (key === banM) return; banM = key; requestAnimationFrame(() => { { const y = $('ban').offsetTop + $('ban').offsetHeight + 12 + 'px'; $('lim').style.top = y; } });
  const O = route.whole || route, done = (route.base + sim.s) / O.L; $('lm').textContent = hours(O.t * (1 - done)); $('lk').innerHTML = dist(O.km * (1 - done), 1) + (sim.live ? '' : '<small>' + T('simulacija') + '</small>'); if (!m) { $('bi').innerHTML = icon({ k: 'go' }); $('bd').textContent = T('Krećemo'); $('bt').textContent = T('Ti si bijela strelica'); $('bs').textContent = ''; $('nl').hidden = true; return; }
  const [t, n, s] = text(m), far = d > 300, lanes = mw && d > 150; $('lanes').toggleAttribute('hidden', !lanes); $('tip').classList.toggle('mw', !!lanes); $('shield').toggleAttribute('hidden', !!lanes); $('bi').innerHTML = icon(m); $('bd').textContent = m.k === 'end' && d <= 12 ? T('Cilj') : d > 12 ? dist(d) : T('Sada'); $('bt').textContent = t; $('bs').textContent = n; let nl = m.lim && m.lim.v !== '?' && d <= 300 && m.k !== 'end' && m.k !== 'on' ? m.lim : null; if (nl && String(nl.v) === $('limv').textContent) nl = null; $('nl').hidden = !nl; if (nl) $('nl').textContent = nl.v;
  if (!lanes) $('tt').textContent = far ? T('Drži se lijevo.') : m.k === 'ring' ? T('Uđi ulijevo.') : m.k === 'turn' ? T('Skreni pa ostani lijevo.') : m.k === 'end' ? T('Parkiraj uz lijevi rub.') : T('Ostani lijevo.'); if (lanes) { $('tt').textContent = T('Vozi lijevom trakom.'); $('ts').textContent = T('Desna je samo za preticanje.'); return; } if (st >= 0) { $('tt').textContent = `${st + 1}. ${m.how[st]}`; $('ts').textContent = st < 2 ? T('Zatim: ') + m.how[st + 1] : T('Drži se lijevo.'); return; } $('ts').textContent = far ? T('Sredina ceste mora biti desno od tebe.') : m.k === 'end' ? T('Stigao si na odredište.') : s;
}
// a calm recorded voice: short phrases played back to back; street names stay on the screen
let au = null, clips = null, tape = {}, playing = [];
const Actx = window.AudioContext || window.webkitAudioContext;
async function tapeOf(l) { if (!clips) clips = await (await fetch('voice.json')).json(); if (!tape[l]) tape[l] = fetch('voice-' + l + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => au.decodeAudioData(b, ok, no))).catch(e => { tape[l] = null; throw e; }); return tape[l]; }
function wake() { if (!Actx) return; if (!au) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } au = new Actx(); } if (au.state !== 'running') au.resume().catch(() => { }); tapeOf(lang).catch(() => { }); }
for (const e of ['pointerup', 'keydown']) addEventListener(e, wake, true);
// whole sentences first, single phrases only when there is no recording of the whole
const atom = {}, atoms = l => atom[l] || (atom[l] = new Set(Object.keys(clips[l]).flatMap(k => k.split('. ')))); const parts = t => { if (!clips) return []; const c = clips[lang], P = (t.replace(/→/g, '. ').match(/[^.:!]+/g) || []).map(p => p.trim()).filter(p => atoms(lang).has(p)), o = []; for (let i = 0; i < P.length;) { let k = P.length - i; while (k && !c[P.slice(i, i + k).join('. ')]) k--; if (k) o.push(P.slice(i, i + k).join('. ')); i += k || 1; } return o; };
// 2 = danger, cuts in at once · 1 = directions, wait for the sentence to finish · 0 = nice to know, only in a quiet moment
const talk = { end: 0, next: null, id: 0, last: '', at: 0, tm: 0 };
async function say(t, lvl = 1) {
  if (!$('voice').checked || !au) return; const now = performance.now(), it = { t, lvl, at: now }; if (lvl < 2 && t === talk.last && now - talk.at < 8000) return;
  if (lvl === 2) { if (t === talk.last && now < talk.end) return; hush(); return speak(it); }
  if (now < talk.end + 500) { if (lvl || !talk.next) talk.next = it; return waitTurn(); }
  if (!lvl && busySoon()) return; speak(it);
}
// a direction is about to be spoken, so small talk stays quiet
function busySoon() { if (!sim || !route) return false; const m = nextM(), v = Math.max(8, sim.live ? sim.live.v || 0 : 14); return !!m && m.s - sim.s > 0 && (m.s - sim.s < v * 9 || !m.said && Math.abs(m.s - sim.s - Math.max(160, v * 15)) < v * 5); }
function waitTurn() { clearTimeout(talk.tm); talk.tm = setTimeout(() => { const n = talk.next, now = performance.now(); if (now < talk.end + 450) return waitTurn(); talk.next = null; if (n && now - n.at < (n.lvl ? 7000 : 3000) && (n.lvl || !busySoon())) speak(n); }, Math.max(30, talk.end + 500 - performance.now())); }
async function speak(it) {
  const id = ++talk.id, l = lang; talk.last = it.t; talk.at = performance.now(); talk.end = talk.at + 2500; let b; const off = () => { if (id === talk.id) talk.end = 0; };
  try { b = await tapeOf(l); if (au.state !== 'running') await Promise.race([au.resume(), new Promise(r => setTimeout(r, 1200))]); } catch { return off(); }
  if (id !== talk.id) return; if (l !== lang || au.state !== 'running' || !$('voice').checked) return off(); const P = parts(it.t); if (!P.length) return off();
  const G = au.createGain(); G.connect(au.destination); let at = au.currentTime + .05; const t0 = at; for (const p of P) { const [o, d] = clips[l][p], n = au.createBufferSource(); n.buffer = b; n.connect(G); n.start(at, o, d); at += d + (/^(In|Za) \d/.test(p) ? .06 : .3); playing.push({ n, G }); }
  talk.end = performance.now() + (at - t0) * 1000; const mine = playing; setTimeout(() => { if (playing === mine && id === talk.id) playing = []; }, (at - t0) * 1000 + 100); if (talk.next) waitTurn();
}
const hush = () => { clearTimeout(talk.tm); talk.next = null; talk.id++; talk.end = 0; for (const { n, G } of playing) try { G.gain.setTargetAtTime(0, au.currentTime, .03); n.stop(au.currentTime + .15); } catch { } playing = []; };
const QS = 'Dodirni A ili B.';
function askAt() { const Q = sim.ask.pts.map(p => prj(p[0], p[1])), dx = Q[1][0] - Q[0][0], dy = Q[1][1] - Q[0][1], d = hyp(dx, dy) || 1, k = Math.max(0, (54 - d) / 2); return [[Q[0][0] - dx / d * k, Q[0][1] - dy / d * k], [Q[1][0] + dx / d * k, Q[1][1] + dy / d * k]]; }
function ask(m) {
  const flip = Math.random() < .5; let q, o = ['A', 'B'], pts = null;
  const lr = s => { const p = onRoute(s), w = Math.max(p.w / 4, 2.6); return [1, -1].map(k => [p.x - p.dy * w * k, p.y + p.dx * w * k]); };
  if (m.k === 'lane') { q = T('Autocesta. Kojom trakom voziš?'); const p = onRoute(sim.s + 17); pts = [1, -1].map(k => [p.x - p.dy * LANE * 1.6 * k, p.y + p.dx * LANE * 1.6 * k]); }
  else if (m === 'start') { q = T('Kojom stranom voziš?'); pts = lr(sim.s + 13); }
  else if (m.k === 'ring') { q = T('Kamo ulaziš u kružni tok?'); o = [T('Lijevo'), T('Desno')]; }
  else { q = m.a > 0 ? T('Skrećeš desno. Kamo ulaziš?') : T('Skrećeš lijevo. Kamo ulaziš?'); const p = onRoute(m.end + 20); pts = m.dual ? [[p.x, p.y], m.dual] : lr(m.end + 17); }
  const f = pts && flip; if (f) pts.reverse();
  sim.ask = { m, pts, right: f ? 1 : 0, tried: false, bad: -1 }; $('q').textContent = q; $('qs').textContent = pts ? T(QS) : T('Dodirni odgovor.');
  [0, 1].forEach(i => { $('o' + i).textContent = o[i]; $('o' + i).className = 'big'; }); $('ask').hidden = false; $('play').hidden = true; draw();
}
// stop, look from above, and let the arrow show the way through: 1, 2, 3
let seen = {};
function show(m) {
  recentre();
  seen[m.k + (m.a > 0)] = 1; sim.show = { m, g: m.at[0] - 14, n: -1, hold: 0 }; m.shown = true; $('ht').textContent = text(m)[0]; $('hl').innerHTML = m.how.map((t, i) => `<li><i>${i + 1}</i><b>${esc(t)}</b></li>`).join('');
  $('play').hidden = true; $('how').hidden = false; $('ctl').classList.add('sh'); draw();
}
function tickShow(dt) {
  const w = sim.show, m = w.m, A = m.at, end = A[2] + 10; if (w.hold > 0) w.hold -= dt; else w.g += dt * Math.max(6, (end - A[0]) / 6.5);
  const n = w.g >= A[2] - 3 ? 2 : w.g >= Math.min(A[1], m.s) - 4 && w.g > A[0] + 1 ? 1 : 0;
  if (n !== w.n && w.g >= A[0] - 1) { w.n = n; w.hold = n ? .9 : 1.5; [...$('hl').children].forEach((l, i) => l.classList.toggle('on', i === n)); if (!w.once) say(m.how[n]); if (n === 2) w.once = true; }
  if (w.g > end) { w.g = A[0] - 14; w.n = -1; w.hold = 0; }
  const P = [lane(A[0] - 12), ...A.map(s => lane(s)), lane(A[2] + 14)], h = pose(A[0] - 6).h, c = Math.cos(h), q = Math.sin(h), U = P.map(p => [p[0] * c - p[1] * q, p[0] * q + p[1] * c]), mm = k => [Math.min(...U.map(u => u[k])), Math.max(...U.map(u => u[k]))], [x0, x1] = mm(0), [y0, y1] = mm(1);
  const L = flat(), top = L ? 0 : $('ban').offsetTop + $('ban').offsetHeight, bot = L ? innerHeight : $('ctl').offsetTop, z = Math.min(11, (innerWidth - (L ? SW : 0) - 90) / (x1 - x0 + 12), (bot - top - 60) / (y1 - y0 + 6)), ux = (x0 + x1) / 2, uy = (y0 + y1) / 2 - (fy() - (top + bot) / 2) / z, k = Math.min(1, dt * 3.2);
  sim.tilt += (0 - sim.tilt) * k; cam.z += (z - cam.z) * k; cam.x += (ux * c + uy * q - cam.x) * k; cam.y += (-ux * q + uy * c - cam.y) * k; cam.r = wrap(cam.r + wrap(h - cam.r) * k);
}
function endShow() { if (!sim || !sim.show) return; const m = sim.show.m; m.done = true; sim.show = null; $('how').hidden = true; $('play').hidden = false; $('ctl').classList.remove('sh'); say(m.go); }
$('hk').onclick = endShow;
{ const c = $('dash'), b = $('vw'), set = v => { eyeOn = c.checked = v; b.setAttribute('aria-pressed', v); try { localStorage.setItem('left-eye', v ? '1' : '0'); } catch { } }; set(eyeOn); c.onchange = () => set(c.checked); b.onclick = () => { if (sim && sim.free) recentre(); set(!eyeOn); }; }
for (const b of document.querySelectorAll('.qx')) b.onclick = () => { $('ctl').classList.remove('sh'); $('how').hidden = $('ask').hidden = true; stop(); };
function answer(i) {
  const a = sim && sim.ask; if (!a || a.ok) return; const ok = i === a.right; if (!a.tried) { sim.n++; if (ok) sim.good++; } a.tried = true;
  $('o' + i).className = 'big ' + (ok ? 'ok' : 'no');
  if (!ok) { a.bad = i; $('qs').textContent = a.m.k === 'lane' ? T('Desna traka je samo za preticanje.') : a.m.k === 'ring' ? T('Tamo je suprotni smjer. Uvijek uđi ulijevo.') : T('Tamo je suprotni smjer. Sredina ceste mora biti desno od tebe.'); say(a.m.k === 'lane' ? T('Krivo. Vozi lijevom trakom.') : T('Krivo. Drži se lijevo.')); return; }
  a.ok = true; a.bad = -1; $('qs').textContent = T('Točno!'); say(a.m === 'start' ? T('Točno. Drži se lijevo.') : a.m.k === 'lane' ? T('Točno. Vozi lijevom trakom. Desna je samo za preticanje.') : T('Točno. ') + spoken(a.m));
  const me = sim; setTimeout(() => { if (sim !== me) return; if (a.m !== 'start') a.m.done = true; sim.ask = null; $('ask').hidden = true; $('play').hidden = false; }, 900);
}
async function start(go) {
  if (!route || start.busy) return; start.busy = true; $('busy').hidden = !route.long;
  try { if (route.long) { const w = route, R = await stretch(w, 0); if (!R || route !== w || document.body.dataset.view !== 'route') return; route = R; setGoal(); } } catch (e) { console.error(e); $('none').hidden = false; $('none').textContent = T('Karta se nije učitala. Provjeri internet i pokušaj ponovno.'); return; } finally { start.busy = false; $('busy').hidden = true; }
  for (const m of route.man) m.done = m.said = m.said2 = m.shown = false; seen = {}; $('how').hidden = true; $('ctl').classList.remove('sh');
  fly++; const c0 = { ...cam }, w0 = wor(fx(), fy());
  sim = { from: { x: w0[0], y: w0[1], z: c0.z, r: c0.r }, f: calm ? 1 : 0, tilt: 0, s: 0, t: 0, n: 0, good: 0, run: true, last: performance.now() }; banM = null; limK = ''; view('drive');
  $('ask').hidden = $('done').hidden = true; $('play').hidden = false;
  cam = { ...sim.from }; cv.classList.add('d'); grow = 1; requestAnimationFrame(tick); return true;
}
// a long trip is driven in stretches: the next one is prepared early and swapped in on a calm piece of road
const fin = () => !route.whole || route.fin;
function roll() {
  if (fin()) return; const left = route.L - sim.s; if (left < 9000 && !sim.next) { const S = sim, my = route; S.next = stretch(route.whole, route.base + Math.max(sim.s + 100, route.L - 2500)).then(R => { if (sim === S && route === my) S.nextR = R; else S.next = null; }).catch(() => { setTimeout(() => { S.next = null; }, 2000); }); }
  const n = sim.nextR; if (!n || sim.ask || sim.show) return; const d = n.base - route.base, m = nextM(); if (sim.s < d + 40 || left > 160 && (m.s - sim.s < 260 || route.man.some(q => sim.s > q.s - 5 && sim.s < q.end + 60))) return;
  for (const q of n.man) { const o = route.man.find(o => Math.abs(o.s - d - q.s) < 4 && o.k === q.k); if (o) { q.said = o.said; q.said2 = o.said2; q.done = o.done; q.shown = o.shown; } }
  const T0 = sim.town; if (T0) { T0.qs -= d; T0.cs -= d; } route = n; sim.s -= d; if (sim.live) { sim.live.tgt -= d; sim.live.past = null; } sim.seg = 0; sim.past = null; sim.next = sim.nextR = null; banM = null; limK = ''; setGoal();
}
function stop() { const p = onRoute(sim.s); cam = { x: p.x, y: p.y, z: cam.z, r: cam.r }; sim = null; hush(); if (route.whole) route = route.whole; cv.classList.remove('d'); cv.style.transform = ''; view('route'); hush(); $('town').hidden = true; if (watch !== null) endLive(); requestAnimationFrame(fitRoute); }
function finish() { recentre(); sim.run = false; $('play').hidden = true; $('done').hidden = false; $('ringp').style.strokeDashoffset = 283 * (1 - (sim.n ? sim.good / sim.n : 1)); $('ringt').textContent = sim.n ? Math.round(sim.good / sim.n * 100) + '%' : '✓'; $('score').textContent = sim.n ? (lang === 'en' ? `Right first time: ${sim.good} of ${sim.n}` : `Točno iz prve: ${sim.good} od ${sim.n}`) : T('Ruta je završena.'); }
let sharp = 3, slow = 0; // sharpest picture the phone can keep smooth
/* ---------- live navigation: the phone's GPS moves the arrow ---------- */
let watch = null, lock = null;

const awake = async () => { try { lock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch { } };
document.addEventListener('visibilitychange', () => { if (watch !== null && document.visibilityState === 'visible') awake(); });
function goLive() {
  if (!route) return; let ok = null; try { ok = localStorage.getItem('left-safe'); } catch { } if (!ok) return view('safe');
  start().then(ok => { if (ok && sim) follow(); });
}
async function stash(R) {
  if (!APP || window.Capacitor) return; const L = new Set(); let last = -1e9; for (let i = 0; i < R.pts.length; i++) if (R.cu[i] - last > 600) { last = R.cu[i]; for (const t of around(R.pts[i], 1200)) L.add(t); }
  for (const u of new Set([...L].flatMap(t => [t.S.p + 't/' + t.pt, t.S.p + 'b/' + t.pb]))) try { await (await fetch(u + '.bin')).arrayBuffer(); } catch { }
}
function follow() {
  meStop();
  stash(route.whole || route);
  sim.live = { v: 0, h: null, at: 0, off: 0, bad: 0, tgt: 0, ok: false, re: 0 }; document.body.classList.add('live'); awake(); gps(T('Tražim GPS')); say(T('Drži se lijevo.'));
  watch = navigator.geolocation.watchPosition(fix, e => gps(e.code === 1 ? T('Uključi lokaciju za ovu aplikaciju u postavkama mobitela.') : T('Tražim GPS')), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
}
function endLive() { navigator.geolocation.clearWatch(watch); watch = null; document.body.classList.remove('live'); $('ww').hidden = true; gps(''); if (lock) lock.release().catch(() => { }); lock = null; }
// a welcome sign when the road enters another suburb; it waits for a calm stretch and never takes a tap
const KNOWN = {"Cairns City": ["🐠", "Vrata Velikog koraljnog grebena", "Gateway to the Great Barrier Reef"], "Surfers Paradise": ["🏄", "Neboderi i duga zlatna plaža", "Skyscrapers and a long golden beach"], "Broadbeach": ["🎰", "Kasino The Star i Pacific Fair", "The Star casino and Pacific Fair"], "Burleigh Heads": ["🌴", "Surferi i nacionalni park uz more", "Surfers and a national park by the sea"], "Coolangatta": ["🌊", "Slavni surferski val kod Snapper Rocksa", "The famous surf break at Snapper Rocks"], "Currumbin": ["🦜", "Šarene papige koje jedu iz ruke", "Colourful lorikeets that eat from your hand"], "Southport": ["⛵", "Zaljev Broadwater", "The Broadwater"], "Main Beach": ["🐬", "Sea World i jahte", "Sea World and yachts"], "Nerang": ["⛰️", "Vrata u brda i prašumu", "Gateway to the hinterland"], "Robina": ["🛍️", "Veliki trgovački centar i stadion", "Big shopping centre and stadium"], "Coomera": ["🎢", "Dreamworld", "Dreamworld"], "Oxenford": ["🎬", "Movie World", "Movie World"], "Mudgeeraba": ["🐴", "Selo na rubu brda", "A village at the edge of the hills"], "Springbrook": ["💧", "Slapovi i prašuma", "Waterfalls and rainforest"], "Natural Bridge": ["✨", "Slap kroz stijenu i krijesnice", "A waterfall through rock and glow worms"], "Tamborine Mountain": ["🌿", "Šetnja kroz krošnje prašume", "A walk through the rainforest canopy"], "Hope Island": ["⛳", "Golf i marine", "Golf and marinas"], "Palm Beach": ["🏖️", "Duga plaža i potok Tallebudgera", "A long beach and Tallebudgera Creek"], "Bilinga": ["✈️", "Zračna luka Gold Coast", "Gold Coast Airport"], "Varsity Lakes": ["🦆", "Jezera i staze za šetnju", "Lakes and walking paths"], "Carrara": ["🏉", "Stadion i velika tržnica", "Stadium and big markets"], "Benowa": ["🌸", "Botanički vrt", "Botanic gardens"], "Labrador": ["🐦", "Pelikani uz more", "Pelicans by the water"], "Runaway Bay": ["🛥️", "Marina i mirna voda", "Marina and calm water"], "Paradise Point": ["🌅", "Park uz Broadwater", "A park by the Broadwater"], "South Stradbroke": ["🏝️", "Pješčani otok bez mosta", "A sand island with no bridge"], "Binna Burra": ["🌳", "Staze kroz drevnu prašumu", "Trails through ancient rainforest"], "O'Reilly": ["🌉", "Viseći mostovi u krošnjama", "Rope bridges in the treetops"], "Canungra": ["🍇", "Vinograd i alpake", "A vineyard and alpacas"], "Advancetown": ["🏞️", "Jezero i brana Hinze", "Hinze Dam and its lake"], "Beenleigh": ["🥃", "Stara destilerija ruma", "An old rum distillery"], "Yatala": ["🥧", "Slavne pite iz Yatale", "The famous Yatala pies"], "Jacobs Well": ["🎣", "Ribolov i čamci", "Fishing and boats"], "Brisbane City": ["🌉", "Rijeka i most Story Bridge", "The river and Story Bridge"], "South Brisbane": ["🎡", "South Bank i kotač uz rijeku", "South Bank and the wheel by the river"], "Fortitude Valley": ["🎶", "Glazba i noćni život", "Music and nightlife"], "Fig Tree Pocket": ["🐨", "Koale u parku Lone Pine", "Koalas at Lone Pine"], "Redcliffe": ["🕺", "Rodno mjesto slave Bee Geesa", "Where the Bee Gees started out"], "Ipswich": ["🚂", "Željeznica i stare kuće", "Railways and old houses"], "Toowoomba City": ["🌷", "Grad cvijeća", "The garden city"], "Beerwah": ["🐊", "Australia Zoo", "Australia Zoo"], "Glass House Mountains": ["⛰️", "Neobične vulkanske planine", "Strange volcanic peaks"], "Caloundra": ["🏖️", "Mirne plaže", "Calm beaches"], "Mooloolaba": ["🦈", "Plaža i veliki akvarij", "Beach and a big aquarium"], "Montville": ["🏡", "Selo s pogledom na obalu", "A village with a view to the coast"], "Maleny": ["🧀", "Sir i zeleni brežuljci", "Cheese and green hills"], "Eumundi": ["🧺", "Poznata tržnica", "Famous markets"], "Noosa Heads": ["🌴", "Plaža i koale u nacionalnom parku", "Beach and koalas in the national park"], "Gympie": ["⛏️", "Grad koji je spasilo zlato", "The town gold built"], "Rainbow Beach": ["🌈", "Pijesak u mnogo boja", "Sand in many colours"], "Tin Can Bay": ["🐬", "Divlji dupini uz obalu", "Wild dolphins by the shore"], "Maryborough": ["☂️", "Rodno mjesto autorice Mary Poppins", "Birthplace of the author of Mary Poppins"], "Urangan": ["🐋", "Promatranje kitova", "Whale watching"], "Bundaberg Central": ["🥃", "Rum i šećerna trska", "Rum and sugar cane"], "Mon Repos": ["🐢", "Morske kornjače", "Sea turtles"], "Kingaroy": ["🥜", "Grad kikirikija", "The peanut town"], "Warwick": ["🌹", "Ruže i rodeo", "Roses and rodeo"], "Stanthorpe": ["🍎", "Jabuke i vino", "Apples and wine"], "Goondiwindi": ["🐎", "Slavni konj Gunsynd", "Gunsynd the famous racehorse"], "Agnes Water": ["🏄", "Najsjevernija surferska plaža", "The northernmost surf beach"], "Seventeen Seventy": ["⚓", "Ovdje je pristao James Cook", "James Cook landed here"], "Rockhampton City": ["🐂", "Grad goveda", "The beef capital"], "Yeppoon": ["🏝️", "Vrata otoka Great Keppel", "Gateway to Great Keppel Island"], "Emerald": ["💎", "Polja safira u blizini", "Sapphire fields nearby"], "Mackay": ["🍬", "Šećerna trska", "Sugar cane"], "Eungella": ["🦫", "Divlji kljunaši", "Wild platypus"], "Airlie Beach": ["⛵", "Vrata otočja Whitsunday", "Gateway to the Whitsundays"], "Bowen": ["🥭", "Mango", "Mangoes"], "Ayr": ["🍬", "Šećerna trska", "Sugar cane"], "Townsville City": ["⛰️", "Brdo Castle Hill", "Castle Hill"], "Charters Towers City": ["⛏️", "Stari grad zlata", "Old gold town"], "Tully": ["🌧️", "Jedno od najkišnijih mjesta u Australiji", "One of the wettest places in Australia"], "Mission Beach": ["🏖️", "Divlje ptice kazuari", "Wild cassowaries"], "Innisfail": ["🏛️", "Zgrade u stilu art deco", "Art deco buildings"], "Babinda": ["💧", "Kupanje kod Bouldersa", "Swimming at the Boulders"], "Kuranda": ["🚂", "Vlak kroz prašumu", "A train through the rainforest"], "Mareeba": ["☕", "Kava i rodeo", "Coffee and rodeo"], "Yungaburra": ["🌳", "Golema smokva i kljunaši", "A giant fig tree and platypus"], "Port Douglas": ["🐠", "Plaža i koraljni greben", "Beach and the reef"], "Mossman": ["🌿", "Klanac Mossman", "Mossman Gorge"], "Cape Tribulation": ["🌿", "Gdje prašuma dodiruje greben", "Where the rainforest meets the reef"], "Cooktown": ["⚓", "Cookov brod se ovdje popravljao", "Where Cook repaired his ship"], "Longreach": ["✈️", "Muzej Qantasa", "The Qantas museum"], "Winton": ["🦕", "Tragovi dinosaura", "Dinosaur footprints"], "Hughenden": ["🦕", "Dinosauri", "Dinosaurs"], "Richmond": ["🦕", "Morski fosili", "Marine fossils"], "Mount Isa City": ["⛏️", "Rudnik i rodeo", "Mining and rodeo"], "Barcaldine": ["🌳", "Drvo znanja", "The Tree of Knowledge"], "Charleville": ["🔭", "Zvjezdano nebo", "Starry skies"], "Roma": ["🐂", "Velika stočna tržnica", "Big cattle saleyards"], "Birdsville": ["🏇", "Konjske utrke u pustinji", "Horse races in the desert"], "Karumba": ["🌅", "Zalazak sunca nad morem", "Sunsets over the gulf"], "Normanton": ["🐊", "Golemi krokodil Krys", "Krys, the giant crocodile"]};
let towns = null, tbox = [];
const townsOf = S => { if (S.tw) return; S.tw = 1; const ox = OX, oy = OY; load(S.p + 'towns.bin').then(t => { const N = t.map(([n, R]) => { const P = R.map(path); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { n, P, b: [a, b, c, d] }; }); towns = (towns || []).concat(N); }).catch(() => { S.tw = 0; }); };
const within = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
const townAt = (x, y) => towns && towns.find(t => x > t.b[0] && x < t.b[2] && y > t.b[1] && y < t.b[3] && t.P.some(p => within(p, x, y)));
function welcome(x, y, now) {
  const W = sim.town || (sim.town = { n: null, at: 0, last: -1e9, q: null, qs: 0, c: null, cs: 0 }); if (now - W.at < 300) return; W.at = now; const t = townAt(x, y); if (!t) return;
  if (W.c !== t.n) { W.c = t.n; W.cs = sim.s; } // borders run along streets: count it only once clearly inside
  if (W.n === null) W.n = t.n; else if (t.n !== W.n && Math.abs(sim.s - W.cs) > 60) { W.n = t.n; W.q = t.n; W.qs = sim.s; }
  if (!W.q || W.q !== t.n) return; if (sim.s - W.qs > 900) { W.q = null; return; } const m = nextM(), v = sim.live ? sim.live.v : 12;
  if (m.s - sim.s < Math.max(170, v * 9) || sim.s < m.end && sim.s > m.s - 5 || now - W.last < 12000 || sim.show || sim.ask || !$('ww').hidden) return;
  W.last = now; sign(W.q); W.q = null;
}
const MOOD = { sea: ['#7fd8ff', 'M2 29H62C84 29 88 4 112 4c15 0 23 10 19 18-3 6-12 4-10-2M128 29H238'], sail: ['#a9dcff', 'M2 28H92l5 4h42l8-6h-27V3c12 5 20 13 23 23H98c2-8 9-17 22-23v23h29l-3 2h92'], hills: ['#b9d9a6', 'M2 28H70l22-17 9 7 20-16 21 18 9-6 18 14h69'], city: ['#ffd79a', 'M2 28H78V16h10v12h6V9h11v19h6V2h10v26h6V12h11v16h6V18h12v10h82'], trees: ['#9fdc9f', 'M2 30H238M103 30V21M103 21a7.500 7.500 0 1 1 .1 0M121 30V18M121 18a8.500 8.500 0 1 1 .1 0M139 30V22M139 22a6.500 6.500 0 1 1 .1 0'], sun: ['#ffc58a', 'M2 28H92a28 26 0 0 1 56 0h90'], line: ['#ffffff', 'M2 17H238'] };
const MOODS = [['sea', '🏄🌊🏖🐠🐬🏝🌅🐢🐋🦈🎣🌈🎢'], ['sail', '⛵⚓🛥🐊'], ['hills', '⛰💧⛏🏞🍇🚂🧀🍎✨🌧🦫🏡'], ['city', '🎰🛍🌉🎡🎬🎶🏛🏉🕺'], ['trees', '🌿🌳🌴🦜🐦🦆🌸🌷🌹🐨⛳🥭🍬☕🥜']];
function sign(n) {
  const k = KNOWN[n], el = $('town'), m = MOOD[k ? (MOODS.find(m => m[1].includes(k[0].replace('\ufe0f', ''))) || ['sun'])[0] : 'line']; $('tnw').textContent = T('Dobro došli'); $('tnn').textContent = n; $('tnn').className = n.length > 15 ? 'l' : ''; $('tnl').setAttribute('d', m[1]); el.style.setProperty('--tc', m[0]);
  el.hidden = false; el.className = ''; void el.offsetWidth; el.className = 'go'; clearTimeout(sign.t); sign.t = setTimeout(() => { el.hidden = true; }, 5600);
}
function gps(t) { $('gps').textContent = t; $('gps').hidden = !t; }
// nearest point of the route, looking around the last known place first
function along(x, y, h, v) {
  const c = route.cu, P = route.pts, L = sim.live; let best = null, bd = 1e9;
  for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], X = q.x - p.x, Y = q.y - p.y, l = X * X + Y * Y || 1, t = Math.max(0, Math.min(1, ((x - p.x) * X + (y - p.y) * Y) / l)), s = c[i - 1] + (c[i] - c[i - 1]) * t; let d = hyp(x - p.x - t * X, y - p.y - t * Y); const raw = d; if (h !== null && v > 2.5 && Math.abs(wrap(brg(X, Y) - h)) > 1.9) d += 60; if (L.ok && (s < sim.s - 40 || s > sim.s + 80 + v * 8)) d += 25; if (d < bd) { bd = d; best = { s, d: raw, cost: d }; } }
  return best;
}
// driving against a one-way road: only when this road fits clearly better than any road I could legally be on
function wrongWay(x, y, h, v, acc) {
  if (h === null || v < 4 || acc > 18) return false; let bad = 1e9, good = 1e9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const id of grid.get((Math.floor(x / CELL) + i) + ',' + (Math.floor(y / CELL) + j)) || []) { const e = E[id]; for (let m = 1; m < e.p.length; m++) { const p = e.p[m - 1], q = e.p[m], X = q[0] - p[0], Y = q[1] - p[1], l = X * X + Y * Y || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * X + (y - p[1]) * Y) / l)), d = hyp(x - p[0] - t * X, y - p[1] - t * Y); if (d > 45) continue; const a = Math.abs(wrap(brg(X, Y) - h)); if (e.one && !e.ring && e.c < 7 && a > 2.7) bad = Math.min(bad, d); else if (a < .9 || !e.one && a > 2.2 || e.ring) good = Math.min(good, d); } }
  return bad < 9 && good - bad > Math.max(7, acc * .8);
}
// is the car heading away from every bit of the route around here
function aside(s, h) { for (let t = Math.max(0, s - 25); t <= Math.min(route.L, s + 25); t += 5) { const a = onRoute(Math.max(0, t - 2)), c = onRoute(Math.min(route.L, t + 2)); if (Math.abs(wrap(brg(c.x - a.x, c.y - a.y) - h)) < .7) return false; } return true; }
function fix(p) {
  if (!sim || !sim.live) return; const L = sim.live, C2 = p.coords, [x, y] = toXY(C2.latitude, C2.longitude), now = performance.now(), dt = (now - L.at) / 1000, acc = C2.accuracy || 10;
  let v = C2.speed == null ? null : C2.speed / KR, h = C2.heading; const dx = x - L.x, dy = y - L.y, far = L.at ? hyp(dx, dy) : 0; if (v == null || isNaN(v)) v = L.at && dt > .2 ? Math.min(60, far / dt) * .6 + L.v * .4 : 0; h = h == null || isNaN(h) || v < 1 ? (far > 6 ? brg(dx, dy) : L.h) : wrap(h * PI / 180);
  L.at = now; L.x = x; L.y = y; L.v = v; L.h = h; if (!onMap(x, y)) { L.ok = false; return gps(T('Nisi na karti Australije')); } if (acc > 60) return gps(T('GPS signal je slab')); gps(''); if (!sim.home || hyp(x - sim.home[0], y - sim.home[1]) > 800) { sim.home = [x, y]; ensure(around({ x, y }, 1800)).catch(() => { }); }
  const b = along(x, y, h, v); if (L.back && b && b.d <= Math.max(28, acc + 14)) { const a = onRoute(Math.max(0, b.s - 2)), c = onRoute(Math.min(route.L, b.s + 2)); if (h === null || v < 3 || Math.abs(wrap(brg(c.x - a.x, c.y - a.y) - h)) > 1.2) { L.off = .5; L.tgt = b.s; L.bad = 0; return gps(T('Okreni se kad je sigurno')); } L.back = false; } const turned = b && h !== null && v > 3 && b.d > Math.max(12, acc * .9) && aside(b.s, h); if (b && !turned && (b.cost <= Math.max(28, acc + 14) || b.d < 14 && b.cost < 45)) { L.off = 0; L.tgt = b.s; if (!L.ok || Math.abs(b.s - sim.s) > 150) sim.s = b.s; L.ok = true; }
  else if (++L.off >= (turned && b.d > 25 || b && b.d > 60 ? 2 : 3) && now - L.re > 5000) { gps(T('Tražim novu rutu')); L.re = now; const a = snap(x, y, true, v > 2 ? h : null), e = B && snap(B.x, B.y, B.exact, null, B.st); if (a && v > 2) a.h = h; if (a && e) rethink(a, e); }
  L.bad = wrongWay(x, y, h, v, acc) ? L.bad + 1 : Math.max(0, L.bad - 2); const on = L.bad >= 3; if (on && ($('ww').hidden || now - L.cry > 6000)) { L.cry = now; say(T('Krivi smjer! Uspori i stani uz rub kad je sigurno.'), 2); } $('ww').hidden = !on;
}
async function rethink(a, e) {
  const S = sim, was = S.live.back; let back = false, whole = makeRoute(a, e, true); if (!whole || whole.L <= 5) { back = true; whole = makeRoute({ ...a, h: null }, e, true); } if (!whole || whole.L <= 5) return; const n = whole.long ? await stretch(whole, 0).catch(() => null) : whole; if (!n || sim !== S || !S.live) return;
  route = n; alts = [whole]; setGoal(); S.s = S.live.tgt = 0; S.next = S.nextR = S.past = S.live.past = null; S.seg = 0; S.lane = false; S.live.off = 0; S.live.ok = true; banM = null; limK = ''; seen = {}; S.live.back = back; if (back) { S.live.off = .5; gps(T('Okreni se kad je sigurno')); if (!was) say(T('Okreni se udesno') + '. ' + T('Samo ako znak dopušta.'), 2); return; } gps(''); say(T('Nova ruta. ') + text(n.man[0])[0]);
}
function tickLive(dt, now) {
  const L = sim.live, age = (now - L.at) / 1000; const deep = route.tun && route.tun[Math.min(route.tun.length - 1, Math.floor((sim.s + 10) / STEP))]; if (L.at && age > 6) gps(T(deep ? 'Tunel' : 'Tražim GPS')); if (!L.ok) return;
  if ((age < 3 || deep && age < 120) && !L.off) L.tgt = Math.min(route.L, L.tgt + L.v * dt); if (L.v > .6 || Math.abs(L.tgt - sim.s) > 12) sim.s += (L.tgt - sim.s) * Math.min(1, dt * 2.6); sim.t += dt;
  const k = Math.round(L.v * KR * 3.6), lim = sim.lim && sim.lim.sure && +sim.lim.v; L.k = k;
  if (L.off || !$('ww').hidden) return; const m = nextM(), d = m.s - sim.s;
  if (L.past && L.past !== m && sim.s > L.past.end + 4) { if (L.past.how) say(T('Ostani lijevo.')); L.past = null; }
  if (sim.s > m.s - 4) L.past = m;
  if (m.k === 'on') return;
  if (d < Math.max(35, L.v * 4.5)) { if (!m.said2) { m.said = m.said2 = true; say(m.k === 'end' ? T('Parkiraj uz lijevi rub.') : m.how ? m.go + ' ' + m.how[1] : spoken(m)); } }
  else if (!m.said && m.k !== 'end' && m.k !== 'on' && d < Math.max(160, L.v * 15)) { m.said = true; const n = Math.max(50, Math.round(d * KR / 50) * 50); say((lang === 'en' ? `In ${n} metres: ` : `Za ${n} metara: `) + text(m).slice(0, 2).filter(Boolean).join('. ') + (m.lane ? '. ' + T(m.lane === 'r' ? 'Koristi desnu traku' : 'Koristi srednju traku') : '')); }
  else if (!sim.lane && d > 300 && onRoute(sim.s).mw && onRoute(sim.s + 60).mw) { sim.lane = true; say(T('Vozi lijevom trakom. Desna je samo za preticanje.'), 0); }
  if (fin() && route.L - sim.s < 16) { say(T('Stigao si na odredište.')); finish(); navigator.geolocation.clearWatch(watch); sim.live.ok = false; }
}
function tick(now) {
  if (!sim) return; const raw = now - sim.last; if (sim.f >= 1 && raw < 400) { slow = slow * .96 + raw * .04; if (slow > 23 && sharp > 1.75) { sharp = Math.max(1.75, Math.min(sharp, devicePixelRatio || 1) - .25); slow = 14; } } const dt = Math.min(.05, (now - sim.last) / 1000); sim.last = now;
  const Z = near => sim.big ? Math.min(11, broad() / 34) : Math.min(near < 90 ? 9.4 : +(sim.lim && sim.lim.v) >= 80 ? 5.8 : 7, broad() / 38), tilt = () => { cv.style.transform = `perspective(900px) rotateX(${sim.tilt.toFixed(2)}deg)`; };
  if (sim.f < 1) {
    sim.f = Math.min(1, sim.f + dt / 1.7); const k = ease(sim.f), a = sim.from, p = pose(0), z = Z(999); cam = { x: p.x + (a.x - p.x) * (1 - k) * a.z / (a.z * (z / a.z) ** k), y: p.y + (a.y - p.y) * (1 - k) * a.z / (a.z * (z / a.z) ** k), z: a.z * (z / a.z) ** k, r: wrap(a.r + wrap(p.h - a.r) * k) }; sim.tilt = 46 * Math.max(0, k * 2 - 1); tilt();
    banner(); paint(); if (sim.f >= 1 && !sim.live && !route.segs[0].e.one && $('quiz').checked) ask('start'); return requestAnimationFrame(tick);
  }
  roll(); { const m = nextM(), d = m.s - sim.s; sim.big = m.hard >= 2 && d < 70; }
  sim.tilt += ((sim.free ? 46 * Math.max(0, Math.min(1, (cam.z - 1.4) / 3)) : sim.ask ? 24 : sim.big ? 30 : 46) - sim.tilt) * Math.min(1, dt * 4); tilt();
  if (sim.show) { tickShow(dt); cv.style.transform = `perspective(900px) rotateX(${sim.tilt.toFixed(2)}deg)`; banner(); paint(); return requestAnimationFrame(tick); }
  if (sim.live) { if (sim.run) tickLive(dt, now); }
  else if (!sim.ask && sim.run && sim.s < route.L) {
    const m = nextM(), d = m.s - sim.s, near = d < 45 || sim.s < m.end + 20 && sim.s > m.s - 5, prevNear = route.man.some(q => sim.s >= q.s && sim.s < q.end + 20);
    const top = (sim.lim && +sim.lim.v || (route.segs[sim.seg || 0].e.far ? 100 : 60)) / 3.6 / KR, want = near || prevNear ? Math.min(top, 8.5) : Math.min(top, Math.sqrt(72 + 5 * Math.max(0, d - 45))), quick = $('fast').checked ? 3 : 1; sim.v = Math.max(1, Math.min(want, (sim.v || 0) + 3.2 * dt)); sim.s = Math.min(route.L, sim.s + sim.v * quick * dt); sim.t += dt;
    const on = onRoute(sim.s).mw && onRoute(sim.s + 60).mw && onRoute(sim.s - 70).mw;
    if (on && !sim.lane && d > 150) { sim.lane = true; if ($('quiz').checked) ask({ k: 'lane' }); else say(T('Vozi lijevom trakom. Desna je samo za preticanje.'), 0); }
    else if (!m.shown && !m.done && m.hard !== undefined && $('expl').checked && (m.hard >= 3 || m.hard && !seen[m.k + (m.a > 0)]) && m.s - sim.s < 42 && sim.s <= m.s) show(m);
    else if (!m.done && $('quiz').checked && (m.k === 'ring' || m.k === 'turn' && (m.two || m.dual) && Math.abs(m.a) < 2.6) && m.s - sim.s < 11 && sim.s <= m.s + 1) ask(m);
    else if (!m.said && !m.done && m.k !== 'on' && m.s - sim.s < 120) { m.said = true; if (!(m.k === 'ring' || m.k === 'turn') || !$('quiz').checked) say(spoken(m)); }
    if (sim.past && sim.past !== m && sim.s > sim.past.end + 4) { if (sim.past.how) say(T('Ostani lijevo.')); sim.past = null; }
    if (sim.s > m.s - 4) sim.past = m;
    if (sim.s >= route.L && fin()) finish();
  }
  const V = sim.live, p = V && V.off && V.h !== null ? { x: V.x, y: V.y, h: V.h } : pose(sim.s), near = Math.min(...route.man.map(m => sim.s < m.s ? m.s - sim.s : sim.s > m.end ? sim.s - m.end : 0));
  if (sim.free) { if (!ptr.size && now - sim.free.t > 12000) recentre(); banner(); paint(); return requestAnimationFrame(tick); }
  const o = sim.back; if (o) { const k = Math.exp(-dt * 4.5); o[0] *= k; o[1] *= k; if (hyp(...o) < .2) sim.back = null; }
  cam.x = p.x + (o ? o[0] : 0); cam.y = p.y + (o ? o[1] : 0); cam.z += (Z(near) - cam.z) * Math.min(1, dt * 1.6); cam.r = wrap(cam.r + wrap(p.h - cam.r) * Math.min(1, dt * 4));
  if (!V || V.ok) welcome(p.x, p.y, now);
  banner(); paint(); requestAnimationFrame(tick);
}

/* ---------- controls ---------- */
// names near the person come first: the start, the last start, or the middle of the map
const here = () => { if (A) return A; if (B && want === 'A') return B; try { const l = JSON.parse(localStorage.getItem('left-from2')); if (l) { const [x, y] = toXY(l.la, l.lo); return { x, y }; } } catch { } const [x, y] = toXY(-28.02, 153.41); return { x, y }; };
const ORD = { mjesto: 0, kvart: 0, ulica: 1, objekt: 2 };
const ALIAS = { __proto__: null, kasino: 'casino', kazino: 'casino', aerodrom: 'airport', zracna: 'airport', luka: 'airport', plaza: 'beach', bolnica: 'hospital', kolodvor: 'station', stanica: 'station', ulica: 'street', cesta: 'road', skola: 'school', crkva: 'church', most: 'bridge', ducan: 'shop', knjiznica: 'library', ljekarna: 'pharmacy', stadion: 'stadium', trznica: 'market', av: 'avenue', ave: 'avenue', st: 'street', str: 'street', rd: 'road', dr: 'drive', hwy: 'highway', pde: 'parade', tce: 'terrace', ct: 'court', cres: 'crescent', cr: 'crescent', cct: 'circuit', cir: 'circuit', crt: 'court', cl: 'close', gr: 'grove', gv: 'grove', esp: 'esplanade', tr: 'terrace', trk: 'track', bch: 'beach', nth: 'north', sth: 'south', bvd: 'boulevard', blvd: 'boulevard', pl: 'place', ln: 'lane', mt: 'mount', centre: 'center', centar: 'center' };
const wordsOf = t => t.split(/[^a-z0-9&]+/).filter(Boolean).map(w => ALIAS[w] || (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w));
let vocab = null, near = false;
// words of all names; new names are added to it, it is never built twice
const bits = w => { let m = 0; for (let i = 0; i < w.length; i++) { const c = w.charCodeAt(i) - 97; if (c >= 0 && c < 26) m |= 1 << c; } return m; }, pop = x => { x -= x >>> 1 & 0x55555555; x = (x & 0x33333333) + (x >>> 2 & 0x33333333); return (x + (x >>> 4) & 0x0f0f0f0f) * 0x01010101 >>> 24; };
function* learnG() {
  if (!vocab || vocab.src !== idx) { vocab = new Map(); vocab.src = idx; vocab.n = 0; } const V = vocab, I = idx;
  for (; V.n < I.length;) { const i = V.n++, o = I[i], A = wordsOf(o.k), W = o.a ? [...A, ...wordsOf(o.a)] : A, U = new Set(W); o.c = A.length; if (o.t !== 'ulica') for (let k = 1; k < W.length; k++) U.add(W[k - 1] + W[k]);
    for (const w of U) { const a = V.get(w); if (a) a.a.push(i); else { const f = fold(w); V.set(w, { a: [i], f, m: bits(w), q: bits(f) }); } } if (!(i & 127)) yield; if (vocab !== V) return; }
}
const drain = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } }, learn = () => drain(learnG());
const pipe = new MessageChannel(), waits = []; pipe.port1.onmessage = () => waits.shift()(); const breath = () => new Promise(r => { waits.push(r); pipe.port2.postMessage(0); });
// long work in slices of a few milliseconds, so keys and fingers always come first; dropped as soon as it is out of date
async function slices(g, live, ms = 6) { let t = performance.now(); for (;;) { const r = g.next(); if (r.done) return r.value; if (performance.now() - t > ms) { await breath(); if (live && !live()) return null; t = performance.now(); } } }
// number of typing slips between two words; gives up above the limit
function slips(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); m = Math.min(m, c[j]); } if (m > max) return 9; p2 = p; p = c; }
  return p[b.length];
}
// every word of the question votes for the names it resembles; rare words count most
const folds = new Map(), fold = w => { let f = folds.get(w); if (f === undefined) { f = w.replace(/ck|k|q/g, 'c').replace(/ph/g, 'f').replace(/w/g, 'v').replace(/y|j|ee|ea/g, 'i').replace(/[aei]i/g, 'i').replace(/oo|ou|ov(?=[bcdfghlmnprstvz])/g, 'u').replace(/(.{3})e$/, '$1').replace(/(.)\1+/g, '$1'); folds.set(w, f); } return f; };
function* guessG(q, only) {
  if (/^(.)\1*$/.test(q.replace(/\s/g, ''))) return []; if (!vocab || vocab.src !== idx || vocab.n < idx.length) yield* learnG(); const I = idx, N = I.length;
  const ws = wordsOf(q).filter((w, i, a) => a.indexOf(w) === i && w !== 'the' && w !== 'of' && !/^\d+$/.test(w)), sc = new Float32Array(N), got = new Float32Array(N), big = Math.log(N); let all = 0, n = 0;
  for (const w of ws) {
    const like = [], max = w.length < 4 ? 0 : w.length < 7 ? 1 : 2, fw = fold(w), mw = bits(w), qw = bits(fw), L = w.length; let best = 0, rare = 0;
    for (const [v, e] of vocab) { if (!(++n & 1023)) yield; let k = v === w ? 1 : L > 2 && v.startsWith(w) ? .9 : L > 3 && v.length > L && v.includes(w) ? .6 : 0;
      if (!k && max) { if (fw.length > 2 && e.f === fw) k = .92; else { const lack = pop(mw & ~e.m);
        if (fw.length > 3 && L > 4 && Math.abs(v.length - L) < 3 && pop(qw & ~e.q) < 2 && pop(e.q & ~qw) < 2 && slips(fw, e.f, 1) < 2) k = .74;
        else if (lack <= max) { let d = pop(e.m & ~mw) <= max ? slips(w, v, max) : 9; if (d > max && v.length > L + 1) d = slips(w, v.slice(0, L), max > 1 ? 1 : 0) + .5; if (d <= max) k = .86 - d * .16; } } }
      if (!k) continue; like.push([k, e.a]); if (k > best || k === best && e.a.length > rare) { best = k; rare = e.a.length; } }
    const r = like.length ? big - Math.log(rare) + 1 : 3; got.fill(0); for (const [k, a] of like) { const s = k * r; for (const i of a) if (got[i] < s) got[i] = s; } all += r; for (let i = 0; i < N; i++) sc[i] += got[i]; yield;
  }
  const H0 = here(), d = o => Math.min(.3, hyp(o.x - H0.x, o.y - H0.y) / 5e5), C = [], lim = all * .34; let low = -9;
  for (let i = 0; i < N; i++) { if (!(i & 4095)) yield; if (sc[i] <= lim) continue; const o = I[i]; if (only && !(o.h >= 0)) continue; const v = sc[i] / all - o.c * .012 - [0, .02, .09][ORD[o.t]] - (o.t === 'mjesto' ? 0 : o.t === 'kvart' ? d(o) / 4 : d(o)) + (o.t === 'objekt' && o.v > 2 ? .03 : o.t === 'mjesto' && o.v > 0 ? .3 : o.t === 'kvart' ? .06 : 0); if (v <= low) continue; C.push([o, v]); if (C.length > 400) { C.sort((a, b) => b[1] - a[1]); C.length = 120; low = C[119][1]; } }
  return C.sort((a, b) => b[1] - a[1]).slice(0, 120).map(a => a[0]).filter((o, i, L) => L.findIndex(p => p.n === o.n && hyp(p.x - o.x, p.y - o.y) < 1500) === i).slice(0, 8);
}
const guess = (q, only) => drain(guessG(q, only));
// "12 Monaco St", "5/12 Monaco Street Broadbeach Waters QLD 4218", "Monaco Street 12", "Lot 3 ..."
const NTH = { __proto__: null, '1st': 'first', '2nd': 'second', '3rd': 'third', '4th': 'fourth', '5th': 'fifth', '6th': 'sixth', '7th': 'seventh', '8th': 'eighth', '9th': 'ninth', '10th': 'tenth', '11th': 'eleventh', '12th': 'twelfth', '13th': 'thirteenth' };
function address(q) {
  let s = ' ' + norm(q).replace(/[,.;]/g, ' ').replace(/\b(queensland|qld|nsw|new south wales|vic|victoria(?= *(?:\d{4} *)?$)|tas|tasmania|sa|south australia|wa|western australia|nt|northern territory|act|australia)\b/g, ' ').replace(/\s+/g, ' ').trim() + ' ', unit = '';
  s = s.replace(/ (?:unit|apartment|apt|flat|villa|u) ?(\d+[a-z]?)[ /]+(?=(?:lot ?)?\d)/, (m, u) => { unit = u; return ' '; }).replace(/ (\d+[a-z]?|[a-z]\d*) ?\/ ?(?=\d)/, (m, u) => { unit = unit || u; return ' '; });
  const N = []; let rest = s.replace(/ (lot ?)?(\d+[a-z]?(?: ?- ?\d+[a-z]?)?)(?= )/g, (m, l, n) => { N.push((l ? 'lot ' : '') + n.replace(/ /g, '')); return ' '; }).trim(); const last = / (?:0[89]|[2-7]\d)\d\d $/.test(s);
  if (!N.length) return null; const post = last && (N.length > 1 || !/^ (lot ?)?\d/.test(s)); if (post && N.length > 1) N.pop(); rest = rest.split(' ').map(w => NTH[w] || w).join(' ');
  return /[a-z]{2}/.test(rest) && rest.length > 2 ? { n: N[0].toUpperCase(), unit: unit.toUpperCase(), rest, sure: !(post && N.length === 1) } : null;
}
const streets = rest => drain(streetsG(rest));
function* streetsG(rest) {
  const W = rest.split(' ').filter(Boolean), H0 = here(), out = []; let n = 0;
  for (const o of idx) { if (!(++n & 1023)) yield; if (o.t !== 'ulica' || !(o.h >= 0)) continue; if (!o.w) { const c = o.n.lastIndexOf(', '); o.w = [' ' + norm(o.n.slice(0, c)).replace(/[^a-z0-9]+/g, ' ') + ' ', ' ' + norm(o.n.slice(c + 2)).replace(/[^a-z0-9]+/g, ' ') + ' ']; }
    let s = 0, main = 0; for (const w of W) { const v = ALIAS[w] === 'center' ? 'centre' : ALIAS[w] || w, a = o.w[0], b = o.w[1]; if (a.includes(' ' + v + ' ') || a.includes(' ' + w + ' ')) main++; else if (a.includes(' ' + w)) { main++; s += .7; } else if (b.includes(' ' + v + ' ') || b.includes(' ' + w + ' ')) s += .01; else if (b.includes(' ' + w)) s += .5; else { s = 99; break; } }
    if (s > 50 || !main) continue; out.push([o, s + Math.max(0, o.w[0].trim().split(' ').length - main) * .6 + Math.min(4, hyp(o.x - H0.x, o.y - H0.y) / 4e4) - (o.w[0].startsWith(' ' + W[0]) ? .5 : 0)]); }
  const L = out.sort((a, b) => a[1] - b[1]).slice(0, 7).map(a => a[0]); return L.length ? L : (yield* guessG(rest, true)).slice(0, 4);
}
const books = new Map(); let homesOf = { q: null, got: [], p: null };
function book(i) { let p = books.get(i); books.delete(i); if (!p) { p = bring(i + '.bin'); p.catch(() => books.delete(i)); } books.set(i, p); if (books.size > 10) books.delete(books.keys().next().value); return p; }
// the house in one street: the same number, a range that holds it, the number with a letter, or else the nearest number
function house(d, n) {
  const num = parseInt(n.replace(/^LOT /, '')), lot = n.startsWith('LOT'); let k = -1, r = 9, pn = 0, x = 0, y = 0, bx = 0, by = 0, name = '';
  for (let i = 0; i < d[0].length; i++) { const v = d[0][i], s = typeof v === 'number' ? String(pn += v) : v, m = /^(\d+)[A-Z]*(?:-(\d+))?/.exec(s); if (typeof v !== 'number' && m) pn = +m[1]; x += d[1][i]; y += d[2][i];
    let c = s === n ? 0 : 9; if (c && !lot && m) { const a = +m[1], b = +(m[2] || a); c = num >= a && num <= b ? (m[2] ? ((num - a) % 2 ? 1.5 : 1) + Math.min(.4, (b - a) / 500) : /[A-Z]/.test(n) || /[A-Z]/.test(s) ? 2 : 1) : Math.min(Math.abs(num - a), Math.abs(num - b)) <= 20 ? 3 + Math.min(Math.abs(num - a), Math.abs(num - b)) / 10 + ((num - a) % 2 ? .05 : 0) : 9; }
    if (c < r) { r = c; k = i; bx = x; by = y; name = s; } }
  return k < 0 ? null : { r, name, x: bx, y: by };
}
function homes(q) {
  if (homesOf.q === q) return homesOf; const a = whole && address(q), H = homesOf = { q, a, got: [], p: null, bad: false }; if (!a) return H;
  H.p = (async () => {
    await new Promise(r => setTimeout(r, 90)); if (homesOf !== H) return; const L = await slices(streetsG(a.rest), () => homesOf === H), my = era, F = []; if (!L) return;
    await Promise.all(L.map(async (o, i) => { try { const d = (await book(o.hp))[o.h], h = d && house(d, a.n); if (h && (h.r <= 2 || a.sure)) F.push([h, o, i]); } catch (e) { H.bad = true; } })); if (my !== era || homesOf !== H) return;
    const ok = F.filter(f => f[0].r <= 2), use = (ok.length ? ok : F.filter(f => f[2] < 2)).sort((p, q) => p[2] - q[2] || p[0].r - q[0].r); H.bad = H.bad && !use.length;
    H.got = use.slice(0, 6).map(([h, o]) => { const c = o.n.lastIndexOf(', '), st = o.n.slice(0, c), no = h.name.replace('LOT', 'Lot'); return { n: (a.unit && h.r <= 2 ? a.unit + '/' : '') + no + ' ' + st, sub: h.r <= 2 ? o.n.slice(c + 2) : o.n.slice(c + 2) + ' · ' + T('najbliži broj'), S: o.S, x: (o.X + 2 * h.x) / 2 - OX, y: (o.Y + 2 * h.y) / 2 - OY, t: 'kuca', exact: true, st }; });
  })().catch(e => console.error(e)).then(() => { H.p = null; if (homesOf === H && document.body.dataset.view === 'find' && $('fq').value === q) list(); });
  return H;
}
const same = s => norm(s || '').replace(/[^a-z0-9]/g, '');
const find = q => drain(findG(q));
// the same place written down twice is shown once
const one1 = L => L.filter((o, i) => o.t === 'ulica' || !L.some((p, j) => j < i && p.t !== 'ulica' && p.k.trim() === o.k.trim() && hyp(p.x - o.x, p.y - o.y) < (o.t === 'objekt' ? 2500 : 15000)));
function* findG(q) {
  near = false; q = norm(q.trim()); if (q.length < 2) { const h = here(), [gx, gy] = toXY(-28.02, 153.41); return hyp(h.x - gx, h.y - gy) < 6e4 ? poi.slice(0, 9) : [...poi].sort((a, b) => hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y)).slice(0, 9); } const ws = q.split(/[\s,]+/).filter(Boolean), H0 = here(), d = o => hyp(o.x - H0.x, o.y - H0.y), H = [], I = idx, w0 = ws[0] || '', nw = ws.length; let low = 1e9;
  for (let i = 0; i < I.length; i++) { if (!(i & 2047)) yield; const o = I[i]; let ink = true, ok = true; for (let n = 0; n < nw; n++) if (!o.k.includes(ws[n])) { ink = false; if (!o.a || !o.a.includes(ws[n])) { ok = false; break; } } if (!ok) continue;
    const s = (o.k.startsWith(q) || o.e && o.e.includes(q) ? 0 : 10) + (o.a && !ink ? -14 : 0) + ORD[o.t] + (o.t === 'objekt' ? Math.min(6, d(o) / 5e4) - (o.v > 2 ? .5 : 0) : o.k.length / 200 + (o.t === 'ulica' ? Math.min(6, d(o) / 6e4) : o.v > 0 && o.t === 'mjesto' ? 0 : Math.min(.9, d(o) / 3e5))); if (s >= low) continue; H.push([o, s]); if (H.length > 200) { H.sort((a, b) => a[1] - b[1]); H.length = 40; low = H[39][1]; } }
  const hit = one1(H.sort((a, b) => a[1] - b[1]).slice(0, 40).map(a => a[0])).slice(0, 8);
  if (hit.length > 2 || q.length < 3) return hit; const g = (yield* guessG(q)).filter(o => !hit.includes(o)); near = !hit.length && g.length > 0; return [...(hit.some(o => o.t !== 'objekt') ? [...hit, ...g] : [...g.filter(o => o.t !== 'objekt').slice(0, 1), ...hit, ...g.filter((o, i) => o.t === 'objekt' || g.findIndex(p => p.t !== 'objekt') !== i)])].slice(0, 8);
}
function fields() { for (const b of document.querySelectorAll('.ep')) { const p = b.dataset.w === 'A' ? A : B; b.querySelector('b').textContent = p ? T(p.n) : b.dataset.w === 'A' ? T('Odaberi polazak') : T('Odaberi odredište'); b.classList.toggle('empty', !p); } for (const b of document.querySelectorAll('.swap')) b.disabled = !A && !B; }
const SV = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const IC = {
  palm: `<path d="M12.500 21c.8-4 .6-8-.7-11.500M11.800 9.500C9.500 6.500 6 6.500 3.500 9M11.800 9.500C10.800 6 8.500 4 5.500 4M11.800 9.500c.7-3.500 3-5.500 6-5.500M11.800 9.500c2.700-2.500 6.200-2 8.200 1M7 21h11" ${SV}/>`,
  gps: `<circle cx="12" cy="12" r="4" fill="currentColor"/><circle cx="12" cy="12" r="8" ${SV}/><path d="M12 1.500V4m0 16v2.500M1.500 12H4m16 0h2.500" ${SV}/>`,
  pin: `<path d="M12 21c5-5.500 7-8.500 7-11.500a7 7 0 0 0-14 0C5 12.500 7 15.500 12 21z" ${SV}/><circle cx="12" cy="9.500" r="2.300" fill="currentColor"/>`,
  road: `<path d="M8 3 5 21M16 3l3 18M12 4v3m0 4v3m0 4v3" ${SV}/>`, map: `<path d="M12 3v5m0 8v5M3 12h5m8 0h5" ${SV}/><circle cx="12" cy="12" r="5" ${SV}/>`,
  wave: `<path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0" ${SV}/>`, bag: `<path d="M5 8h14l1 12H4zM9 8a3 3 0 0 1 6 0" ${SV}/>`, plane: `<path d="M17.800 19.200 16 11l3.500-3.500C21 6 21.500 4 21 3c-1-.5-3 0-4.500 1.500L13 8 4.800 6.200c-.5-.1-.9.1-1.100.5l-.3.500c-.2.500-.1 1 .3 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.3.400.8.500 1.300.3l.5-.2c.4-.3.6-.7.500-1.200z" fill="currentColor"/>`, star: `<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" ${SV}/>`
};
function item(ic, t, sub, fn) {
  const b = document.createElement('button'), i = document.createElement('i'), s = document.createElement('span'), h = document.createElement('b'), u = document.createElement('span');
  b.type = 'button'; b.className = 'item'; i.innerHTML = `<svg viewBox="0 0 24 24">${IC[ic]}</svg>`; h.textContent = t; u.textContent = sub; s.append(h, u); b.append(i, s); b.onclick = fn; return b;
}
// both ends are the person's own choice; whichever is missing is asked for next
function choose(w, o) { const p = { n: o.n, x: o.x, y: o.y, exact: o.exact, st: o.st }; if (w === 'A') A = p; else B = p; next(); }
function next() { fields(); if (A && B) compute(); else ask4(A ? 'B' : 'A'); }
let want = 'B', res = [], cur = -1;
function ask4(w) { want = w; $('fh').textContent = w === 'A' ? T('Odakle krećeš?') : T('Kamo ideš?'); const o = w === 'A' ? B : A; $('fo').hidden = !o; if (o) $('fo').textContent = (w === 'A' ? T('Ideš do: ') : T('Krećeš od: ')) + T(o.n); $('fq').value = ''; route = null; alts = []; view('find'); list(); $('fq').focus({ preventScroll: true }); draw(); }
// what was typed appears at once; the answers follow in slices and only the changed rows move
let asked = 0, last1 = null, seeking = null, named = null, more1 = null;
const CODE = { __proto__: null, nsw: 'nsw', act: 'nsw', vic: 'vic', victoria: 'vic', tas: 'tas', tasmania: 'tas', sa: 'sa', wa: 'wa', nt: 'nt', qld: 'qld', queensland: 'qld' };
// states the question names, by a town, a suburb or the state's own letters
function named1(q) {
  if (!named) { named = new Map(); for (const o of [...poi, ...suburbs]) { const k = norm(o.n); if (k.length > 3) { const m = named.get(k); m ? m.add(o.S) : named.set(k, new Set([o.S])); } } }
  const w = norm(q).split(/[^a-z0-9']+/).filter(Boolean), O = new Set(), h = home0; if (w.length > 1) for (const x of w) if (CODE[x]) O.add(AU.regs.find(S => S.k === CODE[x]));
  if (!O.size) for (let i = 0; i < w.length; i++) for (let n = 4; n; n--) { if (i + n > w.length) continue; const m = named.get(w.slice(i, i + n).join(' ')); if (m) { if (!m.has(h) || w.length === n) { if (m.size < 3) for (const S of m) O.add(S); } i += n - 1; break; } }
  return O;
}
// streets of another state are fetched when the question points there, or when nothing here fits
function reach(q, k, poor) {
  if (more1 || !whole || k.trim().length < 3) return; const h = here(), H = stateAt(h.x, h.y); let S = !H.found ? H : [...named1(q)].find(S => !S.found); wait1 = !!S;
  if (!S && poor && AU.regs.filter(S => S.found).length < 4) S = AU.regs.filter(S => !S.found).sort((a, b) => b.sub.length - a.sub.length)[0];
  if (!S) return; const p = more1 = searchS(S).catch(() => { }).then(() => new Promise(r => setTimeout(r, 30))).then(() => { if (more1 === p) more1 = null; wait1 = false; if (S.found && document.body.dataset.view === 'find') list(); }); return p;
}
function list() {
  const q = $('fq').value, my = ++asked, Hm = homes(q), k = Hm.a ? Hm.a.rest : q; $('fx').hidden = !q;
  if (k.trim().length < 2) { last1 = null; seeking = null; return rows(q, Hm, find(k)); }
  if (last1 && last1.k === k && last1.n === idx.length && last1.src === idx) { near = last1.near; seeking = null; reach(q, k, near || !last1.r.length); return rows(q, Hm, last1.r); }
  if (whole && shownK !== k) { const w = norm(k.trim()), h = here(), Q = []; for (const o of poi) if (o.k.startsWith(w)) Q.push(o); for (const o of suburbs) if (o.k.startsWith(w)) Q.push(o); if (Q.length || !shownK) rows(q, Hm, one1(Q.sort((a, b) => hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y)).slice(0, 40)).slice(0, 8), true); }
  const n = idx.length, src = idx; const p = seeking = slices(findG(k), () => my === asked).then(r => { if (!r || my !== asked) return; seeking = null; last1 = { k, n, src, near, r }; reach(q, k, near || !r.length); rows(q, homesOf.q === q ? homesOf : Hm, r); }).catch(e => console.error(e)); return p;
}
let shownK = '';
function rows(q, Hm, found, soon) { shownK = (Hm.a ? Hm.a.rest : q).trim().length < 2 ? '' : Hm.a ? Hm.a.rest : q; soon1 = !!soon;
  const box = $('fl'), old = new Map(), els = []; for (const e of box.children) old.set(e._k, e);
  const L = { append(...E) { els.push(...E); }, prepend(e) { els.unshift(e); } }; fill(L, q, Hm, found);
  const kept = els.map(e => { const k = e.className + '|' + (e.classList.contains('item') ? e.firstChild.innerHTML.length : '') + '|' + e.textContent, o = old.get(k); e._k = k; if (o) { old.delete(k); o.onclick = e.onclick; o.classList.remove('new', 'on'); return o; } if (!calm) e.classList.add('new'); return e; });
  if (kept.length !== box.children.length || kept.some((e, i) => box.children[i] !== e)) { for (const e of [...box.children]) if (!kept.includes(e)) e.remove(); kept.forEach((e, i) => { if (box.children[i] !== e) box.insertBefore(e, box.children[i] || null); }); }
}
let soon1 = false, wait1 = false;
function fill(L, q, Hm, found) {
  const hold = wait1 && more1 && Hm.a; res = hold ? found.filter(o => o.t !== 'ulica' && o.t !== 'objekt').slice(0, 3) : [...Hm.got, ...found].slice(0, 8); if (Hm.got.length) near = false; cur = -1;
  if (APP && !q.trim()) L.append(item('gps', T('Moja lokacija'), T('GPS odredi gdje si'), () => { const w = want, f = t => { $('fo').hidden = false; $('fo').textContent = t; }; f(T('Tražim GPS')); navigator.geolocation.getCurrentPosition(async p => { const [x, y] = toXY(p.coords.latitude, p.coords.longitude); await full; if (onMap(x, y)) await ensure(around({ x, y }, 1500)).catch(() => { }); if (!onMap(x, y) || !snap(x, y, true)) return f(T('Nisi u Australiji. Odaberi polazak na karti.')); $('fq').blur(); choose(w, { n: 'Moja lokacija', x, y, exact: true }); }, e => f(e.code === 1 ? T('Uključi lokaciju za ovu aplikaciju u postavkama mobitela.') : T('GPS signal je slab')), { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }); }));
  if (!q.trim()) { let last = null; try { last = JSON.parse(localStorage.getItem('left-from2')); if (last) [last.x, last.y] = toXY(last.la, last.lo); } catch { } if (want === 'A' && last && last.n) res = [{ ...last, sub: T('Zadnji polazak') }, ...res.filter(o => o.n !== last.n)]; const o = want === 'A' ? B : A; if (o) res = res.filter(p => p.n !== o.n);
    L.append(item('map', T('Odaberi na karti'), T('Dodirni svoju ulicu'), () => { pick = want; ov.style.cursor = 'crosshair'; $('ph').textContent = want === 'A' ? T('Dodirni gdje krećeš') : T('Dodirni kamo ideš'); $('pmsg').textContent = T('Približi kartu ako ne vidiš svoju ulicu.'); $('fq').blur(); view('pick'); })); }
  if (near) { const p = document.createElement('p'); p.className = 'near'; p.textContent = T('Misliš li na:'); L.append(p); }
  res.forEach(o => { const c = o.n.lastIndexOf(', '), st = o.t === 'ulica'; L.append(item(st ? 'road' : 'pin', st ? o.n.slice(0, c) : T(o.n), (st ? o.n.slice(c + 2) : o.t === 'kvart' ? T('Dio grada') : o.sub || T('Mjesto')) + (o.S && (o.S !== home0 || o.z) && o.sub !== o.S.s ? ', ' + (o.z || o.S.s) : ''), () => { $('fq').blur(); choose(want, o); })); });
  if ((!whole || soon1 && !res.length || more1 && (hold || !Hm.got.length)) && q.trim()) { const p = document.createElement('div'); p.id = 'busyL'; p.innerHTML = '<i></i>'; L.append(p); if (!whole || !res.length) return; }
  if (Hm.bad) { const p = document.createElement('p'); p.className = 'near'; p.textContent = T('Kućni brojevi se nisu učitali. Provjeri internet.'); L.prepend(p); }
  if (!res.length && !Hm.p) { const p = document.createElement('p'); p.className = 'soft'; p.style.padding = '12px 4px'; p.textContent = T('Nisam našao. Provjeri ime ili odaberi mjesto na karti.'); L.append(p); }
}
$('fq').oninput = list; $('fx').onclick = () => { $('fq').value = ''; list(); $('fq').focus(); };
$('fq').onkeydown = e => { const b = [...$('fl').querySelectorAll('.item')].slice(-res.length); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!res.length) return; cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length; b.forEach((x, i) => { x.classList.toggle('on', i === cur); if (i === cur) x.scrollIntoView({ block: 'nearest' }); }); } else if (e.key === 'Enter') { const go = () => { const b = [...$('fl').querySelectorAll('.item')].slice(-res.length); if (res.length) b[Math.max(0, cur)].click(); }; (async () => { const q0 = $('fq').value; if (!(res.length && norm(res[0].n) === norm(q0.trim()))) for (let i = 0; i < 6 && cur < 0 && (seeking || homesOf.p || more1); i++) await Promise.all([seeking, homesOf.p, more1]); if ($('fq').value === q0) go(); })(); } else if (e.key === 'Escape') $('fc').click(); };
$('fc').onclick = () => { $('fq').blur(); if (A && B) compute(); else { view('home'); fields(); requestAnimationFrame(fitRoute); } };
for (const b of document.querySelectorAll('.ep')) b.onclick = () => ask4(b.dataset.w);
for (const b of document.querySelectorAll('.swap')) b.onclick = () => { [A, B] = [B, A]; fields(); if (A && B) compute(); };
let spot = null; function place(o) { spot = o; $('pn').textContent = T(o.n); $('ps').textContent = o.sub || ''; route = null; alts = []; view('place'); draw(); }
$('pf').onclick = () => choose('A', spot); $('pt').onclick = () => choose('B', spot); $('pc').onclick = () => { if (A && B) compute(); else view('home'); };
if (window.visualViewport) { const f = () => document.documentElement.style.setProperty('--vvh', visualViewport.height + 'px'); visualViewport.addEventListener('resize', f); f(); }
function endPick(v) { pick = null; ov.style.cursor = 'grab'; if (v) view(v); }
$('pcancel').onclick = () => { const w = pick; endPick(); ask4(w); };
$('back').onclick = () => { route = null; alts = []; B = null; fields(); view('home'); requestAnimationFrame(fitRoute); draw(); };
const speakIn = l => { lang = l; try { localStorage.setItem('left-hr', l === 'hr' ? '1' : '0'); } catch { } offState(); words(); tips(); fields(); if (alts.length && route && !sim) { options(); for (const o of alts) for (const m of o.man) if (m.how && !o.long) hard(m, o); pickRoute(route); } for (const e of document.querySelectorAll('[data-n]')) e.textContent = T(e.dataset.n); if (shops) for (const o of shops.top) o.tw = 0; draw(); };
const TERMS = {"v": 1, "en": [["Drive safely", "You are the driver. You must hold a licence that is valid in the state or territory where you drive, be fit to drive, obey every road rule, sign, signal, police direction and roadwork, and decide yourself whether a manoeuvre is safe. If the app and the road disagree, follow the road."], ["Phone use", "Set your route while parked. Fix the phone in a holder. Do not touch it while driving. Some licence holders, such as learners and some provisional drivers, may not use a phone at all while driving, even hands-free."], ["What the app cannot do", "LEFTWISE does not control the car and cannot see which side of the road you are on. Its map, lanes, turn bans, speed limits, tunnels, places, travel times, GPS position and wrong-way warning come from open data and automatic calculation. They can be wrong, late, out of date or missing. A missing warning never means that a road is safe or that you may enter it."], ["Not an emergency service", "SOS only opens your phone’s calling screen. Calls depend on your phone and its network. In danger, call 000 directly."], ["Offline maps", "A downloaded map does not know about new roads, closures, floods, fires or roadworks. In remote areas carry water, fuel and another map."], ["Your risk", "You choose to use the app at your own risk. To the full extent the law allows, LEFTWISE and the people who make it are not liable for injury, death, damage, fines, delay or any other loss that comes from using the app, from not being able to use it, or from mistakes in it, and the app is supplied as it is, without promises about accuracy or availability."], ["Your legal rights", "Nothing in these terms removes or limits rights that the law does not allow to be removed, including your rights under the Australian Consumer Law. Where our liability can be limited but not removed, it is limited to supplying the app again or paying the cost of supplying it again."], ["Privacy", "Your location is used only on your phone. When online, map pieces are fetched from a web server, which, like any website, can see your internet address and which piece was asked for."], ["Agreement", "By ticking the boxes and tapping “I agree and continue” you accept these terms. The app remembers on this phone which version you accepted and when. If the terms change in an important way, it asks again. If you do not agree, do not use the app. The law of Queensland, Australia applies."]], "hr": [["Vozi sigurno", "Ti si vozač. Moraš imati dozvolu koja vrijedi u saveznoj državi u kojoj voziš, biti sposoban za vožnju, poštovati sva pravila, znakove, semafore, policiju i radove na cesti, i sam odlučiti je li manevar siguran. Ako se aplikacija i cesta razlikuju, vrijedi cesta."], ["Mobitel u vožnji", "Rutu namjesti dok stojiš. Mobitel stavi u držač i ne diraj ga u vožnji. Neki vozači, npr. učenici i dio vozača s probnom dozvolom, ne smiju koristiti mobitel u vožnji ni bez ruku."], ["Što aplikacija ne može", "LEFTWISE ne upravlja autom i ne vidi na kojoj si strani ceste. Karta, trake, zabrane, ograničenja, tuneli, mjesta, vremena, GPS položaj i upozorenje za krivi smjer dolaze iz otvorenih podataka i automatskog računanja. Mogu biti krivi, kasniti, biti zastarjeli ili nedostajati. Ako nema upozorenja, to ne znači da je cesta sigurna ni da smiješ ući."], ["Nije hitna služba", "SOS samo otvara poziv na tvom mobitelu. Poziv ovisi o mobitelu i mreži. U opasnosti nazovi 000 izravno."], ["Karta bez interneta", "Skinuta karta ne zna za nove ceste, zatvaranja, poplave, požare i radove. U udaljenim krajevima nosi vodu, gorivo i drugu kartu."], ["Tvoj rizik", "Aplikaciju koristiš na vlastiti rizik. Koliko god zakon dopušta, LEFTWISE i ljudi koji ga rade ne odgovaraju za ozljede, smrt, štetu, kazne, kašnjenje ili drugi gubitak zbog korištenja aplikacije, nemogućnosti korištenja ili grešaka u njoj. Aplikacija se daje takva kakva jest, bez obećanja o točnosti ili dostupnosti."], ["Tvoja prava", "Ništa ovdje ne ukida ni ne ograničava prava koja se po zakonu ne smiju ukinuti, uključujući prava po australskom zakonu o zaštiti potrošača. Gdje se odgovornost može ograničiti, ali ne i ukinuti, ograničena je na ponovnu isporuku aplikacije ili trošak toga."], ["Privatnost", "Tvoja lokacija koristi se samo na mobitelu. Dok si na internetu, dijelovi karte dolaze s poslužitelja koji, kao svaka web stranica, vidi tvoju internetsku adresu i koji je dio tražen."], ["Pristanak", "Označavanjem kućica i dodirom na „Slažem se i nastavljam” prihvaćaš ove uvjete. Aplikacija na ovom mobitelu pamti koju si verziju prihvatio i kada. Ako se uvjeti bitno promijene, pita opet. Ako se ne slažeš, nemoj koristiti aplikaciju. Vrijedi zakon Queenslanda, Australija."]]};
/* ---------- consent, SOS, hidden language, offline map ---------- */
let back = null; const openO = id => { back = document.activeElement; $(id).hidden = false; $(id).querySelector('.pane').scrollTop = 0; }, shutO = id => { $(id).hidden = true; if (back && back.focus) back.focus({ preventScroll: true }); };
const terms = () => { $('teB').textContent = ''; for (const [a, b] of TERMS[lang]) { const x = document.createElement('h2'), y = document.createElement('p'); x.textContent = a; y.textContent = b; $('teB').append(x, y); } openO('terms'); };
$('termB').onclick = $('okR').onclick = terms; $('teX').onclick = () => shutO('terms');
{ let had = null; try { had = JSON.parse(keep('left-terms')); } catch { } const B = [...document.querySelectorAll('.ck input')], on = () => { $('okB').disabled = !B.every(b => b.checked); }; for (const b of B) { b.checked = false; b.onchange = on; } on();
  if (!had || had.v !== TERMS.v) openO('ok'); $('okB').onclick = () => { if (!B.every(b => b.checked)) return; keep('left-terms', JSON.stringify({ v: TERMS.v, at: new Date().toISOString(), lang })); shutO('ok'); wake(); }; }
$('sosB').onclick = $('sosB2').onclick = $('sosD').onclick = () => { openO('sos'); whereAmI(); }; $('sosX').onclick = () => shutO('sos');
addEventListener('keydown', e => { if (e.key === 'Escape') for (const i of ['dlg', 'terms', 'sos']) if (!$(i).hidden) { shutO(i); break; } });
// only ever the real position of the phone, never the simulated car
function whereAmI() {
  const A = $('hereA'), Z = $('hereB'); A.textContent = T('Tražim GPS'); Z.textContent = ''; if (!navigator.geolocation) { A.textContent = T('Lokacija nije poznata'); return; }
  navigator.geolocation.getCurrentPosition(async p => { const { latitude: a, longitude: o, accuracy: c } = p.coords; Z.textContent = a.toFixed(5) + ', ' + o.toFixed(5) + ' (± ' + Math.round(c) + ' m)'; A.textContent = T('Lokacija nije poznata'); try { const [x, y] = toXY(a, o); if (!onMap(x, y)) { A.textContent = 'GPS'; return; } const t = townAt(x, y); if (t) A.textContent = t.n; await ensure(around({ x, y }, 1200)); const q = snap(x, y, true), e = q && E[q.e], n = e && hyp(q.x - x, q.y - y) < 80 + c ? names[e.n] : ''; A.textContent = [n, t && t.n].filter(Boolean).join(', ') || 'GPS'; } catch { } }, () => { A.textContent = T('Uključi lokaciju da vidiš gdje si.'); }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 });
}
{ let n = 0, t = 0; $('mark').onclick = () => { const now = Date.now(); n = now - t < 1300 ? n + 1 : 1; t = now; if (n < 4) return; n = 0; const hr = lang === 'hr'; $('dlT').textContent = hr ? 'Switch back to English?' : 'Hoćeš hrvatski?'; $('dlN').textContent = hr ? 'No' : 'Ne'; $('dlY').textContent = hr ? 'Yes' : 'Da'; openO('dlg'); $('dlY').onclick = () => { shutO('dlg'); speakIn(hr ? 'en' : 'hr'); }; }; $('dlN').onclick = () => shutO('dlg'); }
const offList = S => ['t', 'b', 'a'].flatMap(d => [...Array(S[d]).keys()].map(i => d + '/' + i + '.bin')).concat(S.p ? ['main', 'search', 'top', 'towns', 'state'].map(n => n + '.bin') : []).map(u => new URL(S.p + u, location.href).href);
let getting = null;
async function offState(msg, only) {
  const box = $('offL'); let a; try { a = await auAt; } catch { return; } if (!box.children.length) for (const S of a.regs) { const d = document.createElement('div'); d.className = 'offS'; d.dataset.k = S.k; d.innerHTML = '<div class="row"><span><b></b><small></small></span><button class="pill" hidden></button></div><div class="offP" hidden><i></i></div>'; d.querySelector('b').textContent = S.n; box.append(d); }
  for (const S of a.regs) { if (getting && getting.S === S) continue; const d = box.querySelector('[data-k=' + S.k + ']'), t = d.querySelector('small'), B = d.querySelector('button'); d.querySelector('.offP').hidden = true;
    if (window.Capacitor && !S.net) { t.textContent = T('Već je na mobitelu'); B.hidden = true; continue; }
    const L = offList(S); let have = -1; try { if (window.caches) { const K = new Set((await (await caches.open(S.id)).keys()).map(r => r.url)); have = L.filter(u => K.has(u)).length; } } catch { have = -1; }
    if (have < 0) { t.textContent = T('Radi u aplikaciji na mobitelu'); B.hidden = true; continue; } const all = have === L.length; t.textContent = only === S && msg || (all ? T('Skinuta. Radi bez interneta') : S.mb + ' MB'); B.hidden = !!getting; B.className = all ? 'pill q' : 'pill'; B.textContent = all ? T('Obriši kartu') : T('Skini');
    B.onclick = all ? async () => { await caches.delete(S.id); offState(); } : () => fetchAll(S); }
}
async function fetchAll(S) {
  if (getting) return; const J = getting = { stop: false, S }, L = offList(S), d = $('offL').querySelector('[data-k=' + S.k + ']'), t = d.querySelector('small'), B = d.querySelector('button'), P = d.querySelector('.offP'); offState(); let done = 0, bad = null; const show = () => { const p = Math.floor(done / L.length * 100); t.textContent = T('Skidam ') + p + ' %'; P.hidden = false; P.firstChild.style.width = p + '%'; }; B.className = 'pill q'; B.textContent = T('Prekini'); B.onclick = () => { J.stop = true; }; show();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); const c = await caches.open(S.id); let i = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (i < L.length && !J.stop && !bad) { const u = L[i++]; if (!await c.match(u)) for (let k = 0; ; k++) try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw Error(r.status); await c.put(u, r); break; } catch (e) { if (e && e.name === 'QuotaExceededError') { bad = T('Nema dovoljno mjesta na mobitelu.'); break; } if (k > 2 || J.stop) { bad = T('Nije uspjelo. Provjeri internet i pokušaj opet.'); break; } await new Promise(r => setTimeout(r, 800 * (k + 1))); } if (!bad) { done++; show(); } } }));
  } catch { bad = T('Nije uspjelo. Provjeri internet i pokušaj opet.'); } getting = null; offState(J.stop ? '' : bad || '', S);
}
offState();
$('lgB').onclick = () => { view('theme'); offState(); };
$('thback').onclick = () => view('home');
$('tipsB').onclick = () => view('tips'); $('tback').onclick = () => view('home'); $('abB').onclick = () => view('about'); $('abc').onclick = () => view('theme');
$('go').onclick = () => start(); $('again').onclick = () => { if (route.whole) route = route.whole; sim = null; view('route'); start(); }; if (APP) { $('goL').hidden = false; $('go').hidden = true; } $('ex').onclick = $('fin').onclick = stop;
$('goL').onclick = () => A && A.n === 'Moja lokacija' ? goLive() : start(); $('agree').onclick = () => { try { localStorage.setItem('left-safe', '1'); } catch { } view('route'); goLive(); }; $('sfc').onclick = () => view('route');
$('snd').onclick = () => { $('voice').click(); }; $('voice').onchange = () => { $('snd').style.opacity = $('voice').checked ? 1 : .4; if (!$('voice').checked) hush(); };
$('vl').hidden = $('snd').hidden = false;
$('o0').onclick = () => answer(0); $('o1').onclick = () => answer(1);
$('steps').onclick = e => { const b = e.target.closest('button'); if (!b || !route) return; const q = onRoute(route.man[+b.dataset.i].s); room(); glide({ x: q.x, y: q.y, z: 4, r: 0 }); };
// three rules, one picture each; blue is always your side
const carS = (x, y, r = 0, c = '#fff') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-8" y="-14" width="16" height="28" rx="5" fill="${c}"/><rect x="-6" y="-8" width="12" height="6" rx="2" fill="#2b3442"/>${c === '#fff' ? '<circle cx="3.500" cy="3" r="2.800" fill="#5b8f2c"/>' : ''}</g>`;
const TIPS = [
  ['Sredina ceste je uz tebe', 'Volan je desno. Ako je uz tebe rub ceste, na krivoj si strani.', `<path d="M22 0h30v104H22z" fill="var(--road)"/><path d="M37 104V22m-8 9 8-9 8 9" stroke="var(--blue)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 0h30v104H52z" fill="var(--opp)" opacity=".45"/><path d="M52 2v104" stroke="#fff" stroke-width="3" stroke-dasharray="11 8"/>${carS(37, 74)}${carS(67, 34, 180, '#ff8a7f')}`],
  ['Lijevo usko, desno široko', 'Kad skrećeš desno, prođi sredinu raskrižja i uđi u lijevu stranu.', `<path d="M28 0h48v104H28zM0 28h104v48H0z" fill="var(--road)"/><path d="M40 104V52Q40 40 52 40H88" stroke="var(--blue)" stroke-width="9" fill="none"/><path d="m84 29 13 11-13 11z" fill="var(--blue)"/><path d="M34 104V76Q34 70 24 70H16" stroke="var(--blue)" stroke-width="5" fill="none" opacity=".45"/><path d="m18 63-9 7 9 7z" fill="var(--blue)" opacity=".6"/>`],
  ['Kružni tok: uđi ulijevo', 'Vozi se u smjeru kazaljke na satu. Propusti aute koji su unutra.', `<path d="M40 60h24v44H40zM40 0h24v40H40z" fill="var(--road)"/><circle cx="52" cy="50" r="36" fill="var(--road)"/><circle cx="52" cy="50" r="13" fill="var(--roof)"/><path d="M46 104V84C30 74 24 58 28 46 32 32 44 26 52 26c12 0 22 9 24 20" stroke="var(--blue)" stroke-width="8" fill="none"/><path d="m66 45 21 0-10 14z" fill="var(--blue)"/>`]
];
const tips = () => { $('tips').innerHTML = TIPS.map(([t, s, p]) => `<div class="tip"><svg viewBox="0 0 104 104"><path d="M0 0h104v104H0z" fill="var(--land)"/>${p}</svg><div><b>${T(t)}</b><p class="soft">${T(s)}</p></div></div>`).join(''); }; tips();
function mini(on) { const b = document.body; on = on && innerWidth <= 600 && b.dataset.view === 'home'; if (b.classList.contains('mini') === on) return; b.classList.toggle('mini', on); $('grab').setAttribute('aria-expanded', !on); room(); draw(); }
function zoomAt(px, py, f) { fly++; const [a, b] = wor(px, py); cam.z = Math.max(.00006, Math.min(14, cam.z * f)); const [c, d] = wor(px, py); cam.x += a - c; cam.y += b - d; draw(); }
$('grab').onclick = () => mini(!document.body.classList.contains('mini')); document.querySelector('[data-v=home] h1').onclick = () => mini(false);
function zoomSoft(px, py, f, ms = 320) { if (calm) return zoomAt(px, py, f); let t0 = performance.now(), done = 0; zoomAt(px, py, 1); const id = fly; const step = now => { if (fly !== id || sim) return; const t = Math.max(0, Math.min(1, (now - t0) / ms)), k = 1 - (1 - t) ** 3; zoomAt(px, py, f ** (k - done)); fly = id; done = k; if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
// the finger's speed of the last tenth of a second carries the map on
let track = [], tap0 = null; function fling() { const n = performance.now(), T = track.filter(t => n - t[2] < 160); track = []; if (calm || T.length < 2) return; const a = T[0], b = T[T.length - 1], dt = b[2] - a[2]; if (dt < 12 || n - b[2] > 90) return; let vx = (b[0] - a[0]) / dt, vy = (b[1] - a[1]) / dt; const v = hyp(vx, vy); if (v < .12) return; if (v > 3.5) { vx *= 3.5 / v; vy *= 3.5 / v; }
  const id = ++fly, free = sim && sim.free; let l = n; const step = now => { if (fly !== id || (free ? !sim || sim.free !== free : sim)) return; const d = Math.min(40, now - l); l = now; const X = vx * d, Y = vy * d, k = Math.exp(-d / 300); vx *= k; vy *= k; if (free) grab([fx(), fy()], [fx() + X, fy() + Y]); else { const c = Math.cos(cam.r), s = Math.sin(cam.r); cam.x -= (X * c - Y * s) / cam.z; cam.y += (X * s + Y * c) / cam.z; draw(); } if (hyp(vx, vy) > .015) requestAnimationFrame(step); }; requestAnimationFrame(step); }
let me1 = null, meW = null, meT = 0, meGo = false; // where the phone is while I am not driving
function meSay(t, ms = 3600) { const m = $('lmsg'); clearTimeout(meT); m.textContent = t; m.classList.toggle('on', !!t); if (t && ms) meT = setTimeout(() => m.classList.remove('on'), ms); }
function meOff() { if (meW !== null) navigator.geolocation.clearWatch(meW); meW = null; meGo = false; $('loc').className = ''; }
function meStop() { meOff(); me1 = null; meSay('', 0); meDot(); }
// the blue dot sits on the map at every zoom, with a ring as wide as the GPS is unsure
function meDot() {
  const m = $('me1'); if (!me1 || sim || !META) { m.hidden = true; return; } const [x, y] = scr(...toXY(me1.la, me1.lo)), R = Math.min(1400, me1.acc * cam.z); m.hidden = x < -R - 40 || y < -R - 40 || x > vw + R + 40 || y > vh + R + 40; if (m.hidden) return;
  m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; const c = m.firstChild; c.hidden = R < 14; c.style.width = c.style.height = 2 * R + 'px'; c.style.margin = -R + 'px'; const h = m.children[1]; h.hidden = me1.h === null; if (me1.h !== null) h.style.transform = `rotate(${me1.h - cam.r * 180 / PI}deg)`;
}
function meFly(ms = 1100) {
  const [x, y] = toXY(me1.la, me1.lo), z1 = Math.max(.9, Math.min(4, cam.z < .9 ? 2.4 : cam.z)); if (calm) { cam.x = x; cam.y = y; cam.z = z1; cam.r = 0; return draw(); }
  const id = ++fly, x0 = cam.x, y0 = cam.y, z0 = cam.z, r0 = wrap(cam.r), d = hyp(x - x0, y - y0), zm = Math.min(z0, z1, Math.max(.00008, 520 / (d + 1))), dip = Math.log(Math.min(z0, z1) / zm), far = dip > .4, T = far ? Math.min(2600, 1300 + dip * 160) : ms, t0 = performance.now();
  const step = now => { if (fly !== id || sim) return; const t = Math.min(1, (now - t0) / T), k = ease(t), u = far ? ease(Math.max(0, Math.min(1, (t - .22) / .56))) : k; cam.x = x0 + (x - x0) * u; cam.y = y0 + (y - y0) * u; cam.z = Math.exp(Math.log(z0) + Math.log(z1 / z0) * k - (far ? dip * Math.sin(PI * k) ** .8 : 0)); cam.r = r0 * (1 - k); draw(); if (t < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function meWatch() {
  meW = navigator.geolocation.watchPosition(async p => { const c = p.coords; if (sim) return meOff(); if (c.latitude > -9 || c.latitude < -45 || c.longitude < 111 || c.longitude > 155.5) { meStop(); return meSay(T('Nisi u Australiji. Karta pokriva samo Australiju.'), 5000); }
    const first = !me1, f = !first && c.accuracy < 400 ? .5 : 1; me1 = { la: first ? c.latitude : me1.la + (c.latitude - me1.la) * f, lo: first ? c.longitude : me1.lo + (c.longitude - me1.lo) * f, acc: Math.max(4, c.accuracy || 30), h: c.speed > 1 && c.heading >= 0 ? c.heading : null }; $('loc').className = 'on'; meDot();
    if (meGo) { meGo = false; await full; if (!me1 || sim) return; meFly(); meSay(T('Ovdje si, točnost oko {n} m').replace('{n}', Math.round(me1.acc))); if (!route && !B && document.body.dataset.view === 'home') { const [x, y] = toXY(me1.la, me1.lo); A = { n: 'Moja lokacija', x, y, exact: true }; fields(); } } },
    e => { if (e.code === 1) { meStop(); meSay(T(APP ? 'Lokacija je isključena. Uključi je za ovu aplikaciju u postavkama mobitela.' : 'Ovaj pregled možda ne smije vidjeti lokaciju. U instaliranoj aplikaciji radi.'), 6000); } else if (!me1) { meStop(); meSay(T('Nema GPS signala. Pokušaj vani ili uz prozor.'), 5000); } }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 });
}
$('loc').onclick = () => { if (!navigator.geolocation) return meSay(T('Nema GPS signala. Pokušaj vani ili uz prozor.')); if (me1 && meW !== null) return meFly(700); meOff(); meGo = true; $('loc').className = 'seek'; meSay(T('Tražim te…'), 0); meWatch(); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (meW !== null) { navigator.geolocation.clearWatch(meW); meW = -1; } } else if (meW === -1) meWatch(); });
$('zi').onclick = () => zoomSoft(cx0(), cy0(), 1.8); $('zo').onclick = () => zoomSoft(cx0(), cy0(), 1 / 1.8);
ov.addEventListener('wheel', e => { e.preventDefault(); const f = Math.exp(-e.deltaY * .0016), q = [e.offsetX, e.offsetY]; sim ? grab(q, q, f) : zoomAt(...q, f); }, { passive: false });
const ptr = new Map(); let moved = 0;
ov.onpointerdown = e => { ov.setPointerCapture(e.pointerId); fly++; track = ptr.size ? [] : [[e.offsetX, e.offsetY, performance.now()]]; if (!ptr.size) moved = 0; ptr.set(e.pointerId, [e.offsetX, e.offsetY]); };
ov.onpointermove = e => {
  const o = ptr.get(e.pointerId); if (!o) return; const n = [e.offsetX, e.offsetY]; if (ptr.size === 1) { track.push([...n, performance.now()]); if (track.length > 24) track.shift(); } else track = [];
  if (sim) {
    if (ptr.size === 1) { moved += hyp(n[0] - o[0], n[1] - o[1]); if (moved > 8) { if (eye.vis) { eye.yaw = Math.max(-2.6, Math.min(2.6, (eye.yaw || 0) - (n[0] - o[0]) / innerWidth * 1.5)); eye.yt = performance.now(); } else grab(o, n); } }
    else { moved = 99; const q = [...ptr].find(p => p[0] !== e.pointerId)[1], a = hyp(o[0] - q[0], o[1] - q[1]), b = hyp(n[0] - q[0], n[1] - q[1]); if (a > 20) grab([(o[0] + q[0]) / 2, (o[1] + q[1]) / 2], [(n[0] + q[0]) / 2, (n[1] + q[1]) / 2], b / a, wrap(Math.atan2(n[1] - q[1], n[0] - q[0]) - Math.atan2(o[1] - q[1], o[0] - q[0]))); }
    return void ptr.set(e.pointerId, n);
  }
  if (moved > 14) mini(true); fly++; if (ptr.size === 1) { const X = n[0] - o[0], Y = n[1] - o[1], c = Math.cos(cam.r), s = Math.sin(cam.r); moved += hyp(X, Y); cam.x -= (X * c - Y * s) / cam.z; cam.y += (X * s + Y * c) / cam.z; draw(); }
  else { moved = 99; const q = [...ptr].find(p => p[0] !== e.pointerId)[1], a = hyp(o[0] - q[0], o[1] - q[1]), b = hyp(n[0] - q[0], n[1] - q[1]); if (a > 5) zoomAt((n[0] + q[0]) / 2, (n[1] + q[1]) / 2, b / a); }
  ptr.set(e.pointerId, n);
};
$('rec').onclick = recentre; ov.onpointercancel = e => ptr.delete(e.pointerId);
ov.onpointerup = e => {
  ptr.delete(e.pointerId); if (moved > 8) { if (!ptr.size && !eye.vis) fling(); return; } if (!sim && !pick) { const n = performance.now(), t = tap0; tap0 = [e.offsetX, e.offsetY, n]; if (t && n - t[2] < 320 && hyp(t[0] - e.offsetX, t[1] - e.offsetY) < 34) { tap0 = null; return zoomSoft(e.offsetX, e.offsetY, 2.2); } } const [x, y] = wor(e.offsetX, e.offsetY);
  if (sim) { if (sim.ask && sim.ask.pts) askAt().forEach(([a, b], i) => { if (hyp(a - e.offsetX, b - e.offsetY) < 32) answer(i); }); return; }
  if (!pick && alts.length > 1) { const d = o => { let b = 1e9; for (let i = 1; i < o.pts.length; i++) { const p = o.pts[i - 1], q = o.pts[i], X = q.x - p.x, Y = q.y - p.y, l = X * X + Y * Y || 1, t = Math.max(0, Math.min(1, ((x - p.x) * X + (y - p.y) * Y) / l)); b = Math.min(b, hyp(x - p.x - t * X, y - p.y - t * Y)); } return b * cam.z; }, m = d(route), c = alts.filter(o => o !== route).map(o => [d(o), o]).sort((a, b) => a[0] - b[0])[0]; if (c[0] < 16 && c[0] < m) return pickRoute(c[1]); }
  if (!pick) { const o = shown.find(o => hyp(o[0] - e.offsetX, o[1] - e.offsetY) < 20); if (o && document.body.dataset.view !== 'tips' && document.body.dataset.view !== 'about' && document.body.dataset.view !== 'theme') return place(o[2]); }
  if (pick && cam.z < .06) { $('pmsg').textContent = T('Sad dodirni točnu ulicu.'); room(); return glide({ x, y, z: .2, r: 0 }); }
  if (pick && !whole) return;
  if (pick) { const q = snap(x, y, true); if (!q) { $('pmsg').textContent = T('Tu nema ceste. Dodirni bliže ulici.'); return; } const w = pick; endPick(); choose(w, { n: names[E[q.e].n] || T('Točka na karti'), x: q.x, y: q.y, exact: true }); }
};
ov.onkeydown = e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (sim) return; if (k) { e.preventDefault(); cam.x += k[0] * 80 / cam.z; cam.y += k[1] * 80 / cam.z; draw(); } else if (e.key === '+' || e.key === '=') $('zi').click(); else if (e.key === '-') $('zo').click(); };
const ro = new ResizeObserver(() => { vw = cv.clientWidth; vh = cv.clientHeight; if (META && !sim) { route || document.body.dataset.view === 'home' ? fitRoute() : room(); } draw(); }); ro.observe(cv);
(async () => {
  try {
    let l = null; try { l = JSON.parse(localStorage.getItem('left-from2')); } catch { } AU = await auAt; let S = AU.regs[0]; if (l && l.la) { const [x, y] = toXY(l.la, l.lo), X = x * 2, Y = y * 2; let z = 1e9; for (const R of AU.regs) for (const t of R.tiles) if (X >= t[0] && Y >= t[1] && X < t[0] + t[2] && Y < t[1] + t[2] && t[2] < z) z = t[2], S = R; if (hyp(x, y) > 2e5) zeroAt(x, y); }
    build(...await Promise.all([load(S.p + 'state.bin'), S.p ? coastAt.get() : null]), S);
  } catch (e) { $('load').textContent = T('Karta se nije učitala. Osvježi stranicu.'); console.error(e); return; }
  const P = n => { const o = idx.find(o => o.n === n); return { n: o.n, x: o.x, y: o.y }; };
  const QK = [['wave', 'Surfers Paradise (centar)', 'Surfers Paradise', 'Centar i plaža'], ['palm', 'Plaža Burleigh Heads', 'Burleigh Heads', 'Plaža'], ['bag', 'Pacific Fair (Broadbeach)', 'Pacific Fair', 'Trgovački centar'], ['plane', 'Zračna luka Gold Coast (OOL)', 'Zračna luka', 'Coolangatta']];
  { const h = here(), [gx, gy] = toXY(-28.02, 153.41); if (hyp(h.x - gx, h.y - gy) > 9e4) QK.splice(0, 4, ...[...poi].filter(o => !o.v).sort((a, b) => hyp(a.x - h.x, a.y - h.y) - hyp(b.x - h.x, b.y - h.y)).slice(0, 4).map(o => [/Airport|Zračna/.test(o.n) ? 'plane' : /Beach|Plaža/.test(o.n) ? 'wave' : /Shopping|Market|Centre|Fair/.test(o.n) ? 'bag' : 'star', o.n, o.n.replace(/ \([A-Z]{3}\)$/, ''), ''])); }
  for (const [ic, n, t, sub] of QK) { const b = document.createElement('button'); b.className = 'tile'; b.innerHTML = `<i class="${ic}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg></i><b data-n="${t}">${T(t)}</b>`; b.onclick = () => choose('B', P(n)); $('quick').append(b); }
  if (!APP && !A) { let l = null; try { l = JSON.parse(localStorage.getItem('left-from2')); } catch { } if (l && l.n) { const [x, y] = toXY(l.la, l.lo); A = { n: l.n, x, y, exact: l.exact, st: l.st }; } else { const o = P('Surfers Paradise (centar)'); A = { n: o.n, x: o.x, y: o.y }; } }
  fields();
  document.body.classList.add('ready'); setTimeout(() => { $('load').hidden = true; }, 500); fitRoute();
  const H = home0; for (let k = 0; ; k++) try { const L = await subsAt.catch(() => again('subs.json')); await rest0(); build2(L); await openS(H); break; } catch (e) { console.error(e); if (k > 4) return; await new Promise(r => setTimeout(r, 1500 * (k + 1))); }
  whole = window.WHOLE = true; soften(over.home, 0); opened(); if (document.body.dataset.view === 'find') list(); draw(); searchS(H).catch(() => { });
  { const v = homeView(); await ensure(tilesIn(v[0].x, v[0].y, v[1].x, v[1].y).filter(open1)).catch(console.error); await H.sp; far1(); }
})();
}
