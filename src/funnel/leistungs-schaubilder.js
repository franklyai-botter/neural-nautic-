// Seit 02.12.2026: Schaubilder der Leistungsstrecke. Jedes Schaubild zeigt das Ergebnis der Leistung, nicht ein
// Symbol. schaubild(key) liefert { html, spielen(), fertig() }: spielen() laeuft einmal, wenn die Station erreicht ist;
// fertig() setzt sofort den Endzustand (Reduced Motion). Nur SVG und die vorhandenen Schicht-Kacheln, keine neuen Bilder.
// Welle 1 (Sichtpruefung Frank 02.12.): potenzial, architektur, pilot. Welle 2 (02.12.): automatisierung, agentic,
// governance, schulung, kompass.
import { gsap } from '@kern/motion.js';

/* ---------- 1 Potenzialanalyse: Ideen sortieren sich nach Nutzen und Aufwand, der Fahrplan verbindet die besten ---------- */
// Matrix 40..380 x 20..200; links oben (hoher Nutzen, wenig Aufwand) = zuerst. Endlagen fest, Start als Wolke in der Mitte.
const PUNKTE = [
  { x: 82, y: 58, gut: 1 }, { x: 126, y: 86, gut: 2 }, { x: 168, y: 46, gut: 3 },
  { x: 252, y: 62 }, { x: 334, y: 44 }, { x: 304, y: 94 }, { x: 96, y: 150 }, { x: 156, y: 176 },
  { x: 262, y: 146 }, { x: 344, y: 168 }, { x: 196, y: 136 }, { x: 64, y: 186 },
];
function potenzial() {
  const html = `
  <svg class="nn-sb nn-sb--potenzial" viewBox="0 0 400 232" role="img" aria-label="Ideen werden nach Nutzen und Aufwand sortiert; die drei mit hohem Nutzen und wenig Aufwand verbindet der Fahrplan.">
    <rect class="nn-sb__feld" x="40" y="20" width="170" height="90" />
    <text class="nn-sb__klein nn-sb__akzent" x="48" y="104">zuerst</text>
    <line class="nn-sb__achse" x1="40" y1="200" x2="384" y2="200" />
    <line class="nn-sb__achse" x1="40" y1="200" x2="40" y2="14" />
    <line class="nn-sb__teil" x1="210" y1="20" x2="210" y2="200" />
    <line class="nn-sb__teil" x1="40" y1="110" x2="380" y2="110" />
    <text class="nn-sb__klein" x="380" y="220" text-anchor="end">Aufwand →</text>
    <text class="nn-sb__klein" x="0" y="0" transform="translate(24 24) rotate(-90)" text-anchor="end">Nutzen →</text>
    <path class="nn-sb__fahrplan" d="M82 58 L126 86 L168 46 L236 28" />
    <g class="nn-sb__punkte">${PUNKTE.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="7" data-gut="${p.gut || ''}" />`).join('')}</g>
    <g class="nn-sb__ziffern">${PUNKTE.filter((p) => p.gut).map((p) => `<text x="${p.x}" y="${p.y - 13}" text-anchor="middle">${p.gut}</text>`).join('')}</g>
    <text class="nn-sb__klein nn-sb__akzent nn-sb__fahrplan-text" x="242" y="32">Fahrplan</text>
  </svg>`;
  return {
    html,
    spielen(w) {
      const punkte = [...w.querySelectorAll('.nn-sb__punkte circle')];
      const pfad = w.querySelector('.nn-sb__fahrplan');
      const len = pfad.getTotalLength();
      gsap.set(pfad, { strokeDasharray: len, strokeDashoffset: len });
      gsap.set(w.querySelectorAll('.nn-sb__ziffern text, .nn-sb__fahrplan-text'), { opacity: 0 });
      // Wolke in der Mitte: jeder Punkt startet um (210, 110) gestreut
      punkte.forEach((c, i) => gsap.set(c, { x: 210 - Number(c.getAttribute('cx')) + ((i * 37) % 60) - 30, y: 110 - Number(c.getAttribute('cy')) + ((i * 23) % 44) - 22, opacity: 0 }));
      const tl = gsap.timeline();
      tl.to(punkte, { opacity: 1, duration: 0.35, stagger: 0.03 })
        .to(punkte, { x: 0, y: 0, duration: 1.1, ease: 'expo.inOut', stagger: 0.05 }, 0.3)
        .add(() => w.classList.add('is-sortiert'), 1.2)
        .to(w.querySelectorAll('.nn-sb__ziffern text'), { opacity: 1, duration: 0.4, stagger: 0.12 }, 1.5)
        .to(pfad, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 1.7)
        .to(w.querySelector('.nn-sb__fahrplan-text'), { opacity: 1, duration: 0.5 }, 2.5);
      return tl;
    },
    fertig(w) { w.classList.add('is-sortiert'); },
  };
}

/* ---------- 2 Architektur: die sieben Schicht-Platinen setzen sich zum Turm zusammen (Bildsprache der Startseite) ---------- */
const SCHICHT = { 1: 'infrastruktur', 2: 'daten', 3: 'modelle', 4: 'orchestrierung', 5: 'anwendungen', 6: 'datenschutz', 7: 'governance' };
function architektur() {
  const html = `
  <div class="nn-sb nn-sb--architektur">
    <p class="sr-only">Die sieben Schichten der KI-Architektur setzen sich von Infrastruktur bis Governance zu einem Turm zusammen.</p>
    ${[1, 2, 3, 4, 5, 6, 7].map((n) => `<img style="--i:${n - 1}" src="/medien/schichten/schicht-${n}-${SCHICHT[n]}-200.webp" srcset="/medien/schichten/schicht-${n}-${SCHICHT[n]}-200.webp 200w, /medien/schichten/schicht-${n}-${SCHICHT[n]}-360.webp 360w" sizes="160px" width="200" height="179" alt="" loading="lazy" decoding="async" />`).join('')}
    <p class="nn-sb__legende" aria-hidden="true"><b>07</b> Governance</p>
    <p class="nn-sb__legende nn-sb__legende--unten" aria-hidden="true"><b>01</b> Infrastruktur</p>
    <span class="bs-ki">KI-generiert</span>
  </div>`;
  return {
    html,
    spielen(w) {
      const bilder = [...w.querySelectorAll('img')];
      const tl = gsap.timeline();
      tl.fromTo(bilder, { y: -46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.in', stagger: 0.22 })
        .fromTo(w.querySelectorAll('.nn-sb__legende'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.15 }, '-=0.1');
      return tl;
    },
    fertig() {},
  };
}

/* ---------- 3 Controlled Pilot: Messwerte steigen ueber den Zielwert, der Zeiger rastet bei „skalieren“ ein ---------- */
const BALKEN = [34, 46, 58, 79, 92, 108];   // Hoehe in Einheiten, Zielwert = 72
const ZIEL = 72;
// Halbkreis um (306, 176), r = 72; Winkel t von links (0) ueber oben (90) nach rechts (180)
const MX = 306, MY = 176, R = 72;
const pkt = (t, r = R) => [MX - r * Math.cos((t * Math.PI) / 180), MY - r * Math.sin((t * Math.PI) / 180)].map((v) => v.toFixed(1));
const bogen = (a, b) => { const [x1, y1] = pkt(a); const [x2, y2] = pkt(b); return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`; };
function pilot() {
  const html = `
  <svg class="nn-sb nn-sb--pilot" viewBox="0 0 400 232" role="img" aria-label="Messwerte aus sechs Pilotwochen steigen über den Zielwert; der Zeiger der Entscheidung rastet bei skalieren ein.">
    <line class="nn-sb__achse" x1="24" y1="196" x2="206" y2="196" />
    <g class="nn-sb__balken">${BALKEN.map((h, i) => `<rect x="${32 + i * 29}" y="${196 - h}" width="18" height="${h}" rx="2" data-ueber="${h > ZIEL ? 1 : ''}" />`).join('')}</g>
    <line class="nn-sb__ziel" x1="24" y1="${196 - ZIEL}" x2="206" y2="${196 - ZIEL}" />
    <text class="nn-sb__klein nn-sb__akzent" x="24" y="${196 - ZIEL - 8}">Zielwert</text>
    ${BALKEN.map((_, i) => `<text class="nn-sb__klein" x="${41 + i * 29}" y="214" text-anchor="middle">W${i + 1}</text>`).join('')}
    <path class="nn-sb__seg nn-sb__seg--stopp" d="${bogen(2, 58)}" />
    <path class="nn-sb__seg nn-sb__seg--anpassen" d="${bogen(62, 118)}" />
    <path class="nn-sb__seg nn-sb__seg--skalieren" d="${bogen(122, 178)}" />
    <text class="nn-sb__klein" x="${MX - R - 6}" y="${MY + 20}">stoppen</text>
    <text class="nn-sb__klein" x="${MX}" y="${MY - R - 16}" text-anchor="middle">anpassen</text>
    <text class="nn-sb__klein nn-sb__skal" x="${MX + R + 6}" y="${MY + 20}" text-anchor="end">skalieren</text>
    <g class="nn-sb__zeiger"><line x1="${MX}" y1="${MY}" x2="${MX - R + 12}" y2="${MY}" /><circle cx="${MX}" cy="${MY}" r="6" /></g>
  </svg>`;
  return {
    html,
    spielen(w) {
      const balken = [...w.querySelectorAll('.nn-sb__balken rect')];
      const zeiger = w.querySelector('.nn-sb__zeiger');
      gsap.set(balken, { scaleY: 0, transformOrigin: '50% 100%' });
      gsap.set(zeiger, { rotation: 0, svgOrigin: `${MX} ${MY}` });
      const tl = gsap.timeline();
      tl.to(balken, { scaleY: 1, duration: 0.6, ease: 'power3.out', stagger: 0.16 })
        .add(() => w.classList.add('is-gemessen'), 0.9)
        // Zeiger folgt den Messwerten: erst „anpassen“, dann ueber das Ziel hinaus und Einrasten bei „skalieren“
        .to(zeiger, { rotation: 92, duration: 0.7, ease: 'power2.inOut' }, 0.3)
        .to(zeiger, { rotation: 162, duration: 0.6, ease: 'power2.out' }, 1.15)
        .to(zeiger, { rotation: 150, duration: 0.9, ease: 'elastic.out(1, 0.45)' }, 1.75)
        .add(() => w.classList.add('is-entschieden'), 1.9);
      return tl;
    },
    fertig(w) {
      gsap.set(w.querySelector('.nn-sb__zeiger'), { rotation: 150, svgOrigin: `${MX} ${MY}` });
      w.classList.add('is-gemessen', 'is-entschieden');
    },
  };
}

