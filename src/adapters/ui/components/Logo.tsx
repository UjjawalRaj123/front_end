import React from 'react';

export const Logo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  return (
    <div className={`${sizeClasses[size]} relative`}>
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background circle */}
        <circle cx="100" cy="100" r="95" fill="#7dd3c0" opacity="0.1" stroke="#7dd3c0" strokeWidth="2" />

        {/* Ship body */}
        <g id="ship">
          {/* Main mast */}
          <line x1="100" y1="40" x2="100" y2="85" stroke="#1a1a1a" strokeWidth="3" />

          {/* Top sail 1 */}
          <polygon points="100,50 120,65 100,70" fill="#1a1a1a" opacity="0.9" />

          {/* Top sail 2 */}
          <polygon points="100,55 85,70 100,75" fill="#1a1a1a" opacity="0.8" />

          {/* Cross beam */}
          <line x1="85" y1="65" x2="115" y2="65" stroke="#1a1a1a" strokeWidth="2" />

          {/* Ship deck */}
          <path d="M 75 90 Q 75 85 100 85 Q 125 85 125 90 L 120 105 L 80 105 Z" fill="#1a1a1a" />

          {/* Ship hull */}
          <path
            d="M 70 105 Q 65 115 70 135 L 130 135 Q 135 115 130 105 Z"
            fill="#1a1a1a"
            opacity="0.95"
          />

          {/* Hull details */}
          <circle cx="85" cy="125" r="2" fill="#7dd3c0" />
          <circle cx="100" cy="128" r="2" fill="#7dd3c0" />
          <circle cx="115" cy="125" r="2" fill="#7dd3c0" />
        </g>

        {/* Waves */}
        <g id="waves" stroke="#7dd3c0" strokeWidth="2.5" fill="none" strokeLinecap="round">
          {/* Top wave */}
          <path d="M 50 145 Q 60 140 70 145 T 90 145 T 110 145 T 130 145 T 150 145" />

          {/* Middle wave */}
          <path d="M 45 158 Q 55 153 65 158 T 85 158 T 105 158 T 125 158 T 145 158 T 165 158" />

          {/* Bottom wave */}
          <path d="M 50 170 Q 60 165 70 170 T 90 170 T 110 170 T 130 170 T 150 170" />
        </g>

        {/* Decorative circles around ship */}
        <circle cx="100" cy="100" r="88" fill="none" stroke="#7dd3c0" strokeWidth="1" opacity="0.3" />
      </svg>
    </div>
  );
};
