# Конвертер валют

🔗 **Жива демо-версія (HTTPS):** [https://unit-currency-converter.onrender.com/](https://unit-currency-converter.onrender.com/)

## Аудит безпеки застосунку

### 1. Перевірка та усунення XSS-вразливостей (`innerHTML`)

Під час ревізії коду в `js/app.js` було перевірено всі місця використання `innerHTML`:

- Виявлена вразливість (DOM-based / Reflected XSS): у клієнтському роутері параметр шляху `params.id` (маршрут `#/history/:id` у `renderHistoryDetailView`) та невідомий шлях `badPath` (маршрут 404 у `renderNotFoundView`) підставлялися в розмітку через шаблонні рядки та `innerHTML` без попереднього екранування. При переході за адресою виду `#/history/<img src=x onerror="alert('XSS')">` браузер виконував вбудований JavaScript-код.
- Виправлення: динамічну генерацію DOM у функціях `renderHistoryDetailView`, `renderNotFoundView` та `renderHistoryView` переписано на безпечне створення елементів через `document.createElement()` із заповненням даних через `textContent` та кодуванням параметрів посилань через `encodeURIComponent()`. Після виправлення тестовий рядок відображається на сторінці як звичайний текст і не виконується.
- Повідомлення про помилки API: виведення помилок сервера у React (`{apiError}`) та DOM (`errorDisplay.textContent`) реалізовано без `innerHTML`, що унеможливлює XSS через відповіді сервера.

### 2. Перевірка клієнтських сховищ (`localStorage` та `IndexedDB`)

- У `localStorage` зберігається лише службовий прапорець міграції `history_migrated_to_idb: "true"`.
- У базі `IndexedDB` (`CurrencyConverterDB` -> сховище `history`) зберігаються виключно технічні параметри виконаних конвертацій (`id`, `amount`, `from`, `to`, `result`, `timestamp`).
- Висновок: персональні дані користувача, паролі, токени авторизації чи платіжні реквізити у браузері не зберігаються.

### 3. Перевірка секретів у коді

- У репозиторії відсутні захардкоджені паролі, приватні токени або платні API-ключі. Клієнт звертається до локального ендпоінту `/api/rates`, а сервер читає статичний файл `rates.json`.

### 4. Розгортання з підтримкою HTTPS

- Оскільки застосунок має серверну частину на Node.js/Express (`server.js`), його розгорнуто на платформі Render (Web Service), яка автоматично надає TLS-сертифікат та доступ за протоколом HTTPS за замовчуванням: [https://unit-currency-converter.onrender.com/](https://unit-currency-converter.onrender.com/).
