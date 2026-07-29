# Relocation Open Book

Открытая интерактивная база знаний по релокации, ВНЖ, гражданству, реальным срокам и практике заявителей.

## Что находится в репозитории

- `public/` — готовый статический сайт.
- `public/_headers` — CSP и защитные HTTP-заголовки для Cloudflare Pages.
- `public/sw.js` — офлайн-кэш основных файлов.
- `.github/workflows/validate.yml` — проверка JavaScript и структуры при каждом изменении.
- `.github/workflows/deploy-github-pages.yml` — бесплатный резервный деплой на GitHub Pages.
- `.github/workflows/deploy-cloudflare-pages.yml` — ручной деплой через официальный `cloudflare/wrangler-action`.
- `CLOUDFLARE_SECURITY.md` — настройка настоящей защиты на уровне CDN/WAF.
- `DEPLOY.md` — пошаговая публикация.

## Локальный запуск

Открытие через `file://` может ограничивать Service Worker и некоторые сетевые запросы. Запустите простой сервер:

```bash
python -m http.server 8080 --directory public
```

Затем откройте `http://localhost:8080`.

## Проверка

```bash
node --check public/assets/app.js
node --check public/sw.js
python scripts/validate.py
```

## Архитектура защиты

DDoS нельзя остановить JavaScript-кодом в браузере. Основная защита рассчитана на Cloudflare Pages:

1. статический сайт обслуживается с edge-сети, без открытого origin-сервера;
2. Cloudflare автоматически применяет DDoS mitigation;
3. WAF и Bot Fight Mode отсекают вредоносные запросы;
4. CSP, HSTS, запрет iframe и Permissions Policy уменьшают клиентские риски;
5. GitHub Actions проверяют репозиторий до публикации.

Содержимое сайта остаётся бесплатным и открытым.
