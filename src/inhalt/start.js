// Inhalt der Startseite. Texte, Zahlen und Quellen wörtlich aus neural-nautic-live (447000b):
// app/page.tsx, app/site.ts, app/components/Footer.tsx, KiLogoWirbel.tsx, PartnerBand.tsx,
// app/leistungen/page.tsx (Kurztext, Ergebnis), app/ki-im-unternehmen/page.tsx und
// ArchitekturDownload.tsx (die zwei Downloads). Hier wird nichts formuliert, nur zugeordnet.
// Bildzuordnungen (welches Bild an welchem Platz) sind Gestaltung, kein Inhalt der Live-Seite.

import figuren from '../../figuren.json';
import { REIFEGRAD, reifegradAuswerten } from './ki-im-unternehmen.js';
import { FACEBOOK_URL, INSTAGRAM_URL, TIKTOK_URL } from './site.js';

export const SITE = {
  name: 'NeuralNautic',
  kiCheck: 'https://calendly.com/frankschuettai-neuralnautic/ki-potenzialcheck',
  linkedinFrank: 'https://www.linkedin.com/in/frank-schuett/',
  linkedinNN: 'https://www.linkedin.com/company/neuralnautic/',
  x: 'https://x.com/FSchuettNN',
  for42: 'https://for42.ai',
  facebook: FACEBOOK_URL,     // leer = noch keine Adresse (site.js)
  instagram: INSTAGRAM_URL,
  tiktok: TIKTOK_URL,
};
// Facebook und Instagram erscheinen in Linklisten erst, wenn ihre Adresse gesetzt ist
const SOZIAL_NEU = [['Facebook', SITE.facebook], ['Instagram', SITE.instagram], ['TikTok', SITE.tiktok]].filter(([, href]) => href);

export const BERUHIGUNG = '30 Minuten per Video, kostenlos und unverbindlich. Danach wissen Sie, wo KI bei Ihnen als Nächstes wirkt.';   // vorher „zuerst“ (Frank 15.11.2026)
export const KI = 'KI-generiert';

/* ---------- Bilder: Namen, Maße und Kopf-Anker kommen aus figuren.json (schreibt tools/bilder.py) ----------
   Hier steht nur die Rolle (Foto oder Exo, Ansicht). Tauscht der Hero-Agent Bilder, zieht die Seite mit. */
const FIG = figuren.saetze[figuren.satz].figuren[0];
const ansicht = (k) => FIG.ansichten[k] || FIG.ansichten.frontal || Object.values(FIG.ansichten)[0];
const ROLLEN = {
  fotoFrontal: [ansicht('frontal'), 'foto'], fotoLinks: [ansicht('links'), 'foto'], fotoRechts: [ansicht('rechts'), 'foto'],
  exoFrontal: [ansicht('frontal'), 'exo'], exoLinks: [ansicht('links'), 'exo'], exoRechts: [ansicht('rechts'), 'exo'],
  ganzFoto: [FIG.ganzkoerper, 'foto'], ganzExo: [FIG.ganzkoerper, 'exo'],
};
const klemme = (v) => Math.min(100, Math.max(0, Math.round(v)));
/**
 * Bild einer Rolle. breite = gewünschte Breite in px, verh = Breite/Höhe der Bildfläche,
 * kopf = [x, y] Stelle in der Fläche (0…1), an der die Kopfmitte sitzen soll.
 */
export function bild(rolle, breite = 640, { verh, kopf = [0.5, 0.4] } = {}) {
  const [paar, art] = ROLLEN[rolle];
  const name = paar[art];
  const m = figuren.bilder[name];
  const b = [...m.breiten].sort((x, y) => x - y);
  const w = b.find((x) => x >= breite) ?? b[b.length - 1];
  const A = m.b / m.h;
  const a = paar.anker;
  let position;
  if (verh) {
    position = A > verh
      ? `${klemme(100 * (a.x * A - kopf[0] * verh) / (A - verh))}% 50%`
      : `50% ${klemme(100 * (a.y / A - kopf[1] / verh) / (1 / A - 1 / verh || 1))}%`;
  }
  // maske = Alpha-Maske der Figur (schreibt tools/bilder.py), mitte = Koerper- bzw. Kopfmitte als Anteil der Bildbreite
  return { src: `/bilder/${name}-${w}.webp`, w, h: Math.round(w / A), position, maske: `/bilder/${name}-hof.webp`, mitte: a.mx ?? a.x };
}
const faecherBild = (rolle, kopf) => { const x = bild(rolle, 640, { verh: 3 / 4.1, kopf }); return { bild: x.src, position: x.position }; };

