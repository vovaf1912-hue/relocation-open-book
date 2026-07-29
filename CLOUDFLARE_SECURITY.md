# Бесплатная защита Cloudflare

## Что уже работает автоматически

При публикации на Cloudflare Pages статические файлы обслуживаются с edge-сети Cloudflare. Стандартная защита от сетевых и HTTP DDoS-атак включена автоматически. Отдельного «анти-DDoS-плагина» в HTML не требуется.

## Обязательные настройки

### 1. Bot Fight Mode

В Cloudflare откройте:

`Security → Settings → Bot traffic → Bot Fight Mode → On`

Он создаёт вычислительные проверки для известных вредоносных ботов. Если появятся ложные срабатывания, функцию можно временно выключить.

### 2. Free Managed WAF Ruleset

Проверьте раздел:

`Security → WAF / Security rules → Managed rules`

На Free-плане доступен бесплатный набор управляемых правил. Оставьте его включённым.

### 3. WAF custom rule: запрет ненужных методов

Статический сайт не принимает POST/PUT/DELETE-запросы. Создайте правило:

**Expression**

```text
not http.request.method in {"GET" "HEAD" "OPTIONS"}
```

**Action:** Block

Это уменьшает шум от сканеров и попыток эксплуатации несуществующего backend.

### 4. WAF custom rule: сканирование секретных файлов

**Expression**

```text
lower(http.request.uri.path) contains "/.env" or
lower(http.request.uri.path) contains "/.git" or
lower(http.request.uri.path) contains "/wp-login.php" or
lower(http.request.uri.path) contains "/xmlrpc.php" or
lower(http.request.uri.path) contains "/phpmyadmin"
```

**Action:** Block

### 5. Единственное бесплатное Rate Limiting Rule

Для статического сайта начните с мягкого лимита:

- Traffic: все запросы;
- Characteristics: IP;
- Limit: около 120 запросов за 10 секунд;
- Action: Managed Challenge;
- Mitigation timeout: 10 минут;
- **Не включайте** применение к cached assets, если интерфейс Cloudflare предлагает этот переключатель.

Сначала наблюдайте Security Events. Слишком низкий лимит может задеть пользователей за корпоративным NAT.

## Режим активной атаки

`Under Attack Mode` используйте только во время реального инцидента. Постоянное включение ухудшает UX и индексацию.

Во время атаки:

1. проверьте Security Events;
2. временно включите Under Attack Mode;
3. не блокируйте целые страны без доказательств;
4. не пытайтесь защищаться JavaScript-таймерами или скрытием исходного кода;
5. после атаки верните обычный режим и проверьте ложные срабатывания.

## Формы и будущий backend

Сейчас формы сайта сохраняют данные локально и не отправляют их на сервер, поэтому endpoint для спама отсутствует.

Когда появится API для кейсов или сообщений об ошибках:

- добавьте Cloudflare Turnstile;
- обязательно проверяйте Turnstile token на сервере;
- ограничьте размер тела запроса;
- примените отдельное rate limiting rule к `/api/*`;
- валидируйте и очищайте входные данные;
- не храните секреты в JavaScript или GitHub-репозитории.

Простое добавление Turnstile widget без серверной проверки не является защитой.
