import { Fragment, useRef } from 'react';
import { ABOUT } from '../data/event';
import { gsap } from '../lib/gsap';
import { useScrollTrigger } from '../hooks/useScrollTrigger';
import { SectionLabel } from '../components/SplitText';
import { Bolt } from '../components/MagneticButton';

const words = ABOUT.lead.split(' ');

export function About() {
  const root = useRef<HTMLElement>(null);

  useScrollTrigger(root, ({ reduce, desktop }) => {
    if (reduce) return;
    const els = gsap.utils.toArray<HTMLElement>('[data-w]');
    const tl = gsap.timeline({
      scrollTrigger: desktop
        ? { trigger: root.current, start: 'top top', end: '+=120%', pin: true, scrub: 0.5 }
        : // mobile: no pin, fill as the headline passes
          { trigger: '[data-manifesto]', start: 'top 80%', end: 'bottom 40%', scrub: 0.5 },
    });
    els.forEach((el, i) => tl.fromTo(el, { opacity: 0.35 }, { opacity: 1, duration: 0.1, ease: 'none' }, i * 0.1));
  });

  return (
    <section ref={root} id="about" data-bg="var(--bg)" className="relative px-4 py-20 md:px-8 lg:flex lg:min-h-[100svh] lg:items-center lg:py-24">
      <div className="mx-auto w-full max-w-[1400px]">
        <SectionLabel label={ABOUT.label} className="mb-8 lg:mb-12" />
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <p data-manifesto className="display text-manifesto tracking-[-0.02em] lg:col-span-7" style={{ lineHeight: 1.14 }}>
            {words.map((w, i) => (
              <Fragment key={i}>
                <span data-w className="inline-block">{w}</span>{' '}
              </Fragment>
            ))}
          </p>
          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[44ch] text-lead opacity-80">{ABOUT.body}</p>
            <a href={ABOUT.readMore.href} className="mono mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-5 text-label font-bold hover:bg-ink hover:text-bg">
              {ABOUT.readMore.label} <Bolt className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
