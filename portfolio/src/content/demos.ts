import type { Localized, LocalizedList } from "@/content/site";

export type DemoStatus = "live" | "concept";

export type DemoImage = {
  src: string;
  alt: Localized;
  caption?: Localized;
};

export type Demo = {
  slug: string;
  index: string;
  year: string;
  title: string;
  subtitle: Localized;
  role: Localized;
  summary: Localized;
  challenge: Localized;
  solution: Localized;
  results: LocalizedList;
  tags: LocalizedList;
  stack: string[];
  status: DemoStatus;
  liveUrl?: string;
  localPreview?: string;
  cover: DemoImage;
  gallery: DemoImage[];
  featured: boolean;
  accent: string;
};

export const demos: Demo[] = [
  {
    slug: "aeroclub",
    index: "01",
    year: "2025",
    title: "1 Аэроклуб СПб",
    subtitle: {
      ru: "Лендинг тандем-прыжков с прозрачной записью",
      en: "Tandem skydiving landing with transparent booking",
    },
    role: {
      ru: "Дизайн и фронтенд",
      en: "Design and frontend",
    },
    summary: {
      ru: "Сайт аэроклуба, который снимает страх первого прыжка: понятная запись, честные цены, сертификаты и трёхъязычный интерфейс.",
      en: "A skydiving club site that removes the fear of a first jump: clear booking, honest pricing, gift certificates, and a trilingual interface.",
    },
    challenge: {
      ru: "Первый прыжок — дорогая и тревожная покупка. На старом сайте правила, ограничения и цена прятались по разным страницам, а запись выглядела как звонок в никуда.",
      en: "A first jump is an expensive, anxious purchase. On the old site, rules, limits, and prices were scattered across pages, and booking felt like a call into the void.",
    },
    solution: {
      ru: "Собрал одностраничник с калькулятором стоимости, выбором аэродрома и даты, прозрачными условиями и покупкой сертификата. Добавил RU/EN/ZH и тёмную тему — без CMS и лишних зависимостей.",
      en: "Built a single-page experience with a price calculator, airfield and date selection, transparent conditions, and certificate purchase. Added RU/EN/ZH and a dark theme — no CMS, no unnecessary dependencies.",
    },
    results: {
      ru: [
        "Один экран закрывает путь от сомнения до заявки",
        "Стоимость и ограничения видны до звонка",
        "Три языка и две темы в статической сборке",
      ],
      en: [
        "One screen carries a visitor from doubt to request",
        "Price and limits are visible before the call",
        "Three languages and two themes in a static build",
      ],
    },
    tags: {
      ru: ["Лендинг", "Бронирование", "Путешествия"],
      en: ["Landing", "Booking", "Travel"],
    },
    stack: ["HTML", "CSS", "Vanilla JS", "i18n"],
    status: "live",
    liveUrl: "/demos/aeroclub/",
    localPreview: "/demos/aeroclub/",
    cover: {
      src: "/shots/aeroclub/cover.jpg",
      alt: {
        ru: "Первый экран сайта аэроклуба с видео прыжка и формой записи",
        en: "Aeroclub homepage hero with a jump video and booking flow",
      },
    },
    gallery: [
      {
        src: "/shots/aeroclub/booking.jpg",
        alt: {
          ru: "Калькулятор стоимости прыжка с выбором аэродрома и даты",
          en: "Jump price calculator with airfield and date selection",
        },
        caption: {
          ru: "Калькулятор: цена, аэродром, дата",
          en: "Calculator: price, airfield, date",
        },
      },
      {
        src: "/shots/aeroclub/prices.jpg",
        alt: {
          ru: "Страница с ценами и вариантами прыжков",
          en: "Pricing page with jump options",
        },
        caption: {
          ru: "Цены без скрытых доплат",
          en: "Pricing without hidden extras",
        },
      },
      {
        src: "/shots/aeroclub/certificates.jpg",
        alt: {
          ru: "Страница покупки подарочного сертификата",
          en: "Gift certificate purchase page",
        },
        caption: {
          ru: "Сертификат как отдельный сценарий",
          en: "A certificate as its own journey",
        },
      },
    ],
    featured: true,
    accent: "#1D4E89",
  },
  {
    slug: "eduflow",
    index: "02",
    year: "2026",
    title: "EduFlow",
    subtitle: {
      ru: "SaaS-лендинг для управления проектами",
      en: "SaaS landing for project management",
    },
    role: {
      ru: "Разработчик",
      en: "Developer",
    },
    summary: {
      ru: "Продуктовый лендинг, который показывает ценность инструмента до регистрации: живой макет, сценарии команд и понятная цена.",
      en: "A product landing that demonstrates value before signup: a live mockup, team scenarios, and straightforward pricing.",
    },
    challenge: {
      ru: "У продукта сильная механика, но её сложно объяснить за десять секунд. Нужно было упаковать список проектов, канбан и роли в короткую историю.",
      en: "The product had strong mechanics but was hard to explain in ten seconds. The brief: wrap project lists, kanban, and roles into a short story.",
    },
    solution: {
      ru: "Построил лендинг вокруг демонстрации продукта: интерактивный мокап в первом экране, разбор сценариев, социальное доказательство и один основной CTA.",
      en: "Built the page around a product demo: an interactive mockup in the hero, scenario breakdowns, social proof, and a single primary call to action.",
    },
    results: {
      ru: [
        "Продукт показан до регистрации",
        "Один CTA на каждом экране",
        "Скорость и SEO без тяжёлых библиотек",
      ],
      en: [
        "The product is visible before signup",
        "One CTA per screen",
        "Speed and SEO without heavy libraries",
      ],
    },
    tags: {
      ru: ["SaaS", "Лендинг", "Продукт"],
      en: ["SaaS", "Landing", "Product"],
    },
    stack: ["React", "Tailwind CSS", "Vite"],
    status: "live",
    liveUrl: "https://lp.fpin-projects.ru",
    cover: {
      src: "/shots/eduflow/cover.jpg",
      alt: {
        ru: "Первый экран лендинга EduFlow",
        en: "EduFlow landing hero",
      },
    },
    gallery: [
      {
        src: "/shots/eduflow/product.jpg",
        alt: {
          ru: "Канбан-доска EduFlow с задачами и WIP-лимитами",
          en: "EduFlow kanban board with tasks and WIP limits",
        },
        caption: {
          ru: "Канбан с WIP-лимитами",
          en: "Kanban with WIP limits",
        },
      },
      {
        src: "/shots/eduflow/approach.jpg",
        alt: {
          ru: "Блок лендинга EduFlow с тремя типичными проблемами команд",
          en: "EduFlow section outlining three common team problems",
        },
        caption: {
          ru: "Проблема → решение",
          en: "Problem → solution",
        },
      },
      {
        src: "/shots/eduflow/faq.jpg",
        alt: {
          ru: "Финальный блок с вопросами и призывом начать",
          en: "Final FAQ and call-to-action section",
        },
        caption: {
          ru: "Вопросы и финальный CTA",
          en: "FAQ and final CTA",
        },
      },
    ],
    featured: true,
    accent: "#2563EB",
  },
];

export const featuredDemos = demos.filter((demo) => demo.featured);

export function getDemo(slug: string) {
  return demos.find((demo) => demo.slug === slug);
}

export function getNextDemo(slug: string) {
  const index = demos.findIndex((demo) => demo.slug === slug);
  if (index === -1) return demos[0];
  return demos[(index + 1) % demos.length];
}
