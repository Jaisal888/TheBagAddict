import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface HeroBannerProps {
  onShopNow: () => void;
  highContrast: boolean;
}

const SLIDES = [
  {
    image: '/src/assets/images/luxury_leather_backpack_1782796401493.jpg',
    category: 'The Imperial Collection',
    title: 'THE SOVEREIGN LEATHER RUCKSACK',
    description: 'Exquisitely hand-tailored from Italian vegetable-tanned leather. A timeless statement of board-ready luxury and meticulous workspace organization.',
    accentText: 'Lifetime Warranty • Solid Gold-Toned Hardware',
  },
  {
    image: '/src/assets/images/urban_tech_backpack_1782796428762.jpg',
    category: 'The Technical Series',
    title: 'THE APEX WATERPROOF SHIELD',
    description: 'Engineered with ultra-durable 1680D Ballistic Nylon and watertight YKK AquaGuard technology. Perfect storm protection for your mobile workstations.',
    accentText: 'IPX5 Equivalent Waterproof • Suspended Shock-Absorbent Laptop Bay',
  },
  {
    image: '/src/assets/images/adventure_hiking_backpack_1782796443095.jpg',
    category: 'The Expedition Grade',
    title: 'THE ODYSSEY ALPINE TRAILBLAZER',
    description: 'Adventure-ready ripstop Robic nylon meeting an advanced anti-gravity harness system. Weight distribution built for long flights and mountain summits.',
    accentText: 'Sage Green Finish • Lightweight Alloy Frame • Integrated Rain Shield',
  }
];

export default function HeroBanner({ onShopNow, highContrast }: HeroBannerProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <div className={`relative h-[650px] overflow-hidden transition-all duration-500 ${
      highContrast ? 'bg-black border-b border-white' : 'bg-neutral-950'
    }`} id="hero-banner-carousel">
      
      {/* Background Dot Grid and Radial Glow */}
      <div className="absolute inset-0 z-20 pointer-events-none bg-[radial-gradient(circle_at_30%_50%,rgba(212,175,55,0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 z-20 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] opacity-50"></div>

      {/* Background Slides */}
      {SLIDES.map((slide, index) => {
        // Splitting title to outline the second word for an elegant editorial look
        const words = slide.title.split(' ');
        const renderedTitle = words.map((word, wIdx) => {
          if (wIdx === 1) {
            return (
              <span 
                key={wIdx} 
                className="text-transparent block sm:inline" 
                style={{ WebkitTextStroke: highContrast ? '1px #ffffff' : '1.2px #D4AF37' }}
              >
                {word}{' '}
              </span>
            );
          }
          return <span key={wIdx}>{word} </span>;
        });

        return (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide 
                ? 'opacity-100 scale-100 z-10' 
                : 'opacity-0 scale-105 pointer-events-none z-0'
            }`}
          >
            {/* Subtle overlay to guarantee high-contrast legibility */}
            <div className={`absolute inset-0 z-20 ${
              highContrast
                ? 'bg-gradient-to-r from-black via-black/85 to-black/30'
                : 'bg-gradient-to-r from-black/95 via-black/80 to-transparent'
            }`} />
            
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center filter grayscale-[15%] group-hover:scale-105 transition-all duration-1000"
              referrerPolicy="no-referrer"
            />

            {/* Slider Content Panel */}
            <div className="absolute inset-0 z-30 flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl text-white">
                  
                  {/* Category tag */}
                  <div className="flex items-center gap-2 mb-5 animate-fade-in">
                    <span className={`text-[10px] sm:text-xs font-bold font-display uppercase tracking-[0.3em] px-4 py-1 rounded-none border ${
                      highContrast
                        ? 'bg-white text-black border-white'
                        : 'bg-brand-accent/10 text-brand-accent border-brand-accent/40'
                    }`}>
                      {slide.category}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] text-gray-300 tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-brand-accent" />
                      <span className="uppercase tracking-widest font-mono text-[9px]">Prestige Release</span>
                    </div>
                  </div>

                  {/* Main Headline */}
                  <h1 className={`font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter mb-5 leading-[1.02] uppercase ${
                    highContrast ? 'text-white' : 'text-neutral-50'
                  }`}>
                    {renderedTitle}
                  </h1>

                  {/* Subtext description */}
                  <p className="text-gray-300 text-xs sm:text-sm md:text-base mb-8 leading-relaxed font-sans font-light max-w-lg">
                    {slide.description}
                  </p>

                  {/* Quality list check */}
                  <div className={`text-[10px] mb-8 font-mono border-l border-brand-accent pl-4 py-1 uppercase tracking-widest flex items-center ${
                    highContrast ? 'border-white text-white' : 'border-brand-accent text-brand-accent'
                  }`}>
                    {slide.accentText}
                  </div>

                  {/* CTAs with sharp rounded-none design */}
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      onClick={onShopNow}
                      className={`flex items-center gap-2 font-display text-xs uppercase tracking-widest font-bold px-8 py-4 rounded-none transition-all duration-300 ${
                        highContrast
                          ? 'bg-white text-black hover:bg-neutral-200'
                          : 'bg-brand-primary text-white border border-white hover:bg-brand-accent hover:text-brand-primary hover:border-brand-accent shadow-2xl'
                      }`}
                    >
                      Shop Collection <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={onShopNow}
                      className={`font-display text-xs uppercase tracking-widest font-bold px-8 py-4 rounded-none transition-all duration-300 border ${
                        highContrast
                          ? 'border-white text-white hover:bg-neutral-900 bg-transparent'
                          : 'border-white/30 text-white hover:border-brand-accent hover:text-brand-accent bg-transparent'
                      }`}
                    >
                      Our Story
                    </button>
                  </div>

                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* Manual controls (Arrows) */}
      <button
        onClick={handlePrev}
        className={`absolute left-4 top-1/2 -translate-y-1/2 z-40 p-2 sm:p-3 rounded-full transition-all ${
          highContrast
            ? 'bg-black border border-white text-white hover:bg-neutral-800'
            : 'bg-black/30 text-white hover:bg-black/60 hover:scale-105 border border-white/10'
        }`}
        id="hero-arrow-prev"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={handleNext}
        className={`absolute right-4 top-1/2 -translate-y-1/2 z-40 p-2 sm:p-3 rounded-full transition-all ${
          highContrast
            ? 'bg-black border border-white text-white hover:bg-neutral-800'
            : 'bg-black/30 text-white hover:bg-black/60 hover:scale-105 border border-white/10'
        }`}
        id="hero-arrow-next"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Slide Indicators (Dots) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex gap-2.5">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentSlide
                ? (highContrast ? 'w-8 bg-white' : 'w-8 bg-brand-accent')
                : (highContrast ? 'w-2 bg-neutral-600' : 'w-2 bg-white/45 hover:bg-white/80')
            }`}
            title={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

    </div>
  );
}
