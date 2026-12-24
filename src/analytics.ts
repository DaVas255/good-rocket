import { metrikaId } from './config/site';

type Goal = 'telegram_click' | 'email_click' | 'project_open';
type Metrika = {
  (...args: unknown[]): void;
  a?: unknown[][];
  l?: number;
};

declare global {
  interface Window {
    ym?: Metrika;
  }
}

export function initAnalytics() {
  if (!metrikaId || !import.meta.env.PROD || window.ym) return;

  const queue: Metrika = (...args) => {
    (queue.a ??= []).push(args);
  };
  queue.l = Date.now();
  window.ym = queue;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}`;
  document.head.append(script);

  // trackLinks и webvisor выключены намеренно: текст сообщения попадает в
  // ссылку на Telegram и в поле формы и не должен уходить в Метрику.
  window.ym(metrikaId, 'init', {
    clickmap: true,
    accurateTrackBounce: true,
    trackLinks: false,
    webvisor: false,
  });
}

export function reachGoal(goal: Goal, params?: Record<string, string>) {
  if (metrikaId) window.ym?.(metrikaId, 'reachGoal', goal, params);
}
