"""Collect project deliverables into a single PDF (HTML -> Chrome print-to-pdf)."""
from __future__ import annotations

import argparse
import html
import math
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import markdown
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TARGET_DIR = Path.home() / "Desktop" / "ФРИЛАНС" / "Блок 3. Графические и аудиоуслуги для фрилансера" / "УЧЕБНЫЙ ПРОЕКТ"
TARGET_PDF = TARGET_DIR / "Лендинг юриста — учебный проект.pdf"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
]

SITE = "https://tata1940tata-cyber.github.io/family-lawyer-landing/"
REPO = "https://github.com/tata1940tata-cyber/family-lawyer-landing"
FORM = "https://forms.yandex.ru/u/6b1e45c028697b82d19e5c02"


def find_chrome() -> str:
    for path in CHROME_CANDIDATES:
        if os.path.exists(path):
            return path
    raise SystemExit("Chrome not found")


def md_to_html(path: Path) -> tuple[str, str]:
    """Return (title, html body) for a markdown file, dropping the leading H1."""
    text = path.read_text(encoding="utf-8")
    title = ""
    lines = text.splitlines()
    start = 0
    for i, line in enumerate(lines):
        if not line.strip():
            continue
        if line.startswith("# "):
            title = line[2:].strip()
            start = i + 1
        else:
            start = i
        break
    body_md = "\n".join(lines[start:])
    body = markdown.markdown(
        body_md,
        extensions=["extra", "tables", "sane_lists", "nl2br"],
        output_format="html5",
    )
    body = re.sub(r"\[x\]", "✓", body)
    body = re.sub(r"\[ \]", "☐", body)
    return title, body


def figure(path: Path, caption: str, tall: bool = False) -> str:
    uri = path.as_uri()
    cls = "shot tall" if tall else "shot"
    return (
        f'<figure class="shot-wrap">'
        f'<img class="{cls}" src="{uri}" alt="{html.escape(caption)}">'
        f'<figcaption>{html.escape(caption)}</figcaption>'
        f"</figure>"
    )


def figure_auto(path: Path, caption: str, max_parts: int = 6, ratio: float = 1.28) -> str:
    """Split very tall screenshots into page-sized parts so the text stays readable."""
    with Image.open(path) as im:
        width, height = im.size

    chunk = int(width * ratio)
    parts = max(1, math.ceil(height / chunk))
    if parts == 1 or parts > max_parts:
        return figure(path, caption, tall=True)

    slice_dir = Path(tempfile.gettempdir()) / "opencode-pdf-slices" / path.stem
    slice_dir.mkdir(parents=True, exist_ok=True)

    out = []
    overlap = 40
    for index in range(parts):
        top = max(0, index * chunk - (overlap if index else 0))
        bottom = min(height, (index + 1) * chunk)
        piece = slice_dir / f"{index + 1:02d}.png"
        with Image.open(path) as im:
            im.crop((0, top, width, bottom)).save(piece)
        label = f"{caption} — часть {index + 1} из {parts}"
        out.append(figure(piece, label))
    return "".join(out)


def section(title: str, lead: str = "", body: str = "") -> str:
    lead_html = f'<p class="lead">{lead}</p>' if lead else ""
    return (
        f'<section class="doc-section">'
        f'<h1 class="section-title">{html.escape(title)}</h1>'
        f"{lead_html}<div class=\"section-body\">{body}</div>"
        f"</section>"
    )


