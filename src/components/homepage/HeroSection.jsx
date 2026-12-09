"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export const SLIDES = [
  {
    id: "residential-modern-cooling",
    image: "/images/banner_application_residence.jpg",
    kicker: "Residential Series",
    headingPart1: "Precision Cooling ",
    headingHighlight: "For Modern Homes",
    headingPart2: "",
    description:
      "High-efficiency inverter split air conditioners engineered with 100% inner-grooved copper coils and whisper-quiet airflow for luxury residences, apartments, and modern homes.",
    primaryCta: { label: "Explore Domestic AC", href: "/products/domestic-ac" },
    secondaryCta: { label: "Download PDF Catalog", href: "/uploads/OG Heavy Duty-updated.pdf", isDownload: true },
    badge: "100% Inner-Grooved Pure Copper",
  },
  {
    id: "restaurant-hospitality-cooling",
    image: "/images/banner_application_restaurant.jpg",
    kicker: "Hospitality Series",
    headingPart1: "Silent Comfort ",
    headingHighlight: "For Fine Dining",
    headingPart2: "",
    description:
      "Sleek ceiling cassette units and concealed ductable systems engineered for uniform air distribution and silent comfort in restaurants, cafes, and hospitality spaces.",
    primaryCta: { label: "Explore Commercial AC", href: "/products/light-commercial-ac" },
    secondaryCta: { label: "Download PDF Catalog", href: "/uploads/OG Heavy Duty-updated.pdf", isDownload: true },
    badge: "Uniform 360° Airflow Distribution",
  },
  {
    id: "banquet-auditorium-cooling",
    image: "/images/banner_application_banquet.jpg",
    kicker: "High-Capacity Series",
    headingPart1: "Heavy-Duty Cooling ",
    headingHighlight: "For Grand Venues",
    headingPart2: "",
    description:
      "Vertical high-tonnage floor-standing tower units and high-capacity cassette systems delivering powerful long-distance air throw for high-density public venues, ballrooms, and auditoriums.",
    primaryCta: { label: "Explore Tower AC", href: "/products/light-commercial-ac/floor-standing-ac" },
    secondaryCta: { label: "Download PDF Catalog", href: "/uploads/OG Heavy Duty-updated.pdf", isDownload: true },
    badge: "High-Capacity Airflow Throw",
  },
  {
    id: "commercial-corporate-cassette",
    image: "/images/banner_cassette_ac_horizontal.jpg",
    kicker: "Commercial Series",
    headingPart1: "360° Ceiling ",
    headingHighlight: "Cassette Systems",
    headingPart2: "",
    description:
      "High-efficiency four-way ceiling cassettes with built-in drain pump and 100% copper coils engineered for corporate headquarters, offices, and institutions.",
    primaryCta: { label: "Explore Cassette AC", href: "/products/light-commercial-ac/four-way-cassette-ac" },
    secondaryCta: { label: "Download PDF Catalog", href: "/uploads/OG Heavy Duty-updated.pdf", isDownload: true },
    badge: "Commercial Heavy-Duty Standard",
  },
  {
    id: "industrial-extreme-duty",
    image: "/images/banner_survivor_ac_horizontal.jpg",
    kicker: "Industrial Duty",
    headingPart1: "Extreme Cooling ",
    headingHighlight: "Up To 52°C",
    headingPart2: "",
    description:
      "Heavy-gauge reinforced industrial packaged air conditioners built with anti-corrosion protection and heavy copper heat exchangers for uninterrupted operation under extreme tropical heat.",
    primaryCta: { label: "Explore Survivor AC", href: "/products/light-commercial-ac/survivor-ac" },
    secondaryCta: { label: "Download PDF Catalog", href: "/uploads/OG Heavy Duty-updated.pdf", isDownload: true },
    badge: "52°C Extreme Tropical Ambient Duty",
  },
];

