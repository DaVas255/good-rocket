import { useCallback, useEffect, useRef, useState } from "react";

const slides = [
  { id: "home", label: "Главная" },
  { id: "work", label: "Проекты" },
  { id: "about", label: "О команде" },
  { id: "contact", label: "Контакты" },
];

const isBlocked = () =>
  document.body.classList.contains("dialog-open") ||
  document.body.classList.contains("loader-open");

const slideIndexOf = (target: EventTarget | null) =>
  target instanceof Element
    ? slides.findIndex(({ id }) => target.closest(`#${id}`))
    : -1;

// Есть ли под указателем область (поле ввода, сам слайд), которую ещё можно прокрутить
function canScrollInside(target: EventTarget | null, direction: number) {
  let element = target instanceof Element ? target : null;
  while (element) {
    if (
      element.scrollHeight > element.clientHeight + 2 &&
      ["auto", "scroll"].includes(getComputedStyle(element).overflowY)
    ) {
      const hasRoom =
        direction > 0
          ? element.scrollTop + element.clientHeight < element.scrollHeight - 2
          : element.scrollTop > 2;
      if (hasRoom) return true;
    }
    if (element.classList.contains("slide")) break;
    element = element.parentElement;
  }
  return false;
}

export function SlideNavigation({
  onSlideChange,
}: {
  onSlideChange: (index: number) => void;
}) {
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const lockedUntilRef = useRef(0);

  const markActive = useCallback(
    (index: number) => {
      if (index === activeRef.current) return;
      activeRef.current = index;
      setActive(index);
      onSlideChange(index);
    },
    [onSlideChange],
  );

  const goTo = useCallback(
    (index: number) => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      markActive(index);
      document.getElementById(slides[index].id)?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
      });
      lockedUntilRef.current = performance.now() + (reducedMotion ? 250 : 750);
    },
    [markActive],
  );

  useEffect(() => {
    let touch: { x: number; y: number; up: boolean; down: boolean } | null =
      null;
    let lastWheel = 0;
    let scrolledInside = false;
    let scrollTimer = 0;

    const step = (direction: number) => {
      if (performance.now() < lockedUntilRef.current) return;
      const next = activeRef.current + direction;
      if (next >= 0 && next < slides.length) goTo(next);
    };
    const onWheel = (event: WheelEvent) => {
      if (isBlocked()) return;
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      const now = performance.now();
      if (now - lastWheel > 200) scrolledInside = false;
      lastWheel = now;
      if (canScrollInside(event.target, direction)) {
        scrolledInside = true;
        return;
      }
      if (Math.abs(event.deltaY) < 4) return;
      event.preventDefault();
      // Жест, который докрутил содержимое до края, слайд не переключает
      if (!scrolledInside) step(direction);
    };
    const onKey = (event: KeyboardEvent) => {
      if (isBlocked()) return;
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, button, a, [contenteditable]")
      )
        return;
      const direction = ["ArrowDown", "PageDown"].includes(event.key)
        ? 1
        : ["ArrowUp", "PageUp"].includes(event.key)
          ? -1
          : 0;
      if (direction) {
        event.preventDefault();
        const next = activeRef.current + direction;
        if (next >= 0 && next < slides.length) goTo(next);
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        goTo(event.key === "Home" ? 0 : slides.length - 1);
      }
    };
    const onTouchStart = (event: TouchEvent) => {
      const point = event.touches[0];
      touch =
        isBlocked() || event.touches.length !== 1
          ? null
          : {
              x: point.clientX,
              y: point.clientY,
              up: !canScrollInside(event.target, -1),
              down: !canScrollInside(event.target, 1),
            };
    };
    const onTouchEnd = (event: TouchEvent) => {
      const start = touch;
      touch = null;
      if (!start || isBlocked()) return;
      const point = event.changedTouches[0];
      const dx = start.x - point.clientX;
      const dy = start.y - point.clientY;
      if (Math.abs(dy) <= 55 || Math.abs(dy) <= Math.abs(dx)) return;
      if (dy > 0 ? start.down : start.up) step(Math.sign(dy));
    };
    // Повторный клик по ссылке с тем же хешем не вызывает hashchange
    const onClick = (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link =
        event.target instanceof Element
          ? event.target.closest('a[href^="#"]')
          : null;
      const index = slides.findIndex(
        ({ id }) => `#${id}` === link?.getAttribute("href"),
      );
      if (index >= 0) goTo(index);
    };
    const onFocus = (event: FocusEvent) => {
      if (isBlocked()) return;
      const index = slideIndexOf(event.target);
      if (index >= 0 && index !== activeRef.current) goTo(index);
    };
    // Прокрутка могла пройти в обход goTo: якорь, «Назад», поиск по странице
    const onScroll = () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        if (isBlocked()) return;
        const offsets = slides.map(({ id }) =>
          Math.abs(
            document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity,
          ),
        );
        markActive(offsets.indexOf(Math.min(...offsets)));
      }, 150);
    };
    const onResize = () => {
      if (isBlocked() || document.activeElement instanceof HTMLTextAreaElement)
        return;
      document
        .getElementById(slides[activeRef.current].id)
        ?.scrollIntoView({ behavior: "instant" });
    };
    const onHash = () => {
      const index = slides.findIndex(({ id }) => `#${id}` === location.hash);
      if (index >= 0) goTo(index);
    };
    const onNavigate = (event: Event) => {
      const index = slides.findIndex(
        ({ id }) => id === (event as CustomEvent<string>).detail,
      );
      if (index >= 0) goTo(index);
    };

    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener("wheel", onWheel, { passive: false, signal });
    window.addEventListener("keydown", onKey, { signal });
    window.addEventListener("touchstart", onTouchStart, {
      passive: true,
      signal,
    });
    window.addEventListener("touchend", onTouchEnd, { passive: true, signal });
    window.addEventListener("click", onClick, { signal });
    window.addEventListener("focusin", onFocus, { signal });
    window.addEventListener("scroll", onScroll, { passive: true, signal });
    window.addEventListener("resize", onResize, { signal });
    window.addEventListener("hashchange", onHash, { signal });
    window.addEventListener("slide:navigate", onNavigate, { signal });
    onHash();
    return () => {
      controller.abort();
      window.clearTimeout(scrollTimer);
    };
  }, [goTo, markActive]);

  return (
    <nav className="slide-nav" aria-label="Навигация по слайдам">
      {slides.map(({ id, label }, index) => (
        <button
          type="button"
          key={id}
          className="slide-dot"
          aria-label={label}
          aria-current={active === index ? "step" : undefined}
          onClick={() => goTo(index)}
        >
          <span aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
}