/* ---------- 4 Automatisierung: Vorgaenge laufen durch den Ablauf, an jeder Station uebernimmt ein Schritt ---------- */
const STATIONEN = [{ x: 52, t: 'Eingang' }, { x: 152, t: 'KI-Schritt' }, { x: 252, t: 'Mensch prüft' }, { x: 352, t: 'System' }];
function automatisierung() {
  const html = `
  <svg class="nn-sb nn-sb--auto" viewBox="0 0 400 232" role="img" aria-label="Vorgänge laufen automatisch vom Eingang über einen KI-Schritt und die Prüfung durch einen Menschen ins System.">
    <line class="nn-sb__bahn" x1="52" y1="100" x2="352" y2="100" />
    ${STATIONEN.map((s, i) => `<g class="nn-sb__stat" data-i="${i}"><rect x="${s.x - 34}" y="78" width="68" height="44" rx="9" /><text class="nn-sb__klein" x="${s.x}" y="146" text-anchor="middle">${s.t}</text></g>`).join('')}
    <g class="nn-sb__symbole">
      <path d="M38 92 h28 v18 h-28 z M38 92 l14 10 l14 -10" />
      <circle cx="152" cy="100" r="9" /><path d="M146 100 h12 M152 94 v12" />
      <circle cx="252" cy="95" r="5" /><path d="M243 111 q9 -10 18 0" />
      <path d="M340 90 h24 v20 h-24 z M340 97 h24 M340 104 h24" />
    </g>
    <g class="nn-sb__pakete">${[0, 1, 2].map(() => '<rect x="-6" y="94" width="12" height="12" rx="3" />').join('')}</g>
    <text class="nn-sb__klein" x="52" y="196">Vorgänge heute</text>
    <text class="nn-sb__zahl" x="352" y="198" text-anchor="end">0</text>
  </svg>`;
  return {
    html,
    spielen(w) {
      const stat = [...w.querySelectorAll('.nn-sb__stat')];
      const pakete = [...w.querySelectorAll('.nn-sb__pakete rect')];
      const zahl = w.querySelector('.nn-sb__zahl');
      const puls = (i) => { stat[i].classList.remove('is-puls'); void stat[i].getBBox(); stat[i].classList.add('is-puls'); };
      gsap.fromTo(stat, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'expo.out' });
      const zaehler = { n: 0 };
      gsap.to(zaehler, { n: 128, duration: 3.2, delay: 0.8, ease: 'power1.inOut', onUpdate: () => { zahl.textContent = Math.round(zaehler.n); } });
      // jedes Paket: von Station zu Station, dort kurz halten (Station leuchtet), dann ausblenden; Endlosschleife
      pakete.forEach((pk, k) => {
        const tl = gsap.timeline({ repeat: -1, delay: 0.9 + k * 1.05, repeatDelay: 0.35 });
        tl.set(pk, { x: STATIONEN[0].x, opacity: 0 }).to(pk, { opacity: 1, duration: 0.2 }).call(puls, [0]);
        STATIONEN.slice(1).forEach((s, i) => { tl.to(pk, { x: s.x, duration: 0.55, ease: 'power1.inOut' }).call(puls, [i + 1]).to({}, { duration: 0.18 }); });
        tl.to(pk, { opacity: 0, duration: 0.25 });
      });
    },
    fertig(w) { w.querySelector('.nn-sb__zahl').textContent = '128'; },
  };
}

