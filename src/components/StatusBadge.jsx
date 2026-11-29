import React from 'react';

/**
 * Strict 4-color utilitarian badge system.
 * Uses only Primary (#16324F), Secondary (#64748B), Surface (#F4F6F8), Accent (#D97706), and white.
 */
export function StatusBadge({ label, tone = 'neutral' }) {
  const styles = {
    primary: 'bg-primary text-white border-primary',
    accent: 'bg-accent/15 text-accent border-accent/40',
    accentSolid: 'bg-accent text-white border-accent',
    secondary: 'bg-secondary/15 text-secondary border-secondary/35',
    neutral: 'bg-surface text-primary border-secondary/35',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-semibold uppercase tracking-wide border rounded-[2px] whitespace-nowrap ${
        styles[tone] || styles.neutral
      }`}
    >
      {label}
    </span>
  );
}

export function animalStatusTone(status) {
  if (status === 'Active') return 'primary';
  if (status === 'Quarantined') return 'accentSolid';
  if (status === 'Sold') return 'secondary';
  return 'neutral';
}

export function breedingOutcomeTone(outcome) {
  if (outcome === 'Pregnant' || outcome === 'Incubating') return 'accent';
  if (outcome === 'Delivered') return 'primary';
  if (outcome === 'Scheduled') return 'neutral';
  return 'secondary';
}

export function harvestCategoryTone(category) {
  if (category === 'Terminal / Processing') return 'accent';
  return 'primary';
}

export function cropStatusTone(status) {
  if (status === 'Ready') return 'accent';
  if (status === 'Growing') return 'primary';
  if (status === 'Seeded') return 'neutral';
  return 'secondary';
}
