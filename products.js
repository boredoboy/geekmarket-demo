/* =========================================================
   GEEKMARKET — каталог: фандоми, типи товарів, категорії
   Ціни беруться з prices.js (priceList) за priceId.
   Щоб додати товар у фандом — допиши typeId у масив items.
   Щоб додати новий тип товару — додай його в TYPES.
   ========================================================= */

const CATEGORY_LABELS = {
  cards: "Картки",
  figures: "Фігурки",
  stands: "Стенди та світильники",
  accessories: "Аксесуари",
  home: "Дім та декор",
  clothes: "Одяг"
};

/* typeId -> що це за товар, звідки ціна (priceId з prices.js) */
const TYPES = {
  cards:         { priceId: "cards",          cat: "cards",       emoji: "🃏", label: "Колекційні картки (бустер)",     desc: "Офіційний бустер колекційних карток, у пачці випадкові персонажі." },
  figRandom:     { priceId: "fig-random",     cat: "figures",     emoji: "🎁", label: "Колекційна фігурка-рандомка",    desc: "Закрита коробочка: який персонаж випаде, дізнаєшся після розпаковки." },
  figSmall:      { priceId: "fig-small",      cat: "figures",     emoji: "🧸", label: "Маленька 3D-фігурка",            desc: "Компактна деталізована фігурка для полиці чи столу." },
  figBig:        { priceId: "fig-big",        cat: "figures",     emoji: "🗿", label: "Велика фігурка (~20 см)",        desc: "Велика вінілова фігурка для справжніх колекціонерів." },
  stand15:       { priceId: "stand-15",       cat: "stands",      emoji: "🖼️", label: "Акриловий стенд 15 см",          desc: "Двошарова акрилова фігурка на підставці." },
  stand7:        { priceId: "stand-7",        cat: "stands",      emoji: "🔷", label: "Акриловий стенд 7 см",           desc: "Маленький стендик, поміститься навіть на повну полицю." },
  standColl:     { priceId: "stand-coll",     cat: "stands",      emoji: "✨", label: "Колекційний стендик + фігурка",  desc: "Колекційний стендик у комплекті з фігуркою та підставкою." },
  lamp:          { priceId: "lamp",           cat: "stands",      emoji: "💡", label: "Світильник зі змінним акрилом",  desc: "Нічник з RGB-підсвіткою, живлення від мережі чи батарейок." },
  keychain:      { priceId: "keychain",       cat: "accessories", emoji: "🔑", label: "Акриловий брелок",               desc: "Акриловий брелок на рюкзак, ключі чи пенал." },
  keychainBlind: { priceId: "keychain-blind", cat: "accessories", emoji: "🎲", label: "Колекційний брелок (бустер)",    desc: "У колекції 6 брелоків, у бустері один випадковий." },
  pendant:       { priceId: "pendant-coll",   cat: "accessories", emoji: "🐾", label: "Колекційна підвіска",            desc: "Підвіска-рандомка з колекції." },
  badge:         { priceId: "badge",          cat: "accessories", emoji: "📍", label: "Значок",                         desc: "Металевий значок для рюкзака, шопера або куртки." },
  badgeSet4:     { priceId: "badge-set4",     cat: "accessories", emoji: "🎀", label: "Набір значків (4 шт)",           desc: "Набір з 4 значків, зручно подарувати." },
  pin:           { priceId: "pin",            cat: "accessories", emoji: "📌", label: "Акриловий пін",                  desc: "Акриловий піни-значок з принтом." },
  stickerPack:   { priceId: "sticker-pack",   cat: "accessories", emoji: "🏷️", label: "Стікерпак",                      desc: "Набір наліпок для блокнота, ноутбука чи телефону." },
  fobox:         { priceId: "fobox",          cat: "accessories", emoji: "📦", label: "ФоБокс (6 наліпок)",             desc: "6 випадкових наліпок, є звичайні, рідкісні, епічні та легендарні." },
  pencilCase:    { priceId: "pencil-case",    cat: "accessories", emoji: "🎒", label: "Пенал / клатч",                  desc: "Український пошив, яскравий принт." },
  sketchbook:    { priceId: "sketchbook",     cat: "accessories", emoji: "📓", label: "Скетчбук",                       desc: "Щільні аркуші та кільця, повністю розкривається." },
  giftBox:       { priceId: "box-gift",       cat: "accessories", emoji: "🎁", label: "Подарунковий бокс",              desc: "Стенд 15 см, чашка, брелок, стікерпак, 2 наліпки та 2 значки." },
  cup:           { priceId: "cup",            cat: "home",        emoji: "☕", label: "Чашка",                          desc: "Керамічна чашка з улюбленим принтом." },
  jar:           { priceId: "jar",            cat: "home",        emoji: "🥤", label: "Баночка для напоїв",             desc: "Скляна баночка, на деяких моделях різні малюнки з двох боків." },
  poster:        { priceId: "poster-big",     cat: "home",        emoji: "🎨", label: "Плакат",                         desc: "Великий плакат для кімнати." },
  flag:          { priceId: "flag-small",     cat: "home",        emoji: "🚩", label: "Прапорець",                      desc: "Невеликий прапорець на стіну." },
  flagBig:       { priceId: "flag-big",       cat: "home",        emoji: "🏴", label: "Прапор 150×85 см",               desc: "Великий міцний прапор, можна використати як скатертину." },
  mousepad:      { priceId: "mousepad",       cat: "home",        emoji: "🖱️", label: "Килимок для миші",               desc: "Стандартний килимок з яскравим принтом." },
  mousepadBig:   { priceId: "mousepad-big",   cat: "home",        emoji: "🕹️", label: "Великий килимок 60×30 см",       desc: "Ігрова поверхня на весь стіл, українське виробництво." },
  pillow40:      { priceId: "pillow-40",      cat: "home",        emoji: "🛋️", label: "Подушка 40×40",                  desc: "М'яка подушка з улюбленими персонажами." },
  daki60:        { priceId: "daki-60",        cat: "home",        emoji: "🛏️", label: "Дакімакура 60×20",               desc: "Середня дакімакура з приємної тканини, яскравий друк." },
  daki150:       { priceId: "daki-150",       cat: "home",        emoji: "💤", label: "Велика дакімакура 150×50",       desc: "У комплекті з наволочкою. Наволочку на вибір можна купити окремо за 1200 грн." },
  shopper:       { priceId: "shopper",        cat: "clothes",     emoji: "👜", label: "Шопер",                          desc: "Місткий шопер з аніме-принтом." },
  tshirt:        { priceId: "tshirt-2",       cat: "clothes",     emoji: "👕", label: "Футболка оверсайз",              desc: "Українське виробництво, двосторонній принт." },
  hoodie:        { priceId: "hoodie",         cat: "clothes",     emoji: "🧥", label: "Худі на флісі",                  desc: "Тепле худі з принтом, у тому числі на рукавах." }
};

