// Seit 02.12.2026 (Frank: „ins Seitwärtsscrollen umändern, ausschmücken und visualisieren“): die Leistungen als
// Strecke eines KI-Vorhabens. Ab 992px angepinnt, die Spur faehrt seitlich an das Scrollen gekoppelt (Muster wie
// @kern/bausteine/quergalerie, Kern unveraendert). Oben laeuft die Route: ihre Fuellung endet immer bei 60 % der
// Fensterbreite, jede Station, deren Knoten diese Marke passiert, leuchtet auf und spielt einmal ihr Schaubild.
// Unten laeuft gestrichelt die begleitende Spur (Governance, Schulung, Tool-Kompass) bis zu deren Gruppe.
// Unter 992px und bei Reduced Motion: kein Pin, die Spur wird zum Wischen (scroll-snap), gleiche Logik am scrollLeft.
import { gsap, ScrollTrigger, reduced } from '@kern/motion.js';
import { esc, knopf, textlink } from '@kern/bausteine/hilfen.js';
import { schaubild } from './leistungs-schaubilder.js';
import './leistungsstrecke.css';

const nr2 = (n) => String(n).padStart(2, '0');

function karteHtml(k, n, c, klein = false) {
  return `
    <article class="nn-ls__karte${klein ? ' nn-ls__karte--klein' : ''}">
      <p class="nn-ls__nr"><img src="/brand/nn-stern-kompass-128.png" alt="" width="18" height="18" decoding="async" /><b>${nr2(n)}</b><span>${esc(k.phase)}</span></p>
      <h3 class="nn-ls__titel">${esc(k.titel)}</h3>
      <div class="nn-ls__bild" data-schaubild="${esc(k.schaubild)}"></div>
      <p class="nn-ls__kurz">${esc(k.kurz)}</p>
      <div class="nn-ls__erg"><small>${esc(c.ergebnisLabel)}</small><p>${esc(k.ergebnis)}</p></div>
      <a class="bs-link nn-ls__mehr" href="/leistungen#${esc(k.anker)}"><span>${esc(c.mehr)}<span class="sr-only">: ${esc(k.titel)}</span></span><i aria-hidden="true">→</i></a>
    </article>`;
}

/**
 * @param {object} c { id, label, titel, text, hinweis, haupt[], begleit{titel, linie, karten[]}, ergebnisLabel, mehr,
 *                    schluss, cta, alle }
 */
