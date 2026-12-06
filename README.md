# GeekMarket — демо-сайт

Статика на GitHub Pages + Cloudflare Worker, який шле замовлення в Telegram.

## Файли

| Файл | Що робить |
|---|---|
| `index.html` | розмітка сторінки |
| `style.css` + `fandom.css` | стилі (`fandom.css` підключається після `style.css`) |
| `prices.js` | **ціни** та адреси магазинів, правиш тут |
| `products.js` | **фандоми** та типи товарів, що є в якому фандомі |
| `script.js` | вся логіка + `CONFIG` зверху |
| `worker.js` | код для Cloudflare Worker (не йде на GitHub Pages) |

Усі файли зберігай у **UTF-8** (у VS Code внизу праворуч: Save with Encoding → UTF-8), інакше замість емодзі буде `?`.

## 1. Замовлення в Telegram

1. У Telegram відкрий **@BotFather** → `/newbot` → отримаєш **токен**.
2. Створи групу для замовлень і додай туди бота. Відправ у групі будь-яке повідомлення.
3. Відкрий у браузері `https://api.telegram.org/bot<ТОКЕН>/getUpdates` і знайди `"chat":{"id":-100...}`, це **CHAT_ID**.
4. На [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Worker**, встав код з `worker.js`, натисни Deploy.
5. Worker → **Settings → Variables and Secrets**, додай:
   - `BOT_TOKEN` (тип Secret)
   - `CHAT_ID`
   - `ALLOWED_ORIGINS` = `https://boredoboy.github.io` (без слеша в кінці і без `/geekmarket-demo`)
6. Скопіюй URL воркера (`https://....workers.dev`) і встав у `script.js`:
   ```js
   ORDER_ENDPOINT: "https://....workers.dev",
   ```
7. Тест: додай товар у кошик, оформи замовлення. Якщо воркер не налаштований або впав, сайт сам скопіює текст для Instagram.

Захист: токен лежить тільки у воркері, запити приймаються лише з твого домену, сума перераховується на сервері, є honeypot-поле. Ціни товарів воркер все ж приймає від клієнта, тому для реального магазину менеджер має звіряти ціни, а в Cloudflare варто ввімкнути Rate limiting на воркер.

## 2. Актуальні ціни без правки коду (Google Таблиця)

1. Створи таблицю з двома колонками, шапка `id,price`:
   ```
   id,price
   cards,70
   stand15,250
   genshin-figRandom,260
   ```
   `id` може бути **типом товару** (змінить усі фандоми одразу) або **повним id** `фандом-тип` (змінить один товар).
   Типи: `cards, figRandom, figSmall, figBig, stand15, stand7, standColl, lamp, keychain, keychainBlind, pendant, badge, badgeSet4, pin, stickerPack, fobox, pencilCase, sketchbook, giftBox, cup, jar, poster, flag, flagBig, mousepad, mousepadBig, pillow40, daki60, daki150, shopper, tshirt, hoodie`
2. **Файл → Поділитися → Опублікувати в Інтернеті → формат CSV**, скопіюй посилання.
3. Встав у `script.js`: `PRICE_SHEET_CSV_URL: "посилання"`.

Ціни з таблиці перекривають `prices.js`. Якщо таблиця недоступна, сайт бере ціни з `prices.js`.

## 3. Фандоми та товари

У `products.js` у масиві `FANDOMS` для кожного фандому перелічено `items`. Це шаблон на основі їхнього каналу, **звір з реальною наявністю** і прибери зайве. Новий фандом = один новий об'єкт. Посилання на фандом: `https://boredoboy.github.io/geekmarket-demo/?fandom=genshin`.

## 4. Фото

Постав `USE_IMAGES: true` і клади фото в `img/` з іменами `<фандом>-<тип>.jpg`, наприклад `img/genshin-cards.jpg`. Якщо файлу немає, показується емодзі-заглушка.

## 5. GitHub Pages

Repo → Settings → Pages → Branch `main`, папка `/ (root)`. `worker.js` і `README.md` можна не коммітити.
