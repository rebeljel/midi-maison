import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Instagram, Check, Copy, ExternalLink } from 'lucide-react';
import { MidiMaisonLogo } from './components/MidiMaisonLogo';
import { HeroVideo } from './components/HeroVideo';

export default function App() {
  const [copied, setCopied] = useState(false);

  const email = "contact@midi-maison.com";
  const instagramUrl = "https://www.instagram.com/midi.maison";

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="min-h-screen bg-[#fffefb] text-[#2C3E5E] font-sans antialiased flex flex-col justify-between selection:bg-[#38578E]/20 selection:text-[#2C3E5E]">
      
      {/* --- TOP BRAND HEADER --- */}
      <header className="w-full py-0.5 sm:py-6 px-3 sm:px-6 bg-[#fffefb]/90 backdrop-blur-md border-b border-[#38578E]/10 sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Left spacer for symmetry */}
          <div className="w-8 sm:w-10 shrink-0"></div>

          {/* Centered Header Logo */}
          <a href="#" className="flex items-center justify-center group focus:outline-none py-0" aria-label="Midi Maison Home">
            <MidiMaisonLogo size="sm" color="#38578E" />
          </a>

          {/* Muted Instagram Icon in Header (Right side) */}
          <div className="w-8 sm:w-10 flex items-center justify-end shrink-0">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-[#38578E]/50 hover:text-[#38578E] transition-colors rounded-full hover:bg-[#38578E]/10 flex items-center justify-center"
              aria-label="Midi Maison Instagram"
              title="Midi Maison Instagram"
            >
              <Instagram className="w-5 h-5 stroke-[1.5]" />
            </a>
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT AREA --- */}
      <main className="w-full flex-grow flex flex-col items-center">
        
        {/* 1. SCREEN WIDE HERO VIDEO SECTION */}
        <section className="w-full">
          <HeroVideo />
        </section>

        {/* 2. LOGO & ESSENCE SECTION */}
        <section className="w-full max-w-4xl mx-auto px-6 pt-12 pb-16 sm:pt-16 sm:pb-24 text-center flex flex-col items-center">
          
          {/* Main Midi Maison Logo in Full Elegance (Hidden on mobile, visible on sm screen and up) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-10 sm:mb-12 justify-center hidden sm:flex"
          >
            <MidiMaisonLogo size="xl" color="#38578E" />
          </motion.div>

          {/* Subtle Decorative Line (Hidden on mobile, visible on sm screen and up) */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-16 h-[1.5px] bg-[#38578E]/30 mb-10 sm:mb-12 hidden sm:block"
          />

          {/* EXACT REQUESTED TEXT BLOCK WITH ELEGANT SERIF TYPOGRAPHY */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-6 sm:space-y-8 max-w-2xl sm:max-w-3xl text-center px-2"
          >
            <p className="font-cormorant text-2xl sm:text-3xl md:text-4xl leading-snug sm:leading-relaxed text-[#38578E] font-medium tracking-tight">
              We&apos;re Midi Maison, a boutique advertising agency making high-end films for independent businesses.
            </p>

            <p className="font-cormorant text-lg sm:text-xl md:text-2xl leading-relaxed text-[#3B4A62] font-normal">
              We turn your photographs into captivating adverts, made with the same care and imagination a luxury brand gives its own. All without the shoot, the crew, or the expense.
            </p>

            <p className="font-cormorant text-lg sm:text-xl md:text-2xl leading-relaxed text-[#3B4A62] font-normal">
              Our team has thirty years between us in the creative industries, and we started Midi Maison to bring accomplished, converting videos to small businesses like your own.
            </p>
          </motion.div>

          {/* 3. CONTACT EMAIL ADDRESS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-14 sm:mt-16 flex flex-col items-center gap-3"
          >
            <span className="font-cinzel text-xs uppercase tracking-[0.25em] text-[#38578E]/80 font-semibold">
              Get In Touch
            </span>

            <div className="relative group inline-flex items-center gap-2">
              <a
                href={`mailto:${email}`}
                className="font-cormorant text-2xl sm:text-3xl md:text-4xl text-[#38578E] hover:text-[#2A4473] transition-all duration-300 border-b border-[#38578E]/30 hover:border-[#38578E] pb-1 flex items-center gap-2.5 font-medium"
              >
                <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-[#38578E] shrink-0" />
                <span>{email}</span>
              </a>

              {/* Copy Email Button */}
              <button
                onClick={handleCopyEmail}
                className="p-2 text-[#38578E]/60 hover:text-[#38578E] transition-colors rounded-full hover:bg-[#38578E]/10 cursor-pointer"
                title="Copy email address"
                aria-label="Copy email address"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {/* Toast notification when copied */}
            {copied && (
              <motion.span
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-emerald-800 bg-emerald-100/80 px-3.5 py-1 rounded-full border border-emerald-300/60 font-medium"
              >
                Email copied to clipboard!
              </motion.span>
            )}
          </motion.div>

          {/* 4. INSTAGRAM LOGO */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 sm:mt-12 flex flex-col items-center"
          >
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-2.5 p-3 rounded-2xl transition-all duration-300 hover:scale-105"
              aria-label="Midi Maison Instagram"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#fffefb] border border-[#38578E]/20 group-hover:border-[#38578E] shadow-xs group-hover:shadow-md flex items-center justify-center text-[#38578E] group-hover:bg-[#38578E] group-hover:text-white transition-all duration-300">
                <Instagram className="w-7 h-7 sm:w-8 sm:h-8 stroke-[1.75]" />
              </div>
              <span className="font-cinzel text-xs tracking-widest text-[#38578E]/80 group-hover:text-[#38578E] uppercase font-semibold flex items-center gap-1">
                @midi.maison
                <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
            </a>
          </motion.div>

        </section>

      </main>

      {/* --- FOOTER --- */}
      <footer className="w-full py-8 border-t border-[#38578E]/10 text-center bg-[#fffefb] font-cinzel text-xs text-[#38578E]/60 tracking-[0.2em] uppercase">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center">
          <p>© {new Date().getFullYear()} Midi Maison. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
}

