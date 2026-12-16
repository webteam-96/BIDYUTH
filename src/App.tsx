import { useEffect, useState } from 'react';
import { BAND, REGISTRATION_PAUSE, UI, URLS } from './data/event';
import { gsap, ScrollTrigger, getLenis, scrollToHash } from './lib/gsap';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';
import { priceLabel, useActivePhase } from './hooks/useActivePhase';
import { useRegistrationPaused } from './hooks/useOpenAt';
import { Preloader } from './components/Preloader';
import { Nav } from './components/Nav';
import { ChargeMeter } from './components/ChargeMeter';
import { Bolt } from './components/MagneticButton';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Numbers } from './sections/Numbers';
import { Features } from './sections/Features';
import { Podcast } from './sections/Podcast';
import { Pricing } from './sections/Pricing';
import { Speakers } from './sections/Speakers';
import { Schedule } from './sections/Schedule';
import { Venue } from './sections/Venue';
import { Partners } from './sections/Partners';
import { TechPartner } from './sections/TechPartner';
// import { AppTeaser } from './sections/AppTeaser';
import { Committee } from './sections/Committee';
import { FAQ } from './sections/FAQ';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';

function MobileRegisterBar() {
  const { active } = useActivePhase();
  const paused = useRegistrationPaused();
  const [show, setShow] = useState(false);
  const [inPricing, setInPricing] = useState(false);
  useEffect(() => {
    // pricing has its own register button: don't stack the bar on top of it
    const pr = ScrollTrigger.create({ trigger: '[data-pricing-cta]', start: 'top bottom', end: 'bottom top', onToggle: (s) => setInPricing(s.isActive) });
    // visible after the hero, hidden once the final CTA (and the footer below it) arrives
    const st = ScrollTrigger.create({
      trigger: '#top',
      start: 'bottom 80%',
      endTrigger: '#register',
      end: 'top bottom',
      refreshPriority: -1,
      onToggle: (s) => setShow(s.isActive),
    });
    return () => (st.kill(), pr.kill());
  }, []);
  const visible = show && !inPricing;
  return (
    <a
      href={paused ? undefined : URLS.REGISTRATION_URL}
      aria-disabled={paused || undefined}
      target="_blank"
      rel="noopener"
      className={`fixed inset-x-4 bottom-3 z-[75] flex min-h-14 items-center justify-between rounded-full border-2 border-ink bg-secondary px-6 text-bg shadow-[4px_4px_0_var(--ink)] transition-transform duration-500 lg:hidden ${visible ? '' : 'translate-y-[160%]'}`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <span className="mono text-meta font-bold">
        {paused ? REGISTRATION_PAUSE.cta : `${UI.mobileBar} ${priceLabel(active)} →`}
      </span>
      <Bolt className="h-5 w-5" />
    </a>
  );
}

export default function App() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useLenis(!reduce);

  // hold scroll while the preloader runs
  useEffect(() => {
    const l = getLenis();
    if (!ready) {
      l?.stop();
      document.documentElement.style.overflow = 'hidden';
    } else {
      l?.start();
      document.documentElement.style.overflow = '';
      ScrollTrigger.refresh();
      // arriving from the about page with a section hash (e.g. ./#faq)
      if (location.hash) requestAnimationFrame(() => scrollToHash(location.hash));
    }
  }, [ready, reduce]);

  // refresh pins once web fonts settle; background interpolates between sections
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // resolve var(--x) to a real colour: GSAP can't interpolate CSS custom properties
    const root = getComputedStyle(document.documentElement);
    const resolve = (v = '') => (v.startsWith('var(') ? root.getPropertyValue(v.slice(4, -1)).trim() : v);
    // Colour = last section whose top has passed 55% of the viewport. Tops are measured on the
    // pin-spacer when a section is pinned, so there is no gap while a pin is active.
    const els = gsap.utils.toArray<HTMLElement>('[data-bg]');
    let tops: number[] = [];
    let current = '';
    const measure = () => {
      tops = els.map((el) => {
        const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
        return box.getBoundingClientRect().top + window.scrollY;
      });
    };
    const apply = (y: number) => {
      const line = y + window.innerHeight * 0.55;
      let i = 0;
      tops.forEach((t, k) => t <= line && (i = k));
      const c = resolve(els[i]?.dataset.bg);
      if (c && c !== current) {
        current = c;
        gsap.to(document.body, { backgroundColor: c, duration: 0.7, overwrite: true });
      }
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      refreshPriority: -1, // measure after every pin has been laid out
      onRefresh: (s) => (measure(), apply(s.scroll())),
      onUpdate: (s) => apply(s.scroll()),
    });
    return () => st.kill();
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-full focus:bg-secondary focus:text-bg focus:px-4 focus:py-2">
        {UI.skip}
      </a>
      <Preloader onDone={() => setReady(true)} />
      <ChargeMeter />
      <Nav />
      <main id="main" className="relative">
        <Hero ready={ready} />
        <div className="border-y-2 border-ink bg-ink px-4 py-8 text-bg md:px-8 md:py-10">
          <p className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-3 gap-y-2 md:gap-x-10">
            {BAND.map((w, i) => (
              <span key={w} className="flex items-center gap-x-3 md:gap-x-10">
                {i > 0 && <Bolt className="h-5 w-5 text-secondary md:h-9 md:w-9" />}
                <span className="display text-xl sm:text-2xl md:text-display-sm">{w}</span>
              </span>
            ))}
          </p>
        </div>
        <About />
        <Numbers />
        <Features />
        <Podcast />
        <Pricing />
        <Speakers />
        <Schedule />
        <Venue />
        <Partners />
        {/* hidden: delegate app teaser */}
        <Committee />
        <FAQ />
        <TechPartner />
        <FinalCTA />
      </main>
      <Footer />
      <MobileRegisterBar />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
