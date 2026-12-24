import { useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";

const WORD = "goodrocket.ru";
const MAX_WAIT = 4000;

// Слово набирается на CSS ещё до загрузки скрипта. Заставка закрывается,
// когда набор закончен и готовы шрифты, но не позже MAX_WAIT.
export function PageLoader({ onComplete }: { onComplete: () => void }) {
  const lastLetter = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const html = document.documentElement;
    let active = true;
    let frame = 0;
    const finish = () => {
      if (!active) return;
      active = false;
      html.classList.add("has-js");
      onComplete();
    };

    // Страницу уже показали без заставки (см. скрипт в index.html)
    if (!html.classList.contains("has-js")) {
      finish();
      return;
    }

    document.body.classList.add("loader-open");
    // При prefers-reduced-motion анимации нет, ждём только шрифты
    const typing = lastLetter.current?.getAnimations()[0];
    let fontsReady = false;
    const fonts = document.fonts.ready.then(() => {
      fontsReady = true;
    });

    const tick = () => {
      const typed = typing?.effect?.getComputedTiming();
      const progress = typed
        ? Math.min(1, Number(typing?.currentTime ?? 0) / Number(typed.endTime))
        : 1;
      const value = fontsReady ? progress : Math.min(progress, 0.9);
      if (fill.current) fill.current.style.transform = `scaleX(${value})`;
      if (counter.current)
        counter.current.textContent = String(Math.round(value * 100)).padStart(
          3,
          "0",
        );
      frame = requestAnimationFrame(tick);
    };
    tick();

    const timer = window.setTimeout(finish, MAX_WAIT);
    Promise.all([typing?.finished, fonts]).then(finish, finish);

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      document.body.classList.remove("loader-open");
    };
  }, [onComplete]);

  return (
    <div
      className="page-loader"
      role="status"
      aria-live="polite"
      aria-label="goodrocket.ru загружается"
    >
      <div className="loader-frame">
        <div className="loader-stage">
          <p className="loader-word" aria-hidden="true">
            {Array.from(WORD).map((letter, index) => (
              <span
                className="loader-letter"
                key={`${letter}-${index}`}
                ref={index === WORD.length - 1 ? lastLetter : undefined}
                style={{ "--i": index } as CSSProperties}
              >
                {letter}
              </span>
            ))}
            <span className="loader-cursor" />
          </p>
        </div>
        <div className="loader-bottom">
          <span className="loader-progress-line" aria-hidden="true">
            <i className="loader-progress-fill" ref={fill} />
          </span>
          <p className="loader-progress" aria-hidden="true">
            <span ref={counter}>000</span>
            <span>/100</span>
          </p>
        </div>
      </div>
    </div>
  );
}
