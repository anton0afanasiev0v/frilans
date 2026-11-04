export type Locale = "ru" | "en";
export type Localized = Record<Locale, string>;
export type LocalizedList = Record<Locale, string[]>;

export type StackGroup = {
  label: Localized;
  items: string[];
};

export type TimelineEntry = {
  year: string;
  title: Localized;
  description: Localized;
};

export type Service = {
  index: string;
  title: Localized;
  description: Localized;
};

export const site = {
  name: {
    ru: "Имя Фамилия",
    en: "Your Name",
  } satisfies Localized,
  role: {
    ru: "Фронтенд-разработчик",
    en: "Frontend developer",
  } satisfies Localized,
  experienceYears: 6,
  location: {
    ru: "Санкт-Петербург · удалённо",
    en: "Saint Petersburg · remote",
  } satisfies Localized,
  availability: {
    ru: "Открыт к проектам",
    en: "Open to projects",
  } satisfies Localized,
  email: "hello@your-domain.ru",
  telegram: "@yourhandle",
  telegramUrl: "https://t.me/yourhandle",
  github: "@yourhandle",
  githubUrl: "https://github.com/yourhandle",
  domain: "your-domain.ru",
  heroStatement: {
    ru: "Проектирую и собираю интерфейсы, которые понятно объясняют продукт и доводят до действия.",
    en: "I design and build interfaces that explain a product clearly and move people to act.",
  } satisfies Localized,
  heroLead: {
    ru: "Шесть лет в вебе: лендинги, продуктовые экраны, дизайн-системы. От первого наброска до продакшена и аналитики.",
    en: "Six years on the web: landing pages, product screens, design systems. From first sketch to production and analytics.",
  } satisfies Localized,
  manifesto: {
    ru: "Сначала задача, потом пиксели",
    en: "The problem first, the pixels second",
  } satisfies Localized,
  bio: {
    ru: "Мне интересны проекты, где интерфейс решает конкретную бизнес-задачу: объяснить сложное, снять страх, сократить путь до заявки. Я работаю на стыке дизайна и фронтенда — сам собираю прототип, проверяю его на людях и довожу до статической сборки, которую не стыдно отдать в продакшен.",
    en: "I care about projects where the interface solves a concrete business problem: explaining something complex, removing friction, shortening the path to a request. I work between design and frontend — prototyping, testing with people, and shipping a build that is ready for production.",
  } satisfies Localized,
  bioSecond: {
    ru: "Без «магии» и тяжёлых зависимостей: семантическая разметка, доступность, аккуратная анимация и скорость, которую видно в Lighthouse.",
    en: "No magic and no heavy dependencies: semantic markup, accessibility, considered motion, and speed you can see in Lighthouse.",
  } satisfies Localized,
  principles: [
    {
      index: "01",
      title: { ru: "Польза важнее декора", en: "Use before decoration" },
      description: {
        ru: "Каждый экран отвечает на вопрос пользователя, а не только заполняет макет.",
        en: "Every screen answers a user question instead of merely filling a layout.",
      },
    },
    {
      index: "02",
      title: { ru: "Прозрачность снимает страх", en: "Clarity removes fear" },
      description: {
        ru: "Цены, ограничения и следующие шаги — до того, как человек нажмёт «оставить заявку».",
        en: "Prices, limits, and next steps are visible before someone hits submit.",
      },
    },
    {
      index: "03",
      title: { ru: "Скорость — часть дизайна", en: "Speed is part of design" },
      description: {
        ru: "Статика, лёгкий JS и продуманные состояния важнее очередной библиотеки.",
        en: "Static output, light JS, and considered states matter more than another library.",
      },
    },
  ] satisfies Service[],
  timeline: [
    {
      year: "2020",
      title: { ru: "Старт в вебе", en: "First steps on the web" },
      description: {
        ru: "Вёрстка, первые клиентские сайты, погружение в доступность и семантику.",
        en: "Markup, first client sites, a deep dive into accessibility and semantics.",
      },
    },
    {
      year: "2022",
      title: { ru: "Продуктовые интерфейсы", en: "Product interfaces" },
      description: {
        ru: "Личные кабинеты, таблицы, формы и дизайн-системы для команд.",
        en: "Dashboards, tables, forms, and design systems for product teams.",
      },
    },
    {
      year: "2024",
      title: { ru: "Фриланс и лендинги", en: "Freelance and landing pages" },
      description: {
        ru: "Запуск сайтов под ключ: исследование, прототип, дизайн, сборка, аналитика.",
        en: "End-to-end launches: research, prototype, design, build, analytics.",
      },
    },
    {
      year: "2026",
      title: { ru: "Независимые проекты", en: "Independent projects" },
      description: {
        ru: "Продуктовые лендинги и интерфейсы для малого бизнеса и SaaS.",
        en: "Product landings and interfaces for small businesses and SaaS teams.",
      },
    },
  ] satisfies TimelineEntry[],
  stack: [
    {
      label: { ru: "Фронтенд", en: "Frontend" },
      items: ["React", "Next.js", "TypeScript", "HTML", "CSS"],
    },
    {
      label: { ru: "Стили и движение", en: "Styling & motion" },
      items: ["Tailwind CSS", "CSS Motion", "GSAP", "Figma"],
    },
    {
      label: { ru: "Инструменты", en: "Tooling" },
      items: ["Vite", "Node.js", "Git", "Lighthouse", "Playwright"],
    },
  ] satisfies StackGroup[],
};

export type Site = typeof site;
