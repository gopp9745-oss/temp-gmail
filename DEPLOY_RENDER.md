# Деплой на Render - Пошаговая инструкция

## 📋 Шаг 1: Создать Git репозиторий на GitHub

```bash
# Создай репозиторий на github.com (например, temp-gmail)
# Затем выполни:
git remote add origin https://github.com/ТВОЙ_НИК/temp-gmail.git
git branch -M main
git push -u origin main
```

## 📋 Шаг 2: Зарегистрироваться на Render

1. Перейди на https://render.com
2. Нажми "Get Started for Free"
3. Зарегистрируйся через GitHub (самый удобный способ)

## 📋 Шаг 3: Создать PostgreSQL базу данных

1. В Render Dashboard нажми **New +** → **PostgreSQL**
2. Настрой:
   - **Name:** `temp-gmail-db`
   - **Region:** выбери ближайший к тебе
   - **Plan:** Free (бесплатно до 1000 строк)
   - **Database Name:** `tempmail`
   - **User:** `postgres`
3. Нажми **Create Database**
4. После создания скопируй **DATABASE_URL** (он пригодится)

## 📋 Шаг 4: Создать Web Service (Бэкенд)

1. Нажми **New +** → **Web Service**
2. Подключи свой GitHub репозиторий
3. Настрой:
   - **Name:** `temp-gmail-api`
   - **Region:** тот же, что для БД
   - **Branch:** `main`
   - **Root Directory:** оставь пустым
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server/server.js`
   - **Plan:** Free

### Environment Variables (ВАЖНО!)

Нажми **Advanced** → **Add Environment Variable** и добавь:

```
NODE_ENV=production
PORT=10000
DATABASE_URL=postgresql://... (вставь из шага 3)
JWT_SECRET=super_secret_random_key_change_this_12345
JWT_EXPIRES_IN=7d
CLIENT_URL=https://temp-gmail-client.onrender.com
EMAIL_DOMAIN=tempmail.onrender.com
STRIPE_SECRET_KEY=sk_test_xxx (если используешь Stripe)
STRIPE_WEBHOOK_SECRET=whsec_xxx (если используешь Stripe)
```

4. Нажми **Create Web Service**

## 📋 Шаг 5: Создать Static Site (Фронтенд)

1. Нажми **New +** → **Static Site**
2. Подключи тот же GitHub репозиторий
3. Настрой:
   - **Name:** `temp-gmail-client`
   - **Branch:** `main`
   - **Root Directory:** оставь пустым
   - **Build Command:** `cd client && npm install && npm run build`
   - **Publish Directory:** `client/build`

### Environment Variables

Добавь одну переменную:

```
REACT_APP_API_URL=https://temp-gmail-api.onrender.com
```

(замени `temp-gmail-api` на имя твоего бэкенда из шага 4)

4. Нажми **Create Static Site**

## 📋 Шаг 6: Инициализация БД

После того как бэкенд запустится:

1. Открой **Dashboard** → твой бэкенд
2. Перейди в **Console** (вкладка сверху)
3. Выполни команду:
```bash
psql $DATABASE_URL -c "CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL, password_hash VARCHAR(255) NOT NULL, role VARCHAR(20) DEFAULT 'user', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"
```

Или подключись локально и импортируй schema.sql:
```bash
psql $DATABASE_URL < database/schema.sql
```

## 📋 Шаг 7: Настройка доменов

После деплоя Render даст тебе URL:

- **Бэкенд:** `https://temp-gmail-api.onrender.com`
- **Фронтенд:** `https://temp-gmail-client.onrender.com`

Обнови в `.env` и переменных окружения:
- `CLIENT_URL` = URL фронтенда
- `REACT_APP_API_URL` = URL бэкенда

## 📋 Шаг 8: Первый запуск

1. Открой URL фронтенда в браузере
2. Зарегистрируйся — первый пользователь станет **админом**
3. Зайди в `/admin` для доступа к панели администратора
4. Создай email в `/dashboard`

## 🔄 Обновление кода

Когда меняешь код:

```bash
git add .
git commit -m "Update description"
git push origin main
```

Render автоматически пересоберёт проект (займёт 2-5 минут).

## ⚠️ Важные замечания

### Free тариф лимиты:
- **Бэкенд:** "засыпает" после 15 мин бездействия, пробуждение занимает ~30 сек
- **БД:** 1000 строк, 100 MB storage
- **Фронтенд:** без лимитов

### Stripe (опционально):
1. Создай аккаунт на https://stripe.com
2. Получи ключи в Dashboard → Developers → API keys
3. Добавь в Environment Variables
4. Создай Product и Price в Stripe Dashboard
5. В `client/src/pages/Premium.js` замени `priceId` на твой Stripe Price ID

### Webhook для Stripe:
```
URL: https://temp-gmail-api.onrender.com/api/payments/webhook
```

## 🐛 Troubleshooting

### Бэкенд не запускается:
1. Проверь **Logs** в Render Dashboard
2. Убедись что все переменные окружения добавлены
3. Проверь формат DATABASE_URL

### Фронтенд белый экран:
1. Открой DevTools → Console
2. Проверь что API URL правильный
3. Убедись что CORS настроен (CLIENT_URL в env vars)

### Ошибка БД:
1. Проверь DATABASE_URL
2. Убедись что таблицы созданы
3. Попробуй пересоздать БД

## 📞 Поддержка

Если что-то не работает:
1. Проверь **Logs** в Render
2. Сделай скриншот ошибки
3. Проверь что все переменные окружения добавлены

Удачи! 🚀
