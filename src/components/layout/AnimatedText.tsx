
"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

interface AnimatedTextProps {
  textKey: string;
  tag?: keyof JSX.IntrinsicElements;
  className?: string;
  baseDelay?: number; // ms
  stagger?: number; // ms
  charClassName?: string;
}

const AnimatedText: React.FC<AnimatedTextProps> = ({
  textKey,
  tag = 'span',
  className,
  baseDelay = 0,
  stagger = 30, // ms per character
  charClassName = "",
}) => {
  const { t, language } = useTranslation();
  const textToAnimate = t(textKey);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 10); // Small delay to ensure hydration
    return () => clearTimeout(timer);
  }, []);

  const characters = useMemo(() => {
    return textToAnimate.split('').map((char, index) => ({
      char,
      id: `${textKey}-char-${index}`,
    }));
  }, [textToAnimate, textKey]);

  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const animationClass = dir === 'ltr' ? 'animate-char-reveal-ltr' : 'animate-char-reveal-rtl';

  const Tag = tag;

  if (!isMounted) {
    // Render static text on SSR or before hydration to avoid mismatch and ensure visibility
    return <Tag className={className}>{textToAnimate}</Tag>;
  }

  return (
    <Tag className={className} aria-label={textToAnimate}>
      {characters.map((item, index) => (
        <span
          key={item.id}
          className={`inline-block opacity-0 ${animationClass} ${charClassName}`}
          style={{ animationDelay: `${baseDelay + index * stagger}ms` }}
          aria-hidden="true" // Hide from screen readers as the full label is on parent
        >
          {item.char === ' ' ? '\u00A0' : item.char} {/* Non-breaking space for spaces */}
        </span>
      ))}
    </Tag>
  );
};

export default AnimatedText;
