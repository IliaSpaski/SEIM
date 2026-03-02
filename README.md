# 🛠️ Внутренняя техническая документация BelForms

## 1. Архитектура проекта
Проект представляет собой классическое **MERN-приложение** (MongoDB, Express, React, Node.js), разделенное на две независимые директории:
*   **`/client`**: Frontend на React 18 + TypeScript + React Router v6/7.
*   **`/server`**: Backend на Node.js (CommonJS) + Express + Mongoose.

Система спроектирована с учетом мультиарендности (Multi-tenancy): данные строго изолированы на уровне Компаний (`Company`) и их Сотрудников (`User`).

---

## 2. Структура Базы Данных (MongoDB)
Доступ осуществляется через Mongoose ODM. База данных содержит следующие основные коллекции:

### Ядро системы:
*   **`Company`**: Корпоративные и личные аккаунты. Хранит настройки, хэш пароля, ключи 2FA (TOTP) и счетчики (loginAttempts, lockUntil).
*   **`User`**: Сотрудники, привязанные к `Company` (Reference: `company`). Имеют свой пароль, логин и настройки.
*   **`Project`**: Папки для группировки форм. Связаны с `Company` и имеют массив `collaborators` (массив ObjectID `User`).
*   **`Form`**: Главная сущность конструктора. Хранит массив `questions` (со своей схемой валидации и логикой ветвления `conditionalLogic`). Имеет статусы: `draft`, `active`, `completed`.
*   **`Response`**: Ответы респондентов. Привязаны к `Form`. Хранят массив ответов `answers` (ключ-значение) и IP-адрес (опционально).

### Вспомогательные коллекции:
*   **`Sponsor` & `AdClick`**: Система монетизации. Спонсоры имеют баннеры (Light/Dark темы, Mobile/Desktop). Клики логируются в `AdClick` для подсчета CTR.
*   **`AuthLog`**: Журнал аудита безопасности (IP, статус, роль, причина).
*   **`DailyAnalytics`**: Собственная система трекинга (Self-hosted Analytics). Считает визиты, создания и отправки форм по дням.
*   **`PendingRegistration` / `PasswordResetToken`**: Временные коллекции с TTL-индексами (автоматически удаляются через MongoDB expiration).

### Модуль ЦСПИ (Изолированная БД):
*   **`CspiInterviewer`**: Аккаунты интервьюеров (вход по username/password).
*   **`CspiProfile`**: Анкеты респондентов (возраст, пол, сфера деятельности). Строгая валидация Enum на уровне Mongoose.

---

## 3. Переменные окружения (.env)

### 3.1. Server (`/server/.env`)
```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb://localhost:27017/SEIM
JWT_SECRET=super_secret_jwt_string
CLIENT_URL=https://belforms.by

# Микросервис ИИ
AI_SERVICE_URL=http://localhost:11500/

# Ключи доступа к Админкам
ADMIN_SECRET_KEY=RootAdminKey123
ADMIN_IMPERSONATION_KEY=ImpersonateSecretKey123
CSPI_ADMIN_KEY=CspiSecretAdminKey2026

# Почтовый сервер (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=seimtechby@gmail.com
SMTP_PASS=app_password
SMTP_FROM="SEIM System <seimtechby@gmail.com>"
```

### 3.2. Client (`/client/.env`)
```env
REACT_APP_API_URL=/api
GENERATE_SOURCEMAP=false # Отключает генерацию .map файлов (скрывает исходный код в production)
```

---

## 4. Логика Backend (Node.js/Express)

### 4.1. Аутентификация (Auth Middleware)
*   Используется Stateless JWT аутентификация. 
*   **`middleware/auth.js`**: Расшифровывает токен и проверяет наличие пользователя или компании в БД. Добавляет в `req` объекты `req.user` / `req.company` и флаг `req.authEntityType` (`'user'` или `'company'`).
*   **Rate Limiting**: При неверном пароле увеличивается счетчик `loginAttempts`. При достижении лимита устанавливается `lockUntil` (защита от Brute-force).

