import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: 'section' | 'article' | 'div';
  ariaLabel?: string;
}

export function Card({
  children,
  className = '',
  as: Component = 'div',
  ariaLabel,
}: CardProps) {
  return (
    <Component
      aria-label={ariaLabel}
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs ${className}`}
    >
      {children}
    </Component>
  );
}
