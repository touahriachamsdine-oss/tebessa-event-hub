
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { Rocket, FlaskConical, Brain, Code2, Cpu, Atom, Zap, Lightbulb, Sigma, GitFork } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

interface IconInstance {
  id: string;
  Component: React.FC<LucideProps>;
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  size: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

const iconComponents = [Rocket, FlaskConical, Brain, Code2, Cpu, Atom, Zap, Lightbulb, Sigma, GitFork];
const NUM_ICON_TYPES = iconComponents.length;
const ICON_INSTANCES_PER_TYPE = 3; // Increased from 2
const TOTAL_ICONS = NUM_ICON_TYPES * ICON_INSTANCES_PER_TYPE;

const FloatingIcons: React.FC = () => {
  const [icons, setIcons] = useState<IconInstance[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number | null>(null);

  const initializeIcons = useCallback(() => {
    const newIcons: IconInstance[] = [];
    const { innerWidth, innerHeight } = window;

    for (let i = 0; i < TOTAL_ICONS; i++) {
      const Component = iconComponents[i % NUM_ICON_TYPES];
      newIcons.push({
        id: `icon-${i}`,
        Component,
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: (Math.random() - 0.5) * 0.3, 
        vy: (Math.random() - 0.5) * 0.3, 
        size: Math.random() * 20 + 20, 
        opacity: Math.random() * 0.08 + 0.07, // Increased from 0.05 + 0.05 (0.05-0.1) to 0.07-0.15
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
      });
    }
    setIcons(newIcons);
  }, []);

  useEffect(() => {
    initializeIcons();
    window.addEventListener('resize', initializeIcons);
    return () => {
      window.removeEventListener('resize', initializeIcons);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [initializeIcons]);

  useEffect(() => {
    const animate = () => {
      setIcons(prevIcons =>
        prevIcons.map(icon => {
          let newX = icon.x + icon.vx;
          let newY = icon.y + icon.vy;
          let newVx = icon.vx;
          let newVy = icon.vy;
          const newRotation = icon.rotation + icon.rotationSpeed;

          const screenWidth = window.innerWidth;
          const screenHeight = window.innerHeight;

          // Screen wrapping
          if (newX < -icon.size) newX = screenWidth + icon.size;
          if (newX > screenWidth + icon.size) newX = -icon.size;
          if (newY < -icon.size) newY = screenHeight + icon.size;
          if (newY > screenHeight + icon.size) newY = -icon.size;
          
          return { ...icon, x: newX, y: newY, vx: newVx, vy: newVy, rotation: newRotation };
        })
      );
      animationFrameId.current = requestAnimationFrame(animate);
    };

    if (icons.length > 0) {
      animationFrameId.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [icons]);


  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full -z-10 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {icons.map(({ id, Component, x, y, size, opacity, rotation }) => (
        <Component
          key={id}
          className="absolute text-[hsl(var(--primary))]"
          style={{
            left: x,
            top: y,
            width: size,
            height: size,
            opacity: opacity,
            transform: `rotate(${rotation}deg)`,
            transition: 'opacity 0.5s ease-in-out', 
          }}
        />
      ))}
    </div>
  );
};

export default function FloatingIconsBackground() {
  const pathname = usePathname();

  if (pathname === '/' || pathname === '/ai' || pathname.startsWith('/ai/')) {
    return null;
  }

  return <FloatingIcons />;
}
