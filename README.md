# Temp Gmail - Временная почта

Сайт для генерации временных email-адресов с функционалом премиум-подписки и админ-панелью.

## 🚀 Функционал

### Для пользователей:
- Регистрация и авторизация
- Генерация временных email-адресов
- Получение писем на временные адреса
- Автоматическое обновление писем (polling)
- Премиум-подписка с расширенными возможностями

### Премиум функции:
- До 10 email адресов (вместо 3)
- 7 дней жизни email (вместо 24 часов)
- Безлимитные письма
- Приоритетная поддержка

### Админ-панель:
- Статистика пользователей и платежей
- Управление пользователями (смена ролей, удаление)
- Просмотр всех email адресов
- История платежей

## 🛠 Технологический стек

### Бэкенд:
- **Node.js** + **Express** — фреймворк
- **PostgreSQL** — база данных
- **JWT** — аутентификация
- **Stripe** — платежи
- **bcryptjs** — хеширование паролей

### Фронтенд:
- **React** 18
- **React Router** — маршрутизация
- **Axios** — HTTP запросы
- **CSS3** — стилизация

## 📁 Структура проекта

```
/temp-gmail-app
├── server/
│   ├── server.js           # Точка входа бэкенда
│   ├── middleware/
│   │   └── auth.js         # JWT и роль-чеки
│   ├── routes/
│   │   ├── auth.js         # Регистрация/логин
│   │   ├── emails.js       # Управление email
│   │   ├── payments.js     # Stripe интеграция
│   │   └── admin.js        # Админ-панель
│   └── models/
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js
│       ├── index.js
│       ├── components/
│       │   └── Navbar.js
│       └── pages/
│           ├── Home.js
│           ├── Login.js
│           ├── Register.js
│           ├── Dashboard.js
│           ├── Premium.js
│           └── AdminPanel.js
├── database/
│   └── schema.sql          # Схема БД
├── render.yaml             # Конфиг для Render
├── package.json
└── README.md
```

## 🔧 Установка и запуск

### Предварительные требования:
- Node.js 18+
- PostgreSQL 14+
- npm или yarn

### 1. Клонировать репозиторий:
```bash
git clone <repo-url>
cd temp-gmail-app
```

### 2. Установить зависимости:
```bash
npm install
cd client && npm install && cd ..
```

### 3. Настроить окружение:
```bash
cp .env.example .env
```

Редактируйте `.env`:
```env
PORT=5000
DATABASE_URL=postgresql://user:pass@localhost:5432/tempmail
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:3000
EMAIL_DOMAIN=tempmail.local
```

### 4. Инициализировать базу данных:
```bash
psql -U your_user -d postgres
\i database/schema.sql
\q
```

Или через psql файл:
```bash
psql -U your_user -d tempmail -f database/schema.sql
```

### 5. Запустить в режиме разработки:
```bash
npm run dev
```

Бэкенд: http://localhost:5000  
Фронтенд: http://localhost:3000

## 🌐 Деплой на Render

### 1. Создать PostgreSQL базу:
- В Render Dashboard → New → PostgreSQL
- Сохраните `DATABASE_URL`

### 2. Развернуть бэкенд:
- New → Web Service
- Connect репозиторий
- Build Command: `npm install`
- Start Command: `node server/server.js`
- Добавьте env vars из `.env.example`

### 3. Развернуть фронтенд:
- New → Static Site
- Connect репозиторий
- Build Command: `cd client && npm install && npm run build`
- Publish Directory: `client/build`

### 4. Настроить Stripe:
- Создайте аккаунт на stripe.com
- Получите `STRIPE_SECRET_KEY` из Dashboard
- Настройте webhook URL: `/api/payments/webhook`
- Создайте продукты и цены в Stripe Dashboard

## 🔐 Безопасность

- Пароли хешируются через bcrypt (10 rounds)
- JWT токены сexpiration 7 дней
- CORS настроен только для разрешённых доменов
- SQL injection защита через parameterized queries

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` — Регистрация
- `POST /api/auth/login` — Логин
- `GET /api/auth/me` — Текущий пользователь

### Emails
- `POST /api/emails` — Создать email
- `GET /api/emails` — Получить все email
- `GET /api/emails/:id` — Получить email с письмами
- `DELETE /api/emails/:id` — Удалить email
- `POST /api/emails/:id/refresh` — Обновить письма

### Payments
- `POST /api/payments/create-checkout-session` — Создать оплату
- `POST /api/payments/webhook` — Stripe webhook
- `GET /api/payments/history` — История платежей
- `GET /api/payments/status` — Статус премиум

### Admin (требуется роль admin)
- `GET /api/admin/stats` — Статистика
- `GET /api/admin/users` — Все пользователи
- `PUT /api/admin/users/:id/role` — Сменить роль
- `DELETE /api/admin/users/:id` — Удалить пользователя
- `GET /api/admin/emails` — Все email
- `GET /api/admin/payments` — Все платежи

## 🔄 Обновление писем

Письма обновляются автоматически каждые 10 секунд через polling. Для работы реального получения писем нужно:
1. Настроить SMTP сервер или
2. Интегрироваться с внешним API (Mail.tm, Mailinator)

## 📄 Лицензия

MIT