/* ---------- Seitenrahmen ---------- */
export const KOPF = {
  logo: { src: '/brand/nn-stern-kompass-128.png', alt: '', name: 'NeuralNautic', href: '/' },
  cta: { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true },
  menue: { auf: 'Menü öffnen', zu: 'Menü schließen' },
};

// Einträge und Adressen wie im Brief (Live-Adressen).
// Kacheln (Frank, 15.11.2026): Handy-Screenshot der jeweiligen Seite statt Porträt-/Exo-Bildern, erzeugt mit
// funnel-vorlage/tools/menuebilder.py (390 x 844, erster Bildschirm), Start mit --ruhig start (Porträt ohne Scan-Band).
// Nach Text- oder Layoutänderungen neu erzeugen.
const seitenBild = (name) => ({ bild: `/medien/menue/${name}.webp`, position: '50% 50%' });
export const MENUE = {
  titel: 'Menü',
  eintraege: [
    { text: 'Start', href: '/', ...seitenBild('start') },
    { text: 'Leistungen', href: '/leistungen', ...seitenBild('leistungen') },
    { text: 'Im Unternehmen', href: '/ki-im-unternehmen', ...seitenBild('ki-im-unternehmen') },
    { text: 'Im Projekt', href: '/methode', ...seitenBild('methode') },
    { text: 'AI Engineering', href: '/ai-engineering', ...seitenBild('ai-engineering') },
    { text: 'KI Tool Kompass', href: '/ki-tool-kompass', ...seitenBild('ki-tool-kompass') },
    { text: 'Ausguck', href: '/wissen', ...seitenBild('wissen') },
    { text: 'Über mich', href: '/ueber-mich', ...seitenBild('ueber-mich') },
    { text: 'Kontakt', href: '/kontakt', ...seitenBild('kontakt') },
  ],
  nebenLinks: [
    { text: 'LinkedIn Frank', href: SITE.linkedinFrank, extern: true },
    { text: 'X @FSchuettNN', href: SITE.x, extern: true },
  ],
  cta: { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true },
};

export const FUSS = {
  logo: { src: '/brand/nn-monogramm.png', alt: 'NeuralNautic', w: 805, h: 821 },
  claim: 'KI-Beratung. Für den Mittelstand gebaut. Für regulierte Branchen gehärtet.',
  claimHref: '/leistungen#gehaertet',   // Frank 24.11.2026: Slogan verlinkt auf die Erklaerung „Was gehärtet heißt“
  ort: 'Berlin · Bundesweit · DACH',
  cta: { text: 'Anfrage senden', href: '/kontakt' },
  // „Seiten“ = alle Seiten des Menüs (Brief: Footer mit allen Seiten); die drei weiteren Spalten wie Footer.tsx
  spalten: [
    { titel: 'Seiten', links: [
      ['Start', '/'], ['Leistungen', '/leistungen'], ['Im Unternehmen', '/ki-im-unternehmen'], ['Im Projekt', '/methode'],
      ['AI Engineering', '/ai-engineering'], ['KI Tool Kompass', '/ki-tool-kompass'], ['Ausguck', '/wissen'],
      ['Über mich', '/ueber-mich'], ['Kontakt', '/kontakt'],
    ] },
    { titel: 'Leistungen', links: [
      ['KI-Potenzialanalyse', '/leistungen'], ['KI-Architektur', '/leistungen'], ['Controlled Pilot', '/leistungen'],
      ['KI-Automatisierung', '/leistungen'], ['Agentic Engineering', '/ai-engineering'], ['KI-Governance', '/leistungen'],
      ['KI-Schulung', '/leistungen'],
    ] },
    { titel: 'Angebote', links: [
      ['KI im Unternehmen', '/ki-im-unternehmen'], ['KI im Projekt', '/methode'], ['AI Engineering', '/ai-engineering'],
      ['KI Tool Kompass', '/ki-tool-kompass'], ['Ausguck', '/wissen'],
    ] },
    { titel: 'Kontakt', links: [
      ['Über mich', '/ueber-mich'], ['Anfrage senden', '/kontakt'], ['LinkedIn Frank ↗', SITE.linkedinFrank],
      ['X @FSchuettNN ↗', SITE.x],
      ...SOZIAL_NEU.map(([t, h]) => [`${t} ↗`, h]), ['FOR42.ai ↗', SITE.for42],
    ] },
  ],
  copyright: `© ${new Date().getFullYear()} · NeuralNautic · in Gründung · Frank Schütt`,
  recht: [['Impressum', '/impressum'], ['Datenschutz', '/datenschutz']],
};

/* ---------- L2: Widget unten links im Hero (Lando: Next-Race-Karte) ---------- */
// Titel des Abschnitts „Reifegrad-Check“ auf /ki-im-unternehmen, wörtlich
export const WIDGET = {
  lasche: 'Reifegrad-Check',
  zahl: '6', einheit: 'Fragen',
  text: 'Wo Sie heute stehen, zeigen sechs Fragen in fünf Minuten',
  href: '#reifegrad',   // springt auf den Store-Platz dieser Seite (L10)
};

