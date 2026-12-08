import React from 'react';
import { motion } from 'motion/react';

export const SLOW_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  distance?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.95,
  distance = 28,
  direction = 'up',
}) => {
  const offset =
    direction === 'up'
      ? { x: 0, y: distance }
      : direction === 'down'
      ? { x: 0, y: -distance }
      : direction === 'left'
      ? { x: distance, y: 0 }
      : direction === 'right'
      ? { x: -distance, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y, scale: 0.985 }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{
        duration,
        delay,
        ease: SLOW_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface RevealGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

export const RevealGroup: React.FC<RevealGroupProps> = ({
  children,
  className = '',
  stagger = 0.11,
  delayChildren = 0.06,
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.02 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface RevealItemProps {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  duration?: number;
}

export const RevealItem: React.FC<RevealItemProps> = ({
  children,
  className = '',
  distance = 22,
  duration = 0.85,
}) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: distance, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration,
            ease: SLOW_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
