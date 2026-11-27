# Render

Создайте New → Blueprint в Render и подключите репозиторий ruslan20200/Almaty-Travel, ветку main. Render прочитает render.yaml и соберёт Dockerfile. План free указан для демонстрации. При необходимости выберите другой план в панели Render.

При создании заполните DATABASE_URL полной строкой Session pooler из Supabase Dashboard → Connect. Используется пользователь postgres.lulszjifhpcakhindhxt, сервер aws-1-ap-southeast-1.pooler.supabase.com, порт 5432 и база postgres. Пароль базы должен быть внутри URI, специальные символы нужно кодировать.

ALMATY_EDITOR_KEY автоматически генерируется Blueprint. После создания найдите значение в Environment сервиса. Это ключ входа в /editor. При ручном создании Web Service задайте случайное значение длиной не меньше 32 символов. Для генерации подходит команда:
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Blueprint также задаёт NODE_ENV=production и HOST=0.0.0.0. PORT предоставляет Render. При ручном создании выберите Docker, корневой каталог репозитория, Dockerfile Path ./Dockerfile и Health Check Path /api/content. Команда запуска берётся из Dockerfile.

Сервер хранит материалы, заявки и настройки WhatsApp в PostgreSQL Supabase. При запуске создаёт недостающие таблицы и материалы. Для Supabase включена проверка TLS с официальным сертификатом в backend/certs. Ключи Supabase publishable и service_role приложению не требуются.

После успешного деплоя откройте адрес сервиса, проверьте /api/content и войдите в /editor. Во вкладке WhatsApp задаются номер и два шаблона. Изначально используется +7 707 940 17 55. Поля {tour}, {places} и {price} сервер заменяет данными опубликованной программы.

Номер можно вводить как 87079401755 или +77079401755. Сохранённые настройки переживают рестарт и новый деплой. Ссылка /api/whatsapp?tour=overnight&lang=ru перенаправляет на WhatsApp с текстом выбранной программы. Сообщение отправляет посетитель в WhatsApp.

Локально используются npm ci, npm run build и npm start. Локальная .env содержит DATABASE_URL и при необходимости ALMATY_EDITOR_KEY. Без DATABASE_URL локальная версия использует SQLite. На Render задавайте секреты в Environment.
