# GREEN-API Telegram Chat

Тестовое задание «Фронтенд-разработчик React»: веб-интерфейс для отправки и получения текстовых сообщений в Telegram через [GREEN-API](https://green-api.com/telegram/). Задание допускает Telegram вместо MAX, если MAX недоступен. Внешний вид — по мотивам [web.max.ru](https://web.max.ru/): список чатов слева, переписка справа.

## Возможности

- Вход по `idInstance` и `apiTokenInstance` (и `apiUrl` инстанса) с проверкой через `getStateInstance`.
- Создание чата по номеру телефона: номер переводится в `chatId` Telegram методом [`checkAccount`](https://green-api.com/telegram/docs/api/service/CheckAccount/).
- Отправка текстовых сообщений (до 4096 символов) методом [`sendMessage`](https://green-api.com/telegram/docs/api/sending/SendMessage/): оптимистичное отображение, статусы «отправляется / отправлено / ошибка», повторная отправка.
- Получение сообщений через [HTTP API](https://green-api.com/telegram/docs/api/receiving/technology-http-api/): цикл `receiveNotification` → обработка → `deleteNotification`, экспоненциальный backoff при ошибках сети, индикатор переподключения.
- Входящие от новых собеседников автоматически создают чат, непрочитанные отмечаются счётчиком.
- Адаптивная вёрстка (на мобильном — список или переписка), светлая и тёмная тема по настройке системы.

Поддерживаются только текстовые сообщения (`textMessage`, `extendedTextMessage`); остальные уведомления подтверждаются и пропускаются.

## Стек

- React 19, TypeScript (strict), Vite
- Zustand — состояние сессии, чатов и сообщений
- shadcn/ui (Radix UI) + Tailwind CSS v4, lucide-react, sonner
- Vitest + Testing Library, ESLint (typescript-eslint, react-hooks), Prettier

## Архитектура

Проект построен по [Feature-Sliced Design](https://feature-sliced.design/). Слайсы экспортируют API только через `index.ts`; направление импортов (`app → pages → widgets → features → entities → shared`) и запрет глубоких импортов проверяет ESLint (`eslint.config.js`).

```
src/
├── app/        точка входа, выбор экрана по сессии, глобальные стили и тема
├── pages/      sign-in, messenger
├── widgets/    chat-sidebar (список чатов), chat-window (переписка)
├── features/   auth-by-credentials, sign-out, create-chat, send-message, receive-messages
├── entities/   session, chat, message
└── shared/     api/green-api (клиент), ui (компоненты shadcn), lib, config
```

## Локальный запуск

Требуется Node.js 20.19+ (проверено на Node 26).

```bash
npm install
npm run dev
```

Приложение откроется на http://localhost:5173.

| Команда             | Что делает                       |
| ------------------- | -------------------------------- |
| `npm run dev`       | dev-сервер Vite                  |
| `npm run build`     | проверка типов и сборка в `dist` |
| `npm run preview`   | просмотр собранной версии        |
| `npm run lint`      | ESLint                           |
| `npm run typecheck` | проверка типов                   |
| `npm test`          | unit-тесты                       |

## Подготовка инстанса GREEN-API

1. Зарегистрируйтесь в [личном кабинете GREEN-API](https://console.green-api.com) и создайте инстанс Telegram.
2. Авторизуйте инстанс аккаунтом Telegram: номер телефона и код подтверждения, который придёт в любой клиент Telegram (статус инстанса — `authorized`). Для инстанса лучше использовать отдельный аккаунт: сервис получает полный доступ к нему.
3. Скопируйте `idInstance`, `apiTokenInstance` и `apiUrl` из карточки инстанса.
4. Получение уведомлений через HTTP API работает, только если в настройках инстанса **не задан** `webhookUrl`. Включите уведомления о входящих сообщениях; для синхронизации сообщений, отправленных с телефона, — уведомления об исходящих.

## Сценарий проверки

Нужны два аккаунта Telegram: один привязан к инстансу, второй — получатель.

1. Откройте приложение и введите `idInstance`, `apiTokenInstance`, `apiUrl`.
2. Нажмите «Новый чат» и введите номер телефона получателя, зарегистрированный в Telegram.
3. Напишите сообщение и отправьте (Enter — отправить, Shift+Enter — перенос строки).
4. Ответьте на сообщение из Telegram получателя — ответ появится в чате.

## Хранение данных

Учётные данные, список чатов и история хранятся в `sessionStorage` вкладки и удаляются при выходе или закрытии вкладки. Токен передаётся только в запросах к `apiUrl` инстанса. История содержит только сообщения, полученные с момента входа: загрузка прошлой переписки не входит в задание.