export default function HeroSection({ initialSlide = 0, slides: propSlides }) {
  const activeSlides = (propSlides && propSlides.length > 0) ? propSlides : SLIDES;
  const [currentSlide, setCurrentSlide] = useState(initialSlide);
  const totalSlides = activeSlides.length;

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Deep-link query param support (e.g. /?slide=1)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("slide");
      if (param !== null && !isNaN(Number(param))) {
        const slideIdx = Math.max(0, Math.min(Number(param), totalSlides - 1));
        setCurrentSlide(slideIdx);
      }
    }
  }, [totalSlides]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Continuous autorun: auto-advances every 5 seconds (5000ms)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(timer);
  }, [currentSlide, totalSlides]);

  // Touch swipe support for mobile devices
  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
  };

  const slide = activeSlides[currentSlide] || activeSlides[0];

  return (
    <section
      className="relative overflow-hidden bg-[#070D1F] text-white h-screen min-h-[100dvh] h-[100dvh] flex items-center"
      aria-label="OG Heavy Duty Featured Air Conditioning Showcase"
      aria-roledescription="carousel"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Slides */}
      <div className="absolute inset-0 z-0">
        {activeSlides.map((s, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={s.id || index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              aria-hidden={!isActive}
            >
              <Image
                src={s.image}
                alt={s.alt || s.title || ((s.headingPart1 || "") + (s.headingHighlight || "") + (s.headingPart2 || "")) || "OG Heavy Duty Banner"}
                fill
                priority={true}
                unoptimized={true}
                decoding="sync"
                className={`object-cover object-center ${isActive ? "animate-kenburns" : "scale-100"
                  }`}
                sizes="100vw"
              />
              {/* Subtle bottom-only gradient scrim so 85%+ of the image stays completely unobstructed */}
              <div className="absolute inset-x-0 bottom-0 h-56 sm:h-64 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
            </div>
          );
        })}
      </div>

      {/* Minimal Bottom-Anchored Editorial Content */}
      <div className="relative z-20 mt-auto w-full px-5 sm:px-10 lg:px-14 pb-12 sm:pb-14 pt-6 pointer-events-none">
        <div
          key={currentSlide}
          className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-5 md:gap-8"
        >
          {/* Bottom-Left: Kicker + Title */}
          <div className="max-w-2xl pointer-events-auto">
            {(slide.kicker) && (
              <p className="animate-hero-desc text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-white/85 mb-2 drop-shadow-sm">
                {slide.kicker}
              </p>
            )}
            <h1 className="animate-hero-heading text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-extrabold font-heading uppercase tracking-tight leading-[1.08] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {(() => {
                const rawTitle =
                  slide.title ||
                  [slide.headingPart1, slide.headingHighlight, slide.headingPart2]
                    .filter(Boolean)
                    .join(" ")
                    .trim();
                const words = rawTitle.split(/\s+/);
                if (words.length <= 6) return rawTitle;
                const forIdx = words.findIndex((w, idx) => idx >= 3 && w.toLowerCase() === "for");
                return (forIdx > 0 ? words.slice(0, forIdx) : words.slice(0, 6)).join(" ");
              })()}
            </h1>
          </div>

          {/* Bottom-Right: Short Label + Single Crisp White CTA */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5 pointer-events-auto shrink-0">
            {(slide.badge || slide.subtitle) && (
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.18em] text-white/85 md:text-right max-w-[220px] leading-relaxed">
                {slide.badge || slide.subtitle}
              </span>
            )}
            {(slide.primaryCta?.href || slide.url) && (
              <Link
                href={slide.primaryCta?.href || slide.url}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-white text-slate-950 hover:bg-slate-100 font-bold text-xs uppercase tracking-[0.14em] shadow-lg transition-all duration-200 whitespace-nowrap"
              >
                {slide.primaryCta?.label || slide.buttonText || "Explore"}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Arrows: Hidden on small mobile to give 100% clean view, visible from sm up with safe margins */}
      <div className="hidden sm:flex absolute inset-y-0 left-3 sm:left-5 lg:left-6 right-3 sm:right-5 lg:right-6 z-30 items-center justify-between pointer-events-none">
        <button
          type="button"
          onClick={prevSlide}
          className="pointer-events-auto w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#070D1F]/70 hover:bg-[#0f7ae0] border border-white/20 text-white transition-all duration-200 backdrop-blur-md shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7ae0]"
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="pointer-events-auto w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#070D1F]/70 hover:bg-[#0f7ae0] border border-white/20 text-white transition-all duration-200 backdrop-blur-md shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7ae0]"
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Slide Indicator Dots */}
      <div className="absolute bottom-6 inset-x-0 z-30 flex items-center justify-center gap-2.5">
        {activeSlides.map((_, index) => {
          const isActive = index === currentSlide;
          return (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7ae0] ${isActive ? "w-8 bg-[#0f7ae0]" : "w-2.5 bg-white/40 hover:bg-white/80"
                }`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={isActive ? "true" : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}
