import type { Hike, PoiType } from "../types";
import { HIKE_ELEVATION } from "./hikeElevation.generated";
import { HIKE_ROUTES } from "./hikeRoutes.generated";

/* curated low-crowd Swiss hikes (verify before going)
   time (hours), dist (km), asc (m): published values of the linked `source`
   crowd: own estimate, 1 einsam … 5 belebt
   route + elevation: generated from scripts/hike-waypoints.json */
const CURATED: Omit<Hike, "route" | "elevation">[] = [
  {
    id: "tanzboedeli", name: "Tanzbödeli", region: "Lauterbrunnental", canton: "BE",
    diff: { g: "T3", label: "anspruchsvoll" }, time: 5 + 50 / 60, dist: 12.8, asc: 1250, crowd: 1,
    season: "Juli – Oktober",
    summary: "Rundtour zu einem versteckten Aussichtsplateau hoch über dem wilden hinteren Lauterbrunnental. Via Trachsellauenen geht es zum Berghotel Obersteinberg und über steile Grashalden an den Fuss des Tanzbödelis – das Plateau selbst ist ein kurzer, steiler Abstecher mit Panorama von der Jungfrau bis zum Tschingelhorn. Der Abstieg durch den Busenwald ins Sefinental ist sehr steil.",
    highlights: ["Tschingelhorn-Blick", "Berghotel ohne Strom", "U-Tal der Wasserfälle", "Gämsen"],
    trailhead: { name: "Stechelberg, Hotel", lat: 46.54554, lng: 7.90239 },
    transport: { station: "Stechelberg, Hotel (PostAuto ab Lauterbrunnen)", note: "Mit Zug bis Lauterbrunnen, dann PostAuto bis zur Endstation Stechelberg, Hotel. Kleiner Parkplatz vorhanden, am Wochenende früh dran sein." },
    pois: [
      { t: "station", n: "Stechelberg", note: "Start/Ziel · 906 m", lat: 46.54554, lng: 7.90239 },
      { t: "picnic", n: "Trachsellauenen", note: "Weiler auf 1202 m", lat: 46.52767, lng: 7.90322 },
      { t: "restaurant", n: "Berghotel Obersteinberg", note: "Romantisch, Petrol-Licht, Älplerküche", lat: 46.51796, lng: 7.88561 },
      { t: "viewpoint", n: "Tanzbödeli (2120 m)", note: "Steiler Abstecher, nicht in den Zeiten enthalten", lat: 46.52735, lng: 7.88776 },
    ],
    source: { label: "Interlaken Tourismus / Berner Wanderwege", url: "https://www.interlaken.swiss/erlebnisse/tour/bergeinsamkeit-am-obersteinberg" },
  },
  {
    id: "creuxduvan", name: "Creux du Van", region: "Val-de-Travers", canton: "NE",
    diff: { g: "T2", label: "Bergwandern" }, time: 4 + 35 / 60, dist: 14.2, asc: 772, crowd: 3,
    season: "Mai – November",
    summary: "Ein gewaltiges, hufeisenförmiges Felsamphitheater im Neuenburger Jura – 160 m senkrechte Wände, oft Steinböcke und Gämsen am Grat. Im Welschland gelegen und bei der Deutschschweizer Insta-Crowd weniger präsent. Unter der Woche herrlich ruhig, am Wochenende beliebt – früh starten lohnt sich.",
    highlights: ["Felszirkus 160 m", "Steinböcke", "Ferme-Käse", "Juragrat-Panorama"],
    trailhead: { name: "Noiraigue, Bahnhof", lat: 46.95508, lng: 6.72214 },
    transport: { station: "Noiraigue (Bahn, Linie Neuchâtel–Buttes)", note: "Direkt ab Bahnhof Noiraigue als Rundtour. Anreise mit dem Zug klar empfohlen – Parkplätze knapp." },
    pois: [
      { t: "station", n: "Noiraigue", note: "Start/Ziel · 729 m", lat: 46.95508, lng: 6.72214 },
      { t: "restaurant", n: "Les Oeillons", note: "Einkehr vor dem steilen Aufstieg", lat: 46.94576, lng: 6.71696 },
      { t: "restaurant", n: "Ferme du Soliat", note: "Einkehr nahe der Felskante", lat: 46.93683, lng: 6.71567 },
      { t: "peak", n: "Le Soliat (1464 m)", note: "Höchster Punkt, Alpensicht", lat: 46.92867, lng: 6.72477 },
      { t: "fountain", n: "Fontaine Froide", note: "Eiskalte Quelle am Weg", lat: 46.93624, lng: 6.72468 },
      { t: "restaurant", n: "Ferme Robert", note: "Bergrestaurant, Hofprodukte", lat: 46.94290, lng: 6.73641 },
    ],
    source: { label: "WegWandern.ch", url: "https://wegwandern.ch/wp-content/uploads/2023/04/Wanderung-Creux-du-Van-im-Val-de-Travers-Noiraigue–Noiraigue.pdf" },
  },
  {
    id: "gantrisch", name: "Leiterepass & Gantrisch-Grat", region: "Naturpark Gantrisch", canton: "BE",
    diff: { g: "T3", label: "anspruchsvoll" }, time: 3 + 20 / 60, dist: 8.75, asc: 509, crowd: 2,
    season: "Juni – Oktober",
    summary: "Rundweg um den Gantrisch im stillen Naturpark und Sternenpark: über den Leiterepass auf die Südseite, zum Morgetegrat und am Gantrischseeli vorbei zurück. Ein ruhiges, urchiges Voralpen-Erlebnis mit weitem Blick über die Berner Hügel bis zu den Hochalpen. Der Gantrisch-Gipfel selbst ist T4 und liegt nicht an der Route.",
    highlights: ["Sternenpark", "weiter Voralpenblick", "Leiterepass", "Gantrischseeli"],
    trailhead: { name: "Gurnigel Wasserscheide", lat: 46.72646, lng: 7.44136 },
    transport: { station: "Gurnigel Wasserscheide (PostAuto saisonal)", note: "PostAuto ab Riggisberg/Thurnen (Sommerkurse). Mit Auto über die Gurnigel-Passstrasse, Parkplatz Wasserscheide." },
    pois: [
      { t: "restaurant", n: "Berghaus Gurnigel", note: "Einkehr vor/nach der Tour, an der Passstrasse", lat: 46.73344, lng: 7.45322 },
      { t: "viewpoint", n: "Leiterepass (1905 m)", note: "Panorama-Übergang", lat: 46.70477, lng: 7.45800 },
      { t: "panorama", n: "Morgetegrat (1965 m)", note: "Blick in die Hochalpen", lat: 46.69957, lng: 7.44026 },
      { t: "lake", n: "Gantrischseeli", note: "Rast am Bergsee · 1578 m", lat: 46.71167, lng: 7.43992 },
      { t: "peak", n: "Gantrisch (2176 m)", note: "Gipfel abseits der Route – nur T4, erfahren", lat: 46.70476, lng: 7.45060 },
    ],
    source: { label: "Interlaken Tourismus / Berner Wanderwege", url: "https://www.interlaken.swiss/erlebnisse/tour/auf-dem-gantrisch-rundweg" },
  },
  {
    id: "schrattenflue", name: "Schrattenflue-Karst", region: "UNESCO Biosphäre Entlebuch", canton: "LU",
    diff: { g: "T4", label: "Alpinwandern" }, time: 5 + 30 / 60, dist: 14.2, asc: 1095, crowd: 1,
    season: "Juli – Oktober",
    summary: "Eine surreale, fast mondartige Karstlandschaft aus geriffeltem Kalkstein (Karren) im UNESCO-Biosphärenreservat Entlebuch. Die Rundtour führt über Schlund und Silwängen durch die Karrenfelder auf den Hengst und auf dem Grat weiter zum Schibegütsch – ein Geheimtipp für Trittsichere, die das Spektakuläre ohne Menschenmassen suchen.",
    highlights: ["Karrenfelder", "Gratweg", "Hengst-Gipfel", "absolute Stille"],
    trailhead: { name: "Salwideli (ob Sörenberg)", lat: 46.81373, lng: 7.99602 },
    transport: { station: "Salwideli (PostAuto ab Sörenberg)", note: "Bahn bis Schüpfheim, PostAuto nach Sörenberg, Bus/zu Fuss nach Salwideli. Parkplatz Salwideli vorhanden." },
    pois: [
      { t: "restaurant", n: "Berggasthaus Salwideli", note: "Bio-Bergküche, Start/Ziel", lat: 46.81373, lng: 7.99602 },
      { t: "restaurant", n: "Alp Silwängen", note: "Alpbeiz, danach beginnt der Karst", lat: 46.83380, lng: 7.97521 },
      { t: "peak", n: "Hengst (2092 m)", note: "Höchster Punkt der Schrattenflue", lat: 46.83406, lng: 7.95752 },
      { t: "viewpoint", n: "Schibegütsch (2036 m)", note: "Südwestlicher Eckpfeiler des Grats", lat: 46.81401, lng: 7.94782 },
    ],
    routeNotice: "Zwischen Silwängen und Hengst führt die Route direkt über Karrenfelder, teils ohne sichtbaren Weg – Markierungen folgen und nur bei guter Sicht gehen.",
    source: { label: "Travelita (Reiseblog)", url: "https://travelita-blog.com/schrattenfluh-circular-hike/" },
  },
  {
    id: "augstmatthorn", name: "Augstmatthorn-Grat", region: "Brienzersee / Habkern", canton: "BE",
    diff: { g: "T3", label: "anspruchsvoll" }, time: 6 + 20 / 60, dist: 16, asc: 889, crowd: 2,
    season: "Juni – Oktober",
    summary: "Der schmale Grasgrat hoch über dem türkisen Brienzersee mit fast garantierten Steinbock-Begegnungen. Während Harder Kulm als Startpunkt belebt ist, wird der Grat selbst rasch einsam – ein Höhenweg mit Tiefblick, der die berühmtere Schynige Platte locker aussticht. Abstieg über die Lombachalp nach Habkern, 1123 Höhenmeter hinunter.",
    highlights: ["Steinbock-Kolonie", "Tiefblick Brienzersee", "schmaler Grasgrat", "Eiger-Mönch-Jungfrau"],
    trailhead: { name: "Harder Kulm (Standseilbahn Interlaken)", lat: 46.69828, lng: 7.85489 },
    transport: { station: "Interlaken Ost → Harderbahn", note: "Mit Zug nach Interlaken Ost, Standseilbahn auf Harder Kulm. Die Tour endet in Habkern, zurück nach Interlaken mit dem PostAuto. Auto: Parkhaus Interlaken." },
    pois: [
      { t: "restaurant", n: "Harder Kulm Panorama-Restaurant", note: "Start, berühmter Steg", lat: 46.69750, lng: 7.85180 },
      { t: "panorama", n: "Roteflue (1730 m)", note: "See & Hochalpen", lat: 46.71621, lng: 7.87932 },
      { t: "viewpoint", n: "Suggiture (2085 m)", note: "Vorgipfel auf dem Grat", lat: 46.73489, lng: 7.92082 },
      { t: "peak", n: "Augstmatthorn (2136 m)", note: "Gipfel, Steinböcke", lat: 46.74226, lng: 7.92861 },
      { t: "station", n: "Habkern, Post", note: "Ziel · PostAuto nach Interlaken", lat: 46.72721, lng: 7.86478 },
    ],
    source: { label: "Interlaken Tourismus / Berner Wanderwege", url: "https://www.interlaken.swiss/erlebnisse/tour/zum-steinwild-am-augstmatthorn" },
  },
  {
    id: "murgseen", name: "Murgseen", region: "Murgtal / Walensee", canton: "SG",
    diff: { g: "T3", label: "anspruchsvoll" }, time: 4, dist: 11.5, asc: 622, crowd: 2,
    season: "Juni – Oktober",
    summary: "Drei tiefblaue Bergseen in einem rauen Felskessel über dem Walensee – eingerahmt von rotem Verrucano-Gestein und Arvenwald. Ab Merlen im wilden Murgtal geht es über die Alp Guflen hinauf zur Murgseehütte am Oberen Murgsee und auf demselben Weg zurück.",
    highlights: ["3 Bergseen", "Verrucano-Felsen", "Arvenwald", "Murgsee-Spiegelung"],
    trailhead: { name: "Merlen (Murgtal), Parkplatz", lat: 47.06866, lng: 9.19818 },
    transport: { station: "Merlen (Murgtal-Bus ab Murg, Reservation nötig)", note: "Zug bis Murg, von dort mit dem Murgtal-Bus (Taxi) nach Merlen. Hin- und Rückfahrt vorab reservieren, im Murgtal gibt es keinen Handyempfang. Auto: Parkplätze in Merlen." },
    pois: [
      { t: "station", n: "Merlen", note: "Start/Ziel · Parkplatz & Murgtal-Bus", lat: 47.06866, lng: 9.19818 },
      { t: "lake", n: "Unterer Murgsee", note: "1683 m, mit Wasserfall", lat: 47.04155, lng: 9.16924 },
      { t: "lake", n: "Mittlerer Murgsee", note: "Stille Rast · 1808 m", lat: 47.03883, lng: 9.15991 },
      { t: "lake", n: "Oberer Murgsee", note: "Grösster der drei Seen · 1819 m", lat: 47.03934, lng: 9.15442 },
      { t: "hut", n: "Murgseehütte", note: "Übernachtung & Küche", lat: 47.03902, lng: 9.15732 },
    ],
    source: { label: "Bergwelten / Heidiland Tourismus", url: "https://www.bergwelten.com/t/w/35839" },
  },
  {
    id: "binntal", name: "Binntal & Twingischlucht", region: "Landschaftspark Binntal", canton: "VS",
    diff: { g: "T2", label: "Bergwandern" }, time: 3 + 45 / 60, dist: 13, asc: 86, crowd: 1,
    season: "Mai – Mitte Oktober",
    summary: "Ein abgelegenes Walliser Bergtal, bekannt bei Mineraliensammlern und sonst herrlich verschlafen. Ab Binn führt der historische Weg durch die wilde Twingischlucht, über die Römerbrücke und an sonnengebräunten Stadeln vorbei nach Grengiols und hinunter nach Betten Talstation – fast nur bergab und ideal als ruhiger, nicht zu fordernder Tag.",
    highlights: ["Twingischlucht", "Römerbrücke", "Walliser Stadel", "Wildtulpen im Mai"],
    trailhead: { name: "Binn, Dorf", lat: 46.36402, lng: 8.18402 },
    transport: { station: "Binn (PostAuto ab Fiesch/Ernen)", note: "Zug nach Fiesch, PostAuto durch den Binntal-Tunnel nach Binn. Die Tour endet in Betten Talstation im Rhonetal, zurück mit dem Zug (Linie Brig–Fiesch)." },
    pois: [
      { t: "station", n: "Binn, Dorf", note: "Start · 1400 m", lat: 46.36402, lng: 8.18402 },
      { t: "viewpoint", n: "Twingischlucht", note: "Alte Talstrasse durch die Schlucht", lat: 46.36745, lng: 8.15892 },
      { t: "picnic", n: "Römerbrücke", note: "Übergang über die Binna", lat: 46.37172, lng: 8.15190 },
      { t: "viewpoint", n: "Grengiols", note: "Historisches Dorf, Wildtulpen im Mai", lat: 46.37494, lng: 8.09303 },
      { t: "station", n: "Betten Talstation", note: "Ziel · Bahnanschluss", lat: 46.37141, lng: 8.07700 },
    ],
    routeNotice: "Die Twingischlucht ist im Winter gesperrt (zuletzt ab 21. Oktober 2026). Vor der Tour den aktuellen Stand beim Landschaftspark Binntal prüfen.",
    source: { label: "Valais/Wallis Promotion", url: "https://www.valais.ch/de/erleben/aktivitaeten/wandern/wanderungen/twingischlucht" },
  },
  {
    id: "seebergsee", name: "Seebergsee", region: "Naturpark Diemtigtal", canton: "BE",
    diff: { g: "T2", label: "Bergwandern" }, time: 7 + 30 / 60, dist: 20.1, asc: 1193, crowd: 2,
    season: "Juni – Oktober",
    summary: "Lange Rundtour um das Seehore im Diemtigtal – einem der schönsten Naturparks der Voralpen. Über das Alpetli und den Pass Scheidegg geht es entlang des Fromattgrats zum Berggasthaus Stierenberg und weiter zum Seebergsee, der zwischen Bergsturzblöcken und Arven liegt. Technisch mittelschwer, mit 20 km ein voller Tag.",
    highlights: ["Moor-Bergsee", "Steinböcke am Seehore", "Naturpark Diemtigtal", "Spiegelung"],
    trailhead: { name: "Senggiweid (Grimmialp)", lat: 46.56350, lng: 7.47752 },
    transport: { station: "Schwenden i.D., Grimmialp (PostAuto ab Oey-Diemtigen)", note: "Zug bis Oey-Diemtigen, PostAuto bis zur Endstation Grimmialp, von dort kurzer Fussmarsch nach Senggiweid. Auto: kostenpflichtige Parkplätze beim Ausgangspunkt." },
    pois: [
      { t: "station", n: "Senggiweid (Grimmialp)", note: "Start/Ziel · Parkplatz", lat: 46.56350, lng: 7.47752 },
      { t: "restaurant", n: "Berggasthaus Stierenberg", note: "Einkehr vor dem Seebergsee", lat: 46.56625, lng: 7.43961 },
      { t: "lake", n: "Seebergsee", note: "Moorsee, Spiegelung · 1831 m", lat: 46.57751, lng: 7.44330 },
    ],
    source: { label: "Naturpark Diemtigtal / Interlaken Tourismus", url: "https://www.interlaken.swiss/erlebnisse/tour/rund-ums-seehore" },
  },
  {
    id: "gemmi", name: "Gemmi · Lämmerenboden · Lämmerenhütte", region: "Gemmipass", canton: "VS",
    diff: { g: "T3", label: "anspruchsvoll" }, time: 3 + 15 / 60, dist: 9.3, asc: 330, crowd: 3,
    season: "Juli – Oktober",
    summary: "Eine surreale Hochebene auf 2300 m – das weite Hochtal des Lämmerenbodens wirkt wie eine arktische Tundra mitten in den Alpen. Wer dem belebten Gemmipass den Rücken kehrt und Richtung Lämmerenhütte zieht, hat die Mondlandschaft fast für sich. Der Schlussaufstieg zur Hütte ist stellenweise mit Ketten gesichert. Eine ruhige Alternative zum überlaufenen Oeschinensee.",
    highlights: ["Hochplateau 2300 m", "Gletscherlehrpfad", "Lämmerenhütte", "Wildstrubel-Blick"],
    trailhead: { name: "Gemmipass (Bahn ab Leukerbad)", lat: 46.39817, lng: 7.61701 },
    transport: { station: "Leukerbad → Gemmibahn", note: "Zug/Bus nach Leukerbad, Luftseilbahn auf den Gemmipass. Von Norden: ab Kandersteg via Sunnbüel. Parkplätze in Leukerbad." },
    pois: [
      { t: "restaurant", n: "Berghotel Wildstrubel, Gemmi", note: "Start/Ziel, Aussichtsterrasse", lat: 46.39817, lng: 7.61701 },
      { t: "panorama", n: "Lämmerenboden", note: "Gletscher- & Wildstrubel-Blick", lat: 46.39579, lng: 7.58986 },
      { t: "hut", n: "Lämmerenhütte SAC (2502 m)", note: "Einkehr im stillen Hochtal", lat: 46.40029, lng: 7.57451 },
      { t: "lake", n: "Daubensee", note: "Abstecher nördlich der Route, oft gefroren", lat: 46.41168, lng: 7.61884 },
    ],
    source: { label: "Valais/Wallis Promotion", url: "https://www.valais.ch/en/explore/activities/hiking/hikes/glacier-trail-and-laemmerenhuette" },
  },
];

