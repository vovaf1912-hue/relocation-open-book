# Публикация сайта

## Рекомендуемый вариант: GitHub + Cloudflare Pages

Это бесплатная схема для статического сайта:

- GitHub хранит исходники и историю изменений;
- Cloudflare Pages автоматически раздаёт сайт через CDN;
- защита от DDoS применяется на edge-сети Cloudflare;
- статические запросы Pages не тарифицируются.

### 1. Создайте репозиторий GitHub

1. В GitHub нажмите **New repository**.
2. Название: `relocation-open-book`.
3. Выберите **Public**.
4. Не добавляйте README или `.gitignore`, они уже есть в архиве.
5. Загрузите содержимое этой папки в репозиторий и сделайте commit в ветку `main`.

Через Git в терминале:

```bash
git init
git add .
git commit -m "Initial secure release"
git branch -M main
git remote add origin https://github.com/USERNAME/relocation-open-book.git
git push -u origin main
```

### 2. Подключите Cloudflare Pages

1. Создайте бесплатный аккаунт Cloudflare.
2. Откройте **Workers & Pages → Create → Pages → Connect to Git**.
3. Разрешите доступ только к репозиторию `relocation-open-book`.
4. Выберите ветку `main`.
5. Build command оставьте пустым.
6. Build output directory: `public`.
7. Нажмите **Save and Deploy**.

Сайт появится на адресе вида `relocation-open-book.pages.dev`.

Файл `public/_headers` будет автоматически применён Cloudflare Pages.

## Автоматический деплой через GitHub Action

Альтернативно можно использовать уже добавленный workflow `.github/workflows/deploy-cloudflare-pages.yml`.

1. Сначала создайте проект Pages с именем `relocation-open-book`.
2. В Cloudflare создайте API Token с минимальным разрешением **Cloudflare Pages: Edit**.
3. В GitHub откройте **Settings → Secrets and variables → Actions**.
4. Добавьте:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
5. Откройте **Actions → Deploy primary site to Cloudflare Pages → Run workflow**.

Workflow использует официальный `cloudflare/wrangler-action@v3`.

## Резервный бесплатный адрес GitHub Pages

В репозитории уже есть официальный workflow GitHub Pages.

1. Откройте **Settings → Pages**.
2. В разделе Source выберите **GitHub Actions**.
3. Сделайте push в `main` или вручную запустите workflow **Deploy backup to GitHub Pages**.

Адрес будет вида `https://USERNAME.github.io/relocation-open-book/`.

GitHub Pages удобно держать как резерв, но основным адресом рекомендуется Cloudflare Pages.

## Собственный домен

После покупки домена:

1. Добавьте домен в Cloudflare.
2. В Pages откройте **Custom domains → Set up a custom domain**.
3. Не раскрывайте отдельный origin IP: у Pages его нет, файлы обслуживаются сетью Cloudflare.
4. После подключения добавьте окончательный адрес в `public/robots.txt` и создайте `sitemap.xml`.