/* ---------- 5 Agentic Engineering: Agenten setzen Bausteine zusammen, Tests laufen, ein roter wird gruen ---------- */
const AGENTEN = [62, 116, 170];
const TESTS = ['Eingaben', 'Rechte', 'Schnittstelle', 'Last', 'Abnahme'];
function agentic() {
  const bloecke = [];
  for (let r = 0; r < 3; r++) for (let s = 0; s < 3; s++) bloecke.push({ x: 128 + s * 42, y: 66 + r * 42, a: (r + s) % 3 });
  const html = `
  <svg class="nn-sb nn-sb--agentic" viewBox="0 0 400 232" role="img" aria-label="Drei KI-Agenten setzen Bausteine zu einer Anwendung zusammen; fünf Tests laufen, ein fehlgeschlagener wird behoben, am Ende sind alle bestanden.">
    ${AGENTEN.map((y, i) => `<g class="nn-sb__agent"><circle cx="40" cy="${y}" r="15" /><rect x="32" y="${y - 5}" width="16" height="9" rx="3" /><circle class="nn-sb__auge" cx="36.5" cy="${y - 0.5}" r="1.6" /><circle class="nn-sb__auge" cx="43.5" cy="${y - 0.5}" r="1.6" /><text class="nn-sb__klein" x="40" y="${y + 28}" text-anchor="middle">Agent ${i + 1}</text></g>`).join('')}
    <rect class="nn-sb__rahmen" x="120" y="58" width="134" height="134" rx="10" />
    <text class="nn-sb__klein" x="120" y="48">Anwendung</text>
    <g class="nn-sb__bloecke">${bloecke.map((b) => `<rect x="${b.x}" y="${b.y}" width="34" height="34" rx="5" data-a="${b.a}" />`).join('')}</g>
    <text class="nn-sb__klein" x="282" y="48">Tests</text>
    <g class="nn-sb__tests">${TESTS.map((n, i) => `<g data-i="${i}"><text class="nn-sb__haken" x="282" y="${80 + i * 26}">·</text><text class="nn-sb__klein" x="298" y="${80 + i * 26}">${n}</text></g>`).join('')}</g>
  </svg>`;
  return {
    html,
    spielen(w) {
      const bl = [...w.querySelectorAll('.nn-sb__bloecke rect')];
      const tests = [...w.querySelectorAll('.nn-sb__tests g')];
      const haken = (i, z, kl) => { tests[i].querySelector('.nn-sb__haken').textContent = z; tests[i].setAttribute('class', kl); };
      const tl = gsap.timeline();
      bl.forEach((b, i) => {
        const ay = AGENTEN[Number(b.dataset.a)];
        tl.fromTo(b, { x: 40 - Number(b.getAttribute('x')) - 17, y: ay - Number(b.getAttribute('y')) - 17, opacity: 0, scale: 0.4, transformOrigin: '50% 50%' },
          { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' }, 0.15 + i * 0.16);
      });
      [0, 1, 2, 3, 4].forEach((i) => tl.call(haken, [i, i === 2 ? '✗' : '✓', i === 2 ? 'is-rot' : 'is-gruen'], 1.9 + i * 0.28));
      // Test 3 schlaegt fehl: ein Agent baut den Baustein neu, danach bestanden
      tl.to(bl[5], { opacity: 0.25, duration: 0.25 }, 3.4).to(bl[5], { opacity: 1, duration: 0.35 }, 3.8)
        .call(haken, [2, '✓', 'is-gruen'], 4.2).add(() => w.classList.add('is-fertig'), 4.3);
      return tl;
    },
    fertig(w) {
      w.querySelectorAll('.nn-sb__tests g').forEach((g) => { g.querySelector('.nn-sb__haken').textContent = '✓'; g.setAttribute('class', 'is-gruen'); });
      w.classList.add('is-fertig');
    },
  };
}

/* ---------- 6 Governance: Regeln haken sich ab, das Schild schliesst sich ---------- */
const REGELN = ['Rollen festgelegt', 'Freigaben geregelt', 'Protokoll aktiv', 'AI-Act-Einstufung'];
const SCHILD = 'M110 26 L172 48 V112 C172 156 144 186 110 204 C76 186 48 156 48 112 V48 Z';
function governance() {
  const html = `
  <svg class="nn-sb nn-sb--gov" viewBox="0 0 400 232" role="img" aria-label="Vier Regeln werden abgehakt: Rollen, Freigaben, Protokoll und Einstufung nach EU AI Act; dabei schließt sich das Schild.">
    <path class="nn-sb__schild-grund" d="${SCHILD}" />
    <path class="nn-sb__schild" d="${SCHILD}" />
    <g class="nn-sb__schloss"><rect x="94" y="104" width="32" height="26" rx="4" /><path d="M100 104 v-9 a10 10 0 0 1 20 0 v9" /><circle cx="110" cy="116" r="3" /></g>
    ${REGELN.map((r, i) => `<g class="nn-sb__regel" data-i="${i}"><rect x="214" y="${50 + i * 38}" width="18" height="18" rx="4" /><path d="M218 ${59 + i * 38} l4 4 l7 -8" /><text x="242" y="${64 + i * 38}">${r}</text></g>`).join('')}
  </svg>`;
  return {
    html,
    spielen(w) {
      const schild = w.querySelector('.nn-sb__schild');
      const len = schild.getTotalLength();
      const regeln = [...w.querySelectorAll('.nn-sb__regel')];
      gsap.set(schild, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline();
      tl.fromTo(regeln, { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.1, ease: 'expo.out' }, 0);
      regeln.forEach((r, i) => {
        tl.add(() => r.classList.add('is-an'), 0.8 + i * 0.45)
          .to(schild, { strokeDashoffset: len * (1 - (i + 1) / regeln.length), duration: 0.45, ease: 'power2.inOut' }, 0.8 + i * 0.45);
      });
      tl.add(() => w.classList.add('is-zu'), 0.8 + regeln.length * 0.45);
      return tl;
    },
    fertig(w) { w.querySelectorAll('.nn-sb__regel').forEach((r) => r.classList.add('is-an')); w.classList.add('is-zu'); },
  };
}

/* ---------- 7 Schulung: vom Multiplikator aus leuchtet das Team nacheinander auf ---------- */
function schulung() {
  const personen = [];
  for (let r = 0; r < 3; r++) for (let s = 0; s < 6; s++) personen.push({ x: 62 + s * 48 + (r % 2) * 12, y: 58 + r * 54 });
  const mitte = 8;   // Multiplikator, von hier breitet es sich aus
  const d = (p) => Math.hypot(p.x - personen[mitte].x, p.y - personen[mitte].y);
  const reihenfolge = personen.map((p, i) => [d(p), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const html = `
  <svg class="nn-sb nn-sb--schulung" viewBox="0 0 400 232" role="img" aria-label="Ein Team aus achtzehn Personen; vom Multiplikator in der Mitte aus werden alle nacheinander befähigt.">
    <g class="nn-sb__team">${personen.map((p, i) => `<g data-i="${i}"${i === mitte ? ' class="is-multi"' : ''}><circle cx="${p.x}" cy="${p.y - 10}" r="7" /><path d="M${p.x - 12} ${p.y + 16} q12 -22 24 0 z" /></g>`).join('')}</g>
    <text class="nn-sb__klein" x="40" y="222">Befähigt</text>
    <text class="nn-sb__zahl" x="372" y="224" text-anchor="end">0 / ${personen.length}</text>
  </svg>`;
  return {
    html,
    spielen(w) {
      const g = [...w.querySelectorAll('.nn-sb__team g')];
      const zahl = w.querySelector('.nn-sb__zahl');
      const tl = gsap.timeline();
      reihenfolge.forEach((i, k) => tl.add(() => { g[i].classList.add('is-an'); zahl.textContent = `${k + 1} / ${g.length}`; }, 0.4 + (k === 0 ? 0 : 0.5 + k * 0.13)));
      return tl;
    },
    fertig(w) {
      const g = w.querySelectorAll('.nn-sb__team g');
      g.forEach((x) => x.classList.add('is-an'));
      w.querySelector('.nn-sb__zahl').textContent = `${g.length} / ${g.length}`;
    },
  };
}

/* ---------- 8 Tool-Kompass: die Nadel prueft die Werkzeuge der Reihe nach und bleibt beim passenden ---------- */
// Logos aus public/medien/ki-logos (LobeHub, MIT; Marken der Inhaber, siehe LIZENZ.txt). Welches am Ende gewaehlt wird,
// ist Darstellung; Mistral von Frank am 02.12.2026 mit der Strecke freigegeben.
const WERKZEUGE = ['claude-color', 'openai', 'gemini-color', 'mistral-color', 'microsoft-color', 'meta-color'];
const GEWAEHLT = 3;
const KX = 200, KY = 118, KR = 86;
function kompass() {
  const pos = WERKZEUGE.map((_, i) => { const a = ((i * 60 - 90) * Math.PI) / 180; return [KX + KR * Math.cos(a), KY + KR * Math.sin(a)]; });
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 * Math.PI) / 180; const r1 = i % 6 ? 57 : 51;
    return `<line x1="${(KX + r1 * Math.cos(a)).toFixed(1)}" y1="${(KY + r1 * Math.sin(a)).toFixed(1)}" x2="${(KX + 62 * Math.cos(a)).toFixed(1)}" y2="${(KY + 62 * Math.sin(a)).toFixed(1)}" />`;
  }).join('');
  const [wx, wy] = pos[GEWAEHLT];
  const html = `
  <svg class="nn-sb nn-sb--kompass" viewBox="0 0 400 232" role="img" aria-label="Eine Kompassnadel prüft sechs KI-Werkzeuge der Reihe nach und bleibt bei dem, das zu Prozessen, Budget und Datenschutz passt.">
    <circle class="nn-sb__ring" cx="${KX}" cy="${KY}" r="62" />
    <g class="nn-sb__ticks">${ticks}</g>
    ${pos.map(([x, y], i) => `<g class="nn-sb__tool" data-i="${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="18" /><image href="/medien/ki-logos/${WERKZEUGE[i]}.svg" x="${(x - 11).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="22" height="22" /></g>`).join('')}
    <g class="nn-sb__nadel"><path d="M${KX} ${KY - 50} L${KX + 8} ${KY} L${KX} ${KY + 10} L${KX - 8} ${KY} Z" /><path class="nn-sb__nadel-spitze" d="M${KX} ${KY - 50} L${KX + 8} ${KY} L${KX - 8} ${KY} Z" /><circle cx="${KX}" cy="${KY}" r="4" /></g>
    <text class="nn-sb__klein nn-sb__wahl" x="${(wx + 26).toFixed(1)}" y="${(wy + 4).toFixed(1)}">passt</text>
  </svg>`;
  return {
    html,
    spielen(w) {
      const nadel = w.querySelector('.nn-sb__nadel');
      const tools = [...w.querySelectorAll('.nn-sb__tool')];
      gsap.set(nadel, { rotation: -40, svgOrigin: `${KX} ${KY}` });
      const tl = gsap.timeline();
      tl.fromTo(tools, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.08, ease: 'back.out(2)' }, 0);
      // der Reihe nach pruefen, dann zum passenden
      [0, 1, 2, 4, 5].forEach((i, k) => {
        tl.to(nadel, { rotation: i * 60, duration: 0.42, ease: 'power2.inOut' }, 0.7 + k * 0.5)
          .add(() => { tools.forEach((t) => t.classList.remove('is-pruef')); tools[i].classList.add('is-pruef'); }, 0.7 + k * 0.5 + 0.38);
      });
      tl.to(nadel, { rotation: GEWAEHLT * 60 + 360, duration: 1.1, ease: 'elastic.out(1, 0.5)' }, 3.4)
        .add(() => { tools.forEach((t) => t.classList.remove('is-pruef')); tools[GEWAEHLT].classList.add('is-wahl'); w.classList.add('is-entschieden'); }, 3.8);
      return tl;
    },
    fertig(w) {
      gsap.set(w.querySelector('.nn-sb__nadel'), { rotation: GEWAEHLT * 60, svgOrigin: `${KX} ${KY}` });
      w.querySelectorAll('.nn-sb__tool')[GEWAEHLT].classList.add('is-wahl');
      w.classList.add('is-entschieden');
    },
  };
}

const FABRIK = { potenzial, architektur, pilot, automatisierung, agentic, governance, schulung, kompass };
const leer = () => ({ html: '<div class="nn-sb"></div>', spielen() { return null; }, fertig() {} });
export function schaubild(key) { return (FABRIK[key] || leer)(); }
