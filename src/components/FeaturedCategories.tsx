import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FeaturedCategoriesProps {
  onSelectCategory: (category: string) => void;
  highContrast: boolean;
}

const CATEGORIES = [
  {
    name: 'Leather Backpacks',
    label: 'The Executive Heritage',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=600',
    gridArea: 'md:col-span-2 md:row-span-1',
  },
  {
    name: 'Travel Backpacks',
    label: 'Global Explorers',
    image: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=600',
    gridArea: 'md:col-span-1 md:row-span-1',
  },
  {
    name: 'Waterproof Bags',
    label: 'Storm-Proof Tech Armor',
    image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&q=80&w=600',
    gridArea: 'md:col-span-1 md:row-span-1',
  },
  {
    name: 'School Backpacks',
    label: 'Academic Campus Classics',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600',
    gridArea: 'md:col-span-2 md:row-span-1',
  }
];

export default function FeaturedCategories({ onSelectCategory, highContrast }: FeaturedCategoriesProps) {
  return (
    <section className={`py-16 transition-colors duration-300 ${
      highContrast ? 'bg-black text-white' : 'bg-white'
    }`} id="curated-lookbook-categories">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className={`text-xs font-semibold tracking-[0.25em] uppercase block mb-2 ${
              highContrast ? 'text-white' : 'text-brand-accent'
            }`}>
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
              DISCOVER LIFESTYLE ARCHITECTURES
            </h2>
          </div>
          <p className="text-sm opacity-70 max-w-sm mt-4 md:mt-0 font-sans font-light">
            Each bag in our specialized categories is engineered with specific weight distributions and custom closures to fit your unique daily journeys.
          </p>
        </div>

        {/* Bento Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="bento-category-grid">
          {CATEGORIES.map((cat, index) => (
            <div
              key={index}
              onClick={() => onSelectCategory(cat.name)}
              className={`relative overflow-hidden group rounded-none cursor-pointer h-72 transition-all ${cat.gridArea} ${
                highContrast 
                  ? 'border-2 border-white' 
                  : 'border border-gray-200 hover:border-brand-accent hover:shadow-2xl'
              }`}
            >
              {/* Overlay with color styling */}
              <div className={`absolute inset-0 z-10 transition-colors duration-500 ${
                highContrast
                  ? 'bg-black/50 group-hover:bg-black/25'
                  : 'bg-gradient-to-t from-neutral-950/80 via-neutral-900/30 to-transparent group-hover:from-neutral-950/90'
              }`} />

              {/* Animated image */}
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />

              {/* Category Info text */}
              <div className="absolute inset-x-0 bottom-0 p-6 z-20 flex items-end justify-between">
                <div>
                  <span className={`text-[10px] font-mono tracking-widest uppercase block mb-1.5 ${
                    highContrast ? 'text-white underline' : 'text-brand-accent'
                  }`}>
                    {cat.label}
                  </span>
                  <h3 className="text-white text-lg sm:text-xl font-bold font-display tracking-tight leading-tight uppercase">
                    {cat.name}
                  </h3>
                </div>

                <div className={`p-3 rounded-full transition-all duration-300 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 ${
                  highContrast ? 'bg-white text-black' : 'bg-brand-accent text-brand-primary'
                }`}>
                  <ArrowRight className="w-4.5 h-4.5" />
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
