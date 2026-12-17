import { PODCAST, URLS } from '../data/event';
import { SectionLabel, SplitText } from '../components/SplitText';
import { MagneticButton } from '../components/MagneticButton';

export function Podcast() {
  return (
    <section id="podcast" data-bg="var(--bg-alt)" className="relative px-4 py-20 md:px-8 lg:py-28">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel label={PODCAST.label} className="mb-8 lg:mb-10" />
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <div>
            <SplitText title={PODCAST.title} accent={PODCAST.titleAccent} className="mb-8" />
            <p className="mono text-label">{PODCAST.frequency}</p>
            <p className="display mt-3 text-display-xs">{PODCAST.time}</p>
            <p className="mt-5 max-w-[44ch] text-lead opacity-80">{PODCAST.body}</p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
              <MagneticButton href={URLS.PODCAST_ZOOM_URL} cursor="JOIN">
                {PODCAST.zoomCta}
              </MagneticButton>
              <a
                href={URLS.PODCAST_PLAYLIST_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center justify-center rounded-full border-2 border-ink px-8 py-4 font-medium hover:bg-ink hover:text-bg"
              >
                {PODCAST.youtubeCta}
              </a>
            </div>
          </div>
          <img
            src={PODCAST.poster.src}
            alt={PODCAST.poster.alt}
            width={1080}
            height={1350}
            loading="lazy"
            className="mx-auto aspect-[4/5] w-full max-w-[32rem] rounded-[28px] border-2 border-ink bg-primary-2 object-cover"
          />
        </div>
      </div>
    </section>
  );
}
