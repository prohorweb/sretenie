# Сайт храма Сретения Господня — главная v7

Открыть `index.html` в браузере. Сборка не нужна.

- Стили — `css/style.css` (обычный CSS: переменные палитры в `:root`, блоки по разделам, адаптив внизу файла, режим A+ — класс `html.big`).
- Скрипт — `js/main.js` (меню и A+).
- После правки текстов: `python3 tools/typograf.py index.html` (расставит неразрывные пробелы; запускать можно повторно).
- Снимки экрана: `python3 tools/shot.py "$PWD/index.html" screenshots/v7 1440 768 390 360 --menu` (нужен `pip install playwright pillow` и Chrome/Chromium; путь к браузеру — в скрипте).
- `v6-clean/` — исходная v6, разобранная на файлы без изменений (для сравнения).
- Что изменилось — `CHANGES.md`; что уточнить — `QUESTIONS.md`.
