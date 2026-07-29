# Security Policy

## Reporting a vulnerability

Не публикуйте токены, персональные документы или реальные данные заявителей в публичных Issues.

Для репозитория рекомендуется включить GitHub Private Vulnerability Reporting:

`Settings → Security → Code security and analysis → Private vulnerability reporting`.

В отчёте укажите:

- затронутый файл или URL;
- воспроизводимые шаги;
- ожидаемое и фактическое поведение;
- возможное влияние;
- безопасный пример без персональных данных.

## Secrets

В репозитории не должно быть:

- Cloudflare API tokens;
- GitHub personal access tokens;
- Turnstile secret keys;
- приватных документов заявителей;
- ключей внешних API.

Используйте GitHub Actions Secrets и Cloudflare environment variables.
