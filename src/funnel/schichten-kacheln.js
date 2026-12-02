// Seit 02.12.2026 (Frank, Entwurf nn-schichten-entwurf vom 28.11.): die sieben Schicht-Kacheln (Platinen-Optik) auf der Startseite.
// 1) turm(): ersetzt das Schiffsbild beim Feld „Schiff · KI-Architektur“ der Quer-Galerie. Die Kacheln setzen sich
//    von unten nach oben aufeinander wie Geschosse; jede senkt sich auf die vorige, beim Aufsetzen ein Schatten auf der
//    unteren Kachel und eine kurze Lichtkante, daneben die Beschriftung. Einmal beim Hineinscrollen (~4 s), danach steht
//    der Turm ruhig. Reduced Motion: fertiger Turm sofort.
// 2) kachelnAnZiffern(): setzt in jedes Nummernfeld der sieben Schichten die passende Kachel neben die Chrom-Ziffer,
//    eingeblendet, sobald das Feld im Bild ist. Anordnung der Felder bleibt unveraendert.
// Bilder: public/medien/schichten/, freigestellt aus NeuralNautic-A-Silber-Keramik.png
// (nn-schichten-entwurf/werkzeuge/kacheln_freistellen_hell.py).
// Geladen wird erst, wenn die Galerie naeher als eine Bildschirmhoehe ist (unterhalb des Hero, kein Einfluss auf LCP).
import { gsap, reduced } from '@kern/motion.js';
import { esc } from '@kern/bausteine/hilfen.js';
import './schichten-kacheln.css';

// Schicht-Nummer -> Dateiname (Reihenfolge und Namen wie SCHICHTEN.schichten in src/inhalt/start.js)
const DATEI = { 1: 'infrastruktur', 2: 'daten', 3: 'modelle', 4: 'orchestrierung', 5: 'anwendungen', 6: 'datenschutz', 7: 'governance' };
// Breite/Hoehe der freigestellten Kacheln (fuer width/height gegen Layoutspruenge)
// Silber-Keramik (Franks Wahl 02.12.2026); Titan-Cyan und Bronze liegen in nn-schichten-entwurf/kacheln-titan, kacheln/
const MASS = { 1: [352, 315], 2: [357, 316], 3: [356, 315], 4: [357, 315], 5: [386, 338], 6: [388, 338], 7: [390, 338] };
const quelle = (nr) => `/medien/schichten/schicht-${nr}-${DATEI[nr]}`;
const srcset = (nr) => `${quelle(nr)}-200.webp 200w, ${quelle(nr)}-360.webp 360w`;

// Bilder erst setzen, wenn der Abschnitt naeher als eine Bildschirmhoehe ist
function nahLaden(abschnitt, bilder) {
  const laden = () => bilder.forEach((im) => { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute('data-srcset'); } });
  if (!('IntersectionObserver' in window)) return laden();
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); laden(); } }, { rootMargin: '100% 0px 100% 0px' }).observe(abschnitt);
}
const geladen = (bilder) => Promise.all(bilder.map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => {}))));

/**
 * Turm in eine Buehne der Quer-Galerie haengen.
 * @param {HTMLElement} buehne    .bs-quer__buehne (aus feldBuehne)
 * @param {Array} schichten       SCHICHTEN.schichten: [nr, titel, text], oben (7) nach unten (1)
 * @param {HTMLElement} abschnitt Galerie-Abschnitt (fuer das Nachladen)
 */