/* ---------- L3: der alte Header (Logo-Wirbel, H1, Zahl, ein Knopf, Beleg) ---------- */
// Reihenfolge und Namen wie KiLogoWirbel.tsx. Die drei eigenen Kacheln (NN-Monogramm, NN-Stern, for42)
// kommen aus public/brand, die Anbieter-Logos unverändert aus public/medien/ki-logos (LIZENZ.txt liegt dort).
const ANBIETER = [
  ['openai.svg', 'OpenAI'], ['claude-color.svg', 'Anthropic Claude'], ['gemini-color.svg', 'Google Gemini'],
  ['deepseek-color.svg', 'DeepSeek'], ['meta-color.svg', 'Meta'], ['mistral-color.svg', 'Mistral AI'],
  ['xai.svg', 'xAI'], ['spacexai.svg', 'SpaceXAI'], ['qwen-color.svg', 'Alibaba Qwen'], ['alibaba-color.svg', 'Alibaba'],
  ['kimi-color.svg', 'Moonshot Kimi'], ['zhipu-color.svg', 'Z AI'], ['minimax-color.svg', 'MiniMax'],
  ['cohere-color.svg', 'Cohere'], ['nvidia-color.svg', 'NVIDIA'], ['aws-color.svg', 'Amazon Web Services'],
  ['microsoft-color.svg', 'Microsoft'], ['ibm.svg', 'IBM'], ['perplexity-color.svg', 'Perplexity'],
  ['bytedance-color.svg', 'ByteDance Seed'], ['baidu-color.svg', 'Baidu'], ['tencent-color.svg', 'Tencent'],
  ['stepfun-color.svg', 'StepFun'], ['anthropic.svg', 'Anthropic'], ['google-color.svg', 'Google'],
  ['xiaomi.svg', 'Xiaomi'], ['inclusionai.jpg', 'InclusionAI'], ['longcat-color.svg', 'LongCat'],
  ['ai21.svg', 'AI21 Labs'], ['upstage-color.svg', 'Upstage'], ['liquid.svg', 'Liquid AI'],
  ['ai2-color.svg', 'Allen Institute for AI'], ['lg-color.svg', 'LG AI Research'], ['tii-color.svg', 'TII'],
  ['nousresearch.svg', 'Nous Research'], ['reka.svg', 'Reka AI'], ['inception.svg', 'Inception'],
  ['arcee-color.svg', 'Arcee AI'], ['ifm.svg', 'Institute of Foundation Models'], ['reflection.svg', 'Reflection AI'],
  ['thinking-machines.svg', 'Thinking Machines'], ['china-mobile.png', 'China Mobile'], ['prime-intellect.svg', 'Prime Intellect'],
  ['sarvam.svg', 'Sarvam'], ['servicenow.svg', 'ServiceNow'], ['sktelecom.svg', 'SK Telecom'],
  ['korea-telecom.png', 'Korea Telecom'], ['naver.webp', 'Naver'], ['trillionlabs.svg', 'Trillion Labs'],
  ['motif.svg', 'Motif Technologies'], ['multiversecomputing.svg', 'Multiverse Computing'], ['nex.svg', 'Nex AGI'],
  ['openbmb.svg', 'OpenBMB'], ['ai9stars.svg', 'AI9Stars'], ['apodex.svg', 'Apodex'], ['celeris.svg', 'Celeris'],
  ['kwaikat.svg', 'KwaiKAT'], ['sapiens.svg', 'Sapiens'], ['deepcogito.png', 'Deep Cogito'],
  ['nanbeige.png', 'Nanbeige'], ['swiss-ai-initiative.png', 'Swiss AI Initiative'],
];

export const WIRBEL = {
  ariaLabel: 'Logos der Modellanbieter, mit denen wir arbeiten',
  logos: [
    // eigene Signete: nie ein Schein dahinter (Markenregel). for42 in der Fassung fuer dunklen Grund aus public/brand.
    { src: '/brand/nn-monogramm.png', name: 'NeuralNautic', schein: false },
    { src: '/brand/nn-stern-kompass-128.png', name: 'NeuralNautic', schein: false },
    { src: '/brand/partner/for42-wordmark-weiss.svg', name: 'for42.ai', breit: true, schein: false },
    ...ANBIETER.map(([d, name]) => ({ src: `/medien/ki-logos/${d}`, name })),
  ],
  hinweis: 'Wir arbeiten anbieterneutral mit den Modellen aller großen Hersteller. Die Logos gehören den jeweiligen Inhabern, eine Partnerschaft besteht nicht.',
};

