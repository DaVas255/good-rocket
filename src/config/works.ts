import type { DemoKind } from "../types";

type Work = {
  kind: DemoKind;
  title: string;
  navTitle?: string;
  type: string;
  task: string;
  solution: string;
  previews: readonly { src: string; alt: string }[];
};

export const works: readonly Work[] = [
  {
    kind: "landing",
    title: "SmartBerry",
    type: "Игровой лендинг",
    task: "Познакомить посетителей с игровой студией и её каталогом.",
    solution:
      "Собрали игры на одном лендинге. Их можно запустить прямо на сайте.",
    previews: [
      {
        src: "/projects/smartberry-preview.png",
        alt: "Главный экран сайта SmartBerry",
      },
    ],
  },
  {
    kind: "telegram",
    title: "Расписание ТУСУР",
    type: "Бот + Mini App",
    task: "Дать студентам быстрый доступ к расписанию своей группы в Telegram.",
    solution:
      "Бот присылает расписание на день. В Mini App можно посмотреть пары и выбрать время рассылки.",
    previews: [
      {
        src: "/projects/tusur-bot.jpg",
        alt: "Сообщение бота с расписанием группы",
      },
      {
        src: "/projects/tusur-miniapp.jpg",
        alt: "Расписание по дням в Mini App",
      },
    ],
  },
  {
    kind: "service",
    title: "Аналитика обучения",
    type: "Веб-сервис",
    task: "Показать активность по курсам и статусы заданий на одном экране.",
    solution:
      "Подключили данные Moodle и собрали сводку с графиком активности и таблицей курсов.",
    previews: [
      {
        src: "/projects/learning-overview.png",
        alt: "Дашборд Moodle Insight с показателями и графиком активности",
      },
    ],
  },
  {
    kind: "trainer",
    title: "София Стародубцева",
    type: "Сайт тренера",
    task: "Представить тренера, форматы занятий и помочь посетителю записаться.",
    solution:
      "Сайт с историей тренера, программами и ценами, результатами клиентов и прямой ссылкой для записи.",
    previews: [
      {
        src: "/projects/trainer-preview.png",
        alt: "Главный экран сайта персонального тренера Софии Стародубцевой",
      },
    ],
  },
  {
    kind: "wedding",
    title: "Свадебное приглашение",
    navTitle: "Свадьба",
    type: "Мобильный сайт",
    task: "Дополнить приглашения QR-кодом с подробной информацией для гостей.",
    solution:
      "Создали мобильный сайт, где гости находят дату, место, программу, свой столик и анкету.",
    previews: [
      { src: "/projects/wedding-date.png", alt: "Приглашение и дата свадьбы" },
      { src: "/projects/wedding-program.png", alt: "Программа свадебного дня" },
      { src: "/projects/wedding-details.png", alt: "Рассадка, цветовая палитра и анкета" },
    ],
  },
];
