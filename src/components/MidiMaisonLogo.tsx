import React, { useState } from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  color?: string;
}

export const MidiMaisonLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'lg',
  showText = true,
  color = '#5881C8',
}) => {
  const [imgSrc, setImgSrc] = useState<string>('/Logo.png');
  const [errorCount, setErrorCount] = useState<number>(0);

  const handleImageError = () => {
    if (errorCount === 0) {
      setImgSrc('/assets/Logo.png');
      setErrorCount(1);
    } else if (errorCount === 1) {
      setImgSrc('./Logo.png');
      setErrorCount(2);
    } else if (errorCount === 2) {
      setImgSrc('/src/assets/Logo.png');
      setErrorCount(3);
    } else {
      setErrorCount(4); // Fallback to SVG
    }
  };

  // Scale factor mapping for PNG image
  const imgWidths = {
    sm: 'w-28 sm:w-36',
    md: 'w-48 sm:w-60',
    lg: 'w-64 sm:w-80 md:w-[360px]',
    xl: 'w-80 sm:w-96 md:w-[460px]',
  }[size];

  // If PNG image is loading/loaded (before exhausting fallbacks)
  if (errorCount < 4) {
    return (
      <div className={`flex flex-col items-center justify-center select-none ${className}`}>
        <img
          src={imgSrc}
          alt="Midi Maison"
          onError={handleImageError}
          className={`${imgWidths} h-auto object-contain transition-all duration-300 drop-shadow-sm`}
        />
      </div>
    );
  }

  // Scale factor mapping for SVG
  const dimensions = {
    sm: { width: 140, height: 110, emblemScale: 0.7 },
    md: { width: 220, height: 170, emblemScale: 1.0 },
    lg: { width: 320, height: 240, emblemScale: 1.4 },
    xl: { width: 440, height: 320, emblemScale: 1.9 },
  }[size];

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 400 300"
        className="w-full h-auto max-w-full transition-all duration-300"
        style={{ width: `${dimensions.width}px`, color }}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Midi Maison Logo"
      >
        <defs>
          <style>{`
            .logo-text {
              font-family: 'Pinyon Script', 'Alex Brush', 'Playfair Display', cursive, serif;
              font-style: italic;
            }
            .monogram-text {
              font-family: 'Pinyon Script', 'Great Vibes', cursive, serif;
              font-style: italic;
              font-weight: 400;
            }
          `}</style>
        </defs>

        {/* --- SCALLOPED EMBLEM --- */}
        <g transform="translate(200, 100)">
          {/* Outer Scalloped Crest */}
          <path
            d="M 0,-62 
               C 10,-62 18,-56 26,-56 
               C 34,-56 42,-62 50,-52 
               C 58,-42 54,-32 58,-22 
               C 62,-12 66,0 62,10 
               C 58,20 58,30 50,42 
               C 42,54 32,50 22,54 
               C 12,58 0,62 -10,62 
               C -20,62 -30,56 -42,50 
               C -54,44 -50,32 -54,22 
               C -58,12 -62,0 -58,-10 
               C -54,-20 -54,-30 -48,-42 
               C -42,-54 -30,-52 -20,-56 
               C -10,-60 0,-62 0,-62 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Inner Scalloped Crest (Double line) */}
          <path
            d="M 0,-54 
               C 8,-54 15,-49 22,-49 
               C 29,-49 36,-54 43,-45 
               C 50,-36 46,-27 50,-18 
               C 54,-9 57,0 54,8 
               C 51,16 50,25 43,35 
               C 36,45 28,42 19,45 
               C 10,48 0,52 -8,52 
               C -16,52 -25,48 -35,43 
               C -45,38 -42,28 -45,19 
               C -48,10 -52,0 -49,-8 
               C -46,-16 -46,-25 -41,-35 
               C -36,-45 -26,-43 -17,-47 
               C -8,-51 0,-54 0,-54 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Precise 8-lobe Ornate Crest Path for exact screenshot fidelity */}
          <path
            d="
              M 0, -58
              C 12,-58 18,-50 26,-50
              C 34,-50 42,-58 50,-46
              C 58,-34 50,-26 50,-18
              C 50,-10 58,-2 58,0
              C 58,2 50,10 50,18
              C 50,26 58,34 50,46
              C 42,58 34,50 26,50
              C 18,50 12,58 0,58
              C -12,58 -18,50 -26,50
              C -34,50 -42,58 -50,46
              C -58,34 -50,26 -50,18
              C -50,10 -58,2 -58,0
              C -58,-2 -50,-10 -50,-18
              C -50,-26 -58,-34 -50,-46
              C -42,-58 -34,-50 -26,-50
              C -18,-50 -12,-58 0,-58 Z
            "
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interlocking Monogram MM */}
          <text
            x="-16"
            y="12"
            className="monogram-text"
            fontSize="52"
            fill="currentColor"
            textAnchor="middle"
            transform="skewX(-12)"
          >
            M
          </text>
          <text
            x="14"
            y="22"
            className="monogram-text"
            fontSize="48"
            fill="currentColor"
            textAnchor="middle"
            transform="skewX(-12)"
          >
            M
          </text>
        </g>

        {/* --- LOGO TEXT "Midi Maison" --- */}
        {showText && (
          <g transform="translate(200, 235)">
            <text
              x="0"
              y="0"
              className="logo-text"
              fontSize="68"
              fill="currentColor"
              textAnchor="middle"
              letterSpacing="0.5"
            >
              Midi Maison
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