export const EINSTIEG = {
  h1: ['AI-ern Sie noch –', 'oder profitieren Sie schon?'],
  // McKinsey & Company, „The state of AI in 2026: On the road to ROI“, 25.08.2026
  satz: 'Acht von zehn Befragten spüren den Nutzen von KI, nur sechs von hundert sehen ihn deutlich im Ergebnis. Mit unserer Methode <strong>Kurs, Crew, Maschinenraum</strong> bringen wir KI im Mittelstand dorthin, in Deutschland, Österreich und der Schweiz.',
  quelle: { text: 'Zahlen: McKinsey, The state of AI in 2026, 25.08.2026', link: { text: 'Einordnung im Ausguck', href: '/wissen' } },
  cta: { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true },
  beruhigung: BERUHIGUNG,
  beleg: 'Frank Schütt, AI Strategy & Application Expert, geprüft bei der TÜV SÜD Akademie',
  links: [
    { text: 'So arbeiten wir: Kurs, Crew, Maschinenraum →', href: '/ki-im-unternehmen' },
    { text: 'Zertifikat Z-001124711 →', href: '/ueber-mich#zertifikate' },
  ],
};

/* ---------- L11: Zertifikate (auch als Miniaturen in L3) ---------- */
export const ZERTIFIKATE = [
  { bild: '/medien/zertifikate/tuev-sued-vorschau.webp', w: 509, h: 720, href: '/inhalt/cert-tuev-sued.pdf',
    titel: 'Zertifikat TÜV SÜD Akademie – AI Strategy & Application Expert (PDF)' },
  { bild: '/medien/zertifikate/neurawork-vorschau.webp', w: 720, h: 556,
    href: 'https://www.virtualbadge.io/certificate-validator?credential=f2d4fd9a-dccc-4363-ada5-287b0a2b5f01',
    titel: 'Zertifikat Neurawork – KI Applikations- und Strategieexperte (Virtualbadge)' },
];

/* ---------- L4: Manifest ---------- */
export const MANIFEST = {
  // Akzentwörter (Markenfarbe) sind Gestaltung, der Satz ist wörtlich
  titel: 'Viele Unternehmen probieren KI aus. Im Betriebsergebnis kommt sie <em>selten</em> an.',
  text: 'Der KI-Markt ist laut und unübersichtlich, neue Werkzeuge erscheinen beinahe wöchentlich. Einzelne Mitarbeitende arbeiten schneller, aber es fehlt ein Fahrplan, die Befähigung im Team oder eine Technik, die im Alltag trägt. Wir führen KI pragmatisch statt panisch ein und sprechen dabei mit Geschäftsführung, IT, Fachabteilungen, Datenschutz und Betriebsrat.',
};

/* ---------- L5: Kurs, Crew, Schiff und die 7 Schichten ---------- */
export const METHODE = {
  // Überschrift neu (Frank, 14.11.2026); bisher: „KI kommt im Betrieb an, wenn Kurs, Crew und Schiff gleichzeitig stimmen.“
  titel: 'So kommt KI im Betrieb an.',
  // Maschinenraum statt Schiff (Frank, 02.12.2026): das Feld zeigt seit 02.12. den Platinen-Turm; seit 02.12. heißt
  // auch die Methode „Kurs, Crew, Maschinenraum“ (Frank). Bisher: „Ein Schiff, das trägt.“ / „Seetüchtig statt Demo.“
  text: 'Klarer Kurs. Eingespielte Crew. Ein Maschinenraum, der rund läuft. Fehlt eines davon, bleibt es beim Experiment. Deshalb planen wir alle drei als ein Vorhaben.',
  teile: [
    { name: 'Kurs', fach: 'Strategie', claim: 'Wohin, und was lohnt sich?', desc: 'Ziele, Engpässe und Anwendungsfälle werden nach Wirkung bewertet. Ergebnis ist ein Fahrplan, den Geschäftsführung und Fachbereiche mittragen.' },
    { name: 'Crew', fach: 'Menschen und Befähigung', claim: 'Nutzung statt bloßem Wissen.', desc: 'Führungskräfte, Multiplikatoren und Teams werden so eingebunden und geschult, dass die neuen Abläufe im Alltag genutzt werden. Der Betriebsrat ist gegebenenfalls früh an Bord.' },
    { name: 'Maschinenraum', fach: 'KI-Architektur', claim: 'Im Betrieb, nicht nur in der Demo.', desc: 'Systeme, die stabil laufen, sicher sind und sich in Ihre bestehende IT einfügen, mit klarer Verantwortung für den Betrieb.' },
  ],
  link: { text: 'Methode im Detail, mit Reifegrad-Check und Architektur →', href: '/ki-im-unternehmen' },
};

