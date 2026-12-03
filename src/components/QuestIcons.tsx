import React from 'react';
import type { DieValue, EquipmentSymbol } from '../engine/types';

interface IconProps {
  className?: string;
}

export const ForceIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
    <path d="M13 19l6-6" />
    <path d="M16 16l4 4" />
    <path d="M19 21l2-2" />
    <path d="M9.5 17.5L21 6V3h-3L6.5 14.5" />
    <path d="M11 19l-6-6" />
    <path d="M8 16l-4 4" />
    <path d="M5 21l-2-2" />
  </svg>
);

export const PrecisionIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" />
    <circle cx="12" cy="12" r="5.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

export const GoldIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="12" cy="7" rx="7" ry="3.2" />
    <path d="M5 7v4.5c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2V7" />
    <path d="M5 11.5V16c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2v-4.5" />
  </svg>
);

export const RerollIcon: React.FC<{
  state: 'active' | 'used' | 'grey';
  className?: string;
}> = ({ state, className = 'w-5 h-5' }) => {
  const strokeColor =
    state === 'grey' ? '#C7C1B5' : state === 'used' ? '#5A554E' : '#181614';
  const boxStroke = state === 'grey' ? '#D4CEC0' : '#181614';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label={
        state === 'active'
          ? 'Relance disponible'
          : state === 'used'
            ? 'Relance utilisée'
            : 'Relance verrouillée'
      }
    >
      <rect
        x="1.5"
        y="1.5"
        width="21"
        height="21"
        rx="3.5"
        fill={state === 'grey' ? '#F7F3E8' : '#FFFDF7'}
        stroke={boxStroke}
        strokeWidth={state === 'grey' ? '1.3' : '2'}
        strokeDasharray={state === 'grey' ? '2.5 2' : undefined}
      />
      <path
        d="M6 10V7.5C6 6.7 6.7 6 7.5 6H16L14.2 4.2"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 14v2.5c0 .8-.7 1.5-1.5 1.5H8l1.8 1.8"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 7.5v4"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M6 12.5v4"
        stroke={strokeColor}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {state === 'used' && (
        <>
          <path
            d="M4.5 4.5L19.5 19.5"
            stroke="#9B2226"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M19.5 4.5L4.5 19.5"
            stroke="#9B2226"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
};

export const ChestIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="3" y="6" width="18" height="14" rx="2" />
    <path d="M3 11h18" />
    <path d="M10 11v3h4v-3" />
    <path d="M7 6v14" />
    <path d="M17 6v14" />
  </svg>
);

export const SkullIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2C7.03 2 3 5.8 3 10.5c0 2.7 1.35 5.1 3.5 6.65V20a1 1 0 001 1h2v-2h1.5v2h2v-2h1.5v2h2a1 1 0 001-1v-2.85c2.15-1.55 3.5-3.95 3.5-6.65C21 5.8 16.97 2 12 2zm-3 10a1.75 1.75 0 110-3.5 1.75 1.75 0 010 3.5zm6 0a1.75 1.75 0 110-3.5 1.75 1.75 0 010 3.5zm-3 3.2l-1.2-1.7h2.4L12 15.2z" />
  </svg>
);

export const EquipmentSymbolIcon: React.FC<{
  symbol: EquipmentSymbol;
  className?: string;
}> = ({ symbol, className = 'w-4 h-4' }) => {
  switch (symbol) {
    case 'instant':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'permanent':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z" />
        </svg>
      );
    case 'cumulative':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          className={className}
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'combat':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
          className={className}
        >
          <circle cx="12" cy="12" r="5" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" />
        </svg>
      );
  }
};

const PIP_POSITIONS: Record<DieValue, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

export const DieFaceSvg: React.FC<{
  value: DieValue;
  className?: string;
  inverted?: boolean;
}> = ({ value, className = 'w-8 h-8', inverted = false }) => {
  const pips = PIP_POSITIONS[value];
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-label={`Dé ${value}`}
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="16"
        fill={inverted ? '#181614' : '#FFFDF8'}
        stroke={inverted ? '#FFFDF8' : '#181614'}
        strokeWidth="7"
      />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="9.5"
          fill={inverted ? '#FFFDF8' : '#181614'}
        />
      ))}
    </svg>
  );
};
