import type { ReactNode } from 'react';

interface Props {
  title?: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export default function NeonPanel({
  title,
  subtitle,
  right,
  className = '',
  bodyClassName = '',
  children,
}: Props) {
  return (
    <div className={`neon-panel scanline ${className}`}>
      <span className="neon-corner neon-corner-tl" />
      <span className="neon-corner neon-corner-tr" />
      <span className="neon-corner neon-corner-bl" />
      <span className="neon-corner neon-corner-br" />
      {(title || right) && (
        <div className="flex items-center px-4 h-9 border-b border-[rgba(0,229,255,0.12)] relative marquee">
          <div className="text-[12px] tracking-[0.18em] text-[var(--color-neon)] font-medium uppercase">
            {title}
          </div>
          {subtitle && (
            <div className="ml-3 text-[10px] text-[var(--color-text-soft)]">{subtitle}</div>
          )}
          <div className="ml-auto flex items-center gap-2">{right}</div>
        </div>
      )}
      <div className={`relative ${bodyClassName}`}>{children}</div>
    </div>
  );
}
