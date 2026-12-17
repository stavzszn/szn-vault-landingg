import { Section } from "./Primitives";
import c1 from "@/assets/carousel-section/carousel-01.png.asset.json";
import c2 from "@/assets/carousel-section/carousel-02.png.asset.json";
import c3 from "@/assets/carousel-section/carousel-03.png.asset.json";
import c4 from "@/assets/carousel-section/carousel-04.png.asset.json";
import { DeferredImage } from "@/components/DeferredMedia";

const slides = [
  {
    src: c1.url,
    alt: "The single source photo: AI character in a light blue beanie and grey hoodie holding an ice cream cone on a city street",
    label: "Your photo",
  },
  {
    src: c2.url,
    alt: "Generated carousel slide with the same character, closer selfie angle on the same street",
    label: "Slide 1",
  },
  {
    src: c3.url,
    alt: "Generated carousel slide with the same character seen in profile, still holding the ice cream",
    label: "Slide 2",
  },
  {
    src: c4.url,
    alt: "Generated carousel slide with the same character facing the camera and touching her beanie",
    label: "Slide 3",
  },
];

export function CarouselSection() {
  return (
    <Section id="carousel">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <h2 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.02em] text-nav-foreground sm:text-6xl">
          One photo in.
          <br />
          A full <span>carousel out.</span>
        </h2>
        <p className="max-w-md text-[15px] leading-relaxed text-nav-muted lg:justify-self-end">
          Drop in a single picture and walk away with a ready-to-post carousel:
          same character, same fit, same location — fresh poses and angles on
          every slide, like someone snapped them on their phone.
        </p>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {slides.map((slide) => (
          <figure key={slide.label} className="min-w-0">
            <DeferredImage
              src={slide.src}
              alt={slide.alt}
              width={1088}
              height={1920}
              draggable={false}
              className="aspect-[9/16] w-full rounded-2xl border border-nav-border object-cover"
            />
            <figcaption className="mt-2.5 text-[12px] font-semibold text-nav-muted">
              {slide.label}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