// Bild bei „Schiff“ (Frank, 15.11.2026): das Schiff im Laengsschnitt als Bauplan, im Rumpf die KI-Architektur als
// Raeume, eine Datenschutz-Leitung mit Schloessern laeuft durch alle. Vorlage von Frank (medien-quellen/), die von der
// Bild-KI nachgebauten Logos am Bug sind getilgt und durch die echten Dateien ersetzt (funnel-vorlage/tools/
// aufdruck_bild.py). Mobil ein eigener Ausschnitt mit allen fuenf Raeumen. Ersetzt den Schiff-Film (Dateien seit 17.11.2026 entfernt).
// Kein Inhalt der Live-Seite.
export const SCHIFF_BILD = {
  src: '/medien/schiff/schiff-architektur.webp', w: 1672, h: 941,
  mobil: { src: '/medien/schiff/schiff-architektur-mobil.webp', w: 1080, h: 608 },
  alt: 'Schiff im Längsschnitt als Bauplan: im Rumpf Datenspeicher, Rechenzentrum, KI-Modell, Ablaufsteuerung und Anwendungen, verbunden durch eine Datenschutz-Leitung mit Schlössern; am Bug NN-Monogramm und Kompassstern',
  hinweis: KI,
};

export const SCHICHTEN = {
  // Übergang Schiff → Schichten neu (Frank, 14.11.2026): ab hier Sachsprache, keine Weltmeere, Begriff „KI-Architektur“
  // (global, werkzeugoffen; „Referenzmodell“ ist das eine RAG-System bei spring.gate, nicht dasselbe).
  // Bisher: „Ein seetüchtiges Schiff hat sieben Schichten, und der Datenschutz geht durch alle.“
  titel: 'Was KI im Betrieb trägt',
  text: 'Unsere KI-Architektur zeigt in sieben Schichten, wie Daten, KI-Modelle und Arbeitsabläufe zusammenspielen. Datenschutz, Sicherheit und klare Zuständigkeiten planen wir über alle Schichten hinweg ein.',
  bild: { src: '/medien/architektur/ki-architektur-vorschau.jpg', w: 1144, h: 1880, alt: 'KI-Architektur in sieben Schichten von Infrastruktur bis Governance', href: '/ki-im-unternehmen#architektur', ariaLabel: 'KI-Architektur in sieben Schichten, mit 3D-Modell' },
  schichten: [
    ['7', 'Governance und Compliance', 'KI-Richtlinie, Rollen, Einstufung nach EU AI Act'],
    ['6', 'Datenschutz und Sicherheit', 'DSGVO, Auftragsverarbeitung, Zugriffssteuerung'],
    ['5', 'Anwendungen', 'intern und für Kunden'],
    ['4', 'Orchestrierung und Agenten', 'Arbeitsabläufe, zentraler Modellzugang (LLM-Gateway)'],
    ['3', 'Modelle', 'Cloud mit Auftragsverarbeitung, offene Modelle im eigenen Betrieb'],
    ['2', 'Daten und Wissen', 'Unternehmensdaten, Wissenssuche, Datenklassen'],
    ['1', 'Infrastruktur und Betrieb', 'Cloud, eigene Server oder hybrid, Rechenzentrum in der EU'],
  ],
  link: { text: 'Architektur im Detail, mit 3D-Modell und Grafik zum Herunterladen →', href: '/ki-im-unternehmen#architektur' },
};

/* ---------- L6: Weiche, L9: dritter Weg ---------- */
export const WEGE = {
  titel: 'Wir setzen dort an, wo Sie stehen: im ganzen Unternehmen, in einem Projekt oder bei den Werkzeugen.',
  links: { titel: 'Im Unternehmen', text: 'Fahrplan, Befähigung und Architektur für die KI-Einführung im ganzen Betrieb, mit Reifegrad-Check als Einstieg.', href: '/ki-im-unternehmen',
    bild: bild('fotoRechts', 1000, { verh: 3 / 4.2, kopf: [0.6, 0.4] }) },
  rechts: { titel: 'Im Projekt', text: 'Ein Anwendungsfall von der Potenzialanalyse über einen kontrollierten Pilot bis in den laufenden Betrieb.', href: '/methode',
    bild: bild('exoRechts', 1000, { verh: 3 / 4.2, kopf: [0.36, 0.4] }) },
  werkzeuge: { titel: 'Werkzeuge', text: 'Passende KI-Werkzeuge auswählen oder Lösungen selbst entwickeln lassen, nach Nutzen, Kosten und Datenschutz.', href: '/ki-tool-kompass', knopf: 'KI Tool Kompass' },
  alle: { text: 'Alle Leistungen im Überblick →', href: '/leistungen' },
};

