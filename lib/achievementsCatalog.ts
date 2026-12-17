// lib/achievementsCatalog.ts
//
// Каталог ачивок (Steam-стиль): ключ, группа, иконка-эмодзи (шаблонная — позже заменим картинками
// через поле iconSrc), весёлое название и подпись. Без серверного кода — используется и на сервере
// (выдача), и в браузере (тост, страница /achievements).

export type AchievementGroup = 'start' | 'progress' | 'accuracy' | 'habit' | 'chests' | 'friends' | 'builds' | 'feedback' | 'medals' | 'storm' | 'krupitsy' | 'catdreams' | 'wardrobe' | 'crazy';

export type AchievementDef = {
	key: string;
	group: AchievementGroup;
	emoji: string; // шаблонная иконка; потом — iconSrc
	iconSrc?: string; // путь к картинке, когда нарисуем (приоритетнее emoji)
	title: string;
	desc: string;
};

export const ACHIEVEMENT_GROUPS: { id: AchievementGroup; title: string; color: string }[] = [
	{ id: 'start', title: 'Первые шаги', color: '#53ADEF' },
	{ id: 'progress', title: 'Прогресс', color: '#78C93C' },
	{ id: 'accuracy', title: 'Точность', color: '#C385F7' },
	{ id: 'habit', title: 'Привычка', color: '#F09B38' },
	{ id: 'chests', title: 'Сундуки и пицца', color: '#EF9F27' },
	{ id: 'friends', title: 'Друзья и банды', color: '#BC418A' },
	{ id: 'builds', title: 'ИИ-помощник', color: '#5CC99F' },
	{ id: 'feedback', title: 'Помогаешь делать уроки', color: '#F09B38' },
	{ id: 'medals', title: 'Медали юнитов', color: '#F0A818' },
	{ id: 'storm', title: 'Штурм', color: '#FF6A1F' },
	{ id: 'krupitsy', title: 'Крупицы физтеха', color: '#F2C35B' },
	{ id: 'catdreams', title: 'Сны котика', color: '#8C9BFF' },
	{ id: 'wardrobe', title: 'Дворник и магазин', color: '#F2912B' },
	{ id: 'crazy', title: 'Крейзи-ачивки', color: '#FF5E8A' },
];

