/**
 * Google Apps Script — приём заявок с формы сайта в Google Таблицу.
 *
 * КАК ПОДКЛЮЧИТЬ
 * 1. Откройте https://script.google.com/ под Google-аккаунтом юриста.
 * 2. Создайте проект и вставьте этот файл вместо Code.gs.
 * 3. При необходимости укажите OWNER_EMAIL.
 * 4. Разверните: «Развернуть» → «Новое развёртывание» → тип «Веб-приложение».
 *    Запуск от имени: «Я». Доступ: «Все».
 * 5. Скопируйте URL вида https://script.google.com/macros/s/.../exec.
 * 6. Вставьте его в index.html:
 *    <form ... data-google-script="https://script.google.com/macros/s/.../exec">
 * 7. Отправьте тестовую заявку и проверьте лист «Заявки».
 *
 * Скрипт сам создаст таблицу при первой заявке, если SPREADSHEET_ID пуст.
 */

const CONFIG = {
  // Оставьте пустым — таблица создастся автоматически и ID сохранится в свойствах скрипта.
  SPREADSHEET_ID: "",
  SHEET_NAME: "Заявки",
  FOLDER_NAME: "Семейный юрист — заявки",
  OWNER_EMAIL: "", // например: "hello@kovaleva-law.ru"
  SEND_EMAIL: false,
  TIMEZONE: "Europe/Moscow"
};

const TOPICS = [
  "Развод",
  "Раздел имущества",
  "Алименты",
  "Споры о детях",
  "Другое"
];

function doGet() {
  return json_({
    ok: true,
    service: "family-lawyer-leads",
    message: "Сервис приёма заявок работает"
  });
}

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Скрытое поле-ловушка для спам-ботов.
    if (clean_(p.website, 200)) {
      return json_({ ok: true, skipped: true });
    }

    const name = clean_(p.name, 80);
    const phone = clean_(p.phone, 40);
    const topic = clean_(p.topic, 80);
    const consent = clean_(p.consent, 10).toLowerCase();
    const digits = phone.replace(/\D/g, "");

    if (name.length < 2) {
      return json_({ ok: false, error: "Укажите имя" });
    }
    if (digits.length < 10 || digits.length > 15) {
      return json_({ ok: false, error: "Проверьте телефон" });
    }
    if (TOPICS.indexOf(topic) === -1) {
      return json_({ ok: false, error: "Выберите тему обращения" });
    }
    if (["yes", "on", "true", "1"].indexOf(consent) === -1) {
      return json_({ ok: false, error: "Нужно согласие на обработку данных" });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    let sheet;
    let row;
    try {
      const spreadsheet = getSpreadsheet_();
      sheet = getSheet_(spreadsheet);
      sheet.appendRow([
        new Date(),
        name,
        phone,
        topic,
        "да",
        clean_(p.source, 40) || "landing",
        clean_(p.page, 500),
        clean_(p.referrer, 500)
      ]);
      row = sheet.getLastRow();
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    if (CONFIG.SEND_EMAIL && CONFIG.OWNER_EMAIL) {
      sendEmail_(name, phone, topic);
    }

    return json_({ ok: true, row: row });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: "Не удалось сохранить заявку" });
  }
}

function setup() {
  const spreadsheet = getSpreadsheet_();
  const sheet = getSheet_(spreadsheet);
  Logger.log("Таблица: " + spreadsheet.getUrl());
  Logger.log("Лист: " + sheet.getName());
  return spreadsheet.getUrl();
}

function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = CONFIG.SPREADSHEET_ID || props.getProperty("SPREADSHEET_ID");

  if (id) {
    const existing = SpreadsheetApp.openById(id);
    props.setProperty("SHEET_URL", existing.getUrl());
    return existing;
  }

  const spreadsheet = SpreadsheetApp.create("Заявки — семейный юрист");
  props.setProperty("SPREADSHEET_ID", spreadsheet.getId());
  props.setProperty("SHEET_URL", spreadsheet.getUrl());

  try {
    const folder = getOrCreateFolder_(CONFIG.FOLDER_NAME);
    DriveApp.getFileById(spreadsheet.getId()).moveTo(folder);
  } catch (error) {
    console.log("Не удалось переместить таблицу в папку: " + error);
  }

  return spreadsheet;
}

function getSheet_(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Дата и время",
      "Имя",
      "Телефон",
      "Тема обращения",
      "Согласие",
      "Источник",
      "Страница",
      "Реферер"
    ]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, 8).setFontWeight("bold");
    sheet.setColumnWidth(1, 170);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(3, 160);
    sheet.setColumnWidth(4, 180);
    sheet.setColumnWidth(7, 320);
    sheet.setColumnWidth(8, 260);
  }

  return sheet;
}

function getOrCreateFolder_(name) {
  const folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}

function sendEmail_(name, phone, topic) {
  const spreadsheetUrl =
    PropertiesService.getScriptProperties().getProperty("SPREADSHEET_URL") ||
    SpreadsheetApp.getActiveSpreadsheet()?.getUrl() ||
    "";

  MailApp.sendEmail({
    to: CONFIG.OWNER_EMAIL,
    subject: "Новая заявка с сайта: " + topic,
    body:
      "Новая заявка на консультацию.\n\n" +
      "Имя: " + name + "\n" +
      "Телефон: " + phone + "\n" +
      "Тема: " + topic + "\n" +
      "Согласие: да\n\n" +
      (spreadsheetUrl ? "Таблица: " + spreadsheetUrl : "")
  });
}

function clean_(value, maxLength) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON
  );
}
