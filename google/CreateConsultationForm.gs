/**
 * Создаёт Google Форму «Заявка на консультацию — семейный юрист»
 * и Google Таблицу для ответов в Google Диске.
 *
 * КАК ЗАПУСТИТЬ
 * 1. Откройте https://script.google.com/ под Google-аккаунтом юриста.
 * 2. Создайте новый проект (New project).
 * 3. Вставьте этот файл вместо содержимого Code.gs.
 * 4. Замените OWNER_EMAIL на реальный адрес юриста.
 * 5. Нажмите «Выполнить» → createConsultationForm.
 * 6. Разрешите доступ к Forms, Sheets, Drive, Mail и Triggers.
 * 7. Откройте «Журнал выполнения»: там будут ссылки на форму и таблицу.
 *
 * Скрипт создаёт форму, таблицу ответов, папку в Google Диске
 * и триггер, который присылает письмо о новой заявке.
 */

const OWNER_EMAIL = "hello@kovaleva-law.ru"; // замените на реальный e-mail
const FORM_TITLE = "Заявка на консультацию — семейный юрист";
const SHEET_TITLE = "Заявки — семейный юрист";
const FOLDER_NAME = "Семейный юрист — заявки";
const PRIVACY_URL =
  "https://tata1940tata-cyber.github.io/family-lawyer-landing/privacy.html";

function createConsultationForm() {
  const form = FormApp.create(FORM_TITLE);
  form.setDescription(
    "Семейный юрист Анна Ковалёва. Развод, раздел имущества, алименты, споры о детях. " +
      "Отвечу в течение рабочего дня. Консультация 60 минут — 3 000 ₽."
  );
  form.setConfirmationMessage(
    "Спасибо! Заявка отправлена. Я свяжусь с вами в течение рабочего дня."
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);

  form.addTextItem().setTitle("Имя").setRequired(true);

  const phone = form.addTextItem().setTitle("Телефон").setRequired(true);
  phone.setHelpText("Например: +7 (999) 123-45-67");
  phone.setValidation(
    FormApp.createTextValidation()
      .requireTextMatchesPattern("^\\+?[0-9\\s()\\-]{10,18}$")
      .setHelpText("Введите номер телефона в формате +7 (999) 123-45-67")
      .build()
  );

  form
    .addListItem()
    .setTitle("Тема обращения")
    .setRequired(true)
    .setChoiceValues([
      "Развод",
      "Раздел имущества",
      "Алименты",
      "Споры о детях",
      "Другое"
    ]);

  form
    .addParagraphTextItem()
    .setTitle("Кратко о ситуации (необязательно)")
    .setRequired(false);

  form
    .addCheckboxItem()
    .setTitle("Согласие на обработку персональных данных")
    .setRequired(true)
    .setChoiceValues(["Согласен(на) на обработку персональных данных"])
    .setHelpText("Политика конфиденциальности: " + PRIVACY_URL);

  const sheet = SpreadsheetApp.create(SHEET_TITLE);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  const folder = getOrCreateFolder_(FOLDER_NAME);
  moveFileToFolder_(form.getId(), folder);
  moveFileToFolder_(sheet.getId(), folder);

  ScriptApp.newTrigger("sendFormNotification")
    .forForm(form)
    .onFormSubmit()
    .create();

  const props = PropertiesService.getScriptProperties();
  props.setProperties({
    FORM_ID: form.getId(),
    FORM_EDIT_URL: form.getEditUrl(),
    FORM_PUBLIC_URL: form.getPublishedUrl(),
    SHEET_ID: sheet.getId(),
    SHEET_URL: sheet.getUrl(),
    FOLDER_ID: folder.getId()
  });

  Logger.log("Форма создана.");
  Logger.log("Редактировать: " + form.getEditUrl());
  Logger.log("Опубликованная ссылка: " + form.getPublishedUrl());
  Logger.log("Таблица ответов: " + sheet.getUrl());
  Logger.log("Папка: " + folder.getUrl());

  return {
    formUrl: form.getPublishedUrl(),
    editUrl: form.getEditUrl(),
    sheetUrl: sheet.getUrl(),
    folderUrl: folder.getUrl()
  };
}

function sendFormNotification(e) {
  if (!OWNER_EMAIL) return;

  const rows = e.response.getItemResponses().map(function (item) {
    return item.getItem().getTitle() + ": " + item.getResponse();
  });

  const sheetUrl =
    PropertiesService.getScriptProperties().getProperty("SHEET_URL") || "";

  MailApp.sendEmail({
    to: OWNER_EMAIL,
    subject: "Новая заявка с сайта — семейный юрист",
    body:
      "Новая заявка:\n\n" +
      rows.join("\n") +
      "\n\nТаблица ответов: " +
      sheetUrl
  });
}

function getOrCreateFolder_(name) {
  const folders = DriveApp.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(name);
}

function moveFileToFolder_(fileId, folder) {
  try {
    DriveApp.getFileById(fileId).moveTo(folder);
  } catch (error) {
    Logger.log("Не удалось переместить файл " + fileId + ": " + error);
  }
}