const RAW_ACHIEVEMENTS: AchievementDef[] = [
	// Первые шаги
	{ key: 'hello_world', group: 'start', emoji: '👋', title: 'Привет, мир', desc: 'Зашёл в приложение впервые' },
	{ key: 'first_math', group: 'start', emoji: '📐', title: 'Первая кровь… то есть формула', desc: 'Решил первый урок тренажёра по математике' },
	{ key: 'first_physics', group: 'start', emoji: '🍎', title: 'Ньютон бы гордился', desc: 'Решил первый урок тренажёра по физике' },
	{ key: 'first_mistake', group: 'start', emoji: '🙈', title: 'Все с чего-то начинают', desc: 'Первый раз ошибся в тренажёре' },
	{ key: 'reference_open', group: 'start', emoji: '📖', title: 'Подсмотрел', desc: 'Открыл справочник впервые' },
	{ key: 'avatar_change', group: 'start', emoji: '🎭', title: 'Ребрендинг', desc: 'Сменил аватарку' },

	// Прогресс
	{ key: 'unit_done', group: 'progress', emoji: '🏁', title: 'Один юнит позади', desc: 'Прошёл целую тему тренажёра' },
	{ key: 'lessons_10', group: 'progress', emoji: '🔥', title: 'Разогрелся', desc: 'Прошёл 10 разных уроков' },
	{ key: 'lessons_50', group: 'progress', emoji: '💪', title: 'Втянулся', desc: 'Прошёл 50 разных уроков' },
	{ key: 'lessons_100', group: 'progress', emoji: '🏭', title: 'Станочный режим', desc: 'Прошёл 100 разных уроков' },
	{ key: 'all_math', group: 'progress', emoji: '🎓', title: 'Математик-пенсионер', desc: 'Прошёл весь тренажёр по математике' },
	{ key: 'all_physics', group: 'progress', emoji: '🪐', title: 'Властелин вселенной (локально)', desc: 'Прошёл весь тренажёр по физике' },
	{ key: 'all_achievements', group: 'progress', emoji: '👑', title: 'Настоящий король', desc: 'Получил все остальные ачивки' },
	{ key: 'boss_first', group: 'progress', emoji: '👹', title: 'Босс повержен (почти)', desc: 'Прошёл босс-экзамен' },
	{ key: 'dushnila', group: 'progress', emoji: '🪟', title: 'Задушил', desc: 'Прошёл урок «Душная теория» и узнал, почему всё так работает' },
	{ key: 'step_clean', group: 'progress', emoji: '🧠', title: 'Прочитал, понял, победил', desc: 'Прошёл разбор «Урок» без единой ошибки' },

	// Точность
	{ key: 'lesson_clean', group: 'accuracy', emoji: '✨', title: 'Чистая работа', desc: 'Прошёл урок без единой ошибки' },
	{ key: 'clean_5', group: 'accuracy', emoji: '⌚', title: 'Швейцарские часы', desc: '5 уроков подряд без ошибок' },
	{ key: 'combo_8', group: 'accuracy', emoji: '⚡', title: 'Уровень «молния»', desc: '8 верных ответов подряд' },
	{ key: 'review_ok', group: 'accuracy', emoji: '🩹', title: 'Из ошибок растут', desc: 'Верно ответил в работе над ошибками' },
	{ key: 'review_first', group: 'accuracy', emoji: '🎯', title: 'Исправился с первого раза', desc: 'Работа над ошибками прошла с первой попытки' },
	{ key: 'mistakes_3', group: 'accuracy', emoji: '🌧️', title: 'Сегодня не твой день', desc: '3 ошибки подряд — бывает!' },

	// Привычка
	{ key: 'streak_3', group: 'habit', emoji: '🌱', title: 'Не бросил — уже герой', desc: '3 дня подряд' },
	{ key: 'streak_7', group: 'habit', emoji: '📅', title: 'Неделя без отмазок', desc: '7 дней подряд' },
	{ key: 'streak_30', group: 'habit', emoji: '🩺', title: 'Это уже диагноз', desc: '30 дней подряд' },
	{ key: 'hw_first', group: 'habit', emoji: '🐭', title: 'Домашняя крыса', desc: 'Выполнил первое домашнее задание' },
	{ key: 'hw_10', group: 'habit', emoji: '🐹', title: 'Домашний зверь', desc: 'Выполнил 10 домашних заданий' },
	{ key: 'hw_50', group: 'habit', emoji: '🦖', title: 'Домашний тиран', desc: 'Выполнил 50 домашних заданий' },
	{ key: 'night_owl', group: 'habit', emoji: '🦉', title: 'Сова-отличник', desc: 'Прошёл урок после 23:00' },
	{ key: 'early_bird', group: 'habit', emoji: '🐓', title: 'Кто рано встаёт, тому ЕГЭ подаёт', desc: 'Прошёл урок до 7 утра' },

	// Сундуки и пицца
	{ key: 'chest_common', group: 'chests', emoji: '📦', title: 'Пока что просто сундук', desc: 'Получил первый обычный сундук' },
	{ key: 'chest_rare', group: 'chests', emoji: '🎁', title: 'О, уже интереснее', desc: 'Получил первый редкий сундук' },
	{ key: 'chest_mythic', group: 'chests', emoji: '🔮', title: 'Ты точно не взломал?', desc: 'Получил первый мифический сундук' },
	{ key: 'chest_mega', group: 'chests', emoji: '👑', title: 'Лотерея? Нет, талант', desc: 'Получил первый мега-сундук' },
	{ key: 'chests_10', group: 'chests', emoji: '🎰', title: 'Любитель азарта', desc: 'Открыл 10 сундуков' },
	{ key: 'first_gem', group: 'chests', emoji: '💎', title: 'Блестяшка', desc: 'Выбил гем из сундука' },
	{ key: 'first_gg', group: 'chests', emoji: '🏷️', title: 'GG, друг', desc: 'Выбил gg-стикер из сундука' },
	{ key: 'pizza_full', group: 'chests', emoji: '🍕', title: 'Пицца не за горами', desc: 'Собрал все 8 кусочков пиццы' },

	// Друзья и банды
	{ key: 'invite_first', group: 'friends', emoji: '📣', title: 'Агитатор', desc: 'Друг зарегистрировался по твоей ссылке' },
	{ key: 'friend_lesson', group: 'friends', emoji: '🤝', title: 'Хорошие у тебя друзья', desc: 'Приглашённый друг прошёл свой первый урок' },
	{ key: 'parent_link', group: 'friends', emoji: '👨‍👩‍👦', title: 'Семейный подряд', desc: 'Подключил родителя — теперь он видит твои успехи' },
	{ key: 'gang_create', group: 'friends', emoji: '🏴', title: 'Босс района', desc: 'Создал банду' },

	// Билд на задачу (/photo-task, lib/photoTask.ts)
	{ key: 'build_first', group: 'builds', emoji: '📸', title: 'Первый скан', desc: 'Отправил ИИ-помощнику первое фото задачи' },
	{ key: 'build_done', group: 'builds', emoji: '⚔️', title: 'Задача по силам', desc: 'Прошёл все уроки, которые ИИ-помощник подобрал к твоей задаче' },
	{ key: 'build_star', group: 'builds', emoji: '⭐', title: 'Задача со звёздочкой', desc: 'Принёс задачу, которую простой ИИ не потянул' },
	{ key: 'build_explorer', group: 'builds', emoji: '🛸', title: 'Первооткрыватель', desc: 'Нашёл задачу, под которую у нас пока 0 уроков' },
	{ key: 'build_coauthor', group: 'builds', emoji: '🎩', title: 'Соавтор', desc: 'Мы сделали урок по теме из твоей задачи' },
	{ key: 'build_hunter_10', group: 'builds', emoji: '💀', title: 'Охотник на боссов', desc: 'Отправил ИИ-помощнику 10 задач' },
	{ key: 'build_hunter_50', group: 'builds', emoji: '🐉', title: 'Гроза задачника', desc: 'Отправил ИИ-помощнику 50 задач' },

	// Кнопка «Непонятно» в пошаговых разборах (unclear_reports, actions/report-unclear.ts)
	{ key: 'unclear_first', group: 'feedback', emoji: '💡', title: 'Честность — суперсила', desc: 'Первый раз сказал «Непонятно» в разборе' },
	{ key: 'unclear_comment', group: 'feedback', emoji: '✍️', title: 'Разложил по полочкам', desc: 'Своими словами написал, что именно непонятно' },
	{ key: 'unclear_5', group: 'feedback', emoji: '🔍', title: 'Главный тестировщик', desc: 'Сказал «Непонятно» в 5 разных уроках' },

	// Медали юнитов тренажёра (бронза — начал, серебро — половина уроков, золото — все; components/nav-sheet-ui.tsx).
	// Иконки — сами медали в цвете (public/medals/*, AchievementIcon рисует их картинкой, а не маской).
	{ key: 'medal_bronze_first', group: 'medals', emoji: '🥉', iconSrc: '/medals/medal-bronze.webp', title: 'Бронзовый век', desc: 'Получил первую бронзовую медаль юнита' },
	{ key: 'medal_silver_first', group: 'medals', emoji: '🥈', iconSrc: '/medals/medal-silver.webp', title: 'Серебряная пуля', desc: 'Дотянул юнит до серебра — половина уроков позади' },
	{ key: 'medal_gold_first', group: 'medals', emoji: '🥇', iconSrc: '/medals/medal-gold.webp', title: 'Золотая лихорадка', desc: 'Получил первое золото — прошёл все уроки юнита' },
	{ key: 'medal_triple', group: 'medals', emoji: '🏅', iconSrc: '/medals/medal-gold.webp', title: 'Олимпийский набор', desc: 'Бронза, серебро и золото одновременно' },
	{ key: 'medal_bronze_5', group: 'medals', emoji: '🥉', iconSrc: '/medals/medal-bronze.webp', title: 'Мастер начинать', desc: '5 юнитов в бронзе одновременно. Начать — уже полдела, правда?' },
	{ key: 'medal_gold_3', group: 'medals', emoji: '🥇', iconSrc: '/medals/medal-gold.webp', title: 'Сам себе ювелир', desc: '3 золотые медали' },
	// «Штурм» — горячие 10 минут (lib/storm.ts), данные — таблица storm_runs.
	{ key: 'storm_start', group: 'storm', emoji: '🚀', title: 'В атаку!', desc: 'Попал в первый штурм' },
	{ key: 'storm_first', group: 'storm', emoji: '🔥', title: 'Штурмовик', desc: 'Взял штурм: 3 урока за 10 минут' },
	{ key: 'storm_fast', group: 'storm', emoji: '⚡', title: 'Молния', desc: 'Взял штурм за 5 минут — задачи даже не поняли, что произошло' },
	{ key: 'storm_5', group: 'storm', emoji: '👊', title: 'Ветеран штурмов', desc: 'Взял 5 штурмов' },

	// «Крупицы» — мини-игра «Словарь физтеха» в тренировках (fiztech_dict_answers, actions/fiztech-dict.ts).
	// Считаются РАЗНЫЕ слова, угаданные с первой попытки (повтор одного слова не фармит).
	{ key: 'dict_first', group: 'krupitsy', emoji: '🧩', title: 'Чайхана? Нет, зачёт!', desc: 'Разгадал первое слово словаря физтеха' },
	{ key: 'dict_row3', group: 'krupitsy', emoji: '🎯', title: '¡Bingo, амиго!', desc: 'Три «Крупицы» подряд без промаха' },
	{ key: 'dict_10', group: 'krupitsy', emoji: '🗣️', title: 'Полиглот общаги', desc: 'Разгадал 10 разных слов' },
	{ key: 'dict_25', group: 'krupitsy', emoji: '🪿', title: 'Гусь-лингвист', desc: 'Разгадал 25 разных слов — Команданте гогочет от гордости' },
	{ key: 'dict_all', group: 'krupitsy', emoji: '📚', title: 'Ходячий словарь «За науку»', desc: 'Разгадал все слова словаря физтеха' },
	// Загадки из снов котика (lib/catDreams.ts, таблица cat_dream_answers): считаются разные решённые загадки.
	{ key: 'dream_first', group: 'catdreams', emoji: '💤', title: 'Котику снится…', desc: 'Разгадал первую загадку из сна котика' },
	{ key: 'dream_night5', group: 'catdreams', emoji: '🌙', title: 'Ночная смена', desc: 'Разгадал 5 загадок за одну ночь' },
	{ key: 'dream_10', group: 'catdreams', emoji: '🐾', title: 'Толкователь снов', desc: 'Разгадал 10 разных загадок котика' },
	{ key: 'dream_20', group: 'catdreams', emoji: '🔮', title: 'Кошачий оракул', desc: 'Разгадал 20 разных загадок котика' },
	{ key: 'dream_all', group: 'catdreams', emoji: '👑', title: 'Хранитель снов', desc: 'Разгадал все загадки котика — теперь ему снишься ты' },
	// Котик в ангаре (user_progress.cat_stage, components/hangar-cat.tsx).
	{ key: 'fridge_sg', group: 'start', emoji: '⚖️', iconSrc: '/achievement-portraits/saul.webp', title: 'Сол Гудман был здесь!', desc: 'Нашёл надпись, нацарапанную в холодильнике котика' },
	{ key: 'schrodinger', group: 'start', emoji: '📦', iconSrc: '/achievement-portraits/schrodinger.webp', title: 'Кот Шрёдингера', desc: 'Открыл коробку и узнал, спит ли котик' },
	{ key: 'mouse_spy', group: 'start', emoji: '🐭', iconSrc: '/hangar/life/mouse-peek.webp', title: 'Агент 00-Сыр', desc: 'Засёк мышку-шпиона, которая подглядывает из норки в ангаре' },
	{ key: 'mice_first_blood', group: 'start', emoji: '🐭', iconSrc: '/hangar/life/mouse-carry.webp', title: 'Первая кровь', desc: 'Мыши впервые обнесли твой сундук, пока голодный котик спал. Корми котика!' },
	{ key: 'cat_guard', group: 'start', emoji: '🐱', iconSrc: '/hangar/life/cat-caught-mouse.webp', title: 'Страж сокровищ', desc: 'Сытый котик поймал мышку-воришку у сундука и отпустил — пусть знает своё место' },
	{ key: 'cat_feed_10', group: 'habit', emoji: '🥛', title: 'Заботливый хозяин', desc: 'Кормил котика 10 дней подряд' },
	{ key: 'cat_feed_50', group: 'habit', emoji: '🐟', title: 'Кошачий шеф', desc: 'Кормил котика 50 дней подряд' },
	{ key: 'cat_feed_100', group: 'habit', emoji: '👑', title: 'Лучший друг котика', desc: 'Кормил котика 100 дней подряд — мыши обходят ангар стороной' },
	{ key: 'cat_home', group: 'start', emoji: '🐱', iconSrc: '/hangar/life/cat-pet.webp', title: 'Кот в ангаре', desc: 'Приютил рыжего котика — теперь он живёт на картонке в ангаре' },
	{ key: 'medal_gold_5', group: 'medals', emoji: '🥇', iconSrc: '/medals/medal-gold.webp', title: 'Нужен сейф', desc: '5 золотых медалей — пора прятать от грабителей' },
	// Гардероб и покупки (lib/wardrobeAchievements.ts). Значки — картинки самих вещей.
	{ key: 'janitor_hired', group: 'wardrobe', emoji: '🧹', iconSrc: '/avatar-icons/broom-3.webp', title: 'Принят без собеседования', desc: 'Устроился дворником. Опыт работы ноль, потенциальная энергия огромная' },
	{ key: 'janitor_shift', group: 'wardrobe', emoji: '🧹', iconSrc: '/avatar-icons/apron-1.webp', title: 'Смена началась', desc: 'Фартук надет, метла рядом. Мусор нервничает' },
	{ key: 'apron_all', group: 'wardrobe', emoji: '🦺', iconSrc: '/avatar-icons/apron-2.webp', title: 'Фартуковый магнат', desc: 'Собрал все три фартука. Карманов много, а денег всё так же нет' },
	{ key: 'broom_all', group: 'wardrobe', emoji: '🧹', iconSrc: '/avatar-icons/broom-2.webp', title: 'Повелитель трения', desc: 'Все три метлы твои. Коэффициент чистоты стремится к единице' },
	{ key: 'shop_first', group: 'wardrobe', emoji: '🛍️', iconSrc: '/wardrobe/coins.webp', title: 'Первая получка ушла', desc: 'Купил первую вещь. Копить было слишком скучно' },
	{ key: 'shop_5', group: 'wardrobe', emoji: '🕶️', iconSrc: '/avatar-icons/sunglasses.webp', title: 'Шопоголизм первой степени', desc: 'Пять покупок. Закон сохранения денег опять не сработал' },
	{ key: 'shop_15', group: 'wardrobe', emoji: '🤵', iconSrc: '/avatar-icons/vest-1.webp', title: 'Шкаф не закрывается', desc: 'Пятнадцать покупок. Давление в шкафу критическое' },
	{ key: 'shop_top', group: 'wardrobe', emoji: '🦉', iconSrc: '/avatar-icons/owl-1.webp', title: 'Олигарх с совой', desc: 'Купил самое дорогое в гардеробе. Котик нервно пересчитывает еду' },
	{ key: 'shop_backdrop', group: 'wardrobe', emoji: '🖼️', iconSrc: '/avatar-icons/paper-1.webp', title: 'Ремонт без перфоратора', desc: 'Купил первый фон. Соседи не жалуются' },
	{ key: 'shop_deer', group: 'wardrobe', emoji: '🦌', iconSrc: '/avatar-icons/sweater-2.webp', title: 'Олень на связи', desc: 'Купил свитер с оленем. Теперь вас двое, и оба не выспались' },
	{ key: 'shop_fullset', group: 'wardrobe', emoji: '🧙', iconSrc: '/avatar-icons/wizard-1.webp', title: 'Всё лучшее сразу', desc: 'Надел вещь в каждом месте. Гусь еле стоит, зато красиво' },
	{ key: 'shop_broke', group: 'wardrobe', emoji: '💸', iconSrc: '/avatar-icons/apron-3.webp', title: 'КПД кошелька сто процентов', desc: 'Купил вещь и остался почти без монет. Ни копейки на тепловые потери' },
	{ key: 'shop_food', group: 'wardrobe', emoji: '🥛', iconSrc: '/hangar/life/cat-pet.webp', title: 'Спонсор рыжего', desc: 'Купил котику еду. Котик сделал вид, что так и должно быть' },
	{ key: 'shop_potion', group: 'wardrobe', emoji: '🧪', iconSrc: '/avatar-icons/potion-1.webp', title: 'Масса растёт', desc: 'Купил зелье толстости. Инертность котика заметно увеличилась' },
	{ key: 'shop_freeze', group: 'wardrobe', emoji: '❄️', iconSrc: '/avatar-icons/nightcap-1.webp', title: 'Абсолютный ноль прогулов', desc: 'Купил заморозку серии. Время подождёт' },
	// «Крейзи-ачивки» — за упорные чудачества.
	{ key: 'coin_100', group: 'crazy', emoji: '🪙', iconSrc: '/miguel/miguel-coin.webp', title: 'Монетный маньяк', desc: 'Подбросил монетку по одной все сто раз. Кнопка «Бросить 10» обиделась' },
	{ key: 'lives_rip', group: 'crazy', emoji: '🪦', title: 'Press F to pay respect', desc: 'RIP. Потратил все жизни задачника до последней' },
];

