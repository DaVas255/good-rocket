import { useEffect, useRef, useState } from "react";
import { ArrowIcon } from "./ArrowIcon";
import { works } from "../config/works";
import type { DemoKind } from "../types";

const projectStories = {
  landing: {
    heading: "Игры начинаются прямо здесь.",
    description:
      "Для SmartBerry создали лендинг, который знакомит со студией и собирает её игры в одном месте. Посетитель может выбрать настольную игру или головоломку и запустить её прямо на сайте.",
  },
  telegram: {
    heading: "Расписание под рукой.",
    description:
      "Telegram-бот каждое утро присылает расписание выбранной группы. В Mini App можно посмотреть занятия и ближайшие пары, а также настроить удобное время отправки.",
  },
  service: {
    heading: "Обучение в цифрах.",
    description:
      "Веб-приложение подключается к Moodle, получает данные об обучении и показывает статистику в графиках, сводках и таблицах.",
  },
  trainer: {
    heading: "Сила в движении.",
    description:
      "Для персонального тренера Софии Стародубцевой создали сайт с ярким первым экраном, рассказом о спортивном опыте, форматами занятий, ценами и результатами клиентов. Посетитель может сразу перейти к записи.",
  },
} satisfies Record<DemoKind, { heading: string; description: string }>;

const trainerScreens = [
  {
    src: "/projects/sonya-home.png",
    alt: "Главный экран сайта Софии Стародубцевой",
  },
  { src: "/projects/sonya-about.png", alt: "Раздел о тренере" },
  {
    src: "/projects/sonya-prices.png",
    alt: "Раздел с форматами занятий и ценами",
  },
  { src: "/projects/sonya-contacts.png", alt: "Раздел с контактами тренера" },
] as const;

function LaptopFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="featured-laptop">
      <div className="featured-laptop-display">{children}</div>
      <div className="featured-laptop-base" aria-hidden="true" />
    </div>
  );
}

export function ProjectDialog({
  kind,
  onClose,
}: {
  kind: DemoKind;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollYRef = useRef<number | null>(null);
  const [serviceView, setServiceView] = useState<"overview" | "course">(
    "overview",
  );
  const [trainerScreen, setTrainerScreen] = useState(0);
  useEffect(() => {
    if (kind !== "trainer") return;
    const timer = window.setInterval(() => {
      setTrainerScreen((current) => (current + 1) % trainerScreens.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [kind]);
  useEffect(() => {
    const element = ref.current;
    if (!openerRef.current && document.activeElement instanceof HTMLElement)
      openerRef.current = document.activeElement;
    if (scrollYRef.current === null) scrollYRef.current = window.scrollY;

    const scrollY = scrollYRef.current;
    const bodyStyle = document.body.style;
    const previousBodyStyle = {
      position: bodyStyle.position,
      top: bodyStyle.top,
      left: bodyStyle.left,
      right: bodyStyle.right,
      width: bodyStyle.width,
    };

    element?.showModal();
    element?.focus({ preventScroll: true });
    document.body.classList.add("dialog-open");
    bodyStyle.position = "fixed";
    bodyStyle.top = `-${scrollY}px`;
    bodyStyle.left = "0";
    bodyStyle.right = "0";
    bodyStyle.width = "100%";

    return () => {
      element?.close();
      document.body.classList.remove("dialog-open");
      bodyStyle.position = previousBodyStyle.position;
      bodyStyle.top = previousBodyStyle.top;
      bodyStyle.left = previousBodyStyle.left;
      bodyStyle.right = previousBodyStyle.right;
      bodyStyle.width = previousBodyStyle.width;
      const rootStyle = document.documentElement.style;
      const previousScrollBehavior = rootStyle.scrollBehavior;
      rootStyle.scrollBehavior = "auto";
      window.scrollTo({ top: scrollY, left: 0, behavior: "instant" });
      rootStyle.scrollBehavior = previousScrollBehavior;
      openerRef.current?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (kind !== "landing") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (motion.matches) videoRef.current?.pause();
      else void videoRef.current?.play().catch(() => {});
    };
    syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => motion.removeEventListener("change", syncMotion);
  }, [kind]);

  const project = works.find((work) => work.kind === kind);
  const story = projectStories[kind];
  return (
    <dialog
      ref={ref}
      className={`project-dialog-featured${kind !== "telegram" ? " project-dialog-desktop" : ""}`}
      tabIndex={-1}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <div className="dialog-toolbar">
        <button
          className="dialog-close"
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 6 12 12M18 6 6 18"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </button>
      </div>
      <div className="featured-project">
        <div className="featured-project-content">
          <p className="featured-project-type">{project?.type}</p>
          <h2 id="dialog-title">{story.heading}</h2>
          <p className="featured-project-description">{story.description}</p>
          {(kind === "landing" || kind === "trainer") && (
            <a
              className="featured-project-link"
              href={
                kind === "trainer"
                  ? "https://sonya-trainer-tomsk.ru/"
                  : "https://smartberry.online/"
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Посмотреть проект <ArrowIcon />
            </a>
          )}
        </div>
        <div className="featured-project-media">
          {kind === "landing" ? (
            <LaptopFrame>
              <video
                ref={videoRef}
                src="/projects/smartberry-scroll.mp4"
                poster="/projects/smartberry.png"
                preload="metadata"
                aria-label="Прокрутка сайта SmartBerry"
                autoPlay
                muted
                loop
                playsInline
              />
            </LaptopFrame>
          ) : kind === "telegram" ? (
            <div className="featured-project-phones">
              {project?.previews.map(({ src, alt }) => (
                <div className="featured-iphone" key={src}>
                  <div className="featured-iphone-screen">
                    <img src={src} alt={alt} width={1177} height={2560} />
                  </div>
                </div>
              ))}
            </div>
          ) : kind === "trainer" ? (
            <LaptopFrame>
              <div className="featured-project-gallery">
                <div className="featured-project-screen">
                  {trainerScreens.map((screen, position) => (
                    <img
                      key={screen.src}
                      src={screen.src}
                      alt={screen.alt}
                      aria-hidden={position !== trainerScreen}
                    />
                  ))}
                </div>
              </div>
            </LaptopFrame>
          ) : (
            <>
              <LaptopFrame>
                <img
                  className="featured-project-service"
                  src={`/projects/learning-${serviceView}.svg`}
                  alt={
                    serviceView === "overview"
                      ? "Сводка, график активности, статусы заданий и таблица курсов"
                      : "Показатели отдельного курса, график выполнения и таблица заданий"
                  }
                />
              </LaptopFrame>
              <div
                className="service-view-switch"
                role="group"
                aria-label="Экраны сервиса"
              >
                <button
                  type="button"
                  aria-pressed={serviceView === "overview"}
                  onClick={() => setServiceView("overview")}
                >
                  Общий обзор
                </button>
                <button
                  type="button"
                  aria-pressed={serviceView === "course"}
                  onClick={() => setServiceView("course")}
                >
                  Отдельный курс
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