/* ---------- L7: entfallen ---------- */
// Der KI-Film ist entfallen (Frank 17.11.2026: „Das Video nehmen wir komplett raus“), auch auf /ueber-mich.

/* ---------- L8: die 8 Leistungen (Kurztext und Ergebnis wörtlich aus /leistungen) ---------- */
// „teil“: Ausschnitt des Ganzkörperbilds, der auf der Karte steht (x/y in %, zoom) = das Bauteil des Exoskeletts.
// „anker“: Sprungziel auf /leistungen (die Live-Seite hat noch keine Anker, sie entstehen in Welle 2).
export const LEISTUNGEN = {
  titel: 'KI-Leistungen für Analyse, Umsetzung und Skalierung',
  text: 'Von der ersten Idee bis zum produktiven KI-gestützten Arbeitsablauf: Wir unterstützen Unternehmen dabei, KI sinnvoll, sicher und wirtschaftlich einzusetzen.',
  szene: 'frank',   // Schlüssel unter figuren.json → szenen (Ganzkörper-Szene aus @kern/hero)
  figur: { ...bild('ganzExo', 1000), klein: bild('ganzExo', 640).src, hinweis: KI },
  ergebnisLabel: 'Ergebnis',
  mehr: 'Zur Leistung im Detail',
  karten: [
    { titel: 'KI-Potenzialanalyse', anker: 'ki-potenzialanalyse', teil: { x: 50, y: 20, zoom: 3.4 },
      kurz: 'Wir identifizieren, wo künstliche Intelligenz in Ihrem Unternehmen sinnvoll eingesetzt werden kann, und wo nicht.',
      ergebnis: 'Ein klarer KI-Fahrplan mit konkreten Handlungsempfehlungen.' },
    { titel: 'KI-Architektur', anker: 'ki-architektur', teil: { x: 50, y: 41, zoom: 3.0 },
      kurz: 'Die technische Grundlage für KI, die sicher, bezahlbar und austauschbar bleibt.',
      ergebnis: 'Eine dokumentierte Zielarchitektur mit Entscheidungsvorlagen, die Ihre IT umsetzen kann, oder die wir gemeinsam umsetzen.' },
    { titel: 'Controlled Pilot', anker: 'controlled-pilot', teil: { x: 66, y: 56, zoom: 3.6 },
      kurz: 'KI sicher testen, bevor sie breit ausgerollt wird.',
      ergebnis: 'Eine belastbare Entscheidungsgrundlage: skalieren, anpassen oder stoppen.' },
    { titel: 'KI-Automatisierung', anker: 'ki-automatisierung', teil: { x: 34, y: 43, zoom: 3.4 },
      kurz: 'Wiederkehrende Aufgaben mit KI, Arbeitsabläufen und Schnittstellen automatisieren.',
      ergebnis: 'Ein produktiver KI-gestützter Arbeitsablauf mit Dokumentation, Übergabe und klaren Zuständigkeiten.' },
    { titel: 'Agentic Engineering', anker: 'agentic-engineering', teil: { x: 68, y: 33, zoom: 3.8 },
      kurz: 'Individuelle Software und Automatisierungen für Ihr konkretes Problem, entwickelt mit KI-Agenten.',
      ergebnis: 'Eine maßgeschneiderte, getestete Lösung für Ihr Problem, schneller und günstiger als klassische Individualentwicklung.' },
    { titel: 'KI-Governance und Sicherheit', anker: 'ki-governance-und-sicherheit', teil: { x: 50, y: 27, zoom: 4.2 },
      kurz: 'Klare Regeln für sicheren, nachvollziehbaren und verantwortungsvollen KI-Einsatz.',
      ergebnis: 'Ein klarer Rahmen, in dem KI sicher und akzeptiert genutzt werden kann.' },
    { titel: 'KI-Schulung und Befähigung', anker: 'ki-schulung-und-befaehigung', teil: { x: 58, y: 66, zoom: 3.4 },
      kurz: 'Mitarbeitende befähigen, KI sicher und produktiv im Arbeitsalltag einzusetzen.',
      ergebnis: 'Teams verstehen, wo KI hilft, wo Grenzen liegen und wie sie KI-Werkzeuge sicher einsetzen.' },
    { titel: 'KI Tool Kompass', anker: 'ki-tool-kompass', teil: { x: 42, y: 90, zoom: 3.4 },
      kurz: 'Bewertung und Auswahl passender KI-Werkzeuge nach Nutzen, Kosten, Datenschutz und Integrationsfähigkeit.',
      ergebnis: 'Eine fundierte Werkzeugentscheidung, die zu Ihren Prozessen, Ihrem Budget und Ihrer Datenschutzstrategie passt.' },
  ],
  cta: { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true },
};

