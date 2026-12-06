/* =========================================================
   GEEKMARKET — актуальные цены (по Telegram-каналу, на 06.12.2026)
   Подключать в index.html ПЕРЕД script.js:
   <script src="prices.js"></script>
   Цены в грн. Файл в UTF-8.
   ========================================================= */

const PRICES_UPDATED = "2026-12-06";

/*
 * ВАЖНО: магазин объявил (27.11), что с 01.12 будет небольшое
 * повышение цен на часть товаров, точный список не публиковали.
 * Последние посты (до 04.12) всё ещё показывают цены ниже.
 * Перед показом магазину сверь с живыми ценами на полке/в инсте.
 */

const priceList = [
  // ---------- КОЛЕКЦІЙНІ КАРТКИ ----------
  { id: "cards",          category: "cards",       title: "Колекційні картки (бустер)",              price: 70,   note: "Чіікава, Клинок, Магічна битва, Джоджо, Міку, Поні, Ван Піс, Атака титанів, Геншин, Фрірен, HSR, Бродячі пси, Синя в'язниця та ін." },

  // ---------- ФІГУРКИ ----------
  { id: "fig-random",     category: "figures",     title: "Колекційна фігурка-рандомка",            price: 240,  note: "Геншин, Магічна битва, Поні, Пушин та ін." },
  { id: "fig-random-big", category: "figures",     title: "Фігурка-рандомка (Чіікава / Божественний цілунок / Небожителі)", price: 380 },
  { id: "fig-small",      category: "figures",     title: "Маленька 3D-фігурка",                     price: 180 },
  { id: "fig-big",        category: "figures",     title: "Велика вінілова / 3D-фігурка (~20 см)",   price: 600 },
  { id: "fig-sanrio",     category: "figures",     title: "Sanrio Character Ranking (міні-фігурка)", price: 80 },
  { id: "fig-freak",      category: "figures",     title: "Freak Circus (колекційні)",               price: 100 },
  { id: "funko-pop",      category: "figures",     title: "Funko Pop",                               price: 945 },
  { id: "funko-mystery",  category: "figures",     title: "Funko Mystery",                           price: 525 },
  { id: "chiikawa-rand",  category: "figures",     title: "Чіікава брелочки-рандомки (боксик)",      price: 380 },
  { id: "chiikawa-fig",   category: "figures",     title: "Чіікава фігурка-брелок",                  price: 240 },

  // ---------- АКРИЛОВІ СТЕНДИ ----------
  { id: "stand-15",       category: "stands",      title: "Акриловий стенд 15 см",                   price: 250 },
  { id: "stand-7",        category: "stands",      title: "Акриловий стенд 7 см",                    price: 100 },
  { id: "stand-coll",     category: "stands",      title: "Колекційний стендик (Пушин, Секай) + фігурка", price: 120 },
  { id: "lamp",           category: "stands",      title: "Світильник (змінний акрил, RGB)",         price: 500 },
  { id: "lamp-acryl",     category: "stands",      title: "Акрилка для світильника",                 price: 250 },

  // ---------- БРЕЛОКИ ТА ПІДВІСКИ ----------
  { id: "keychain",       category: "accessories", title: "Брелок (акрил)",                          price: 80 },
  { id: "keychain-double",category: "accessories", title: "Подвійний брелок",                        price: 100 },
  { id: "keychain-pair",  category: "accessories", title: "Парні брелоки",                           price: 160 },
  { id: "keychain-engr",  category: "accessories", title: "Брелок з гравіюванням",                   price: 80 },
  { id: "keychain-daki",  category: "accessories", title: "Брелок-дакімакурка",                      price: 140 },
  { id: "keychain-blind", category: "accessories", title: "Колекційний брелок (бустер, 6 видів)",    price: 100, note: "Alien Stage, Чіікава, Поні, Некопара, Freak Circus, Пушин, Вокалоїди" },
  { id: "pendant",        category: "accessories", title: "Підвіска",                                price: 50 },
  { id: "pendant-coll",   category: "accessories", title: "Колекційна підвіска-рандомка",            price: 70,  note: "Геншин, Doki Doki, Brawl Stars, Поні" },

  // ---------- ЗНАЧКИ ТА НАЛІПКИ ----------
  { id: "badge",          category: "accessories", title: "Значок (звичайний)",                      price: 40 },
  { id: "badge-holo",     category: "accessories", title: "Голографічний значок 58 мм",              price: 50,  note: "було 45, піднято з 07.09" },
  { id: "badge-set3",     category: "accessories", title: "Набір значків (3 шт)",                    price: 140, note: "в одному з постів 150 грн" },
  { id: "badge-set4",     category: "accessories", title: "Набір значків (4 шт)",                    price: 170 },
  { id: "pin",            category: "accessories", title: "Пін (акриловий)",                         price: 80,  note: "у частині постів вказано 50 грн, уточнити" },
  { id: "badge-tapestry", category: "accessories", title: "Чорний гобелен для значків",              price: 180 },
  { id: "sticker-big",    category: "accessories", title: "Велика наліпка",                          price: 10 },
  { id: "sticker-a6",     category: "accessories", title: "Наліпки А6",                              price: 40 },
  { id: "sticker-3d",     category: "accessories", title: "3D-наліпка",                              price: 50 },
  { id: "sticker-pack",   category: "accessories", title: "Стікерпак",                               price: 50 },
  { id: "fobox",          category: "accessories", title: "ФоБокс (6 наліпок, рівні рідкості)",      price: 60 },

  // ---------- ПОСУД ----------
  { id: "cup",            category: "home",        title: "Чашка",                                   price: 240 },
  { id: "cup-425",        category: "home",        title: "Чашка 425 мл",                            price: 270 },
  { id: "jar",            category: "home",        title: "Баночка для напоїв",                      price: 280 },
  { id: "jar-nohandle",   category: "home",        title: "Баночка без ручки (ліміт)",               price: 220 },

  // ---------- ДЕКОР ----------
  { id: "poster-big",     category: "home",        title: "Плакат (великий)",                        price: 40 },
  { id: "poster-small",   category: "home",        title: "Постер (малий)",                          price: 15 },
  { id: "flag-small",     category: "home",        title: "Прапорець",                               price: 60 },
  { id: "flag-big",       category: "home",        title: "Прапор 150×85 см",                        price: 570, note: "було 470, останній пост 03.12 — 570" },
  { id: "tapestry",       category: "home",        title: "Тканинний гобелен / постер",              price: 280 },
  { id: "tree-toy",       category: "home",        title: "Ялинкова іграшка",                        price: 50 },

  // ---------- ПОДУШКИ ----------
  { id: "pillow-40",      category: "home",        title: "Подушка 40×40",                           price: 370 },
  { id: "pillow-velour",  category: "home",        title: "Велюрова подушка",                        price: 450 },
  { id: "daki-60",        category: "home",        title: "Дакімакура 60×20",                        price: 390 },
  { id: "daki-150",       category: "home",        title: "Велика дакімакура 150×50 (з наволочкою)", price: 2000 },
  { id: "daki-150-case",  category: "home",        title: "Наволочка 150×50 (окремо)",               price: 1200 },

  // ---------- ГЕЙМІНГ / ОФІС ----------
  { id: "mousepad",       category: "home",        title: "Килимок для миші (малий)",                price: 160 },
  { id: "mousepad-big",   category: "home",        title: "Великий килимок 60×30 см",                price: 390 },
  { id: "mousepad-xl",    category: "home",        title: "Ігрова поверхня 70×30 см",                price: 640, note: "тестували в Житомирі" },
  { id: "pencil-case",    category: "accessories", title: "Пенал / клатч",                           price: 180 },
  { id: "sketchbook",     category: "accessories", title: "Скетчбук",                                price: 120 },
  { id: "pelmesh",        category: "accessories", title: "Пельмешок-антистрес",                     price: 180 },

  // ---------- ОДЯГ ТА СУМКИ ----------
  { id: "shopper",        category: "clothes",     title: "Шопер",                                   price: 380 },
  { id: "tshirt-1",       category: "clothes",     title: "Футболка (односторонній принт)",          price: 550 },
  { id: "tshirt-2",       category: "clothes",     title: "Футболка (двосторонній принт / оверсайз)",price: 750 },
  { id: "hoodie",         category: "clothes",     title: "Худі (на флісі)",                         price: 1600 },

  // ---------- ПОДАРУНКИ ----------
  { id: "box-gift",       category: "gifts",       title: "Подарунковий бокс (стенд 15 см, чашка, брелок, стікерпак, 2 наліпки, 2 значки)", price: 700 },
  { id: "cert-500",       category: "gifts",       title: "Сертифікат 500 грн",                      price: 500 },
  { id: "cert-1000",      category: "gifts",       title: "Сертифікат 1000 грн",                     price: 1000 }
];

/* =========================================================
   МАГАЗИНИ (адреси та графік з каналу)
   ========================================================= */
const stores = [
  { city: "Житомир",       address: "вул. Київська, 40а (центр, навпроти Рошена)",              hours: "щодня 11:00–19:00" },
  { city: "Кропивницький", address: "вул. Велика Перспективна, 53 (Сільпо), 2-й поверх",        hours: "графік скорочено з 09.11, уточнити (раніше 11:00–18:00)" },
  { city: "Біла Церква",   address: "вул. Гоголя, 20, ТРЦ «Гермес», 2 поверх, 4 павільйон",     hours: "щодня 9:00–20:00 (під час червоної тривоги ТРЦ зачиняється)" },
  { city: "Миколаїв",      address: "вул. Соборна, 8, ТРЦ «Нікольський Посад», 3 поверх",       hours: "до 18:00 (скорочений графік з 11.11)" },
  { city: "Хмельницький",  address: "вул. Володимирська, 46, 1 поверх",                         hours: "щодня 11:00–19:00 (відкрився 05.12)" }
];
