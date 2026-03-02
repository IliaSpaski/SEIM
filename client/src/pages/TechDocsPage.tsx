import { FC } from 'react';
import Header from '../components/Layout/Header';
import utilStyles from '../styles/Utils.module.css';
import layoutStyles from '../styles/Layout.module.css';
import dashboardStyles from '../styles/Dashboard.module.css';

const TechDocsPage: FC = () => {
    return (
        <div className={layoutStyles.appContainer}>
            <Header />
            <div className={layoutStyles.mainContentNoSidebar}>
                <div className={dashboardStyles.dashboardArea} style={{ maxWidth: '1000px', margin: '0 auto' }}>
                    <h1 className={dashboardStyles.mainTitle}>Техническая документация</h1>
                    
                    <section className={dashboardStyles.dashboardSection}>
                        <div className={utilStyles.documentContent}>
                            <p style={{ fontSize: '1.1em', color: 'var(--color-text-secondary)' }}>
                                Официальная публичная техническая спецификация архитектуры и стека технологий платформы BelForms.
                            </p>

                            <h3>1. Обзор системы</h3>
                            <p>
                                <strong>BelForms</strong> — это современная веб-ориентированная платформа (Single Page Application) для конструирования форм, проведения опросов, сбора данных и глубокой аналитики. Платформа построена по классической клиент-серверной архитектуре с использованием REST API для обмена данными и изолированных микросервисов для задач искусственного интеллекта.
                            </p>

                            <h3>2. Стек технологий и лицензирование</h3>
                            <p>Программное обеспечение построено с использованием открытого исходного кода (Open Source). Все используемые библиотеки распространяются под лицензиями MIT, Apache 2.0 и ISC, разрешающими коммерческое использование.</p>
                            
                            <h4>2.1. Клиентская часть (Frontend)</h4>
                            <ul>
                                <li><strong>React</strong> (MIT) — Библиотека пользовательских интерфейсов.</li>
                                <li><strong>TypeScript</strong> (Apache 2.0) — Строго типизированный язык программирования.</li>
                                <li><strong>Axios</strong> (MIT) — HTTP-клиент для взаимодействия с REST API.</li>
                                <li><strong>Chart.js</strong> (MIT) — Построение аналитических графиков.</li>
                                <li><strong>jsPDF</strong> (MIT) — Генерация PDF-отчетов на стороне клиента.</li>
                                <li><strong>DOMPurify</strong> (Apache 2.0) — Санитаризация HTML для защиты от XSS.</li>
                            </ul>

                            <h4>2.2. Серверная часть (Backend)</h4>
                            <ul>
                                <li><strong>Node.js</strong> (MIT) — Среда выполнения JavaScript.</li>
                                <li><strong>Express.js</strong> (MIT) — Веб-фреймворк для маршрутизации.</li>
                                <li><strong>MongoDB + Mongoose</strong> (MIT) — Документоориентированная СУБД.</li>
                                <li><strong>Bcrypt.js</strong> (MIT) — Хэширование паролей.</li>
                                <li><strong>JWT</strong> (MIT) — Стандарт передачи данных авторизации.</li>
                            </ul>

                            <h3>3. Архитектура данных</h3>
                            <h4>3.1. Реляционно-документная модель</h4>
                            <p>В качестве основной СУБД используется <strong>MongoDB</strong>. Иерархия данных выстроена по принципу ссылок (Reference): <em>Компания &rarr; Проекты &rarr; Формы &rarr; Ответы</em>.</p>
                            
                            <h4>3.2. Файловое хранилище</h4>
                            <p>Файлы (аватары, документы) не хранятся в базе данных, а сохраняются в защищенную директорию на сервере. При загрузке файлы проходят строгую проверку по MIME-типу и размеру.</p>

                            <h3>4. Безопасность</h3>
                            <p>Безопасность является фундаментальным слоем платформы:</p>
                            <ul>
                                <li><strong>RBAC:</strong> Строгая ролевая модель доступа. Изоляция данных между компаниями.</li>
                                <li><strong>2FA:</strong> Поддержка двухфакторной аутентификации (TOTP).</li>
                                <li><strong>Rate Limiting:</strong> Защита от подбора паролей (Brute-force) с временной блокировкой аккаунта.</li>
                                <li><strong>XSS Protection:</strong> Санитаризация всех вводимых данных на клиенте.</li>
                                <li><strong>GDPR/Compliance:</strong> Встроенный функционал запроса согласия на обработку персональных данных.</li>
                            </ul>

                            <h3>5. Интеграция с AI</h3>
                            <p>ИИ-ассистент развернут как независимый микросервис. Взаимодействие происходит исключительно Server-to-Server, что исключает утечку ключей API на клиентскую сторону.</p>

                            
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default TechDocsPage;