export function leistungsstrecke(c) {
  const root = document.createElement('section');
  root.className = 'nn-ls bs-ton-dunkel';
  root.dataset.ton = 'dunkel';
  root.id = c.id;
  root.setAttribute('aria-labelledby', `${c.id}-titel`);
  root.innerHTML = `
    <div class="nn-ls__pin">
      <div class="nn-ls__spur">
        <div class="nn-ls__route" aria-hidden="true"><i class="nn-ls__route-voll"></i></div>
        <div class="nn-ls__begleitlinie" aria-hidden="true"><span>${esc(c.begleit.linie)}</span></div>
        <header class="nn-ls__kopf">
          <p class="bs-label">${esc(c.label)}</p>
          <h2 class="bs-h2" id="${c.id}-titel">${esc(c.titel)}</h2>
          <p class="bs-lauf">${esc(c.text)}</p>
          <p class="nn-ls__hinweis" aria-hidden="true">${esc(c.hinweis)} <span>→</span></p>
        </header>
        <ol class="nn-ls__stationen">
          ${c.haupt.map((k, i) => `<li class="nn-ls__station"><span class="nn-ls__knoten" aria-hidden="true"></span>${karteHtml(k, i + 1, c)}</li>`).join('')}
        </ol>
        <div class="nn-ls__begleit">
          <p class="nn-ls__begleit-titel"><span class="nn-ls__knoten nn-ls__knoten--begleit" aria-hidden="true"></span>${esc(c.begleit.titel)}</p>
          <ol class="nn-ls__begleit-karten">
            ${c.begleit.karten.map((k, i) => `<li class="nn-ls__station nn-ls__station--begleit">${karteHtml(k, c.haupt.length + i + 1, c, true)}</li>`).join('')}
          </ol>
        </div>
        <div class="nn-ls__schluss">
          <p class="nn-ls__satz">${esc(c.schluss)}</p>
          ${knopf(c.cta)}
          ${c.alle ? `<p>${textlink(c.alle)}</p>` : ''}
        </div>
      </div>
    </div>`;

  const spur = root.querySelector('.nn-ls__spur');
  const route = root.querySelector('.nn-ls__route');
  const voll = root.querySelector('.nn-ls__route-voll');
  const linie = root.querySelector('.nn-ls__begleitlinie');
  const stationen = [...root.querySelectorAll('.nn-ls__station')];
  const hauptKnoten = [...root.querySelectorAll('.nn-ls__stationen .nn-ls__knoten')];
  const begleitKnoten = root.querySelector('.nn-ls__knoten--begleit');
  const begleit = root.querySelector('.nn-ls__begleit');

  // Schaubilder einsetzen, erst wenn der Abschnitt naeher als eine Bildschirmhoehe ist (02.12.2026, Performance-Check:
  // spart Aufbau und Layout von rund 200 Knoten beim Seitenstart; die Rahmen .nn-ls__bild haben feste Hoehe, nichts
  // springt). Gespielt wird je Station genau einmal.
  const bilder = stationen.map((s) => {
    const halter = s.querySelector('.nn-ls__bild');
    return { s, halter, w: null, sb: schaubild(halter.dataset.schaubild), gespielt: false };
  });
  let gefuellt = false;
  const fuellen = () => {
    if (gefuellt) return;
    gefuellt = true;
    bilder.forEach((b) => { b.halter.innerHTML = b.sb.html; b.w = b.halter.firstElementChild; });
  };
  const abspielen = (b) => {
    fuellen();
    if (b.gespielt) return;
    b.gespielt = true;
    b.s.classList.add('is-erreicht');
    if (reduced) b.sb.fertig(b.w); else b.sb.spielen(b.w);
  };

  // Route und begleitende Linie an die echten Knoten legen (Abstaende relativ zur Spur, die Fahrt verschiebt beide gleich)
  function vermessen() {
    const sr = spur.getBoundingClientRect();
    const mitte = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top]; };
    const [x0, y0] = mitte(hauptKnoten[0]);
    const [x1] = mitte(begleitKnoten);
    route.style.left = `${x0}px`; route.style.top = `${y0}px`; route.style.width = `${x1 - x0}px`;
    const unten = Math.max(...stationen.slice(0, c.haupt.length).map((s) => s.getBoundingClientRect().bottom - sr.top));
    linie.style.left = `${x0}px`; linie.style.width = `${x1 - x0}px`; linie.style.top = `${unten + 28}px`;
  }

  // Fortschritt: Fuellung bis zur Marke (60 % der Breite des sichtbaren Ausschnitts), Stationen ab Marke erreicht
  function fortschritt(markeX) {
    // erst, wenn die Spur senkrecht im Bild steht (sonst spielten die ersten Schaubilder schon weiter oben auf der Seite)
    const sp = spur.getBoundingClientRect();
    if (sp.top > window.innerHeight * 0.6 || sp.bottom < window.innerHeight * 0.25) return;
    const rr = route.getBoundingClientRect();
    const anteil = Math.max(0, Math.min(1, (markeX - rr.left) / (rr.width || 1)));
    voll.style.transform = `scaleX(${anteil.toFixed(4)})`;
    begleit.classList.toggle('is-erreicht', anteil > 0.995);
    stationen.forEach((s, i) => {
      const k = s.querySelector('.nn-ls__karte');
      const kr = (hauptKnoten[i] || k).getBoundingClientRect();
      if (kr.left + Math.min(kr.width, 40) / 2 <= markeX) abspielen(bilder[i]);
    });
  }

  function start() {
    // Endlose CSS-Animationen (Begleitlinie, Hinweispfeil) nur, solange der Abschnitt im Bild ist
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => root.classList.toggle('is-im-bild', e.isIntersecting)).observe(root);
    else root.classList.add('is-im-bild');
    // Schaubilder, Vermessung und (Reduced Motion) Endzustand erst kurz vor Sicht
    let nahDa = false;
    const nah = () => {
      if (nahDa) return;
      nahDa = true;
      fuellen();
      vermessen();
      if (reduced) bilder.forEach(abspielen);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); nah(); } },
        { rootMargin: '100% 0px 100% 0px' }).observe(root);
    } else nah();
    const mm = gsap.matchMedia();
    if (!reduced) {
      mm.add('(min-width: 992px)', () => {
        root.classList.add('is-quer');
        vermessen();
        const weg = () => Math.max(0, spur.scrollWidth - window.innerWidth);
        const setH = () => { root.style.height = `${window.innerHeight + weg()}px`; };
        setH();
        const neu = () => { setH(); vermessen(); };
        ScrollTrigger.addEventListener('refreshInit', neu);
        const fahrt = gsap.to(spur, { x: () => -weg(), ease: 'none', onUpdate: () => fortschritt(window.innerWidth * 0.6),
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true } });
        // Kopf und Karten steigen beim ersten Erscheinen auf
        gsap.from(root.querySelectorAll('.nn-ls__kopf > *'), { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: root, start: 'top 70%', once: true } });
        // Karten gemeinsam mit dem Abschnitt (an die Fahrt gekoppelt standen die ersten sonst leer neben der Route)
        gsap.from(root.querySelectorAll('.nn-ls__karte'), { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.09,
          scrollTrigger: { trigger: root, start: 'top 70%', once: true } });
        // Tastatur: Fokus in einer Karte holt deren Stelle der Fahrt ins Bild
        const aufFokus = (e) => {
          const k = e.target.closest('.nn-ls__station, .nn-ls__schluss');
          const st = fahrt.scrollTrigger;
          if (!k || !st) return;
          const w = weg(), x = Math.min(w, Math.max(0, k.offsetLeft + (k.offsetParent === spur ? 0 : k.offsetParent.offsetLeft) - window.innerWidth * 0.3));
          const y = st.start + (st.end - st.start) * (x / (w || 1));
          if (window.lenis) window.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
        };
        spur.addEventListener('focusin', aufFokus);
        return () => { root.classList.remove('is-quer'); spur.removeEventListener('focusin', aufFokus); ScrollTrigger.removeEventListener('refreshInit', neu); root.style.height = ''; gsap.set(spur, { clearProps: 'transform' }); };
      });
    }
    // Wischen (unter 992px oder Reduced Motion): Marke = 60 % des sichtbaren Ausschnitts der Spur
    const wischen = () => {
      nah();
      const r = spur.getBoundingClientRect();
      fortschritt(r.left + r.width * (reduced ? 1 : 0.6));
    };
    mm.add(reduced ? 'all' : '(max-width: 991px)', () => {
      root.classList.add('is-wisch');
      if (nahDa) { vermessen(); wischen(); }   // Wechsel quer -> wischen bei schon sichtbarem Abschnitt
      spur.addEventListener('scroll', wischen, { passive: true });
      // Erst spielen, wenn die Spur ueberhaupt im Bild ist
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) wischen(); }, { threshold: 0.4 });
      io.observe(spur);
      window.addEventListener('resize', vermessen);
      return () => { root.classList.remove('is-wisch'); spur.removeEventListener('scroll', wischen); io.disconnect(); window.removeEventListener('resize', vermessen); };
    });
  }

  return { el: root, start };
}
