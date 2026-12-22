import { useEffect, useRef } from 'react';
import { createBackground } from './background';

type Background = ReturnType<typeof createBackground>;

export function SlideBackground({ slide }: { slide: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bg = useRef<Background | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    bg.current = createBackground(canvas);
    return () => {
      bg.current?.destroy();
      bg.current = null;
    };
  }, []);

  useEffect(() => {
    bg.current?.setSlide(slide);
  }, [slide]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="slide-background"
    />
  );
}
