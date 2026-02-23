
import React from 'react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "w-10 h-10" }) => {
  return (
    <svg 
      viewBox="0 0 512 512" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 
        Official WEPACK Brandmark Implementation:
        - Background: Orange (#F97316) Rounded Square
        - Foreground: White stylized isometric 'WE' cube
        - Visual Logic: Three "L" shaped ribbons wrapping around an isometric cube.
      */}
      
      {/* Background Container */}
      <rect width="512" height="512" rx="120" fill="#F97316"/>
      
      {/* Stylized 'WE' Shape */}
      <g transform="translate(256, 260)">
        {/* Ribbon 1 (Top/Outer) */}
        <path 
          d="M-150 -60 L-100 -90 L0 -150 L150 -60 V20 L0 110 L-150 20 V-60Z" 
          fill="white"
        />
        
        {/* Gaps (Orange Cutouts) to form the letter 'W' on the left face */}
        <path 
          d="M-105 -50 V85 L-90 94 V-41 Z" 
          fill="#F97316" 
        />
        <path 
          d="M-60 -25 V110 L-45 119 V-16 Z" 
          fill="#F97316" 
        />
        
        {/* Gaps (Orange Cutouts) to form the letter 'E' on the right face */}
        <path 
          d="M20 20 L135 -45 V-20 L20 45 Z" 
          fill="#F97316" 
        />
        <path 
          d="M20 100 L135 35 V60 L20 125 Z" 
          fill="#F97316" 
        />
        
        {/* Gaps (Orange Cutouts) on the Top face for continuity */}
        <path 
          d="M-105 -50 L-15 -105 L0 -96 L-90 -41 Z" 
          fill="#F97316" 
        />
        <path 
          d="M-60 -25 L30 -80 L45 -71 L-45 -16 Z" 
          fill="#F97316" 
        />
      </g>
    </svg>
  );
};

export default Logo;