export function turm(buehne, schichten, abschnitt) {
  const unten = [...schichten].sort((a, b) => Number(a[0]) - Number(b[0]));   // 1 … 7, von unten nach oben
  const feld = buehne.closest('.bs-quer__feld');
  feld?.classList.add('nn-turm-feld');
  const wurzel = document.createElement('div');
  wurzel.className = 'nn-turm';
  wurzel.style.setProperty('--n', unten.length);
  wurzel.innerHTML = `
    <ol class="sr-only" aria-label="KI-Architektur in sieben Schichten, von unten nach oben">
      ${unten.map(([nr, titel]) => `<li>Schicht ${esc(nr)}: ${esc(titel)}</li>`).join('')}
    </ol>
    <div class="nn-turm__bau" aria-hidden="true">
      <span class="nn-turm__boden"></span>
      ${unten.map(([nr, titel], i) => `
        <div class="nn-turm__geschoss" style="--i:${i};z-index:${i + 1}">
          <span class="nn-turm__schatten"></span>
          <img data-srcset="${srcset(nr)}" sizes="(max-width: 991px) 46vw, 300px" width="${MASS[nr][0]}" height="${MASS[nr][1]}" alt="" decoding="async" />
          <span class="nn-turm__kante"></span>
        </div>
        <p class="nn-turm__marke" style="--i:${i}"><b>${esc(nr.padStart(2, '0'))}</b><span>${esc(titel)}</span></p>`).join('')}
    </div>
    <p class="nn-turm__zeile" aria-hidden="true"><b></b><span></span></p>`;
  buehne.prepend(wurzel);

  const geschosse = [...wurzel.querySelectorAll('.nn-turm__geschoss')];
  const bilder = geschosse.map((g) => g.querySelector('img'));
  const marken = [...wurzel.querySelectorAll('.nn-turm__marke')];
  const zeile = wurzel.querySelector('.nn-turm__zeile');
  const zeileSetzen = (nr, text) => { zeile.firstElementChild.textContent = nr; zeile.lastElementChild.textContent = text; };
  nahLaden(abschnitt, bilder);

  const fertig = () => {
    wurzel.classList.add('is-fertig');
    zeileSetzen('', 'Sieben Schichten, von Infrastruktur bis Governance');
  };
  if (reduced) { fertig(); return; }

  // Ausgangslage: alle Kacheln ueber ihrem Platz, unsichtbar. Gesetzt wird sie erst, wenn der Turm naeher als eine
  // Bildschirmhoehe ist (02.12.2026, Performance-Check): gsap.set beim Seitenstart erzwang eine Style-Berechnung der
  // ganzen, gerade aufgebauten Seite (~340 ms gedrosselt). Bis dahin blendet CSS den Bau aus (.is-bereit:not(.is-gesetzt)).
  wurzel.classList.add('is-bereit');
  let gesetzt = false;
  const vorbereiten = () => {
    if (gesetzt) return;
    gesetzt = true;
    gsap.set(bilder, { yPercent: -62, xPercent: 14, opacity: 0 });   // kommt schraeg von rechts oben, wie der Versatz
    gsap.set(wurzel.querySelectorAll('.nn-turm__schatten'), { opacity: 0, scaleX: 0.82 });
    gsap.set(marken, { opacity: 0, x: -12 });
    gsap.set(zeile, { opacity: 0 });
    wurzel.classList.add('is-gesetzt');
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); vorbereiten(); } },
      { rootMargin: '100% 0px 100% 0px' }).observe(abschnitt);
  } else vorbereiten();

  let gestartet = false;
  const abspielen = () => {
    if (gestartet) return;
    gestartet = true;
    const takt = 0.48;    // Abstand zwischen zwei Geschossen
    const fall = 0.72;    // Dauer des Absenkens
    const tl = gsap.timeline({ delay: 0.15, onComplete: fertig });
    tl.to(zeile, { opacity: 1, duration: 0.3 }, 0);
    geschosse.forEach((g, i) => {
      const t = i * takt;
      const [nr, titel] = unten[i];
      const img = bilder[i];
      tl.to(img, { yPercent: 0, xPercent: 0, duration: fall, ease: 'power3.out' }, t)
        .to(img, { opacity: 1, duration: 0.16, ease: 'power1.out' }, t)
        // Schatten der neuen Kachel auf der unteren: dunkelt nach, waehrend sie sich senkt
        .to(g.querySelector('.nn-turm__schatten'), { opacity: 1, scaleX: 1, duration: fall, ease: 'power2.in' }, t)
        // Aufsetzen: kurze Lichtkante an der Fuge, Kachel leuchtet einen Hauch nach
        .fromTo(g.querySelector('.nn-turm__kante'), { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, t + fall * 0.62)
        .to(g.querySelector('.nn-turm__kante'), { opacity: 0, duration: 0.55, ease: 'power1.out' }, t + fall * 0.62 + 0.22)
        .fromTo(img, { filter: 'brightness(1)' }, { filter: 'brightness(1.28)', duration: 0.16, ease: 'power1.out', immediateRender: false }, t + fall * 0.62)
        .to(img, { filter: 'brightness(1)', duration: 0.6, ease: 'power1.out' }, t + fall * 0.62 + 0.16)
        // Beschriftung: die aktuelle hell, die vorigen treten zurueck
        .to(marken[i], { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out', onStart: () => {
          marken.forEach((m, j) => m.classList.toggle('is-aktiv', j === i));
          zeileSetzen(`Schicht ${nr}`, titel);
        } }, t + 0.18);
    });
    tl.add(() => marken.forEach((m) => m.classList.remove('is-aktiv')), '+=0.1');
  };

  // Start, sobald gut die Haelfte der Buehne sichtbar ist und die Bilder da sind. IntersectionObserver beruecksichtigt
  // die Verschiebung der Galerie (transform) und den Zuschnitt des Pins, funktioniert also quer wie senkrecht.
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    vorbereiten();
    bilder.forEach((im) => { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.removeAttribute('data-srcset'); } });
    geladen(bilder).then(abspielen);
  }, { threshold: 0.55 }).observe(buehne);
}

/** Kachel neben jede Chrom-Ziffer der sieben Schichten setzen. */
export function kachelnAnZiffern(abschnitt) {
  const bilder = [];
  abschnitt.querySelectorAll('.bs-quer__feld--zahl').forEach((f) => {
    const ziffer = f.querySelector('.bs-quer__nr');
    const nr = ziffer?.textContent.trim();
    if (!DATEI[nr]) return;
    const kopf = document.createElement('div');
    kopf.className = 'nn-zahl-kopf';
    ziffer.replaceWith(kopf);
    kopf.append(ziffer);
    kopf.insertAdjacentHTML('beforeend', `<img class="nn-zahl-kachel" data-srcset="${srcset(nr)}" sizes="(max-width: 991px) 34vw, 150px" width="${MASS[nr][0]}" height="${MASS[nr][1]}" alt="" decoding="async" />`);
    const img = kopf.lastElementChild;
    bilder.push(img);
    if (reduced) { f.classList.add('is-kachel-da'); return; }
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
      geladen([img]).then(() => f.classList.add('is-kachel-da'));
    }, { threshold: 0.35 }).observe(f);
  });
  nahLaden(abschnitt, bilder);
}
