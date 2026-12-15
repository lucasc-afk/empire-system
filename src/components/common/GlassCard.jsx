import React from 'react';
import { motion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  accent = false,
  animate = true,
  delay = 0,
  onClick,
}) {
  const baseClass = `${accent ? 'glass-panel-accent' : 'glass-panel'} rounded-2xl p-5 ${className}`;

  if (!animate) {
    return (
      <div className={baseClass} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      className={baseClass}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
