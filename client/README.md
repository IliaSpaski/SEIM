Backend 
.env
MONGO_URI=
JWT_SECRET=
PORT=

npm install
npm start

____________________________________________________

Frontend
.env
REACT_APP_API_URL=


npm install
npm start

Пакеты: `react`, `react-dom`, `react-scripts`, `react-router-dom`, `axios`.
Dev-зависимости (TypeScript-типы): `@types/node`, `@types/react`, `@types/react-dom`, `@types/react-router-dom`.


Для быстрого тестирования/демонстрации (не для продакшена):

**Ngrok (или аналоги)**: Ngrok создает безопасные туннели к вашему `localhost`.
1.  **Установите Ngrok**: Загрузите с [ngrok.com](https://ngrok.com/) и следуйте инструкциям по установке.
2.  **Запустите бэкенд**: Убедитесь, что ваш бэкенд на Node.js запущен на порту (например, 5000).
3.  **Запустите фронтенд**: Убедитесь, что ваш React-приложение запущен на порту (например, 3000).
4.  **Сделайте туннель для бэкенда**:

    bash
    ngrok http 5000
    
    Ngrok выдаст публичный URL (например, `https://abcdef12345.ngrok.io`).

5.  **Измените `REACT_APP_API_URL` во фронтенде**:
    В файле `frontend/.env` измените:
    `REACT_APP_API_URL=https://abcdef12345.ngrok.io/api` (используйте ваш URL от Ngrok)
    Перезапустите фронтенд.
6.  **Сделайте туннель для фронтенда**:

    bash
    ngrok http 3000
    
    Используйте этот URL для доступа к приложению.