/* ---------- L8 seit 02.12.2026: Leistungsstrecke (Querlauf mit Route und Schaubildern) ----------
   Frank 02.12.2026: „ins Seitwärtsscrollen umändern, ausschmücken und visualisieren, das sind meine Kernkompetenzen“.
   Reihenfolge nach Projektlogik (Hauptspur) plus begleitende Spur. Karten-Texte bleiben die aus LEISTUNGEN.karten;
   neu sind nur Phasenwort, Spur und Schaubild. Phasenwörter, Kopf- und Spurtexte von Frank am
   02.12.2026 freigegeben („ja go“). „schaubild“ = Schlüssel in src/funnel/leistungs-schaubilder.js. */
const karte = (anker) => LEISTUNGEN.karten.find((k) => k.anker === anker);
export const STRECKE = {
  label: 'Leistungen',
  hinweis: 'Die Strecke eines KI-Vorhabens',
  haupt: [
    { ...karte('ki-potenzialanalyse'), phase: 'Verstehen', schaubild: 'potenzial' },
    { ...karte('ki-architektur'), phase: 'Planen', schaubild: 'architektur' },
    { ...karte('controlled-pilot'), phase: 'Erproben', schaubild: 'pilot' },
    { ...karte('ki-automatisierung'), phase: 'Umsetzen', schaubild: 'automatisierung' },
    { ...karte('agentic-engineering'), phase: 'Entwickeln', schaubild: 'agentic' },
  ],
  begleit: {
    titel: 'Begleitet das ganze Vorhaben',
    linie: 'Begleitend: Governance · Schulung · Tool-Kompass',
    karten: [
      { ...karte('ki-governance-und-sicherheit'), phase: 'Absichern', schaubild: 'governance' },
      { ...karte('ki-schulung-und-befaehigung'), phase: 'Befähigen', schaubild: 'schulung' },
      { ...karte('ki-tool-kompass'), phase: 'Auswählen', schaubild: 'kompass' },
    ],
  },
  // Schluss der Strecke: Satz von Frank (15.11.2026), Knopf und Link wie bisher unter den Karten
  schluss: 'Sprechen wir über Ihren nächsten KI-Schritt.',
};

/* ---------- L10: Store-Platz mit dem Reifegrad-Check (Frank, 14.11.2026) ---------- */
// Fragen, Regeln und Texte wörtlich aus ki-im-unternehmen.js (dort aus ReifegradCheck.tsx). Hier wird nur zugeordnet.
const RC = REIFEGRAD.check;
// Bedienhinweis am gesperrten Weiter-Pfeil (Frank, 14.11.2026). Kein Inhalt der Live-Seite.
export const CHECK_HINWEIS = 'Erst eine Antwort wählen';
export const CHECK = {
  ariaLabel: REIFEGRAD.kicker,
  fragen: RC.dimensionen.map((d) => ({ key: d.key, titel: d.title, etikett: d.quer ? RC.texte.querEtikett : '', antworten: d.levels })),
  // Auswertung ist reifegradAuswerten() der Inhalts-Datei; hier nur die Zuordnung zu den Feldern des Bausteins
  auswerten(werte) {
    const e = reifegradAuswerten(werte);
    return {
      kopf: RC.texte.ergebnisKopf(e.avg), stufe: e.stufe.n, name: e.stufe.name,
      hinweis: e.gekappt ? RC.texte.gekappt(e.vorlaeufig, e.finale) : '',
      label: RC.texte.schrittLabel, text: e.stufe.schritt, roh: e,
    };
  },
  stufeWort: 'Stufe',                                   // aus „Stufe 2: Aufbau“
  texte: {
    zaehler: (i) => RC.texte.zaehler(i),
    offen: (n) => RC.texte.offen(n),
    ergebnis: 'Ihre Stufe',                            // aus „Ihre Stufe · Durchschnitt …“ (vorher „Einstiegsstufe“)
    neu: RC.texte.neu,
  },
  ctas: [
    { ...RC.texte.cta, art: 'accent' },
    // erster Satz des Beruhigungssatzes gehört an den Calendly-Knopf
    { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true, art: 'linie', klein: '30 Minuten per Video, kostenlos und unverbindlich.' },
  ],
  fussnote: RC.texte.fussnote,
};

