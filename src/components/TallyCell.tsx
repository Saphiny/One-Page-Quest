import React from 'react';

interface TallyGroupProps {
  filled: number; // 0..5
}

const TallyGroup: React.FC<TallyGroupProps> = ({ filled }) => {
  const verticalXs = [3, 8, 13, 18];
  return (
    <svg viewBox="0 0 22 14" className="w-[22px] h-[14px] shrink-0">
      {verticalXs.map((x, idx) => {
        const isFilled = filled > idx;
        return (
          <line
            key={x}
            x1={x}
            y1={1.5}
            x2={x}
            y2={12.5}
            stroke={isFilled ? '#181614' : '#DDD7CA'}
            strokeWidth={isFilled ? 1.85 : 1.2}
            strokeLinecap="round"
          />
        );
      })}
      {/* 5th diagonal slash */}
      <line
        x1={1}
        y1={11}
        x2={20.5}
        y2={3}
        stroke={filled >= 5 ? '#181614' : '#E5E0D5'}
        strokeWidth={filled >= 5 ? 1.85 : 1}
        strokeLinecap="round"
      />
    </svg>
  );
};

interface TallyCellProps {
  value: number; // 0..20
  highlight?: boolean;
  label?: string;
}

/**
 * Renders 20 tally marks in a 2x2 grid of 5-tally gates, faithful to the original sheet,
 * with a crisp numeric indicator in the bottom-right corner.
 */
export const TallyCell: React.FC<TallyCellProps> = ({
  value,
  highlight = false,
  label,
}) => {
  const clamped = Math.max(0, Math.min(20, value));
  const groups = [0, 1, 2, 3].map((g) =>
    Math.max(0, Math.min(5, clamped - g * 5))
  );

  return (
    <div
      title={label ? `${label} : ${clamped} / 20` : `${clamped} / 20`}
      className={`relative flex flex-col justify-center items-center px-1 py-1 min-h-[38px] transition-colors ${
        highlight ? 'animate-pencil-flash bg-amber-100/60' : ''
      }`}
    >
      <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
        {groups.map((filled, idx) => (
          <TallyGroup key={idx} filled={filled} />
        ))}
      </div>
      <span
        className={`absolute bottom-0 right-1 text-[10px] leading-none font-bold tabular-nums ${
          clamped >= 20
            ? 'text-[#9B2226]'
            : clamped > 0
              ? 'text-[#3A3632]'
              : 'text-[#BDB6A8]'
        }`}
      >
        {clamped}
      </span>
    </div>
  );
};
