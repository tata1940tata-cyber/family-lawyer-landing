# Лендинг юриста по семейному праву

Одностраничный адаптивный сайт для частнопрактикующего юриста: развод, раздел имущества, алименты, споры о детях. Спокойный визуальный стиль, понятная структура, форма заявки и юридические оговорки без обещаний исхода дела.

**Публичная ссылка:** [https://tata1940tata-cyber.github.io/family-lawyer-landing/](https://tata1940tata-cyber.github.io/family-lawyer-landing/)

> Проект демонстрационный. Имя, контакты, цены, отзывы и фотография — пример. Перед публикацией для реального юриста замените их на настоящие данные.

## Что внутри

- 8 смысловых блоков: первый экран, боли, услуги, преимущества, этапы, отзывы, FAQ, заявка и контакты.
- Спокойная палитра: тёплый кремовый, глубокий лесной зелёный, приглушённое золото.
- Антиква Cormorant Garamond в заголовках и Manrope в тексте; шрифты лежат локально, без внешних CDN.
- Портрет и фотография рабочего стола; изображения оптимизированы в WebP.
- Адаптивность: 1440, 1024, 768, 390 и 320 px, без горизонтальной прокрутки.
- Мобильное меню, липкая кнопка записи, аккордеон FAQ, маска телефона, валидация формы.
- Слот под Google Форму и Яндекс Форму: ссылка вставляется в один атрибут, временная форма скрывается автоматически.
- Приём заявок в Google Таблицу через Google Apps Script (`google/SheetsBackend.gs`) или стандартная Google Форма (`google/CreateConsultationForm.gs`).
- Политика конфиденциальности, страница 404, robots.txt, sitemap.xml, Open Graph, микроразметка LegalService.
- `netlify.toml` для публикации на Netlify.

## Структура

```
.
├── index.html               # лендинг
├── privacy.html             # политика конфиденциальности
├── 404.html                 # страница ошибки
├── css/styles.css           # стили и адаптивность
├── js/main.js               # меню, анимации, маска, валидация, Google/Яндекс Форма
├── assets/
│   ├── favicon.svg
│   ├── fonts/               # Cormorant Garamond + Manrope (TTF)
│   └── img/                 # hero-lawyer.webp, consultation.webp
├── google/
│   ├── CreateConsultationForm.gs  # создаёт Google Форму, таблицу ответов и папку
│   ├── SheetsBackend.gs          # принимает заявки сайта в Google Таблицу
│   └── README.md                 # инструкция по подключению
├── forms/YANDEX-FORMS.md    # инструкция по Яндекс Форме
├── screenshots/             # скриншоты для сдачи
├── COPY.md                  # текст лендинга и промпты
├── CASE.md                  # кейс-документ
├── netlify.toml
├── robots.txt
└── sitemap.xml
```

## Локальный запуск

```powershell
python -m http.server 8080
```

Откройте `http://localhost:8080/`.

## Скриншоты

Все изображения лежат в папке [`screenshots/`](screenshots/).

- [`preview.png`](screenshots/preview.png) — коллаж «десктоп + телефон».
- [`desktop-full.png`](screenshots/desktop-full.png) — вся страница на 1440 px.
- [`mobile-full.png`](screenshots/mobile-full.png) — вся страница на 390 px.
- [`desktop-hero.png`](screenshots/desktop-hero.png), [`laptop-hero.png`](screenshots/laptop-hero.png), [`tablet-hero.png`](screenshots/tablet-hero.png), [`mobile-hero.png`](screenshots/mobile-hero.png) — первый экран на разных ширинах.
- [`mobile-menu.png`](screenshots/mobile-menu.png) — открытое мобильное меню.
- [`form-success-desktop.png`](screenshots/form-success-desktop.png), [`form-success-mobile.png`](screenshots/form-success-mobile.png) — состояние после отправки формы.
- [`privacy.png`](screenshots/privacy.png) — политика конфиденциальности.
- [`reference-full.png`](screenshots/reference-full.png) — референс.

## Замена демо-данных

1. **Имя и специализация** — в шапке, первом экране, подписи к фото и футере.
2. **Телефон** — `+7 (999) 123-45-67` и ссылки `tel:+79991234567`.
3. **Почта** — `hello@kovaleva-law.ru` (в форме и ссылках `mailto:`).
4. **Адрес и часы** — в блоке контактов и футере.
5. **Цены** — в блоке услуг; оставьте пометку «ориентир» и фиксируйте стоимость в договоре.
6. **Отзывы** — замените на реальные, полученные с согласия клиентов; имена можно изменить.
7. **Фото** — замените `assets/img/hero-lawyer.webp` на портрет юриста (вертикальный, 3:4) и `consultation.webp` на фото кабинета/консультации.
8. **Юридические реквизиты** — ИП/ООО, ИНН, адрес в `privacy.html`.
9. **Домен** — обновите canonical, Open Graph, `robots.txt` и `sitemap.xml`.

## Формы заявок: Google и Яндекс

На сайте есть три режима. Приоритет: Google Форма → Яндекс Форма → встроенная форма сайта с отправкой в Google Таблицу → почтовый fallback.

### Вариант 1. Google Форма + Google Таблица

Подробная инструкция — в [google/README.md](google/README.md).

1. Откройте [script.google.com](https://script.google.com/) под Google-аккаунтом юриста.
2. Вставьте код из [`google/CreateConsultationForm.gs`](google/CreateConsultationForm.gs).
3. Замените `OWNER_EMAIL` на реальный адрес и запустите `createConsultationForm`.
4. Разрешите доступ к Forms, Sheets, Drive, Mail и Triggers.
5. Скопируйте ссылку на опубликованную форму из журнала выполнения.
6. Вставьте её в `index.html`:

```html
<div id="yandex-form-mount" data-google-form="https://docs.google.com/forms/d/e/XXXXXXXX/viewform">
```

Скрипт создаёт форму, Google Таблицу ответов, папку `Семейный юрист — заявки` в Google Диске и письмо-уведомление о новой заявке.

### Вариант 2. Форма сайта → Google Таблица

Подходит, если нужно сохранить дизайн формы сайта.

1. Вставьте код из [`google/SheetsBackend.gs`](google/SheetsBackend.gs) в новый проект Apps Script.
2. Разверните как веб-приложение: «Развернуть» → «Новое развёртывание» → «Веб-приложение», запуск от имени «Я», доступ «Все».
3. Скопируйте URL вида `https://script.google.com/macros/s/.../exec`.
4. Вставьте его в форму:

```html
<form class="lead-form" id="lead-form" ... data-google-script="https://script.google.com/macros/s/.../exec">
```

Таблица `Заявки — семейный юрист` создастся автоматически при первой заявке. Колонки: дата, имя, телефон, тема, согласие, источник, страница, реферер.

### Вариант 3. Яндекс Форма

Подробная инструкция — в [forms/YANDEX-FORMS.md](forms/YANDEX-FORMS.md). Вставьте ссылку в `data-yandex-form`; она сработает, если `data-google-form` пустая.

```html
<div id="yandex-form-mount" data-yandex-form="https://forms.yandex.ru/u/XXXXXXXXXX/">
```

### Пока форма не подключена

Работает резервный вариант: проверка полей и открытие почтового приложения с готовым письмом. Это честный fallback, а не имитация отправки на сервер.

### Статус

- [x] Подготовлены два Google-сценария и инструкция.
- [x] Проверены встраивание Google Формы, отправка формы сайта в mock-сервер и почтовый fallback.
- [ ] Google Форма или веб-приложение созданы под аккаунтом юриста.
- [ ] Ссылка вставлена в `index.html`, тестовая заявка появилась в Google Таблице.
- [ ] Сделан скриншот таблицы с реальной тестовой заявкой.

## Публикация

### Netlify

Вариант 1 — через интерфейс:

1. Войдите в [app.netlify.com](https://app.netlify.com/).
2. «Add new site» → «Import an existing project» → выберите репозиторий GitHub.
3. Build command оставьте пустым, publish directory — `.` (настройки уже в `netlify.toml`).
4. После деплоя проверьте ссылку в инкогнито.

Вариант 2 — drag & drop: перетащите папку проекта в [Netlify Drop](https://app.netlify.com/drop) после входа.

Готовая кнопка для README:

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/tata1940tata-cyber/family-lawyer-landing)

### GitHub Pages

Сайт уже опубликован из ветки `main`:

`https://tata1940tata-cyber.github.io/family-lawyer-landing/`

После изменений:

```powershell
git add .
git commit -m "Update landing"
git push
```

GitHub Pages пересоберёт сайт автоматически.

## Проверка перед сдачей

- [x] Нет горизонтальной прокрутки на 1440, 1024, 768, 390 и 320 px.
- [x] Шрифты и изображения загружаются, WebP поддерживается.
- [x] Мобильное меню открывается, закрывается по Escape и по клику на ссылку.
- [x] Телефон маскируется, форма показывает ошибки для пустых полей.
- [x] Успешное состояние формы отображается.
- [x] Политика конфиденциальности и 404 доступны.
- [x] Сайт открывается в инкогнито по публичной ссылке.
- [ ] Создана Google Форма или веб-приложение и вставлена ссылка (нужен Google-аккаунт заказчика).
- [ ] Тестовая заявка появилась в Google Таблице и пришла на почту (после шага выше).
- [ ] Создана Яндекс Форма и вставлена ссылка (нужен Яндекс ID заказчика, опционально).
- [ ] Сайт перенесён на Netlify (нужен аккаунт Netlify заказчика).

## Юридические оговорки

Информация на сайте носит справочный характер и не является юридической консультацией. Стоимость услуг не является публичной офертой. Исход дела зависит от конкретных обстоятельств и не может быть гарантирован. Отзывы отражают личный опыт клиентов и не гарантируют аналогичный результат.

## Референс и инструменты

- Референс: [igolkinalawyer.tilda.ws](https://igolkinalawyer.tilda.ws/) — тёмный первый экран, крупная антиква, спокойные блоки, акцент на доверии. Скриншот всей страницы: `screenshots/reference-full.png`.
- Текст и промпты: `COPY.md`.
- Сборка: OpenCode, HTML/CSS/JS без сборщика.
- Форма: Google Формы / Google Таблицы через Apps Script (подготовлено), Яндекс Формы (опционально), почтовый fallback.
- Хостинг: GitHub Pages (текущая публикация), Netlify (конфигурация готова).
