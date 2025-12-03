
Подготоаьте 2 терминала
<img width="1027" height="24" alt="image" src="https://github.com/user-attachments/assets/9748d0da-204c-44ca-a1ec-94fe169971ff" />

Backend 

Скачать и подключиться https://www.mongodb.com/products/tools/compass
<img width="292" height="50" alt="image" src="https://github.com/user-attachments/assets/0d3ac9f1-7b32-464e-b022-98125edc2138" />
<img width="938" height="473" alt="image" src="https://github.com/user-attachments/assets/c976279f-4a73-43a7-95f4-8cf36676b4e3" />

.env
MONGO_URI= Здесь ссылка из Монго дб компас (mongodb://localhost:27017)

JWT_SECRET= любая хуйня

PORT=5000


cd server        (Переходите в деректорию)

npm install      (для установки зависимостей из package.json)

npm start        (для запуска)


____________________________________________________

Frontend

Пакеты: `react`, `react-dom`, `react-scripts`, `react-router-dom`, `axios`.
Dev-зависимости (TypeScript-типы): `@types/node`, `@types/react`, `@types/react-dom`, `@types/react-router-dom`.


.env

REACT_APP_API_URL=http://localhost:5000/api(Порт бекенда)

cd client        (Переходите в деректорию)

npm install (для установки зависимостей из package.json)

npm start        (для запуска)







### Общие Предварительные Требования на Windows Server

Прежде чем начать, убедитесь, что на вашем Windows Server установлены следующие компоненты:

1.  **Node.js**:
    *   Загрузите и установите последнюю LTS-версию Node.js с официального сайта: [nodejs.org](https://nodejs.org/en/download/).
    *   При установке убедитесь, что выбрана опция "Automatically install the necessary tools" (это установит Python и Visual Studio Build Tools, которые могут понадобиться для некоторых npm-пакетов).

2.  **Git (необязательно, но рекомендуется)**:
    *   Для клонирования вашего репозитория. Загрузите и установите Git for Windows: [git-scm.com/download/win](https://git-scm.com/download/win).

3.  **MongoDB**:
    *   **Если вы хостите MongoDB на том же сервере:** Загрузите и установите MongoDB Community Server с официального сайта: [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community). Следуйте инструкциям по установке и настройке как службы Windows.
    *   **Если вы используете облачный сервис (например, MongoDB Atlas):** Убедитесь, что ваш `MONGO_URI` из `server/.env` корректен и доступен из вашего Windows Server (возможно, потребуется настройка IP Whitelist в MongoDB Atlas).
    *   **Настройка брандмауэра для MongoDB**: По умолчанию MongoDB использует порт `27017`. Если вы хостите его локально, убедитесь, что порт `27017` открыт только для локального доступа (localhost) или для IP-адресов вашего сервера. **Никогда не открывайте его для публичного доступа без строгой аутентификации и SSL!**

---

### Развертывание Бэкенда (Node.js)

1.  **Перенесите код бэкенда на сервер**:
    *   Клонируйте ваш репозиторий Git: `git clone <ваш_репозиторий_backend> C:\path\to\your\project\server`
    *   Или скопируйте папку `server` вручную.

2.  **Установите зависимости**:
    *   Откройте `Command Prompt` или `PowerShell` от имени администратора.
    *   Перейдите в директорию вашего бэкенда: `cd C:\path\to\your\project\server`
    *   Выполните: `npm install`
    *   Вам потребуется `axios` для бэкенда, если его нет: `npm install axios`

3.  **Настройте переменные окружения (`.env`)**:
    *   Создайте файл `.env` в папке `C:\path\to\your\project\server`.
    *   Вставьте туда ваши переменные:
        ```
        MONGO_URI=mongodb://localhost:27017/SEIM # Или ваш URL для облачной БД
        JWT_SECRET=5mnkf80j0bfd0j34mjbjrjnmb09mn
        AI_SERVICE_URL=http://localhost:8000/generate-form # URL вашего AI-сервиса
        # AI_API_KEY=your_ai_service_api_key # Если требуется API-ключ для AI
        ```

4.  **Проверка работы бэкенда (временно)**:
    *   Запустите сервер: `node server.js`
    *   Вы должны увидеть "MongoDB Connected..." и "Server running on port 5000".
    *   Проверьте в браузере `http://localhost:5000/api/auth/login` (должен вернуть ошибку, но показать, что сервер доступен).
    *   Остановите сервер (Ctrl+C).

5.  **Менеджер процессов (для запуска 24/7)**:
    На Windows Server обычно используют **PM2** или **NSSM** для запуска Node.js приложений как сервисов, чтобы они работали постоянно и перезапускались при сбоях.

    *   **PM2 (рекомендуется)**:
        *   Установите глобально: `npm install pm2 -g`
        *   Перейдите в директорию бэкенда: `cd C:\path\to\your\project\server`
        *   Запустите ваше приложение: `pm2 start server.js --name "seim-backend"`
        *   Чтобы PM2 запускался при старте системы: `pm2 startup` (следуйте инструкциям, обычно это выдаст команду, которую нужно запустить от имени администратора).
        *   Сохраните текущее состояние PM2: `pm2 save`
        *   Проверить статус: `pm2 list`, `pm2 logs seim-backend`

    *   **NSSM (Non-Sucking Service Manager)**:
        *   Загрузите NSSM: [nssm.cc/download](https://nssm.cc/download).
        *   Распакуйте и добавьте путь к `nssm.exe` в системную переменную `PATH` или скопируйте `nssm.exe` в `C:\Windows\System32`.
        *   Установите сервис: `nssm install seim-backend "C:\Program Files\nodejs\node.exe" "C:\path\to\your\project\server\server.js"`
        *   Настройте сервис (например, директорию запуска): `nssm edit seim-backend` (вкладка "Details" и "I/O", "Environment" для переменных окружения).
        *   Запустите сервис: `net start seim-backend`
        *   Проверить статус: `sc query seim-backend`

---

### Развертывание Фронтенда (React)

1.  **Перенесите код фронтенда на сервер**:
    *   Клонируйте ваш репозиторий Git: `git clone <ваш_репозиторий_frontend> C:\path\to\your\project\client`
    *   Или скопируйте папку `client` вручную.

2.  **Установите зависимости**:
    *   Откройте `Command Prompt` или `PowerShell` от имени администратора.
    *   Перейдите в директорию вашего фронтенда: `cd C:\path\to\your\project\client`
    *   Выполните: `npm install`

3.  **Настройте переменные окружения (`.env`)**:
    *   Создайте файл `.env` в папке `C:\path\to\your\project\client`.
    *   Вставьте туда:
        ```
        REACT_APP_API_URL=http://localhost:5000/api
        ```
        (Ваш фронтенд будет обращаться к бэкенду через порт 5000 на том же сервере).

4.  **Соберите фронтенд**:
    *   Выполните команду для сборки production-версии: `npm run build`
    *   Это создаст папку `build` в директории `client`, содержащую все статические файлы вашего React-приложения. Именно эту папку будет обслуживать веб-сервер.

---

### Публичный доступ и обратный прокси (Reverse Proxy)

Теперь, когда бэкенд запущен (на `http://localhost:5000`) и фронтенд собран (в `client/build`), вам нужно настроить веб-сервер (IIS или Nginx) для:
1.  Обслуживания статических файлов React-приложения.
2.  Перенаправления запросов к `/api` на ваш Node.js бэкенд (`http://localhost:5000`).
3.  Обработки клиентской маршрутизации React (перенаправление всех несуществующих путей на `index.html`).

#### Вариант 1: IIS (Internet Information Services) - Рекомендуется для Windows Server

1.  **Установите IIS**:
    *   Откройте "Server Manager" -> "Add Roles and Features".
    *   Выберите "Web Server (IIS)".
    *   На следующем шаге (Role Services) убедитесь, что установлены "Static Content" и "Application Development" -> "ASP.NET 4.x" (если используете .NET) или "WebSockets" и т.д.
    *   Вам также потребуются модули **URL Rewrite** и **Application Request Routing (ARR)**. Их нужно загрузить и установить отдельно:
        *   URL Rewrite: [iis.net/downloads/microsoft/url-rewrite](https://www.iis.net/downloads/microsoft/url-rewrite)
        *   Application Request Routing: [iis.net/downloads/microsoft/application-request-routing](https://www.iis.net/downloads/microsoft/application-request-routing)
        *   Установите их после установки IIS.

2.  **Настройте IIS**:
    *   Откройте "IIS Manager".
    *   В разделе "Sites", щелкните правой кнопкой мыши -> "Add Website...".
        *   **Site name**: `seim-app` (или любое другое имя)
        *   **Physical path**: `C:\path\to\your\project\client\build` (указывает на собранный фронтенд).
        *   **Binding**:
            *   **Type**: `http`
            *   **IP address**: `All Unassigned` (или публичный IP вашего сервера)
            *   **Port**: `80`
            *   **Host name**: `yourdomain.com` (или публичный IP, если нет домена)
        *   Нажмите OK.

3.  **Настройте `web.config` для обратного прокси и маршрутизации React**:
    *   Создайте файл `web.config` в папке `C:\path\to\your\project\client\build`.
    *   Вставьте следующее содержимое:

    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <configuration>
        <system.webServer>
            <handlers>
                <add name="iisnode" path="server.js" verb="*" modules="iisnode" />
            </handlers>
            <rewrite>
                <rules>
                    <!-- Rule to proxy API requests to Node.js backend -->
                    <rule name="Proxy API" stopProcessing="true">
                        <match url="^api/(.*)" />
                        <action type="Rewrite" url="http://localhost:5000/api/{R:1}" />
                    </rule>

                    <!-- Rule for React client-side routing (fallback to index.html) -->
                    <rule name="React Router" stopProcessing="true">
                        <match url=".*" />
                        <conditions logicalGrouping="MatchAll">
                            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
                            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
                            <add input="{REQUEST_URI}" pattern="^/api/" negate="true" /> <!-- Exclude API requests -->
                            <add input="{REQUEST_URI}" pattern="^/uploads/" negate="true" /> <!-- Exclude uploads -->
                        </conditions>
                        <action type="Rewrite" url="/index.html" />
                    </rule>
                </rules>
            </rewrite>
            <!-- Опционально: для безопасности, запретите прямой доступ к файлам .env -->
            <security>
                <requestFiltering>
                    <hiddenSegments>
                        <add segment=".env" />
                    </hiddenSegments>
                </requestFiltering>
            </security>
        </system.webServer>
    </configuration>
    ```
    *   **Важно**: Если ваш Node.js сервер запущен через PM2/NSSM и слушает `http://localhost:5000`, то `<handlers>` с `iisnode` не нужен. Он нужен, если вы хотите, чтобы IIS _сам_ запускал ваш Node.js (что более сложно для вашего сценария). В вашем случае, достаточно только `<rewrite>` правил.

4.  **Настройте права доступа**: Убедитесь, что пользователь IIS (обычно `IIS_IUSRS` или `IUSR`) имеет права на чтение содержимого папки `client\build`.

#### Вариант 2: Nginx (Альтернатива)

1.  **Загрузите и установите Nginx for Windows**:
    *   Загрузите с [nginx.org/en/download.html](https://nginx.org/en/download.html).
    *   Распакуйте архив, например, в `C:\nginx`.

2.  **Настройте Nginx**:
    *   Откройте файл `C:\nginx\conf\nginx.conf` в текстовом редакторе.
    *   Найдите блок `http` и внутри него блок `server`. Замените его содержимое на следующее:

    ```nginx
    http {
        # ... другие настройки ...

        server {
            listen 80;
            server_name yourdomain.com; # Замените на ваш домен или IP адрес

            # Рут для статических файлов React
            root C:/path/to/your/project/client/build; # Путь к вашей папке build, используйте '/'

            index index.html index.htm;

            location / {
                try_files $uri $uri/ /index.html; # Для клиентской маршрутизации React
            }

            # Обратный прокси для API-запросов
            location /api/ {
                proxy_pass http://localhost:5000; # Порт, на котором работает ваш Node.js бэкенд
                proxy_http_version 1.1;
                proxy_set_header Upgrade $http_upgrade;
                proxy_set_header Connection 'upgrade';
                proxy_set_header Host $host;
                proxy_cache_bypass $http_upgrade;
            }

            # Обратный прокси для загруженных файлов
            location /uploads/ {
                proxy_pass http://localhost:5000/uploads/; # Или прямо указывайте на файловую систему
                proxy_http_version 1.1;
                proxy_set_header Host $host;
            }
        }
    }
    ```

3.  **Запустите Nginx**:
    *   Откройте `Command Prompt` в директории `C:\nginx`.
    *   Запустите Nginx: `start nginx`
    *   Для перезагрузки конфигурации: `nginx -s reload`
    *   Для остановки: `nginx -s stop`
    *   Чтобы Nginx запускался при старте системы, вы можете использовать NSSM, чтобы обернуть его как сервис Windows.

---

### Настройка Домена и DNS (Обязательно для публичного доступа)

1.  **Получите публичный IP-адрес вашего Windows Server**. Это может быть внешний IP-адрес вашей сети или публичный IP-адрес, назначенный облачным провайдером (Azure, AWS, Google Cloud).
2.  **Зарегистрируйте доменное имя** (например, `yourdomain.com`), если у вас его еще нет.
3.  **Настройте DNS-записи**:
    *   У вашего регистратора доменных имен создайте `A`-запись, которая указывает `yourdomain.com` (или `www.yourdomain.com`) на публичный IP-адрес вашего Windows Server.

---

### Настройка Брандмауэра Windows и Сетевого Брандмауэра

Это **критически важный** шаг для безопасности и доступности.

1.  **Брандмауэр Windows (на самом сервере)**:
    *   Откройте "Windows Defender Firewall with Advanced Security".
    *   **Входящие правила (Inbound Rules)**:
        *   Разрешите `HTTP (Port 80)`: Создайте новое правило, чтобы разрешить входящие соединения на порт `80` (TCP).
        *   Разрешите `HTTPS (Port 443)`: Создайте новое правило, чтобы разрешить входящие соединения на порт `443` (TCP) (потребуется после настройки SSL).
        *   **Не открывайте порт `5000` (Node.js backend) или `27017` (MongoDB) для публичного доступа!** Доступ к ним должен быть только `localhost` или из доверенных внутренних IP-адресов.
    *   Если у вас есть AI-сервис на `localhost:8000`, убедитесь, что он также не доступен публично.

2.  **Сетевой брандмауэр (если сервер находится в облаке или за роутером)**:
    *   Если ваш Windows Server находится в облачной среде (Azure, AWS, Google Cloud), настройте соответствующие "Network Security Group" или "Firewall Rules", чтобы разрешить входящий трафик на порты `80` и `443` с любых IP-адресов (или с ограниченных, если это корпоративная сеть).
    *   Если сервер находится в вашей локальной сети, настройте перенаправление портов (port forwarding) на вашем роутере, чтобы внешний трафик на порты `80` и `443` перенаправлялся на внутренний IP-адрес вашего Windows Server.

---

### Настройка HTTPS (SSL/TLS) - Рекомендуется для продакшена

Для обеспечения безопасности данных и доверия пользователей вам необходимо настроить HTTPS.

1.  **Let's Encrypt + Certbot**:
    *   **Для IIS**: Загрузите и установите Certbot for Windows (например, с Chocolatey: `choco install certbot`). Используйте команду `certbot --iis` для автоматической настройки сертификатов и правил URL Rewrite для перенаправления HTTP на HTTPS.
    *   **Для Nginx**: Certbot может также автоматически настроить Nginx. После получения сертификатов через `certbot --nginx`, он обновит ваш `nginx.conf`.

2.  **Обновите `client/.env`**: После настройки HTTPS, измените `REACT_APP_API_URL` на `https://yourdomain.com/api`.

---

### Проверка после развертывания

1.  Откройте браузер и перейдите по `http://yourdomain.com` (или `https://yourdomain.com` после настройки SSL).
2.  Ваш React-приложение должно загрузиться.
3.  Проверьте консоль разработчика на наличие сетевых ошибок.
4.  Попробуйте зарегистрировать компанию, войти, создать проект, создать форму, чтобы убедиться, что все API-запросы работают корректно.

Развертывание — это итеративный процесс. Начните с HTTP, убедитесь, что все работает, затем переходите к HTTPS. Удачи!
243 20