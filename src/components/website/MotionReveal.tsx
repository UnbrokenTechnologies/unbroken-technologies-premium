import type { ReactNode, CSSProperties } from 'react';

type Block = { children: ReactNode; className?: string };
type Reveal = Block & {
  delay?: number;
  y?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
};

// The server sends visible content. A single observer adds motion below the fold.
export function RevealBlock({ children, className, delay = 0, y = 26, direction = 'up' }: Reveal) {
  const dx = direction === 'left' ? y : direction === 'right' ? -y : 0;
  const dy = direction === 'up' ? y : direction === 'down' ? -y : 0;
  const style = { '--dx': dx + 'px', '--dy': dy + 'px', animationDelay: delay + 's' } as CSSProperties;
  return <div data-reveal="" style={style} className={className}>{children}</div>;
}

export function RevealItem({
  index = 0, stagger = 0.065, delay = 0, y = 24, className = 'h-full', children,
}: Reveal & { index?: number; stagger?: number }) {
  return (
    <RevealBlock y={y} className={className} delay={delay + Math.min(index, 8) * stagger}>
      {children}
    </RevealBlock>
  );
}

export function HeroTextEntrance({ children, className }: Block) {
  return <div className={className} data-fx="hero">{children}</div>;
}