/* Фандоми. items = які типи товарів є за цим фандомом (шаблон, звір з наявністю).
   new = які з них показувати у «Новинках». keywords = слова для пошуку. */
const FANDOMS = [
  { id: "genshin",     name: "Genshin Impact",             emoji: "💠", keywords: "геншин імпакт genshin райден ху тао інадзума",
    items: ["cards", "figRandom", "stand15", "poster", "pendant", "badge", "keychain", "cup"], new: ["pendant"] },
  { id: "chiikawa",    name: "Чіікава (Chiikawa)",        emoji: "🐰", keywords: "чікава чіікава chiikawa хачіваре усагі момонга",
    items: ["cards", "figRandom", "keychainBlind", "stand15", "pillow40", "mousepad", "cup", "badge", "stickerPack"], new: ["cards"] },
  { id: "jjk",         name: "Магічна битва",             emoji: "🌀", keywords: "jujutsu kaisen джіджіцу годжо сатору сукуна",
    items: ["cards", "figRandom", "stand15", "keychain", "badge", "pillow40", "daki60"], new: [] },
  { id: "demonslayer", name: "Клинок, що знищує демонів", emoji: "⚔️", keywords: "demon slayer незуко танджіро клинок розсікає демонів",
    items: ["cards", "figRandom", "figSmall", "stand15", "cup", "mousepadBig", "shopper", "daki60"], new: ["figRandom"] },
  { id: "chainsaw",    name: "Людина-бензопила",          emoji: "🪚", keywords: "chainsaw man денджі почіта бензопила",
    items: ["cards", "stand15", "keychain", "cup", "badge", "stickerPack"], new: [] },
  { id: "onepiece",    name: "Ван Піс",                   emoji: "🏴‍☠️", keywords: "one piece луффі зоро ейс ван піс",
    items: ["cards", "figSmall", "figBig", "stand15", "badge", "flag"], new: [] },
  { id: "aot",         name: "Атака титанів",             emoji: "🛡️", keywords: "attack on titan аот ерен мікаса титани",
    items: ["cards", "stand15", "stand7", "keychain", "cup", "jar", "daki60", "flag"], new: [] },
  { id: "mlp",         name: "My Little Pony",            emoji: "🦄", keywords: "поні поняхи поняшки my little pony mlp",
    items: ["cards", "figRandom", "stand15", "cup", "keychainBlind", "daki60", "poster"], new: ["cards"] },
  { id: "miku",        name: "Хацуне Міку / Вокалоїди",   emoji: "🎤", keywords: "hatsune miku міку вокалоїди тето кайто vocaloid",
    items: ["cards", "keychainBlind", "figRandom", "stand15", "poster", "badge"], new: ["keychainBlind"] },
  { id: "pushin",      name: "Пушин (Pusheen)",           emoji: "🐱", keywords: "пушин pusheen кіт стендик ялинка",
    items: ["standColl", "keychainBlind", "cup", "badge", "stickerPack", "stand7"], new: ["standColl"] },
  { id: "alienstage",  name: "Alien Stage",               emoji: "👽", keywords: "аліен стейдж alien stage суа іван тіл неко ангели демони",
    items: ["keychainBlind", "badgeSet4", "badge", "stand15", "stickerPack", "fobox"], new: [] },
  { id: "dokidoki",    name: "Doki Doki Literature Club", emoji: "🌸", keywords: "доки доки ddlc моніка юрі нацукі сайорі",
    items: ["stand7", "keychain", "pendant", "badge", "poster"], new: ["pendant"] },
  { id: "deathnote",   name: "Зошит смерті",              emoji: "🍎", keywords: "death note лайт яґамі рюк l",
    items: ["figBig", "keychain", "pin", "poster", "jar", "stickerPack", "badgeSet4"], new: [] },
  { id: "jojo",        name: "ДжоДжо",                    emoji: "💜", keywords: "jojo джоджо неймовірні пригоди",
    items: ["cards", "daki60", "cup", "jar", "stand15", "stand7", "keychain", "stickerPack"], new: [] },
  { id: "apothecary",  name: "Монолог травниці",          emoji: "🌼", keywords: "apothecary diaries монолог фармацевта маомао",
    items: ["figBig", "stand15", "stand7", "daki60", "cup", "keychain", "tshirt", "mousepad"], new: [] },
  { id: "strays",      name: "Бродячі пси",               emoji: "📖", keywords: "bungo stray dogs бродячі літературні пси дазай",
    items: ["cards", "stand15", "keychain", "poster"], new: [] },
  { id: "hsr",         name: "Honkai: Star Rail",         emoji: "🚂", keywords: "хонкай стар рейл honkai star rail hsr",
    items: ["cards", "stand15", "poster"], new: ["cards", "stand15"] },
  { id: "frieren",     name: "Фрірен",                    emoji: "🧝", keywords: "frieren фрірен за межами кінця подорожі",
    items: ["cards", "stand15", "badge", "stickerPack"], new: ["cards"] },
  { id: "freak",       name: "The Freak Circus",          emoji: "🎪", keywords: "freak circus фрік цирк",
    items: ["keychainBlind", "stand7", "badge"], new: [] },
  { id: "kpop",        name: "K-pop (Stray Kids, BTS)",   emoji: "💜", keywords: "k-pop кпоп stray kids stay bts army постер",
    items: ["poster", "cup", "stand15", "shopper"], new: [] },
  { id: "other",       name: "Універсальне",              emoji: "🛍️", keywords: "худі футболка світильник подарунковий бокс пенал скетчбук прапор дакімакура",
    items: ["hoodie", "tshirt", "lamp", "giftBox", "daki150", "flagBig", "pencilCase", "sketchbook", "shopper"], new: [] }
];