### 4.2. Загрузка файлов (Multer)
*   Вся логика Multer централизована в **`server/config/multerConfig.js`**.
*   Файлы распределяются по папкам: `/uploads/avatars`, `/uploads/banners`, `/uploads/responses`.
*   Установлены жесткие ограничения: проверка MIME-типов (защита от `.exe`/`.php`/`.html`) и ограничение по размеру (5МБ для аватарок, 15МБ для баннеров).

### 4.3. Каскадное удаление (Cascading Delete)
Для предотвращения накопления "осиротевших" документов (orphan documents), логика удаления переопределена в контроллерах. При удалении `Project` или `Form` предварительно вызываются:
`await AdClick.deleteMany(...)` и `await Response.deleteMany(...)`.

### 4.4. Интеграция с AI
*   Вынесена в роут **`server/routes/ai.js`**.
*   Сервер BelForms выступает в роли "прокси" между Клиентом и локальной LLM-моделью. 
*   Axios настроен на **timeout 150000 мс** (2.5 минуты), так как локальные LLM могут генерировать формы долго.

---

## 5. Логика Frontend (React)

### 5.1. Управление состоянием (Context API)
Вместо Redux используется нативный Context:
*   **`AuthContext.tsx`**: Хранит `token`, `user`, `company` и управляет темной/светлой темой (`toggleGuestTheme`). Автоматически логаутит пользователя при истечении срока JWT (`jwtDecode.exp`).
*   **`i18nContext.tsx`**: Кастомный движок локализации. Ищет ключи в файлах `ru.ts` и `be.ts`. Поддерживает интерполяцию переменных (например: `{{count}}`).

### 5.2. Маршрутизация и Ленивая загрузка (React Router)
*   В `App.tsx` используется `React.lazy()` и `<Suspense>` для Code Splitting'а. Это разделяет общий бандл на мелкие чанки. Страницы (например, Админка ЦСПИ или Аналитика) загружаются из сети *только при переходе на них*.

### 5.3. Модуль ЦСПИ (Особенности)
*   **Изоляция токенов:** Чтобы интервьюер мог работать, не "выбивая" основную сессию BelForms, его JWT хранится в localStorage под ключом `cspiToken`. 
*   **Запросы к API:** В `CspiInterviewerPage.tsx` используется прямой `axios.post` с ручной передачей заголовка `Authorization: Bearer ${token}`, чтобы обойти глобальный интерцептор основного `API.ts`.
*   Админка ЦСПИ использует кастомный заголовок `x-cspi-admin-key`.

### 5.4. Стилизация
*   Используются **CSS Modules** (`*.module.css`), что исключает конфликты имен классов.
*   Глобальные переменные хранятся в `_variables.css`. Переключение тем реализовано через CSS-селектор `[data-theme="dark"]`, который переопределяет hex-коды цветов.
*   Особое внимание **z-index**. Модальные окна: `1000`. Мобильный Sidebar (Бургер): `1050`. Липкие кнопки (Sticky): `1030`.

---

## 7. Траблшутинг (Частые проблемы)

| Проблема | Причина | Решение |
| :--- | :--- | :--- |
| **HTTP 413 Payload Too Large** при загрузке баннера | IIS блокирует загрузку большого файла до того, как запрос дойдет до Node.js. | Увеличить `maxAllowedContentLength` в `web.config` бэкенда. |
| **HTTP 500** при загрузке картинки / аватара | Процесс `iisnode` не имеет прав на запись в папку `uploads`. | Дать полные права группе `IIS_IUSRS` на папку `server/uploads`. |
| **Сломался Drag & Drop на телефоне** | HTML5 DnD API не поддерживает touch-события. | Это ожидаемое поведение. На мобильных устройствах добавлена боковая панель с добавлением вопросов *по клику* (`isDemoSidebarOpen`). |
| **Не приходят письма** | Таймаут или неверные данные SMTP. | Проверить `.env`. Убедиться, что для Gmail включены "Пароли приложений" (App Passwords). Обычный пароль от почты работать не будет. |
| **Ссылки в письмах ведут на localhost** | На сервере не задана переменная `CLIENT_URL`. | Прописать в `/server/.env` `CLIENT_URL=https://belforms.by`. |
| **В публичной форме виден HTML-код вместо текста** | Проблема с XSS санитизацией. | Проверить импорт и использование `DOMPurify.sanitize(...)` в `PublicFormView.tsx`. |