export const HIKES: Hike[] = CURATED.map((hike) => ({
  ...hike,
  route: HIKE_ROUTES[hike.id],
  elevation: HIKE_ELEVATION[hike.id],
}));

export const POI_CFG: Record<PoiType, { g: string; n: string }> = {
  viewpoint: { g: "🌄", n: "Aussichtspunkt" },
  panorama: { g: "🏔️", n: "Panorama" },
  peak: { g: "⛰️", n: "Gipfel" },
  restaurant: { g: "🍴", n: "Einkehr / Berggasthaus" },
  fountain: { g: "💧", n: "Brunnen / Quelle" },
  picnic: { g: "🧺", n: "Picknickplatz" },
  lake: { g: "🪞", n: "Bergsee" },
  hut: { g: "🛖", n: "Berghütte" },
  station: { g: "🚉", n: "Startpunkt / ÖV" },
};

export const RUHE: Record<1 | 2 | 3 | 4 | 5, { label: string; code: string }> = {
  1: { label: "Einsam", code: "RUHE 5/5" },
  2: { label: "Sehr ruhig", code: "RUHE 4/5" },
  3: { label: "Ruhig", code: "RUHE 3/5" },
  4: { label: "Mässig besucht", code: "RUHE 2/5" },
  5: { label: "Belebt", code: "RUHE 1/5" },
};