// Иконки — game-icons.net (CC BY 3.0, см. public/achievement-icons/LICENSE-game-icons.txt и подпись на странице «Ачивки»).
export const ACHIEVEMENTS: AchievementDef[] = RAW_ACHIEVEMENTS.map((a) => ({ ...a, iconSrc: a.iconSrc ?? `/achievement-icons/${a.key}.svg` }));

export const ACHIEVEMENT_BY_KEY: Record<string, AchievementDef> = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.key, a]));

// Награда за ачивку: забирается кликом на странице «Ачивки» (один раз).
export type AchievementReward = { kind: 'coins' | 'gems' | 'pizza'; amount: number };

export const REWARDS: Record<string, AchievementReward> = {
	hello_world: { kind: 'coins', amount: 30 },
	first_math: { kind: 'coins', amount: 50 },
	first_physics: { kind: 'coins', amount: 50 },
	first_mistake: { kind: 'coins', amount: 20 },
	reference_open: { kind: 'coins', amount: 20 },
	avatar_change: { kind: 'coins', amount: 20 },
	unit_done: { kind: 'gems', amount: 5 },
	lessons_10: { kind: 'coins', amount: 100 },
	lessons_50: { kind: 'gems', amount: 10 },
	lessons_100: { kind: 'pizza', amount: 2 },
	all_math: { kind: 'pizza', amount: 2 },
	all_physics: { kind: 'pizza', amount: 2 },
	all_achievements: { kind: 'pizza', amount: 2 },
	boss_first: { kind: 'gems', amount: 10 },
	step_clean: { kind: 'gems', amount: 5 },
	dushnila: { kind: 'gems', amount: 5 },
	lesson_clean: { kind: 'coins', amount: 50 },
	clean_5: { kind: 'gems', amount: 8 },
	combo_8: { kind: 'gems', amount: 5 },
	review_ok: { kind: 'coins', amount: 20 },
	review_first: { kind: 'coins', amount: 50 },
	mistakes_3: { kind: 'coins', amount: 30 },
	streak_3: { kind: 'coins', amount: 50 },
	streak_7: { kind: 'gems', amount: 10 },
	streak_30: { kind: 'pizza', amount: 2 },
	hw_first: { kind: 'coins', amount: 30 },
	hw_10: { kind: 'gems', amount: 5 },
	hw_50: { kind: 'gems', amount: 10 },
	night_owl: { kind: 'coins', amount: 30 },
	early_bird: { kind: 'coins', amount: 30 },
	chest_common: { kind: 'coins', amount: 20 },
	chest_rare: { kind: 'gems', amount: 3 },
	chest_mythic: { kind: 'gems', amount: 5 },
	chest_mega: { kind: 'pizza', amount: 1 },
	chests_10: { kind: 'coins', amount: 100 },
	first_gem: { kind: 'gems', amount: 2 },
	first_gg: { kind: 'coins', amount: 30 },
	pizza_full: { kind: 'gems', amount: 5 },
	invite_first: { kind: 'pizza', amount: 1 },
	friend_lesson: { kind: 'pizza', amount: 1 },
	parent_link: { kind: 'pizza', amount: 1 },
	gang_create: { kind: 'coins', amount: 50 },
	build_first: { kind: 'coins', amount: 50 },
	build_done: { kind: 'gems', amount: 5 },
	build_star: { kind: 'gems', amount: 3 },
	build_explorer: { kind: 'gems', amount: 5 },
	build_coauthor: { kind: 'pizza', amount: 1 },
	build_hunter_10: { kind: 'gems', amount: 10 },
	build_hunter_50: { kind: 'pizza', amount: 2 },
	unclear_first: { kind: 'coins', amount: 50 },
	unclear_comment: { kind: 'gems', amount: 3 },
	unclear_5: { kind: 'gems', amount: 5 },
	medal_bronze_first: { kind: 'coins', amount: 20 },
	medal_silver_first: { kind: 'coins', amount: 50 },
	medal_gold_first: { kind: 'gems', amount: 5 },
	medal_triple: { kind: 'gems', amount: 3 },
	medal_bronze_5: { kind: 'coins', amount: 30 },
	medal_gold_3: { kind: 'gems', amount: 10 },
	medal_gold_5: { kind: 'pizza', amount: 1 },
	storm_start: { kind: 'coins', amount: 20 },
	storm_first: { kind: 'gems', amount: 3 },
	storm_fast: { kind: 'gems', amount: 5 },
	storm_5: { kind: 'gems', amount: 10 },
	dict_first: { kind: 'coins', amount: 30 },
	dict_row3: { kind: 'gems', amount: 2 },
	dict_10: { kind: 'gems', amount: 5 },
	dict_25: { kind: 'gems', amount: 10 },
	dict_all: { kind: 'pizza', amount: 1 },
	dream_first: { kind: 'coins', amount: 30 },
	dream_night5: { kind: 'gems', amount: 3 },
	dream_10: { kind: 'gems', amount: 5 },
	dream_20: { kind: 'gems', amount: 10 },
	dream_all: { kind: 'pizza', amount: 1 },
	cat_home: { kind: 'coins', amount: 50 },
	fridge_sg: { kind: 'pizza', amount: 1 },
	schrodinger: { kind: 'coins', amount: 50 },
	mouse_spy: { kind: 'coins', amount: 30 },
	mice_first_blood: { kind: 'coins', amount: 20 },
	cat_guard: { kind: 'gems', amount: 2 },
	cat_feed_10: { kind: 'gems', amount: 5 },
	cat_feed_50: { kind: 'gems', amount: 20 },
	cat_feed_100: { kind: 'pizza', amount: 1 },
	janitor_hired: { kind: 'coins', amount: 30 },
	janitor_shift: { kind: 'coins', amount: 20 },
	apron_all: { kind: 'coins', amount: 100 },
	broom_all: { kind: 'coins', amount: 100 },
	shop_first: { kind: 'coins', amount: 30 },
	shop_5: { kind: 'gems', amount: 5 },
	shop_15: { kind: 'gems', amount: 10 },
	shop_top: { kind: 'gems', amount: 20 },
	shop_backdrop: { kind: 'coins', amount: 40 },
	shop_deer: { kind: 'coins', amount: 50 },
	shop_fullset: { kind: 'gems', amount: 3 },
	shop_broke: { kind: 'coins', amount: 60 },
	shop_food: { kind: 'coins', amount: 30 },
	shop_potion: { kind: 'gems', amount: 2 },
	shop_freeze: { kind: 'coins', amount: 40 },
	coin_100: { kind: 'gems', amount: 10 },
	lives_rip: { kind: 'gems', amount: 5 },
};

