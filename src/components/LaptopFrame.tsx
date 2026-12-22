import type { CSSProperties, ReactNode } from 'react';
import './LaptopFrame.css';

type Props = {
  src?: string;
  alt?: string;
  glow?: string;
  className?: string;
  children?: ReactNode;
};

export function LaptopFrame({ src, alt = '', glow, className, children }: Props) {
  const style = glow ? ({ '--laptop-glow': glow } as CSSProperties) : undefined;

  return (
    <div className={className ? `laptop ${className}` : 'laptop'} style={style}>
      <div className="laptop__shadow" />
      <div className="laptop__lid">
        <div className="laptop__bezel">
          <div className="laptop__screen">
            {src ? <img src={src} alt={alt} /> : children}
          </div>
        </div>
      </div>
      <div className="laptop__base" />
    </div>
  );
}
