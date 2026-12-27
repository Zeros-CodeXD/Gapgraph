import React from 'react';

interface IconProps {
  className?: string;
}

export const IconCheck: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
  </svg>
);

export const IconAlertTriangle: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M8 2.2L14 13H2L8 2.2Z" />
    <path d="M8 6.5V9.2" />
    <circle cx="8" cy="11.2" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconXCircle: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="8" cy="8" r="6" />
    <path d="M5.8 5.8L10.2 10.2M10.2 5.8L5.8 10.2" />
  </svg>
);

export const IconLock: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3.5" y="7" width="9" height="6.5" rx="1.2" />
    <path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" />
  </svg>
);

export const IconArrowRight: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M13 8H3M6.5 4.5L3 8l3.5 3.5" />
  </svg>
);

export const IconCopy: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1" />
    <path d="M10.5 5.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h1.5" />
  </svg>
);

export const IconPlay: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4.5 3.2L12.5 8l-8 4.8V3.2Z" />
  </svg>
);

export const IconPause: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
    <rect x="4" y="3" width="3" height="10" rx="0.6" />
    <rect x="9" y="3" width="3" height="10" rx="0.6" />
  </svg>
);

export const IconRotateCcw: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M3 7.5a5 5 0 1 1 1.4 3.6" />
    <path d="M3 4.2v3.3h3.3" />
  </svg>
);

export const IconSliders: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M2.5 4h11M2.5 8h11M2.5 12h11" />
    <circle cx="5.5" cy="4" r="1.4" fill="#fafaf8" />
    <circle cx="10.5" cy="8" r="1.4" fill="#fafaf8" />
    <circle cx="6.5" cy="12" r="1.4" fill="#fafaf8" />
  </svg>
);

export const IconShare: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M6.8 9.2l2.4-2.4" />
    <path d="M8.8 5.2l1-1a2.2 2.2 0 1 1 3.1 3.1l-1 1" />
    <path d="M7.2 10.8l-1 1a2.2 2.2 0 0 1-3.1-3.1l1-1" />
  </svg>
);

export const IconGraphMark: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="5" cy="12" r="2.5" fill="#b91c1c" stroke="#14181f" />
    <circle cx="12" cy="6" r="2.5" fill="#fef7e6" stroke="#14181f" />
    <circle cx="19" cy="14" r="2.5" fill="#eefaf2" stroke="#14181f" />
    <path d="M7.2 10.5l2.6-2.7M7.4 12.6l9.1 1.2M14.1 7.6l3.2 4.4" />
  </svg>
);
