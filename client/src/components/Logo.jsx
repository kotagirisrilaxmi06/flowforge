import React from 'react';

export default function Logo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      {/* Outer hexagon */}
      <path d="M18 2L32 10V26L18 34L4 26V10L18 2Z" fill="url(#grad1)" opacity="0.15" />
      <path d="M18 2L32 10V26L18 34L4 26V10L18 2Z" stroke="url(#grad1)" strokeWidth="1.5" fill="none" />
      {/* Inner flow arrows */}
      <path d="M10 14h6l-2-2m2 2l-2 2" stroke="url(#grad1)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 18h8" stroke="url(#grad2)" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M20 22h6l-2-2m2 2l-2 2" stroke="url(#grad1)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      {/* Center dot */}
      <circle cx="18" cy="18" r="2.5" fill="url(#grad1)" />
    </svg>
  );
}
