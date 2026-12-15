import React from 'react';
import { CE_EMBLEM_SVG, CE_FLAG_SVG, WE_EMBLEM_SVG, WE_FLAG_SVG } from '../../config/defaults';
import { useEmpire } from '../../contexts/EmpireContext';

export default function EmpireEmblem({ empire = 'CE', type = 'emblem', className = 'w-10 h-10' }) {
  const { config } = useEmpire();
  const emp = config?.empires?.[empire] || config?.empires?.CE;

  const fallback =
    type === 'flag'
      ? empire === 'WE'
        ? WE_FLAG_SVG
        : CE_FLAG_SVG
      : empire === 'WE'
      ? WE_EMBLEM_SVG
      : CE_EMBLEM_SVG;

  const src = type === 'flag' ? emp?.flagUrl || fallback : emp?.emblemUrl || fallback;

  return (
    <img
      src={src}
      alt={`${empire} ${type}`}
      crossOrigin="anonymous"
      className={`${className} object-contain select-none`}
    />
  );
}