export const STORE = {
  id: REIFEGRAD.id,
  label: REIFEGRAD.kicker,
  titel: REIFEGRAD.titel,
  text: REIFEGRAD.intro,
  // Die zwei Downloads von /ki-im-unternehmen als Teaser. Die Formulare mit Einwilligung folgen in Welle 2.
  teaser: [
    { kicker: 'Checkliste zum Herunterladen', titel: 'Die ausführliche Checkliste für Ihre Leitungsrunde',
      text: 'Fünfzehn Fragen in fünf Feldern mit Auswertung, dazu eine Tabelle, mit der Sie jedes KI-Vorhaben einer Risikoklasse nach EU AI Act zuordnen. Vier Seiten als PDF zum Ausdrucken.',
      knopf: 'Checkliste herunterladen', href: '/ki-im-unternehmen#reifegrad' },
    { kicker: 'Zum Herunterladen', titel: 'Die KI-Architektur als Grafik für Ihre Unterlagen',
      text: 'Eine Blaupause für Ihr eigenes Vorhaben: alle sieben Schichten mit Bausteinen, Datenfluss und Erläuterungen in einem Bild, verlustfrei skalierbar (SVG) für Präsentationen und Strategiepapiere.',
      knopf: 'Grafik herunterladen', href: '/ki-im-unternehmen#architektur' },
  ],
};

/* ---------- L11: wer dahintersteht ---------- */
export const VERTRAUEN = {
  titel: 'Hinter NeuralNautic stehen geprüfte Kompetenz in Strategie und Umsetzung und ein Netzwerk für größere Vorhaben.',
  text: 'Frank Schütt ist AI Strategy & Application Expert, geprüft bei der TÜV SÜD Akademie, und KI Applikations- und Strategieexperte (Neurawork). Für Vorhaben, die mehr Hände brauchen, arbeiten wir im Netzwerk von for42.ai.',
  link: { text: 'Über mich und die Zertifikate →', href: '/ueber-mich' },
  partnerLabel: 'Partner & Netzwerk',
  // Namen, Ziele und Darstellung wie PartnerBand.tsx (spring.gate und Karlson auf weißer Fläche)
  partner: [
    { name: 'FOR42.ai', href: 'https://for42.ai', logo: '/brand/partner/for42-wordmark.svg', w: 169, h: 32 },
    { name: 'spring.gate', href: 'https://funnel.springgate-ai.de', logo: '/brand/partner/springgate-logo.png', w: 140, h: 40 },
    { name: 'Karlson – One-Man-Band', href: 'https://karlson-solo-orchester.de', logo: '/brand/partner/karlson-logo.png', w: 56, h: 56 },
  ],
};

/* ---------- L12: Kanäle und Abschluss ---------- */
// Kartenfächer (Frank 17.11.2026): nur Brustbilder, symmetrisch, die Seitenansichten blicken zur Mitte (Dateinamen
// wörtlich: „rechts“ blickt nach rechts). Von links: Helm rechts, Frank rechts, Frank frontal, Frank links, Helm links.
// Vorher: Roboter Ganzkörper, Helm, Frank frontal, Frank Seitenansicht, Frank Ganzkörper (Ganzkörper ohne Link).
// Facebook und Instagram: Halter ohne Link, bis die Adresse in site.js steht.
const sozialKarte = (text, href) => (href ? { text, href } : { text, deko: true });
export const KANAELE = {
  karten: [
    { ...faecherBild('exoRechts'), ...sozialKarte('TikTok', SITE.tiktok) },
    { ...faecherBild('fotoRechts'), ...sozialKarte('Facebook', SITE.facebook) },
    { ...faecherBild('fotoFrontal'), text: 'LinkedIn Frank', href: SITE.linkedinFrank },
    { ...faecherBild('fotoLinks'), ...sozialKarte('Instagram', SITE.instagram) },
    { ...faecherBild('exoLinks'), text: 'X @FSchuettNN', href: SITE.x },
  ],
  hinweis: KI,
  links: [
    { text: 'LinkedIn Frank', href: SITE.linkedinFrank },
    { text: 'X @FSchuettNN', href: SITE.x },
    ...SOZIAL_NEU.map(([text, href]) => ({ text, href })),
  ],
};

export const ABSCHLUSS = {
  logo: { src: '/brand/nn-monogramm.png', w: 805, h: 821 },
  // Neu (Frank, 15.11.2026): das alte klang „abgehoben und herablassend“, und „ersten“ passt nicht für alle, die schon
  // Schritte getan haben. Bisher: „Bereit für den ersten sinnvollen KI-Schritt?“ / „Wir prüfen gemeinsam, wo KI in Ihrem
  // Unternehmen messbar Wert schafft.“
  titel: 'Sprechen wir über Ihren nächsten KI-Schritt.',
  text: 'Ob Sie gerade anfangen oder schon Werkzeuge im Einsatz haben: Wir klären gemeinsam, wo KI bei Ihnen Arbeit abnimmt und was sich als Nächstes lohnt.',
  cta: { text: 'KI-Potenzialcheck buchen', href: SITE.kiCheck, extern: true },
  beruhigung: BERUHIGUNG,
};