def build_html() -> str:
    shots = ROOT / "screenshots"

    copy_title, copy_body = md_to_html(ROOT / "COPY.md")
    case_title, case_body = md_to_html(ROOT / "CASE.md")

    links_body = f"""
    <div class="link-card">
      <div class="link-row"><span class="link-label">Сайт (GitHub Pages)</span>
        <a class="link-value" href="{SITE}">{SITE}</a></div>
      <div class="link-row"><span class="link-label">Репозиторий</span>
        <a class="link-value" href="{REPO}">{REPO}</a></div>
      <div class="link-row"><span class="link-label">Форма заявки (Яндекс Формы)</span>
        <a class="link-value" href="{FORM}">{FORM}</a></div>
      <div class="link-row"><span class="link-label">Встраиваемая версия формы</span>
        <span class="link-value">{html.escape(FORM + "/?iframe=1")}</span></div>
      <div class="link-row"><span class="link-label">Политика конфиденциальности</span>
        <span class="link-value">{html.escape(SITE + "privacy.html")}</span></div>
    </div>
    <p class="note">Сайт опубликован на GitHub Pages и открывается без авторизации. Форма заявки создана
    в Яндекс Формах под аккаунтом заказчика и встроена в лендинг в режиме <code>?iframe=1</code>
    (без шапки Яндекса). Заявки сохраняются во вкладке «Ответы», уведомление о новой заявке
    приходит на почту автора формы.</p>
    <div class="facts">
      <div class="fact"><span class="fact-num">1</span><span class="fact-txt">страница, 9 смысловых блоков</span></div>
      <div class="fact"><span class="fact-num">5</span><span class="fact-txt">проверенных ширин: 1440, 1024, 768, 390, 320 px</span></div>
      <div class="fact"><span class="fact-num">3</span><span class="fact-txt">канала заявки: Яндекс Форма, Google-сценарий, почтовый fallback</span></div>
      <div class="fact"><span class="fact-num">0</span><span class="fact-txt">гарантий исхода дела в текстах — только честные оговорки</span></div>
    </div>
    """

    shots_body = "".join(
        [
            figure(shots / "desktop-hero.png", "Компьютер, 1440 px — первый экран"),
            figure_auto(shots / "desktop-full.png", "Компьютер, 1440 px — вся страница"),
            figure(shots / "laptop-hero.png", "Ноутбук, 1024 px — первый экран"),
            figure(shots / "tablet-hero.png", "Планшет, 768 px — первый экран"),
            figure(shots / "mobile-hero.png", "Телефон, 390 px — первый экран"),
            figure(
                shots / "mobile-full.png",
                "Телефон, 390 px — вся страница (общий вид, детали — на скриншотах выше)",
                tall=True,
            ),
            figure(shots / "mobile-menu.png", "Телефон — открытое меню"),
            figure(shots / "form-success-desktop.png", "Форма: успешная отправка, компьютер"),
            figure(shots / "form-success-mobile.png", "Форма на телефоне"),
            figure_auto(shots / "privacy.png", "Страница политики конфиденциальности"),
        ]
    )

    forms_body = (
        '<p class="note">Ниже — реальные экраны из админки Яндекс Форм и из почты автора формы. '
        "Заявка «Тестовая заявка» отправлена через опубликованную форму: имя, телефон "
        "+7 999 123-45-67, тема «Развод», согласие на обработку данных «Да».</p>"
        "<p class=\"note\">Письмо сформировано по стандартному шаблону Яндекс Форм, поэтому "
        "служебные ссылки в нём могут отображаться как текст. Главное — уведомление приходит "
        "сразу после отправки формы; заявка при этом всегда сохраняется во вкладке «Ответы».</p>"
        + figure(shots / "yandex-form-answers.png", "Яндекс Формы — вкладка «Ответы» с тестовой заявкой", tall=True)
        + figure(shots / "yandex-email-notification.png", "Письмо-уведомление о новой заявке на почте автора формы", tall=True)
    )

    cover = f"""
    <section class="cover">
      <div class="cover-mark">Учебный проект</div>
      <h1 class="cover-title">Лендинг юриста<br>по семейному праву</h1>
      <p class="cover-sub">Одностраничный сайт с формой заявки на Яндекс Формах,<br>
      адаптивом и честными юридическими оговорками</p>
      <div class="cover-line"></div>
      <div class="cover-meta">
        <div><span>Публичная ссылка</span><a href="{SITE}">{SITE}</a></div>
        <div><span>Форма заявки</span><a href="{FORM}">{FORM}</a></div>
        <div><span>Дата сборки</span><b>14 декабря 2026</b></div>
      </div>
      <div class="cover-toc">
        <div class="cover-toc-title">Состав материалов</div>
        <ol>
          <li>Текст лендинга и промпты</li>
          <li>Публичная ссылка на сайт</li>
          <li>Скриншоты сайта на компьютере и телефоне</li>
          <li>Яндекс Формы: вкладка «Ответы» и уведомление</li>
          <li>Кейс-документ</li>
        </ol>
      </div>
    </section>
    """

    body = "".join(
        [
            cover,
            section("Текст лендинга и промпты", "Исходный копирайт, структура блоков и промпты для генерации текста.", copy_body),
            section("Публичная ссылка на сайт", "Опубликованная версия, репозиторий и подключённая форма заявки.", links_body),
            section("Скриншоты сайта", "Проверка вёрстки на компьютере, ноутбуке, планшете и телефоне.", shots_body),
            section("Яндекс Формы: ответы и уведомления", "Реальная заявка в админке и письмо, которое получает юрист.", forms_body),
            section("Кейс-документ", "Как собирался проект: задачи, решения, ограничения и результат.", case_body),
        ]
    )

    css = """
    @page { size: A4; margin: 18mm 16mm 16mm 16mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: "Segoe UI", Arial, sans-serif;
      font-size: 10.5pt; line-height: 1.55; color: #24292b;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    a { color: #1e3a31; text-decoration: none; }
    h1, h2, h3, h4 { font-family: Georgia, "Times New Roman", serif; color: #1e3a31; line-height: 1.25; }
    h2 { font-size: 15pt; margin: 18pt 0 8pt; border-bottom: 1px solid #e2dbcd; padding-bottom: 4pt; }
    h3 { font-size: 12pt; margin: 14pt 0 6pt; }
    h4 { font-size: 11pt; margin: 12pt 0 5pt; }
    p { margin: 0 0 7pt; }
    ul, ol { margin: 0 0 8pt; padding-left: 16pt; }
    li { margin-bottom: 3pt; }
    blockquote {
      margin: 0 0 10pt; padding: 8pt 12pt; border-left: 3px solid #c8a86b;
      background: #faf7f0; color: #3b4340; font-size: 9.8pt;
    }
    blockquote p { margin-bottom: 5pt; }
    blockquote p:last-child { margin-bottom: 0; }
    code { font-family: Consolas, monospace; font-size: 9pt; background: #f2efe7; padding: 1px 4px; border-radius: 3px; }
    pre { background: #f6f2e9; border: 1px solid #e6dfd1; border-radius: 4px; padding: 8pt 10pt; overflow: hidden; }
    pre code { background: none; padding: 0; font-size: 8.6pt; }
    table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 9.4pt; }
    th, td { border: 1px solid #ddd5c6; padding: 4pt 6pt; text-align: left; vertical-align: top; }
    th { background: #f4efe4; }
    hr { border: none; border-top: 1px solid #e2dbcd; margin: 14pt 0; }

    .cover { break-after: page; padding-top: 8mm; }
    .cover-mark {
      display: inline-block; font-size: 9pt; letter-spacing: 2.4pt; text-transform: uppercase;
      color: #8a7a58; border: 1px solid #d9cfb8; border-radius: 20px; padding: 4pt 12pt; margin-bottom: 18mm;
    }
    .cover-title { font-size: 34pt; margin: 0 0 10pt; letter-spacing: -0.4pt; }
    .cover-sub { font-size: 12.5pt; color: #55605c; font-family: Georgia, serif; margin-bottom: 12mm; }
    .cover-line { height: 3px; width: 100%; background: linear-gradient(90deg, #1e3a31 0%, #1e3a31 32%, #c8a86b 32%, #c8a86b 100%); margin-bottom: 8mm; }
    .cover-meta { font-size: 10pt; }
    .cover-meta div { display: flex; gap: 10pt; padding: 5pt 0; border-bottom: 1px solid #eee7d9; }
    .cover-meta span { width: 46mm; color: #8a7a58; }
    .cover-toc { margin-top: 16mm; background: #faf7f0; border: 1px solid #eadfc9; border-radius: 6px; padding: 10pt 14pt; }
    .cover-toc-title { font-family: Georgia, serif; font-size: 12pt; color: #1e3a31; margin-bottom: 6pt; }
    .cover-toc ol { margin: 0; padding-left: 14pt; font-size: 10pt; }

    .doc-section { break-before: page; }
    .section-title {
      font-size: 21pt; margin: 0 0 4pt; padding-bottom: 8pt; border-bottom: 2px solid #c8a86b;
    }
    .lead { font-family: Georgia, serif; font-size: 10.5pt; color: #6b6656; margin: 8pt 0 14pt; }

    .link-card { border: 1px solid #ded6c6; border-radius: 6px; overflow: hidden; margin-bottom: 12pt; }
    .link-row { display: flex; gap: 10pt; padding: 7pt 10pt; border-bottom: 1px solid #efe9dc; font-size: 9.8pt; }
    .link-row:last-child { border-bottom: none; }
    .link-label { width: 56mm; color: #7b7159; flex: none; }
    .link-value { word-break: break-all; }
    .note { font-size: 9.8pt; color: #4a5350; background: #faf7f0; border-left: 3px solid #c8a86b; padding: 8pt 10pt; margin: 0 0 12pt; }
    .facts { display: grid; grid-template-columns: 1fr 1fr; gap: 8pt; }
    .fact { display: flex; gap: 10pt; align-items: baseline; border: 1px solid #e6dfd1; border-radius: 5px; padding: 8pt 10pt; }
    .fact-num { font-family: Georgia, serif; font-size: 18pt; color: #c8a86b; }
    .fact-txt { font-size: 9.4pt; color: #4a5350; }

    .shot-wrap { break-inside: avoid; margin: 0 0 14pt; text-align: center; }
    .shot { display: block; margin: 0 auto 6pt; max-width: 100%; border: 1px solid #ddd5c6; border-radius: 3px; }
    .shot.tall { max-height: 232mm; width: auto; }
    figcaption { font-size: 8.8pt; color: #7b7159; }
    """

    return f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<title>Учебный проект — лендинг юриста</title>
<style>{css}</style></head>
<body>{body}</body></html>"""


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("out", nargs="?", help="PDF path")
    args = parser.parse_args()

    out_pdf = Path(args.out).resolve() if args.out else TARGET_PDF
    out_pdf.parent.mkdir(parents=True, exist_ok=True)

    html_text = build_html()
    tmp_dir = Path(tempfile.mkdtemp(prefix="pdfbuild-"))
    html_path = tmp_dir / "index.html"
    html_path.write_text(html_text, encoding="utf-8")

    chrome = find_chrome()
    cmd = [
        chrome,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        "--no-pdf-header-footer",
        "--print-to-pdf-no-header",
        "--allow-file-access-from-files",
        "--virtual-time-budget=15000",
        f"--print-to-pdf={out_pdf}",
        html_path.as_uri(),
    ]
    result = subprocess.run(
        cmd,
        capture_output=True,
        encoding="utf-8",
        errors="replace",
        timeout=300,
    )
    if not out_pdf.exists():
        print(result.stdout)
        print(result.stderr)
        raise SystemExit("PDF was not created")

    shutil.rmtree(tmp_dir, ignore_errors=True)
    print(f"OK {out_pdf} {out_pdf.stat().st_size} bytes")


if __name__ == "__main__":
    main()
