# Деплой Frilans

## Адреса

| Среда | URL | basePath |
| --- | --- | --- |
| Сейчас: GitHub project page | `https://anton0afanasiev0v.github.io/frilans/` | `/frilans` |
| Позже: свой домен | `https://frilans.ru` | пусто |
| Позже: CRM | `https://crm.frilans.ru` | отдельный сервис на VPS |

Статический сайт живёт на GitHub Pages. CRM и приём заявок — отдельно, на VPS:
Pages не умеет ни хранить данные, ни авторизовывать, ни принимать формы.

## Переменные окружения

| Переменная | Назначение | Project page | Свой домен |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | абсолютный корень сайта, включая basePath | `https://anton0afanasiev0v.github.io/frilans` | `https://frilans.ru` |
| `NEXT_PUBLIC_BASE_PATH` | префикс пути | `/frilans` | пустая строка |
| `NEXT_PUBLIC_ORDER_ENDPOINT` | endpoint формы заявок (позже) | — | `https://crm.frilans.ru/api/...` |

Оба публичных значения инлайнятся в бандл на этапе сборки. Чтобы их изменить,
нужна пересборка. Секретов в `NEXT_PUBLIC_*` быть не должно.

Если `NEXT_PUBLIC_BASE_PATH` не задан, он выводится из пути в
`NEXT_PUBLIC_SITE_URL`. Это защищает от расхождения между `next.config.ts` и
метаданными.

## Локально

```bash
cd portfolio
npm ci
npm run dev
```

Продакшен-сборка в режиме project page:

```bash
NEXT_PUBLIC_BASE_PATH=/frilans \
NEXT_PUBLIC_SITE_URL=https://anton0afanasiev0v.github.io/frilans \
npm run build
npm run verify
```

Предпросмотр:

```bash
python3 -m http.server 4173 -d out
```

## GitHub Pages

1. Settings → Pages → Source: **GitHub Actions**.
2. Push в `master`.
3. Workflow `.github/workflows/deploy.yml`: typecheck → lint → build → verify →
   upload → deploy.

Важные детали:

- `actions/configure-pages` используется **без** `static_site_generator: next`.
  Иначе экшен попытается править `next.config.js`, не увидит `next.config.ts`
  и может создать конфиг, который перекроет настоящий.
- `configure-pages` сам отдаёт `origin` и `base_path` из настроек Pages, поэтому
  при переезде на домен workflow менять не нужно.
- `CNAME`-файл при деплое через Actions не нужен: GitHub его игнорирует.
  Домен задаётся только в Settings → Pages.
- `out/.nojekyll` создаётся в `postbuild`. Через Actions Jekyll не запускается,
  но файл защищает на случай деплоя из ветки.
- `npm run verify` проверяет basePath у ссылок и ассетов, canonical, `og:image`,
  sitemap и обязательные файлы. Это ловит регрессии, которые Pages не покажет.

## Свой домен

1. Settings → Pages → Custom domain → `frilans.ru`, Save.
2. DNS у регистратора:
   - apex `@`: A `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
     `185.199.111.153`; при желании AAAA
     `2606:50c0:8000::153`…`2606:50c0:8003::153`;
   - `www`: CNAME на `anton0afanasiev0v.github.io` (без имени репозитория);
   - TXT `_github-pages-challenge-anton0afanasiev0v` для верификации домена.
3. Дождаться выпуска сертификата и включить **Enforce HTTPS**. Это может занять
   до 24 часов.
4. Убедиться, что CAA (если есть) разрешает `letsencrypt.org`. Если DNS за
   Cloudflare, на время выпуска сертификата включить DNS-only.

Поддомен `crm.frilans.ru` направляется на VPS и GitHub Pages не затрагивает.

## Ограничения GitHub Pages

- Только статика: нет SSR, API, middleware, server actions, ISR, cookies.
- Нет своих `Cache-Control`, CSP, HSTS и других заголовков. Наблюдаемый кэш —
  `max-age=600`, в том числе для файлов без хэша.
- Нет `_headers` и `_redirects`; редиректы — только через `404.html` или
  клиентский JS.
- Нет preview-деплоев и staging: один сайт на репозиторий.
- Опубликованный сайт ≤ 1 GB, трафик ~100 GB/мес (soft), деплой ≤ 10 минут.
- Приватный сайт — только Enterprise Cloud; на Free Pages доступен для
  публичных репозиториев.
- Не предназначен для e-commerce, платежей и чувствительных данных.

## CRM заявок (позже)

Рекомендуемая схема:

```
frilans.ru / www        → GitHub Pages (статика)
crm.frilans.ru          → VPS + nginx → PocketBase
                                        ├─ SQLite: коллекция leads
                                        ├─ Auth + встроенная админка
                                        ├─ API: create-only для формы
                                        └─ hook → Telegram / email
```

Форма на сайте шлёт JSON на `NEXT_PUBLIC_ORDER_ENDPOINT`. В nginx —
`limit_req`, в форме — honeypot, опционально Turnstile. Анонимный клиент может
только создавать заявку; читать и менять — только авторизованный админ.

Нужны чекбокс согласия и страница политики конфиденциальности. Для 152-ФЗ
российский VPS предпочтительнее зарубежного BaaS.
