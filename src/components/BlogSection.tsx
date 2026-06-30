import React, { useState } from 'react';
import { BookOpen, Calendar, User, ArrowLeft, Clock, Share2, Facebook, Twitter, Link, ArrowRight } from 'lucide-react';
import { BlogPost } from '../types';

interface BlogSectionProps {
  blogs: BlogPost[];
  onSelectCategory: (category: string) => void;
  highContrast: boolean;
}

export default function BlogSection({ blogs, onSelectCategory, highContrast }: BlogSectionProps) {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [shareSuccess, setShareSuccess] = useState(false);

  const categories = ['All', 'Backpack Guides', 'Product Care', 'Travel Tips'];

  const filteredBlogs = activeCategory === 'All'
    ? blogs
    : blogs.filter(b => b.category === activeCategory);

  const handleShareClick = () => {
    setShareSuccess(true);
    setTimeout(() => setShareSuccess(false), 2000);
  };

  if (selectedPost) {
    return (
      <div className={`py-12 animate-fade-in transition-all ${
        highContrast ? 'bg-black text-white' : 'bg-white text-brand-primary'
      }`} id={`blog-post-view-${selectedPost.id}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          {/* Back to feed button */}
          <button
            onClick={() => setSelectedPost(null)}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mb-8 opacity-75 hover:opacity-100"
            id="back-to-blogs-feed"
          >
            <ArrowLeft className="w-4.5 h-4.5" /> Back to Editorial Feed
          </button>

          {/* Article Header */}
          <div className="space-y-4 mb-8">
            <span className={`text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1 rounded-full ${
              highContrast ? 'bg-white text-black' : 'bg-brand-accent/20 text-brand-accent'
            }`}>
              {selectedPost.category}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display leading-tight uppercase">
              {selectedPost.title}
            </h1>
            
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs opacity-65 border-y py-3 border-dashed">
              <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-brand-accent" /> By {selectedPost.author} ({selectedPost.authorRole})</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Published: {selectedPost.date}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {selectedPost.readTime}</span>
            </div>
          </div>

          {/* Hero Image */}
          <div className="aspect-[16/9] w-full rounded-2xl overflow-hidden mb-10 border shadow-sm">
            <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </div>

          {/* Article Content Layout */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Share & tags Left Column */}
            <div className="md:col-span-1 space-y-6">
              <div className="sticky top-28 space-y-6">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest block mb-2 opacity-65">Share Story</span>
                  <div className="flex gap-2.5">
                    <button onClick={handleShareClick} className="p-2 border rounded-full hover:bg-gray-100 transition-all text-gray-500 hover:text-brand-primary">
                      <Facebook className="w-4 h-4" />
                    </button>
                    <button onClick={handleShareClick} className="p-2 border rounded-full hover:bg-gray-100 transition-all text-gray-500 hover:text-brand-primary">
                      <Twitter className="w-4 h-4" />
                    </button>
                    <button onClick={handleShareClick} className="p-2 border rounded-full hover:bg-gray-100 transition-all text-gray-500 hover:text-brand-primary relative">
                      <Link className="w-4 h-4" />
                    </button>
                  </div>
                  {shareSuccess && (
                    <span className="text-[10px] text-emerald-600 font-bold block mt-2 animate-pulse">Link Copied!</span>
                  )}
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest block mb-2.5 opacity-65">Chronicle Tags</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPost.tags.map(t => (
                      <span key={t} className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded border">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Main content Right Column */}
            <div className="md:col-span-3 prose max-w-none text-sm leading-relaxed space-y-6 font-sans font-light">
              {/* Parse headers/lists simply */}
              {selectedPost.content.split('\n\n').map((para, i) => {
                if (para.startsWith('###')) {
                  return <h3 key={i} className="text-lg font-bold font-display uppercase tracking-wide pt-4 mb-2">{para.replace('###', '').trim()}</h3>;
                }
                if (para.startsWith('*')) {
                  return (
                    <ul key={i} className="list-disc pl-5 space-y-1 opacity-90 my-3 font-normal">
                      {para.split('\n').map((li, idx) => (
                        <li key={idx}>{li.replace('*', '').trim()}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i} className="opacity-90">{para}</p>;
              })}
            </div>

          </div>

          {/* Bottom Call to Action banner */}
          <div className="mt-16 p-8 rounded-2xl border text-center space-y-4 bg-brand-secondary/40 relative overflow-hidden" id="blog-cta-banner">
            <span className="text-[10px] font-mono font-bold tracking-widest text-brand-accent block">ARCHITECTURAL SELECTION</span>
            <h3 className="text-lg font-bold uppercase font-display max-w-md mx-auto">Elevate Your Daily Carry Mechanics Immediately</h3>
            <p className="text-xs opacity-75 max-w-md mx-auto leading-relaxed">
              Browse our full catalog of waterproof technical gear, Italian full-grain leather, and travel rucksacks designed with premium gravity-mesh suspension.
            </p>
            <button
              onClick={() => {
                onSelectCategory(selectedPost.category);
                setSelectedPost(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-6 py-3 bg-brand-primary text-white rounded-full hover:bg-brand-accent hover:text-brand-primary transition-all mt-2"
            >
              Shop Collection <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className={`py-12 transition-all ${
      highContrast ? 'bg-black text-white' : 'bg-white'
    }`} id="blogs-editorial-directory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b">
          <div>
            <span className={`text-xs font-semibold tracking-[0.25em] uppercase block mb-2 ${
              highContrast ? 'text-white' : 'text-brand-accent'
            }`}>
              THE BAG ADDICT PRESS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
              EDITORIAL MAGAZINE
            </h2>
          </div>

          {/* Category Tabs list */}
          <div className="flex flex-wrap gap-1.5 mt-4 md:mt-0 font-display text-[11px] font-bold uppercase tracking-wider">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg border transition-all ${
                  activeCategory === cat
                    ? (highContrast ? 'bg-white text-black border-white' : 'border-brand-primary bg-brand-primary text-white')
                    : 'border-gray-200 hover:border-gray-400 bg-white text-brand-primary'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Blogs grid feed */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="blogs-directory-grid">
          {filteredBlogs.map(blog => (
            <div
              key={blog.id}
              onClick={() => setSelectedPost(blog)}
              className={`group flex flex-col justify-between cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 ${
                highContrast
                  ? 'border-2 border-white bg-black hover:bg-neutral-900'
                  : 'border border-gray-100 bg-white hover:shadow-xl hover:-translate-y-1'
              }`}
            >
              <div>
                {/* Image */}
                <div className="aspect-[16/10] w-full overflow-hidden bg-brand-secondary relative">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-3 left-3 bg-brand-primary text-white text-[9px] font-bold tracking-widest font-mono uppercase px-2.5 py-1 rounded">
                    {blog.readTime}
                  </span>
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <span className={`text-[10px] font-mono font-semibold tracking-widest uppercase block ${
                    highContrast ? 'text-white' : 'text-brand-accent'
                  }`}>
                    {blog.category}
                  </span>
                  <h3 className="font-display font-bold text-base leading-snug tracking-tight uppercase group-hover:text-brand-accent transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-xs opacity-70 leading-relaxed line-clamp-3 font-sans font-light">
                    {blog.summary}
                  </p>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="p-5 border-t border-dashed border-gray-100 mt-auto flex items-center justify-between text-[11px] opacity-65">
                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> By {blog.author}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {blog.date}</span>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
