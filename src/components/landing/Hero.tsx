import { contentItems } from "@/lib/content-items";
import { DeferredImage } from "@/components/DeferredMedia";

const heroPhotos = contentItems.filter((item) => item.kind === "photo");
import { CHECKOUT_URL } from "./Pricing";

const fan = [
  { photo: heroPhotos[0], rotate: "-rotate-[9deg]", lift: "translate-y-6" },
  { photo: heroPhotos[2], rotate: "-rotate-[4deg]", lift: "translate-y-1" },
  { photo: heroPhotos[6], rotate: "rotate-0", lift: "-translate-y-2" },
  { photo: heroPhotos[9], rotate: "rotate-[4deg]", lift: "translate-y-1" },
  { photo: heroPhotos[13], rotate: "rotate-[9deg]", lift: "translate-y-6" },
];

export function Hero() {
  return (
    <section className="landing-hero relative w-full overflow-hidden pb-14 pt-16 sm:pb-24 sm:pt-24">
      <div className="pointer-events-none absolute inset-0 glow-soft" />
      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <h1 className="animate-rise max-w-5xl text-5xl font-extrabold leading-[1.02] tracking-[-0.03em] text-nav-foreground [animation-delay:120ms] sm:text-7xl lg:text-8xl">
            Run your own AI
            <br />
            influencers with
            <br />
            <span>SZNVAULT.</span>
          </h1>
          <div className="hero-actions animate-rise mt-11 flex flex-col gap-3 [animation-delay:360ms] sm:flex-row">
            <a
              href={CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-nav-foreground px-8 py-4 text-center text-[13px] font-bold tracking-[0.08em] text-nav transition-shadow hover:shadow-soft"
            >
              GET INSTANT ACCESS
            </a>
            <a
              href="https://discord.gg/sznvault"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 rounded-full border border-nav-border px-8 py-4 text-center text-[13px] font-bold tracking-[0.08em] text-nav-foreground transition-colors hover:bg-nav-pill"
            >
              <svg
                viewBox="0 0 24 18"
                aria-hidden="true"
                focusable="false"
                className="h-[14px] w-[18px] shrink-0 fill-[#5865F2]"
              >
                <path d="M20.317 1.906A19.79 19.79 0 0 0 15.41.32a.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.25a18.269 18.269 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 1.906a.07.07 0 0 0-.032.027C.533 6.133-.254 10.24.104 14.29a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 6.032 3.03.077.077 0 0 0 .083-.027 14.2 14.2 0 0 0 1.225-1.994.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.291.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-4.677-.838-8.75-3.549-12.357a.061.061 0 0 0-.031-.029zM8.02 11.69c-1.183 0-2.157-1.086-2.157-2.42 0-1.333.955-2.42 2.157-2.42 1.21 0 2.176 1.096 2.157 2.42 0 1.334-.956 2.42-2.157 2.42zm7.975 0c-1.183 0-2.157-1.086-2.157-2.42 0-1.333.955-2.42 2.157-2.42 1.21 0 2.176 1.096 2.157 2.42 0 1.334-.946 2.42-2.157 2.42z" />
              </svg>
              JOIN DISCORD
            </a>
          </div>
          <p className="animate-rise mt-5 text-[12px] text-nav-muted [animation-delay:450ms]">
            One-time payment · Lifetime updates · Instant delivery
          </p>
        </div>

        <div className="hero-photo-fan animate-rise mt-16 flex items-end justify-center [animation-delay:550ms] sm:mt-20">
          {fan.map((card, i) => card.photo ? (
            <DeferredImage
              key={i}
              src={card.photo.src}
              alt={card.photo.alt}
              width={1088}
              height={1920}
              eager={i < 3}
              fetchPriority={i === 2 ? "high" : "auto"}
              draggable={false}
              className={`${card.rotate} ${card.lift} -mx-3 aspect-[3/4] w-28 rounded-2xl border border-nav-border object-cover shadow-soft transition-transform duration-300 hover:z-10 hover:rotate-0 hover:scale-105 sm:-mx-4 sm:w-44 lg:w-52 ${i > 2 ? "hidden sm:block" : ""}`}
            />
          ) : null)}
        </div>
      </div>
    </section>
  );
}
