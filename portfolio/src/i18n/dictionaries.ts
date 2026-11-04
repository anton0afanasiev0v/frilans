import type { Locale } from "@/content/site";

const ru = {
  meta: {
    title: "Имя Фамилия — фронтенд-разработчик",
    description:
      "Портфолио фронтенд-разработчика с шестилетним опытом: лендинги, продуктовые интерфейсы и дизайн-системы.",
    workTitle: "Работы — Имя Фамилия",
    workDescription:
      "Избранные проекты: лендинги, SaaS-интерфейсы и продуктовые сайты.",
  },
  nav: {
    work: "Работы",
    about: "О себе",
    contact: "Контакты",
    menu: "Меню",
    close: "Закрыть",
    language: "Язык",
    theme: "Тема",
    themeLight: "Светлая",
    themeDark: "Тёмная",
  },
  hero: {
    eyebrow: "Портфолио · 2026",
    years: "лет опыта",
    scroll: "Смотреть работы",
    status: "Открыт к проектам",
    location: "Санкт-Петербург · удалённо",
    available: "Свободен для новых задач",
  },
  sections: {
    selectedIndex: "01",
    selected: "Избранное",
    selectedLead:
      "Два проекта, в которых интерфейс решает задачу, а не украшает презентацию.",
    aboutIndex: "02",
    about: "О себе",
    contactIndex: "03",
    contact: "Контакты",
  },
  work: {
    all: "Все работы",
    viewCase: "Смотреть кейс",
    openDemo: "Открыть демо",
    openLive: "Открыть сайт",
    inProgress: "Следующий проект",
    inProgressTitle: "Здесь может быть ваша задача",
    inProgressDescription:
      "Сейчас я открыт к новым проектам. Расскажите, что нужно сделать.",
    inProgressCta: "Обсудить проект",
    count: "проекта",
  },
  about: {
    timeline: "Хронология",
    stack: "Инструменты",
    principles: "Принципы",
  },
  contact: {
    title: "Есть проект или идея?",
    lead: "Расскажите о задаче в двух предложениях. Отвечу в течение рабочего дня и предложу следующий шаг.",
    emailLabel: "Почта",
    telegramLabel: "Telegram",
    githubLabel: "GitHub",
    write: "Написать",
    rights: "Все права защищены",
    madeWith: "Сделано на Next.js · статическая сборка",
    backToTop: "Наверх",
  },
  case: {
    breadcrumb: "Работы",
    role: "Роль",
    year: "Год",
    status: "Статус",
    stack: "Стек",
    live: "В продакшене",
    concept: "Концепт",
    challenge: "Задача",
    solution: "Решение",
    results: "Результат",
    gallery: "Экраны",
    preview: "Живое демо",
    previewNote:
      "Ниже — настоящий сайт, а не картинка. Можно листать прямо здесь.",
    openFull: "Открыть на весь экран",
    next: "Следующий проект",
    back: "Все работы",
    services: "Что сделано",
  },
  workPage: {
    title: "Архив работ",
    lead: "Лендинги, продуктовые интерфейсы и эксперименты. Каждый проект — отдельная история с задачей и результатом.",
    filterLabel: "Фильтр по типу",
    empty: "В этой категории пока пусто.",
    total: "Всего проектов",
  },
  notFound: {
    title: "Страница улетела",
    lead: "Такой страницы нет. Возможно, она переехала или ещё не написана.",
    back: "На главную",
  },
  footer: {
    navTitle: "Навигация",
    contactTitle: "Связаться",
    localeTitle: "Язык",
  },
};

const en: Dictionary = {
  meta: {
    title: "Your Name — frontend developer",
    description:
      "A frontend developer portfolio with six years of experience: landing pages, product interfaces, and design systems.",
    workTitle: "Work — Your Name",
    workDescription:
      "Selected projects: landing pages, SaaS interfaces, and product sites.",
  },
  nav: {
    work: "Work",
    about: "About",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
    language: "Language",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
  },
  hero: {
    eyebrow: "Portfolio · 2026",
    years: "years of experience",
    scroll: "View work",
    status: "Open to projects",
    location: "Saint Petersburg · remote",
    available: "Available for new work",
  },
  sections: {
    selectedIndex: "01",
    selected: "Selected work",
    selectedLead:
      "Two projects where the interface solves a problem instead of decorating a deck.",
    aboutIndex: "02",
    about: "About",
    contactIndex: "03",
    contact: "Contact",
  },
  work: {
    all: "All work",
    viewCase: "View case",
    openDemo: "Open demo",
    openLive: "Open site",
    inProgress: "Next project",
    inProgressTitle: "This slot could be yours",
    inProgressDescription:
      "I am open to new projects right now. Tell me what you need to build.",
    inProgressCta: "Start a project",
    count: "projects",
  },
  about: {
    timeline: "Timeline",
    stack: "Toolkit",
    principles: "Principles",
  },
  contact: {
    title: "Have a project or an idea?",
    lead: "Describe the task in two sentences. I reply within one working day and suggest the next step.",
    emailLabel: "Email",
    telegramLabel: "Telegram",
    githubLabel: "GitHub",
    write: "Write",
    rights: "All rights reserved",
    madeWith: "Built with Next.js · static export",
    backToTop: "Back to top",
  },
  case: {
    breadcrumb: "Work",
    role: "Role",
    year: "Year",
    status: "Status",
    stack: "Stack",
    live: "Live",
    concept: "Concept",
    challenge: "Challenge",
    solution: "Solution",
    results: "Outcome",
    gallery: "Screens",
    preview: "Live demo",
    previewNote:
      "This is the actual site, not a picture. You can scroll it right here.",
    openFull: "Open full screen",
    next: "Next project",
    back: "All work",
    services: "What I did",
  },
  workPage: {
    title: "Work archive",
    lead: "Landing pages, product interfaces, and experiments. Each project is a story with a problem and an outcome.",
    filterLabel: "Filter by type",
    empty: "Nothing in this category yet.",
    total: "Total projects",
  },
  notFound: {
    title: "This page flew away",
    lead: "There is no page at this address. It may have moved or hasn't been written yet.",
    back: "Back home",
  },
  footer: {
    navTitle: "Navigation",
    contactTitle: "Contact",
    localeTitle: "Language",
  },
};

export type Dictionary = typeof ru;

export const dictionaries: Record<Locale, Dictionary> = { ru, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