export const rewardText = (r: AchievementReward) =>
	r.kind === 'coins' ? `+${r.amount} монет` : r.kind === 'gems' ? `+${r.amount} ${r.amount === 1 ? 'гем' : r.amount < 5 ? 'гема' : 'гемов'}` : `+${r.amount} ${r.amount === 1 ? 'кусочек пиццы' : 'кусочка пиццы'}`;

// Тихие ачивки: мелочи «первый раз…». Выдаются в коллекцию без всплывашки (награду всё равно можно забрать).
export const QUIET_KEYS = new Set<string>([
	'hello_world', 'first_mistake', 'reference_open', 'avatar_change', 'mistakes_3',
	'review_ok', 'lesson_clean', 'chest_common', 'medal_bronze_first', 'combo_8',
]);

// Вехи: в первую неделю громко (всплывашкой) только они, и не больше одной за день.
export const NEWBIE_LOUD_KEYS = new Set<string>([
	'first_math', 'first_physics', 'unit_done', 'boss_first', 'lessons_10', 'streak_3', 'streak_7',
	'medal_silver_first', 'medal_gold_first', 'storm_first', 'hw_first', 'invite_first',
	'chest_rare', 'chest_mythic', 'chest_mega', 'build_first',
]);
export const NEWBIE_DAYS = 7;

