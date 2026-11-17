# Портфолио-галерея

Персональный сайт-витрина для демо-проектов. Оболочка намеренно сдержанная: бумага, крупная типографика, нумерованный архив. Цвет и характер дают сами демо.

## Стек

- Next.js 16 (App Router, `output: "export"`)
- React 19, TypeScript
- Tailwind CSS v4 + shadcn/ui (radix)
- Unbounded / Onest / JetBrains Mono
- Статический экспорт: `out/`

## Структура

```
src/
  app/
    (ru)/                 # RU-версия в корне: /, /work, /work/[slug]
    (en)/en/              # EN-версия: /en, /en/work, /en/work/[slug]
    global-not-found.tsx  # кастомная 404 для static export
    globals.css           # токены, типографика, motion
  components/             # секции, архив, кейс, шапка, подвал
  content/
    site.ts               # имя, контакты, био, стек, таймлайн
    demos.ts              # реестр проектов
  i18n/dictionaries.ts    # тексты интерфейса RU/EN
public/
  demos/<slug>/           # живые демо (статические сайты)
  shots/<slug>/           # обложки и скриншоты для кейсов
  og/home.jpg             # OG-картинка 1200×630
scripts/
  shots.mjs               # автоскриншоты демо через Playwright
  og-template.html        # шаблон OG-картинки
deploy/
  nginx.conf              # пример конфига для VPS
  deploy.sh               # сборка + rsync
```

## Персонализация

1. `src/content/site.ts` — имя, роль, 6 лет опыта, почта, Telegram, GitHub, домен, био, стек.
2. `src/i18n/dictionaries.ts` — тексты интерфейса. Правьте RU-блок и соответствующий EN.
3. `src/app/og-template.html` + `public/og/home.jpg` — обложка для соцсетей.
4. `public/icon.svg` — фавикон.

Данные: `Антон Афанасьев` / `Anton Afanasyev`, `anton0afanasiev0v@gmail.com`, `@O_code_O`, `@anton0afanasiev0v`. Остался плейсхолдер `your-domain.ru` — замените на реальный домен в `site.ts` (и в `deploy/nginx.conf`, OG-картинке).

## Добавить демо

1. Скопируйте статическое демо в `public/demos/<slug>/` (например, `public/demos/aeroclub/`).
2. Сделайте скриншоты в `public/shots/<slug>/`: `cover.jpg`, 2–4 кадра галереи.
3. Добавьте запись в `src/content/demos.ts`: `slug`, `title`, `subtitle`, `role`, `summary`, `challenge`, `solution`, `results`, `tags`, `stack`, `liveUrl`, `cover`, `gallery`.
4. Если демо локальное — укажите `localPreview: "/demos/<slug>/"`, и в кейсе появится iframe.
5. Для внешнего сайта — только `liveUrl` (откроется в новой вкладке).

Новый кейс автоматически попадает в архив, sitemap и навигацию «следующий проект».

## Скриншоты

Скрипт использует Playwright Core и системный Chrome:

```bash
npm run build
python3 -m http.server 4173 -d out   # или npx serve out
BASE_URL=http://localhost:4173 npm run shots
```

Скрипт снимает `public/shots/aeroclub/*`, `public/shots/eduflow/*` и OG-картинку. Для EduFlow отключается cookie-баннер и прокручиваются reveal-анимации.

## Локально

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # статика в out/
npm run typecheck
npm run lint
```

Предпросмотр статики:

```bash
python3 -m http.server 4173 -d out
```

## Деплой на VPS

```bash
HOST=203.0.113.10 DEPLOY_USER=deploy TARGET=/var/www/portfolio ./deploy/deploy.sh
```

Nginx: `deploy/nginx.conf` — замените `your-domain.ru`, включите сайт и выпустите сертификат:

```bash
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d your-domain.ru -d www.your-domain.ru
```

Если сайт живёт в подпапке, задайте `NEXT_PUBLIC_BASE_PATH=/portfolio` при сборке. Все внутренние ссылки и ассеты демо учитывают basePath.

## Проверки

- `npm run build` — типы и статическая генерация.
- `npm run lint`.
- Lighthouse: цель 95+ Performance, 100 Accessibility/SEO.
- Проверены 1440 / 1024 / 768 / 390, светлая и тёмная темы, RU/EN, reduced motion.

## Лицензия

Код портфолио — ваш. Демо-проекты и их графика — отдельные материалы.
