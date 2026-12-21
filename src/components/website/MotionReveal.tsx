'use client';

import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from './useReducedMotion';

const ENTERPRISE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export function RevealBlock({
  children,
  className,
  delay = 0,
  y = 26,
  direction = 'up',
}: RevealBlockProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === 'up'
      ? { x: 0, y }
      : direction === 'down'
        ? { x: 0, y: -y }
        : direction === 'left'
          ? { x: y, y: 0 }
          : direction === 'right'
            ? { x: -y, y: 0 }
            : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      transition={{ duration: 0.52, delay, ease: ENTERPRISE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface RevealItemProps {
  children: React.ReactNode;
  index?: number;
  stagger?: number;
  delay?: number;
  y?: number;
  className?: string;
}

export function RevealItem({
  children,
  index = 0,
  stagger = 0.065,
  delay = 0,
  y = 24,
  className = 'h-full',
}: RevealItemProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.52,
        delay: delay + Math.min(index, 8) * stagger,
        ease: ENTERPRISE_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroTextEntrance({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 1, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: ENTERPRISE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