// «Дальше»: какая ачивка следующая после этой (показывается в тосте как приманка).
const NEXT_AFTER: Record<string, string> = {
	first_math: 'lessons_10', first_physics: 'lessons_10', lessons_10: 'streak_3', streak_3: 'streak_7',
	unit_done: 'medal_gold_first', medal_silver_first: 'medal_gold_first', boss_first: 'medal_gold_first',
	hw_first: 'hw_10', storm_first: 'storm_5', chest_rare: 'chests_10', chest_mythic: 'chests_10', chest_mega: 'chests_10',
};

export type AchievementDTO = { key: string; title: string; desc: string; emoji: string; iconSrc?: string; group: AchievementGroup; next?: { title: string; desc: string } };

export const toDTO = (a: AchievementDef): AchievementDTO => {
	const n = NEXT_AFTER[a.key] ? ACHIEVEMENT_BY_KEY[NEXT_AFTER[a.key]] : undefined;
	return { key: a.key, title: a.title, desc: a.desc, emoji: a.emoji, iconSrc: a.iconSrc, group: a.group, next: n ? { title: n.title, desc: n.desc } : undefined };
};

// События, о которых может сообщить браузер (остальные ачивки выдаются только сервером).
export const CLIENT_EVENT_KEYS = ['first_mistake', 'mistakes_3', 'combo_8', 'review_ok', 'review_first', 'reference_open', 'fridge_sg', 'schrodinger', 'mouse_spy', 'dushnila', 'coin_100'] as const;
export type ClientEventKey = (typeof CLIENT_EVENT_KEYS)[number];
