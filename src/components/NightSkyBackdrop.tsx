import type { ReactNode } from 'react';

const STARS = [
  { top: '5%', left: '7%', size: 2, delay: '0s', color: '#fce8a8' },
  { top: '11%', left: '19%', size: 2, delay: '0.9s', color: '#fbf2dc' },
  { top: '8%', left: '38%', size: 3, delay: '1.7s', color: '#fad6c2' },
  { top: '14%', left: '66%', size: 2, delay: '0.4s', color: '#fce8a8' },
  { top: '6%', left: '82%', size: 3, delay: '2.1s', color: '#f6cf70' },
  { top: '19%', left: '93%', size: 2, delay: '1.2s', color: '#e7ddfb' },
  { top: '34%', left: '4%', size: 2, delay: '2.5s', color: '#cbbcf6' },
  { top: '41%', left: '95%', size: 2, delay: '0.3s', color: '#f5b89a' },
  { top: '68%', left: '5%', size: 2, delay: '1.5s', color: '#fce8a8' },
  { top: '76%', left: '92%', size: 2, delay: '2.7s', color: '#e7ddfb' },
];

export function NightSkyBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {STARS.map((star, index) => (
          <span
            key={index}
            className="animate-twinkle absolute block"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              boxShadow: `0 0 ${star.size * 3}px ${star.color}66`,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">{children}</div>
    </div>
  );
}
