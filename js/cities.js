(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const gridEl = document.getElementById('cities-grid');
    const searchInput = document.getElementById('cities-search-input');
    const filterButtons = document.querySelectorAll('.cities-filter-btn');
    const statusEl = document.getElementById('cities-status');
    const emptyEl = document.getElementById('cities-empty');

    const CATALOG_CITIES = [
        { region: 'kz', lat: 43.2389, lon: 76.8897, name: { ru: 'Алматы', kk: 'Алматы', en: 'Almaty' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.1694, lon: 71.4491, name: { ru: 'Астана', kk: 'Астана', en: 'Astana' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 42.3417, lon: 69.5901, name: { ru: 'Шымкент', kk: 'Шымкент', en: 'Shymkent' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 42.9000, lon: 71.3667, name: { ru: 'Тараз', kk: 'Тараз', en: 'Taraz' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.8000, lon: 73.1000, name: { ru: 'Караганда', kk: 'Қарағанды', en: 'Karaganda' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.6500, lon: 51.1700, name: { ru: 'Актау', kk: 'Ақтау', en: 'Aktau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 47.1000, lon: 51.9000, name: { ru: 'Атырау', kk: 'Атырау', en: 'Atyrau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.2839, lon: 57.1670, name: { ru: 'Актобе', kk: 'Ақтөбе', en: 'Aktobe' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.6354, lon: 72.8652, name: { ru: 'Абай', kk: 'Абай', en: 'Abay' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.9937, lon: 70.9470, name: { ru: 'Акколь', kk: 'Ақкөл', en: 'Akkol' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.3919, lon: 52.1084, name: { ru: 'Аксай', kk: 'Ақсай', en: 'Aksay' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.0402, lon: 76.9275, name: { ru: 'Аксу', kk: 'Ақсу', en: 'Aksu' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.1832, lon: 76.8992, name: { ru: 'Алатау', kk: 'Алатау', en: 'Alatau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.8986, lon: 57.3279, name: { ru: 'Алга', kk: 'Алға', en: 'Alga' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 48.8321, lon: 84.6072, name: { ru: 'Алтай', kk: 'Алтай', en: 'Altai' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.4780, lon: 78.3846, name: { ru: 'Арал', kk: 'Арал', en: 'Aral' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.2503, lon: 66.9038, name: { ru: 'Аркалык', kk: 'Арқалық', en: 'Arkalyk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 42.4301, lon: 68.8087, name: { ru: 'Арысь', kk: 'Арыс', en: 'Arys' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.8000, lon: 68.3333, name: { ru: 'Атбасар', kk: 'Атбасар', en: 'Atbasar' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 47.9645, lon: 80.4344, name: { ru: 'Аягоз', kk: 'Аягөз', en: 'Ayagoz' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 45.6167, lon: 63.3167, name: { ru: 'Байконур', kk: 'Байқоңыр', en: 'Baikonur' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 46.8420, lon: 74.9810, name: { ru: 'Балхаш', kk: 'Балқаш', en: 'Balkhash' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 54.9060, lon: 70.4416, name: { ru: 'Булаево', kk: 'Булаево', en: 'Bulaevo' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.0972, lon: 66.3187, name: { ru: 'Державинск', kk: 'Державинск', en: 'Derzhavinsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.6236, lon: 73.1026, name: { ru: 'Ерейментау', kk: 'Ерейментау', en: 'Ereymentau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.3552, lon: 77.4524, name: { ru: 'Есик', kk: 'Есік', en: 'Esik' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.9545, lon: 66.4077, name: { ru: 'Есиль', kk: 'Есіл', en: 'Esil' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.3412, lon: 52.8619, name: { ru: 'Жанаозен', kk: 'Жаңаөзен', en: 'Zhanaozen' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.5627, lon: 69.7321, name: { ru: 'Жанатас', kk: 'Жаңатас', en: 'Zhanatas' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 44.1662, lon: 80.0074, name: { ru: 'Жаркент', kk: 'Жаркент', en: 'Zharkent' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 47.7941, lon: 67.7063, name: { ru: 'Жезказган', kk: 'Жезқазған', en: 'Zhezkazgan' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 48.8833, lon: 49.0000, name: { ru: 'Жем', kk: 'Жем', en: 'Zhem' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 47.4666, lon: 84.8714, name: { ru: 'Зайсан', kk: 'Зайсан', en: 'Zaysan' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.5167, lon: 68.5046, name: { ru: 'Кентау', kk: 'Кентау', en: 'Kentau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 53.2841, lon: 69.3936, name: { ru: 'Кокшетау', kk: 'Көкшетау', en: 'Kokshetau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.7562, lon: 78.5419, name: { ru: 'Курчатов', kk: 'Курчатов', en: 'Kurchatov' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 45.7620, lon: 62.1070, name: { ru: 'Казалы', kk: 'Қазалы', en: 'Kazaly' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.4692, lon: 57.4186, name: { ru: 'Кандыагач', kk: 'Қандыағаш', en: 'Kandyagash' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.6467, lon: 75.7175, name: { ru: 'Каражал', kk: 'Қаражал', en: 'Karazhal' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.1796, lon: 70.4592, name: { ru: 'Каратау', kk: 'Қаратау', en: 'Karatau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.1984, lon: 76.6310, name: { ru: 'Каскелен', kk: 'Қаскелең', en: 'Kaskelen' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 53.2144, lon: 63.6246, name: { ru: 'Костанай', kk: 'Қостанай', en: 'Kostanay' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 44.8528, lon: 65.5092, name: { ru: 'Кызылорда', kk: 'Қызылорда', en: 'Kyzylorda' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 42.1815, lon: 69.8858, name: { ru: 'Ленгер', kk: 'Ленгер', en: 'Lenger' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.5449, lon: 62.4989, name: { ru: 'Лисаковск', kk: 'Лисаковск', en: 'Lisakovsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.6329, lon: 70.4191, name: { ru: 'Макинск', kk: 'Макинск', en: 'Makinsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 54.9390, lon: 68.5389, name: { ru: 'Мамлютка', kk: 'Мамлют', en: 'Mamlyut' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.2460, lon: 51.4256, name: { ru: 'Уральск', kk: 'Орал', en: 'Oral' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.2760, lon: 76.9688, name: { ru: 'Павлодар', kk: 'Павлодар', en: 'Pavlodar' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 54.8734, lon: 69.1506, name: { ru: 'Петропавловск', kk: 'Петропавл', en: 'Petropavl' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 46.0311, lon: 73.7025, name: { ru: 'Приозерск', kk: 'Приозерск', en: 'Priozersk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.3452, lon: 83.5156, name: { ru: 'Риддер', kk: 'Риддер', en: 'Ridder' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.9724, lon: 63.1106, name: { ru: 'Рудный', kk: 'Рудный', en: 'Rudny' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.8025, lon: 72.8319, name: { ru: 'Сарань', kk: 'Саран', en: 'Saran' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 45.4132, lon: 79.9171, name: { ru: 'Сарканд', kk: 'Сарқан', en: 'Sarkan' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 41.8333, lon: 69.0167, name: { ru: 'Сарыагаш', kk: 'Сарыағаш', en: 'Saryagash' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 48.0550, lon: 67.5390, name: { ru: 'Сатбаев', kk: 'Сәтбаев', en: 'Satbayev' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.4206, lon: 80.2502, name: { ru: 'Семей', kk: 'Семей', en: 'Semey' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 53.8814, lon: 67.4088, name: { ru: 'Сергеевка', kk: 'Сергеевка', en: 'Sergeyevka' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.6840, lon: 83.2968, name: { ru: 'Серебрянск', kk: 'Серебрянск', en: 'Serebryansk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.3506, lon: 71.8816, name: { ru: 'Степногорск', kk: 'Степногорск', en: 'Stepnogorsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.8349, lon: 70.7886, name: { ru: 'Степняк', kk: 'Степняк', en: 'Stepnyak' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 53.8480, lon: 69.7677, name: { ru: 'Тайынша', kk: 'Тайынша', en: 'Taiynsha' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.3023, lon: 77.2381, name: { ru: 'Талгар', kk: 'Талғар', en: 'Talgar' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 45.0156, lon: 78.3739, name: { ru: 'Талдыкорган', kk: 'Талдықорған', en: 'Taldykorgan' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 44.8614, lon: 78.7729, name: { ru: 'Текели', kk: 'Текелі', en: 'Tekeli' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.1410, lon: 57.1280, name: { ru: 'Темир', kk: 'Темір', en: 'Temir' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.0520, lon: 72.9550, name: { ru: 'Темиртау', kk: 'Теміртау', en: 'Temirtau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 53.2067, lon: 63.7004, name: { ru: 'Тобол', kk: 'Тобыл', en: 'Tobyl' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.2946, lon: 68.2569, name: { ru: 'Туркестан', kk: 'Түркістан', en: 'Turkistan' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 46.1693, lon: 80.9433, name: { ru: 'Ушарал', kk: 'Үшарал', en: 'Usharal' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 45.2526, lon: 77.9828, name: { ru: 'Уштобе', kk: 'Үштөбе', en: 'Ushtobe' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 44.5065, lon: 50.2639, name: { ru: 'Форт-Шевченко', kk: 'Форт-Шевченко', en: 'Fort-Shevchenko' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.2516, lon: 58.4357, name: { ru: 'Хромтау', kk: 'Хромтау', en: 'Khromtau' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 48.0333, lon: 48.9000, name: { ru: 'Шалкар', kk: 'Шалқар', en: 'Shalkar' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.5870, lon: 81.0460, name: { ru: 'Шар', kk: 'Шар', en: 'Shar' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 41.2583, lon: 67.9699, name: { ru: 'Шардара', kk: 'Шардара', en: 'Shardara' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.7071, lon: 72.5932, name: { ru: 'Шахтинск', kk: 'Шахтинск', en: 'Shahtinsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 50.6290, lon: 81.9109, name: { ru: 'Шемонаиха', kk: 'Шемонаиха', en: 'Shemonaiha' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.6051, lon: 73.7622, name: { ru: 'Шу', kk: 'Шу', en: 'Shu' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.9359, lon: 70.1890, name: { ru: 'Щучинск', kk: 'Щучинск', en: 'Shchuchinsk' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.7237, lon: 75.3229, name: { ru: 'Экибастуз', kk: 'Екібастұз', en: 'Ekibastuz' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 48.8298, lon: 58.1504, name: { ru: 'Эмба', kk: 'Ембі', en: 'Embi' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 40.7750, lon: 68.3270, name: { ru: 'Жетысай', kk: 'Жетісай', en: 'Zhetisay' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 52.1900, lon: 61.1980, name: { ru: 'Житикара', kk: 'Жітіқара', en: 'Zhetikara' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.4050, lon: 75.4720, name: { ru: 'Каркаралы', kk: 'Қарқаралы', en: 'Karkaraly' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 43.8667, lon: 77.0625, name: { ru: 'Конаев', kk: 'Қонаев', en: 'Qonaev' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 51.1010, lon: 71.4920, name: { ru: 'Косшы', kk: 'Қосшы', en: 'Qosshy' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 46.9800, lon: 54.0190, name: { ru: 'Кульсары', kk: 'Құлсары', en: 'Kulsary' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },
        { region: 'kz', lat: 49.9710, lon: 82.6050, name: { ru: 'Усть-Каменогорск', kk: 'Өскемен', en: 'Uskemen' }, country: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' } },

        // Европа
        { region: 'europe', lat: 51.5072, lon: -0.1276, name: { ru: 'Лондон', kk: 'Лондон', en: 'London' }, country: { ru: 'Великобритания', kk: 'Ұлыбритания', en: 'United Kingdom' } },
        { region: 'europe', lat: 48.8566, lon: 2.3522, name: { ru: 'Париж', kk: 'Париж', en: 'Paris' }, country: { ru: 'Франция', kk: 'Франция', en: 'France' } },
        { region: 'europe', lat: 52.5200, lon: 13.4050, name: { ru: 'Берлин', kk: 'Берлин', en: 'Berlin' }, country: { ru: 'Германия', kk: 'Германия', en: 'Germany' } },
        { region: 'europe', lat: 41.9028, lon: 12.4964, name: { ru: 'Рим', kk: 'Рим', en: 'Rome' }, country: { ru: 'Италия', kk: 'Италия', en: 'Italy' } },
        { region: 'europe', lat: 55.7558, lon: 37.6173, name: { ru: 'Москва', kk: 'Мәскеу', en: 'Moscow' }, country: { ru: 'Россия', kk: 'Ресей', en: 'Russia' } },
        { region: 'europe', lat: 41.0082, lon: 28.9784, name: { ru: 'Стамбул', kk: 'Ыстамбұл', en: 'Istanbul' }, country: { ru: 'Турция', kk: 'Түркия', en: 'Turkey' } },
        { region: 'europe', lat: 48.2082, lon: 16.3738, name: { ru: 'Вена', kk: 'Вена', en: 'Vienna' }, country: { ru: 'Австрия', kk: 'Аустрия', en: 'Austria' } },
        { region: 'europe', lat: 41.3275, lon: 19.8187, name: { ru: 'Тирана', kk: 'Тирана', en: 'Tirana' }, country: { ru: 'Албания', kk: 'Албания', en: 'Albania' } },
        { region: 'europe', lat: 42.5063, lon: 1.5218, name: { ru: 'Андорра-ла-Велья', kk: 'Андорра-ла-Велья', en: 'Andorra la Vella' }, country: { ru: 'Андорра', kk: 'Андорра', en: 'Andorra' } },
        { region: 'europe', lat: 53.9045, lon: 27.5615, name: { ru: 'Минск', kk: 'Минск', en: 'Minsk' }, country: { ru: 'Беларусь', kk: 'Беларусь', en: 'Belarus' } },
        { region: 'europe', lat: 50.8503, lon: 4.3517, name: { ru: 'Брюссель', kk: 'Брюссель', en: 'Brussels' }, country: { ru: 'Бельгия', kk: 'Бельгия', en: 'Belgium' } },
        { region: 'europe', lat: 42.6977, lon: 23.3219, name: { ru: 'София', kk: 'София', en: 'Sofia' }, country: { ru: 'Болгария', kk: 'Болгария', en: 'Bulgaria' } },
        { region: 'europe', lat: 43.8563, lon: 18.4131, name: { ru: 'Сараево', kk: 'Сараево', en: 'Sarajevo' }, country: { ru: 'Босния и Герцеговина', kk: 'Босния және Герцеговина', en: 'Bosnia and Herzegovina' } },
        { region: 'europe', lat: 41.9029, lon: 12.4534, name: { ru: 'Ватикан', kk: 'Ватикан', en: 'Vatican City' }, country: { ru: 'Ватикан', kk: 'Ватикан', en: 'Vatican City' } },
        { region: 'europe', lat: 47.4979, lon: 19.0402, name: { ru: 'Будапешт', kk: 'Будапешт', en: 'Budapest' }, country: { ru: 'Венгрия', kk: 'Мажарстан', en: 'Hungary' } },
        { region: 'europe', lat: 37.9838, lon: 23.7275, name: { ru: 'Афины', kk: 'Афины', en: 'Athens' }, country: { ru: 'Греция', kk: 'Грекия', en: 'Greece' } },
        { region: 'europe', lat: 55.6761, lon: 12.5683, name: { ru: 'Копенгаген', kk: 'Копенгаген', en: 'Copenhagen' }, country: { ru: 'Дания', kk: 'Дания', en: 'Denmark' } },
        { region: 'europe', lat: 53.3498, lon: -6.2603, name: { ru: 'Дублин', kk: 'Дублин', en: 'Dublin' }, country: { ru: 'Ирландия', kk: 'Ирландия', en: 'Ireland' } },
        { region: 'europe', lat: 64.1466, lon: -21.9426, name: { ru: 'Рейкьявик', kk: 'Рейкьявик', en: 'Reykjavik' }, country: { ru: 'Исландия', kk: 'Исландия', en: 'Iceland' } },
        { region: 'europe', lat: 40.4168, lon: -3.7038, name: { ru: 'Мадрид', kk: 'Мадрид', en: 'Madrid' }, country: { ru: 'Испания', kk: 'Испания', en: 'Spain' } },
        { region: 'europe', lat: 56.9496, lon: 24.1052, name: { ru: 'Рига', kk: 'Рига', en: 'Riga' }, country: { ru: 'Латвия', kk: 'Латвия', en: 'Latvia' } },
        { region: 'europe', lat: 54.6872, lon: 25.2797, name: { ru: 'Вильнюс', kk: 'Вильнюс', en: 'Vilnius' }, country: { ru: 'Литва', kk: 'Литва', en: 'Lithuania' } },
        { region: 'europe', lat: 47.1410, lon: 9.5209, name: { ru: 'Вадуц', kk: 'Вадуц', en: 'Vaduz' }, country: { ru: 'Лихтенштейн', kk: 'Лихтенштейн', en: 'Liechtenstein' } },
        { region: 'europe', lat: 49.6116, lon: 6.1319, name: { ru: 'Люксембург', kk: 'Люксембург', en: 'Luxembourg' }, country: { ru: 'Люксембург', kk: 'Люксембург', en: 'Luxembourg' } },
        { region: 'europe', lat: 35.8989, lon: 14.5146, name: { ru: 'Валлетта', kk: 'Валлетта', en: 'Valletta' }, country: { ru: 'Мальта', kk: 'Мальта', en: 'Malta' } },
        { region: 'europe', lat: 47.0105, lon: 28.8638, name: { ru: 'Кишинёв', kk: 'Кишинев', en: 'Chisinau' }, country: { ru: 'Молдова', kk: 'Молдова', en: 'Moldova' } },
        { region: 'europe', lat: 43.7384, lon: 7.4246, name: { ru: 'Монако', kk: 'Монако', en: 'Monaco' }, country: { ru: 'Монако', kk: 'Монако', en: 'Monaco' } },
        { region: 'europe', lat: 52.3676, lon: 4.9041, name: { ru: 'Амстердам', kk: 'Амстердам', en: 'Amsterdam' }, country: { ru: 'Нидерланды', kk: 'Нидерланд', en: 'Netherlands' } },
        { region: 'europe', lat: 59.9139, lon: 10.7522, name: { ru: 'Осло', kk: 'Осло', en: 'Oslo' }, country: { ru: 'Норвегия', kk: 'Норвегия', en: 'Norway' } },
        { region: 'europe', lat: 52.2297, lon: 21.0122, name: { ru: 'Варшава', kk: 'Варшава', en: 'Warsaw' }, country: { ru: 'Польша', kk: 'Польша', en: 'Poland' } },
        { region: 'europe', lat: 38.7223, lon: -9.1393, name: { ru: 'Лиссабон', kk: 'Лиссабон', en: 'Lisbon' }, country: { ru: 'Португалия', kk: 'Португалия', en: 'Portugal' } },
        { region: 'europe', lat: 44.4268, lon: 26.1025, name: { ru: 'Бухарест', kk: 'Бухарест', en: 'Bucharest' }, country: { ru: 'Румыния', kk: 'Румыния', en: 'Romania' } },
        { region: 'europe', lat: 43.9424, lon: 12.4578, name: { ru: 'Сан-Марино', kk: 'Сан-Марино', en: 'San Marino' }, country: { ru: 'Сан-Марино', kk: 'Сан-Марино', en: 'San Marino' } },
        { region: 'europe', lat: 41.9973, lon: 21.4280, name: { ru: 'Скопье', kk: 'Скопье', en: 'Skopje' }, country: { ru: 'Северная Македония', kk: 'Солтүстік Македония', en: 'North Macedonia' } },
        { region: 'europe', lat: 44.7866, lon: 20.4489, name: { ru: 'Белград', kk: 'Белград', en: 'Belgrade' }, country: { ru: 'Сербия', kk: 'Сербия', en: 'Serbia' } },
        { region: 'europe', lat: 48.1486, lon: 17.1077, name: { ru: 'Братислава', kk: 'Братислава', en: 'Bratislava' }, country: { ru: 'Словакия', kk: 'Словакия', en: 'Slovakia' } },
        { region: 'europe', lat: 46.0569, lon: 14.5058, name: { ru: 'Любляна', kk: 'Любляна', en: 'Ljubljana' }, country: { ru: 'Словения', kk: 'Словения', en: 'Slovenia' } },
        { region: 'europe', lat: 50.4501, lon: 30.5234, name: { ru: 'Киев', kk: 'Киев', en: 'Kyiv' }, country: { ru: 'Украина', kk: 'Украина', en: 'Ukraine' } },
        { region: 'europe', lat: 60.1699, lon: 24.9384, name: { ru: 'Хельсинки', kk: 'Хельсинки', en: 'Helsinki' }, country: { ru: 'Финляндия', kk: 'Финляндия', en: 'Finland' } },
        { region: 'europe', lat: 45.8150, lon: 15.9819, name: { ru: 'Загреб', kk: 'Загреб', en: 'Zagreb' }, country: { ru: 'Хорватия', kk: 'Хорватия', en: 'Croatia' } },
        { region: 'europe', lat: 42.4304, lon: 19.2594, name: { ru: 'Подгорица', kk: 'Подгорица', en: 'Podgorica' }, country: { ru: 'Черногория', kk: 'Черногория', en: 'Montenegro' } },
        { region: 'europe', lat: 50.0755, lon: 14.4378, name: { ru: 'Прага', kk: 'Прага', en: 'Prague' }, country: { ru: 'Чехия', kk: 'Чехия', en: 'Czechia' } },
        { region: 'europe', lat: 46.9480, lon: 7.4474, name: { ru: 'Берн', kk: 'Берн', en: 'Bern' }, country: { ru: 'Швейцария', kk: 'Швейцария', en: 'Switzerland' } },
        { region: 'europe', lat: 59.3293, lon: 18.0686, name: { ru: 'Стокгольм', kk: 'Стокгольм', en: 'Stockholm' }, country: { ru: 'Швеция', kk: 'Швеция', en: 'Sweden' } },
        { region: 'europe', lat: 59.4370, lon: 24.7536, name: { ru: 'Таллин', kk: 'Таллин', en: 'Tallinn' }, country: { ru: 'Эстония', kk: 'Эстония', en: 'Estonia' } },

        // Азия
        { region: 'asia', lat: 35.6762, lon: 139.6503, name: { ru: 'Токио', kk: 'Токио', en: 'Tokyo' }, country: { ru: 'Япония', kk: 'Жапония', en: 'Japan' } },
        { region: 'asia', lat: 37.5665, lon: 126.9780, name: { ru: 'Сеул', kk: 'Сеул', en: 'Seoul' }, country: { ru: 'Южная Корея', kk: 'Оңтүстік Корея', en: 'South Korea' } },
        { region: 'asia', lat: 1.3521, lon: 103.8198, name: { ru: 'Сингапур', kk: 'Сингапур', en: 'Singapore' }, country: { ru: 'Сингапур', kk: 'Сингапур', en: 'Singapore' } },
        { region: 'asia', lat: 41.2995, lon: 69.2401, name: { ru: 'Ташкент', kk: 'Ташкент', en: 'Tashkent' }, country: { ru: 'Узбекистан', kk: 'Өзбекстан', en: 'Uzbekistan' } },
        { region: 'asia', lat: 42.8746, lon: 74.5698, name: { ru: 'Бишкек', kk: 'Бішкек', en: 'Bishkek' }, country: { ru: 'Кыргызстан', kk: 'Қырғызстан', en: 'Kyrgyzstan' } },
        { region: 'asia', lat: 38.5598, lon: 68.7870, name: { ru: 'Душанбе', kk: 'Душанбе', en: 'Dushanbe' }, country: { ru: 'Таджикистан', kk: 'Тәжікстан', en: 'Tajikistan' } },
        { region: 'asia', lat: 37.9601, lon: 58.3261, name: { ru: 'Ашхабад', kk: 'Ашхабад', en: 'Ashgabat' }, country: { ru: 'Туркменистан', kk: 'Түрікменстан', en: 'Turkmenistan' } },
        { region: 'asia', lat: 39.9042, lon: 116.4074, name: { ru: 'Пекин', kk: 'Бейжің', en: 'Beijing' }, country: { ru: 'Китай', kk: 'Қытай', en: 'China' } },
        { region: 'asia', lat: 39.0392, lon: 125.7625, name: { ru: 'Пхеньян', kk: 'Пхеньян', en: 'Pyongyang' }, country: { ru: 'КНДР', kk: 'КХДР', en: 'North Korea' } },
        { region: 'asia', lat: 47.8864, lon: 106.9057, name: { ru: 'Улан-Батор', kk: 'Ұлан-Батыр', en: 'Ulaanbaatar' }, country: { ru: 'Монголия', kk: 'Моңғолия', en: 'Mongolia' } },
        { region: 'asia', lat: 34.5553, lon: 69.2075, name: { ru: 'Кабул', kk: 'Кабул', en: 'Kabul' }, country: { ru: 'Афганистан', kk: 'Ауғанстан', en: 'Afghanistan' } },
        { region: 'asia', lat: 23.8103, lon: 90.4125, name: { ru: 'Дакка', kk: 'Дакка', en: 'Dhaka' }, country: { ru: 'Бангладеш', kk: 'Бангладеш', en: 'Bangladesh' } },
        { region: 'asia', lat: 27.4728, lon: 89.6390, name: { ru: 'Тхимпху', kk: 'Тхимпху', en: 'Thimphu' }, country: { ru: 'Бутан', kk: 'Бутан', en: 'Bhutan' } },
        { region: 'asia', lat: 28.6139, lon: 77.2090, name: { ru: 'Нью-Дели', kk: 'Нью-Дели', en: 'New Delhi' }, country: { ru: 'Индия', kk: 'Үндістан', en: 'India' } },
        { region: 'asia', lat: 4.1755, lon: 73.5093, name: { ru: 'Мале', kk: 'Мале', en: 'Male' }, country: { ru: 'Мальдивы', kk: 'Мальдив аралдары', en: 'Maldives' } },
        { region: 'asia', lat: 27.7172, lon: 85.3240, name: { ru: 'Катманду', kk: 'Катманду', en: 'Kathmandu' }, country: { ru: 'Непал', kk: 'Непал', en: 'Nepal' } },
        { region: 'asia', lat: 33.6844, lon: 73.0479, name: { ru: 'Исламабад', kk: 'Исламабад', en: 'Islamabad' }, country: { ru: 'Пакистан', kk: 'Пәкістан', en: 'Pakistan' } },
        { region: 'asia', lat: 6.9271, lon: 79.8612, name: { ru: 'Коломбо', kk: 'Коломбо', en: 'Colombo' }, country: { ru: 'Шри-Ланка', kk: 'Шри-Ланка', en: 'Sri Lanka' } },
        { region: 'asia', lat: 4.9031, lon: 114.9398, name: { ru: 'Бандар-Сери-Бегаван', kk: 'Бандар-Сері-Бегаван', en: 'Bandar Seri Begawan' }, country: { ru: 'Бруней', kk: 'Бруней', en: 'Brunei' } },
        { region: 'asia', lat: -8.5569, lon: 125.5603, name: { ru: 'Дили', kk: 'Дили', en: 'Dili' }, country: { ru: 'Восточный Тимор', kk: 'Шығыс Тимор', en: 'Timor-Leste' } },
        { region: 'asia', lat: 21.0285, lon: 105.8542, name: { ru: 'Ханой', kk: 'Ханой', en: 'Hanoi' }, country: { ru: 'Вьетнам', kk: 'Вьетнам', en: 'Vietnam' } },
        { region: 'asia', lat: -6.2088, lon: 106.8456, name: { ru: 'Джакарта', kk: 'Джакарта', en: 'Jakarta' }, country: { ru: 'Индонезия', kk: 'Индонезия', en: 'Indonesia' } },
        { region: 'asia', lat: 11.5564, lon: 104.9282, name: { ru: 'Пномпень', kk: 'Пномпень', en: 'Phnom Penh' }, country: { ru: 'Камбоджа', kk: 'Камбоджа', en: 'Cambodia' } },
        { region: 'asia', lat: 17.9757, lon: 102.6331, name: { ru: 'Вьентьян', kk: 'Вьентьян', en: 'Vientiane' }, country: { ru: 'Лаос', kk: 'Лаос', en: 'Laos' } },
        { region: 'asia', lat: 3.1390, lon: 101.6869, name: { ru: 'Куала-Лумпур', kk: 'Куала-Лумпур', en: 'Kuala Lumpur' }, country: { ru: 'Малайзия', kk: 'Малайзия', en: 'Malaysia' } },
        { region: 'asia', lat: 19.7633, lon: 96.0785, name: { ru: 'Нейпьидо', kk: 'Нейпьидо', en: 'Naypyidaw' }, country: { ru: 'Мьянма', kk: 'Мьянма', en: 'Myanmar' } },
        { region: 'asia', lat: 13.7563, lon: 100.5018, name: { ru: 'Бангкок', kk: 'Бангкок', en: 'Bangkok' }, country: { ru: 'Таиланд', kk: 'Таиланд', en: 'Thailand' } },
        { region: 'asia', lat: 14.5995, lon: 120.9842, name: { ru: 'Манила', kk: 'Манила', en: 'Manila' }, country: { ru: 'Филиппины', kk: 'Филиппин', en: 'Philippines' } },
        { region: 'asia', lat: 40.4093, lon: 49.8671, name: { ru: 'Баку', kk: 'Баку', en: 'Baku' }, country: { ru: 'Азербайджан', kk: 'Әзербайжан', en: 'Azerbaijan' } },
        { region: 'asia', lat: 40.1792, lon: 44.4991, name: { ru: 'Ереван', kk: 'Ереван', en: 'Yerevan' }, country: { ru: 'Армения', kk: 'Армения', en: 'Armenia' } },
        { region: 'asia', lat: 41.7151, lon: 44.8271, name: { ru: 'Тбилиси', kk: 'Тбилиси', en: 'Tbilisi' }, country: { ru: 'Грузия', kk: 'Грузия', en: 'Georgia' } },

        // Ближний Восток
        { region: 'mena', lat: 25.2048, lon: 55.2708, name: { ru: 'Дубай', kk: 'Дубай', en: 'Dubai' }, country: { ru: 'ОАЭ', kk: 'БАӘ', en: 'UAE' } },
        { region: 'mena', lat: 25.2854, lon: 51.5310, name: { ru: 'Доха', kk: 'Доха', en: 'Doha' }, country: { ru: 'Катар', kk: 'Катар', en: 'Qatar' } },
        { region: 'mena', lat: 26.2285, lon: 50.5860, name: { ru: 'Манама', kk: 'Манама', en: 'Manama' }, country: { ru: 'Бахрейн', kk: 'Бахрейн', en: 'Bahrain' } },
        { region: 'mena', lat: 30.0444, lon: 31.2357, name: { ru: 'Каир', kk: 'Каир', en: 'Cairo' }, country: { ru: 'Египет', kk: 'Мысыр', en: 'Egypt' } },
        { region: 'mena', lat: 31.7683, lon: 35.2137, name: { ru: 'Иерусалим', kk: 'Иерусалим', en: 'Jerusalem' }, country: { ru: 'Израиль', kk: 'Израиль', en: 'Israel' } },
        { region: 'mena', lat: 31.9454, lon: 35.9284, name: { ru: 'Амман', kk: 'Амман', en: 'Amman' }, country: { ru: 'Иордания', kk: 'Иордания', en: 'Jordan' } },
        { region: 'mena', lat: 33.3152, lon: 44.3661, name: { ru: 'Багдад', kk: 'Бағдад', en: 'Baghdad' }, country: { ru: 'Ирак', kk: 'Ирак', en: 'Iraq' } },
        { region: 'mena', lat: 35.6892, lon: 51.3890, name: { ru: 'Тегеран', kk: 'Тегеран', en: 'Tehran' }, country: { ru: 'Иран', kk: 'Иран', en: 'Iran' } },
        { region: 'mena', lat: 15.3694, lon: 44.1910, name: { ru: 'Сана', kk: 'Сана', en: 'Sanaa' }, country: { ru: 'Йемен', kk: 'Йемен', en: 'Yemen' } },
        { region: 'mena', lat: 35.1856, lon: 33.3823, name: { ru: 'Никосия', kk: 'Никосия', en: 'Nicosia' }, country: { ru: 'Кипр', kk: 'Кипр', en: 'Cyprus' } },
        { region: 'mena', lat: 29.3759, lon: 47.9774, name: { ru: 'Эль-Кувейт', kk: 'Эль-Кувейт', en: 'Kuwait City' }, country: { ru: 'Кувейт', kk: 'Кувейт', en: 'Kuwait' } },
        { region: 'mena', lat: 33.8938, lon: 35.5018, name: { ru: 'Бейрут', kk: 'Бейрут', en: 'Beirut' }, country: { ru: 'Ливан', kk: 'Ливан', en: 'Lebanon' } },
        { region: 'mena', lat: 23.5880, lon: 58.3829, name: { ru: 'Маскат', kk: 'Маскат', en: 'Muscat' }, country: { ru: 'Оман', kk: 'Оман', en: 'Oman' } },
        { region: 'mena', lat: 24.7136, lon: 46.6753, name: { ru: 'Эр-Рияд', kk: 'Эр-Рияд', en: 'Riyadh' }, country: { ru: 'Саудовская Аравия', kk: 'Сауд Арабиясы', en: 'Saudi Arabia' } },
        { region: 'mena', lat: 33.5138, lon: 36.2765, name: { ru: 'Дамаск', kk: 'Дамаск', en: 'Damascus' }, country: { ru: 'Сирия', kk: 'Сирия', en: 'Syria' } },
        { region: 'mena', lat: 39.9334, lon: 32.8597, name: { ru: 'Анкара', kk: 'Анкара', en: 'Ankara' }, country: { ru: 'Турция', kk: 'Түркия', en: 'Turkey' } },

        // Америка
        { region: 'america', lat: 40.7128, lon: -74.0060, name: { ru: 'Нью-Йорк', kk: 'Нью-Йорк', en: 'New York' }, country: { ru: 'США', kk: 'АҚШ', en: 'USA' } },
        { region: 'america', lat: 43.6532, lon: -79.3832, name: { ru: 'Торонто', kk: 'Торонто', en: 'Toronto' }, country: { ru: 'Канада', kk: 'Канада', en: 'Canada' } },
        { region: 'america', lat: 17.1274, lon: -61.8468, name: { ru: 'Сент-Джонс', kk: 'Сент-Джонс', en: "Saint John's" }, country: { ru: 'Антигуа и Барбуда', kk: 'Антигуа және Барбуда', en: 'Antigua and Barbuda' } },
        { region: 'america', lat: 25.0443, lon: -77.3504, name: { ru: 'Нассау', kk: 'Нассау', en: 'Nassau' }, country: { ru: 'Багамские Острова', kk: 'Багам аралдары', en: 'Bahamas' } },
        { region: 'america', lat: 13.0969, lon: -59.6145, name: { ru: 'Бриджтаун', kk: 'Бриджтаун', en: 'Bridgetown' }, country: { ru: 'Барбадос', kk: 'Барбадос', en: 'Barbados' } },
        { region: 'america', lat: 17.2510, lon: -88.7590, name: { ru: 'Бельмопан', kk: 'Бельмопан', en: 'Belmopan' }, country: { ru: 'Белиз', kk: 'Белиз', en: 'Belize' } },
        { region: 'america', lat: 18.5944, lon: -72.3074, name: { ru: 'Порт-о-Пренс', kk: 'Порт-о-Пренс', en: 'Port-au-Prince' }, country: { ru: 'Гаити', kk: 'Гаити', en: 'Haiti' } },
        { region: 'america', lat: 14.6349, lon: -90.5069, name: { ru: 'Гватемала', kk: 'Гватемала', en: 'Guatemala City' }, country: { ru: 'Гватемала', kk: 'Гватемала', en: 'Guatemala' } },
        { region: 'america', lat: 14.0723, lon: -87.1921, name: { ru: 'Тегусигальпа', kk: 'Тегусигальпа', en: 'Tegucigalpa' }, country: { ru: 'Гондурас', kk: 'Гондурас', en: 'Honduras' } },
        { region: 'america', lat: 12.0561, lon: -61.7488, name: { ru: 'Сент-Джорджес', kk: 'Сент-Джорджес', en: "St. George's" }, country: { ru: 'Гренада', kk: 'Гренада', en: 'Grenada' } },
        { region: 'america', lat: 15.3092, lon: -61.3794, name: { ru: 'Розо', kk: 'Розо', en: 'Roseau' }, country: { ru: 'Доминика', kk: 'Доминика', en: 'Dominica' } },
        { region: 'america', lat: 18.4861, lon: -69.9312, name: { ru: 'Санто-Доминго', kk: 'Санто-Доминго', en: 'Santo Domingo' }, country: { ru: 'Доминиканская Республика', kk: 'Доминикан Республикасы', en: 'Dominican Republic' } },
        { region: 'america', lat: 9.9281, lon: -84.0907, name: { ru: 'Сан-Хосе', kk: 'Сан-Хосе', en: 'San Jose' }, country: { ru: 'Коста-Рика', kk: 'Коста-Рика', en: 'Costa Rica' } },
        { region: 'america', lat: 23.1136, lon: -82.3666, name: { ru: 'Гавана', kk: 'Гавана', en: 'Havana' }, country: { ru: 'Куба', kk: 'Куба', en: 'Cuba' } },
        { region: 'america', lat: 19.4326, lon: -99.1332, name: { ru: 'Мехико', kk: 'Мехико', en: 'Mexico City' }, country: { ru: 'Мексика', kk: 'Мексика', en: 'Mexico' } },
        { region: 'america', lat: 12.1150, lon: -86.2362, name: { ru: 'Манагуа', kk: 'Манагуа', en: 'Managua' }, country: { ru: 'Никарагуа', kk: 'Никарагуа', en: 'Nicaragua' } },
        { region: 'america', lat: 8.9824, lon: -79.5199, name: { ru: 'Панама', kk: 'Панама', en: 'Panama City' }, country: { ru: 'Панама', kk: 'Панама', en: 'Panama' } },
        { region: 'america', lat: 13.6929, lon: -89.2182, name: { ru: 'Сан-Сальвадор', kk: 'Сан-Сальвадор', en: 'San Salvador' }, country: { ru: 'Сальвадор', kk: 'Сальвадор', en: 'El Salvador' } },
        { region: 'america', lat: 13.1600, lon: -61.2248, name: { ru: 'Кингстаун', kk: 'Кингстаун', en: 'Kingstown' }, country: { ru: 'Сент-Винсент и Гренадины', kk: 'Сент-Винсент және Гренадиндер', en: 'Saint Vincent and the Grenadines' } },
        { region: 'america', lat: 17.3026, lon: -62.7177, name: { ru: 'Бастер', kk: 'Бастер', en: 'Basseterre' }, country: { ru: 'Сент-Китс и Невис', kk: 'Сент-Китс және Невис', en: 'Saint Kitts and Nevis' } },
        { region: 'america', lat: 14.0101, lon: -60.9875, name: { ru: 'Кастри', kk: 'Кастри', en: 'Castries' }, country: { ru: 'Сент-Люсия', kk: 'Сент-Люсия', en: 'Saint Lucia' } },
        { region: 'america', lat: 10.6549, lon: -61.5019, name: { ru: 'Порт-оф-Спейн', kk: 'Порт-оф-Спейн', en: 'Port of Spain' }, country: { ru: 'Тринидад и Тобаго', kk: 'Тринидад және Тобаго', en: 'Trinidad and Tobago' } },
        { region: 'america', lat: 17.9714, lon: -76.7936, name: { ru: 'Кингстон', kk: 'Кингстон', en: 'Kingston' }, country: { ru: 'Ямайка', kk: 'Ямайка', en: 'Jamaica' } },
        { region: 'america', lat: -34.6037, lon: -58.3816, name: { ru: 'Буэнос-Айрес', kk: 'Буэнос-Айрес', en: 'Buenos Aires' }, country: { ru: 'Аргентина', kk: 'Аргентина', en: 'Argentina' } },
        { region: 'america', lat: -16.5000, lon: -68.1500, name: { ru: 'Ла-Пас', kk: 'Ла-Пас', en: 'La Paz' }, country: { ru: 'Боливия', kk: 'Боливия', en: 'Bolivia' } },
        { region: 'america', lat: -15.7975, lon: -47.8919, name: { ru: 'Бразилиа', kk: 'Бразилиа', en: 'Brasilia' }, country: { ru: 'Бразилия', kk: 'Бразилия', en: 'Brazil' } },
        { region: 'america', lat: 10.4806, lon: -66.9036, name: { ru: 'Каракас', kk: 'Каракас', en: 'Caracas' }, country: { ru: 'Венесуэла', kk: 'Венесуэла', en: 'Venezuela' } },
        { region: 'america', lat: 6.8013, lon: -58.1551, name: { ru: 'Джорджтаун', kk: 'Джорджтаун', en: 'Georgetown' }, country: { ru: 'Гайана', kk: 'Гайана', en: 'Guyana' } },
        { region: 'america', lat: 4.7110, lon: -74.0721, name: { ru: 'Богота', kk: 'Богота', en: 'Bogota' }, country: { ru: 'Колумбия', kk: 'Колумбия', en: 'Colombia' } },
        { region: 'america', lat: -25.2637, lon: -57.5759, name: { ru: 'Асунсьон', kk: 'Асунсьон', en: 'Asuncion' }, country: { ru: 'Парагвай', kk: 'Парагвай', en: 'Paraguay' } },
        { region: 'america', lat: -12.0464, lon: -77.0428, name: { ru: 'Лима', kk: 'Лима', en: 'Lima' }, country: { ru: 'Перу', kk: 'Перу', en: 'Peru' } },
        { region: 'america', lat: 5.8520, lon: -55.2038, name: { ru: 'Парамарибо', kk: 'Парамарибо', en: 'Paramaribo' }, country: { ru: 'Суринам', kk: 'Суринам', en: 'Suriname' } },
        { region: 'america', lat: -34.9011, lon: -56.1645, name: { ru: 'Монтевидео', kk: 'Монтевидео', en: 'Montevideo' }, country: { ru: 'Уругвай', kk: 'Уругвай', en: 'Uruguay' } },
        { region: 'america', lat: -33.4489, lon: -70.6693, name: { ru: 'Сантьяго', kk: 'Сантьяго', en: 'Santiago' }, country: { ru: 'Чили', kk: 'Чили', en: 'Chile' } },
        { region: 'america', lat: -0.1807, lon: -78.4678, name: { ru: 'Кито', kk: 'Кито', en: 'Quito' }, country: { ru: 'Эквадор', kk: 'Эквадор', en: 'Ecuador' } },

        // Африка
        { region: 'africa', lat: 36.7538, lon: 3.0588, name: { ru: 'Алжир', kk: 'Алжир', en: 'Algiers' }, country: { ru: 'Алжир', kk: 'Алжир', en: 'Algeria' } },
        { region: 'africa', lat: -8.8390, lon: 13.2894, name: { ru: 'Луанда', kk: 'Луанда', en: 'Luanda' }, country: { ru: 'Ангола', kk: 'Ангола', en: 'Angola' } },
        { region: 'africa', lat: 6.3654, lon: 2.4183, name: { ru: 'Порто-Ново', kk: 'Порто-Ново', en: 'Porto-Novo' }, country: { ru: 'Бенин', kk: 'Бенин', en: 'Benin' } },
        { region: 'africa', lat: -24.6282, lon: 25.9231, name: { ru: 'Габороне', kk: 'Габороне', en: 'Gaborone' }, country: { ru: 'Ботсвана', kk: 'Ботсвана', en: 'Botswana' } },
        { region: 'africa', lat: 12.3714, lon: -1.5197, name: { ru: 'Уагадугу', kk: 'Уагадугу', en: 'Ouagadougou' }, country: { ru: 'Буркина-Фасо', kk: 'Буркина-Фасо', en: 'Burkina Faso' } },
        { region: 'africa', lat: -3.3614, lon: 29.3599, name: { ru: 'Гитега', kk: 'Гитега', en: 'Gitega' }, country: { ru: 'Бурунди', kk: 'Бурунди', en: 'Burundi' } },
        { region: 'africa', lat: 0.4162, lon: 9.4673, name: { ru: 'Либревиль', kk: 'Либревиль', en: 'Libreville' }, country: { ru: 'Габон', kk: 'Габон', en: 'Gabon' } },
        { region: 'africa', lat: 13.4549, lon: -16.5790, name: { ru: 'Банжул', kk: 'Банжул', en: 'Banjul' }, country: { ru: 'Гамбия', kk: 'Гамбия', en: 'Gambia' } },
        { region: 'africa', lat: 5.6037, lon: -0.1870, name: { ru: 'Аккра', kk: 'Аккра', en: 'Accra' }, country: { ru: 'Гана', kk: 'Гана', en: 'Ghana' } },
        { region: 'africa', lat: 9.6412, lon: -13.5784, name: { ru: 'Конакри', kk: 'Конакри', en: 'Conakry' }, country: { ru: 'Гвинея', kk: 'Гвинея', en: 'Guinea' } },
        { region: 'africa', lat: 11.8817, lon: -15.6178, name: { ru: 'Бисау', kk: 'Бисау', en: 'Bissau' }, country: { ru: 'Гвинея-Бисау', kk: 'Гвинея-Бисау', en: 'Guinea-Bissau' } },
        { region: 'africa', lat: 9.0320, lon: 38.7469, name: { ru: 'Аддис-Абеба', kk: 'Аддис-Абеба', en: 'Addis Ababa' }, country: { ru: 'Эфиопия', kk: 'Эфиопия', en: 'Ethiopia' } },
        { region: 'africa', lat: -1.2921, lon: 36.8219, name: { ru: 'Найроби', kk: 'Найроби', en: 'Nairobi' }, country: { ru: 'Кения', kk: 'Кения', en: 'Kenya' } },
        { region: 'africa', lat: 33.9716, lon: -6.8498, name: { ru: 'Рабат', kk: 'Рабат', en: 'Rabat' }, country: { ru: 'Марокко', kk: 'Марокко', en: 'Morocco' } },
        { region: 'africa', lat: 6.5244, lon: 3.3792, name: { ru: 'Лагос', kk: 'Лагос', en: 'Lagos' }, country: { ru: 'Нигерия', kk: 'Нигерия', en: 'Nigeria' } },
        { region: 'africa', lat: -33.9249, lon: 18.4241, name: { ru: 'Кейптаун', kk: 'Кейптаун', en: 'Cape Town' }, country: { ru: 'ЮАР', kk: 'ОАР', en: 'South Africa' } },
        { region: 'africa', lat: 36.8065, lon: 10.1815, name: { ru: 'Тунис', kk: 'Тунис', en: 'Tunis' }, country: { ru: 'Тунис', kk: 'Тунис', en: 'Tunis' } },

        // Океания
        { region: 'oceania', lat: -35.2809, lon: 149.1300, name: { ru: 'Канберра', kk: 'Канберра', en: 'Canberra' }, country: { ru: 'Австралия', kk: 'Аустралия', en: 'Australia' } },
        { region: 'oceania', lat: -41.2865, lon: 174.7762, name: { ru: 'Веллингтон', kk: 'Веллингтон', en: 'Wellington' }, country: { ru: 'Новая Зеландия', kk: 'Жаңа Зеландия', en: 'New Zealand' } },
        { region: 'oceania', lat: -9.4438, lon: 147.1803, name: { ru: 'Порт-Морсби', kk: 'Порт-Морсби', en: 'Port Moresby' }, country: { ru: 'Папуа — Новая Гвинея', kk: 'Папуа — Жаңа Гвинея', en: 'Papua New Guinea' } },
        { region: 'oceania', lat: -18.1416, lon: 178.4419, name: { ru: 'Сува', kk: 'Сува', en: 'Suva' }, country: { ru: 'Фиджи', kk: 'Фиджи', en: 'Fiji' } },
        { region: 'oceania', lat: -13.8333, lon: -171.7667, name: { ru: 'Апиа', kk: 'Апиа', en: 'Apia' }, country: { ru: 'Самоа', kk: 'Самоа', en: 'Samoa' } },
        { region: 'oceania', lat: -21.1394, lon: -175.2049, name: { ru: 'Нукуалофа', kk: 'Нукуалофа', en: 'Nukuʻalofa' }, country: { ru: 'Тонга', kk: 'Тонга', en: 'Tonga' } },
        { region: 'oceania', lat: -17.7333, lon: 168.3273, name: { ru: 'Порт-Вила', kk: 'Порт-Вила', en: 'Port Vila' }, country: { ru: 'Вануату', kk: 'Вануату', en: 'Vanuatu' } },
        { region: 'oceania', lat: -9.4280, lon: 159.9559, name: { ru: 'Хониара', kk: 'Хониара', en: 'Honiara' }, country: { ru: 'Соломоновы Острова', kk: 'Соломон аралдары', en: 'Solomon Islands' } }
    ];

    const TEXTS = {
        ru: {
            loading: 'Загружаем текущую погоду для каталога...',
            offline: 'Нет подключения к интернету. Показан список городов без живой погоды.',
            error: 'Не удалось загрузить погоду для каталога.',
            forecast: 'Прогноз',
            onMap: 'На карте',
            wind: 'Ветер'
        },
        kk: {
            loading: 'Каталог үшін ағымдағы ауа райы жүктелуде...',
            offline: 'Интернет байланысы жоқ. Қалалар тізімі ауа райынсыз көрсетілді.',
            error: 'Каталог үшін ауа райын жүктеу мүмкін болмады.',
            forecast: 'Болжам',
            onMap: 'Картадан',
            wind: 'Жел'
        },
        en: {
            loading: 'Loading live weather for catalog...',
            offline: 'You are offline. Showing city directory without live weather.',
            error: 'Unable to load live weather for the catalog.',
            forecast: 'Forecast',
            onMap: 'On map',
            wind: 'Wind'
        }
    };

    let activeRegion = 'all';
    let liveWeatherByIndex = [];
    const CATALOG_WEATHER_CACHE_KEY = 'weatherai-catalog-weather-v1';
    const CATALOG_WEATHER_CACHE_TTL = 15 * 60 * 1000;

    function renderSkeletonCatalog() {
        if (!gridEl) return;
        gridEl.replaceChildren();
        for (let i = 0; i < 9; i += 1) {
            const skeleton = document.createElement('div');
            skeleton.className = 'city-card-skeleton';
            skeleton.setAttribute('aria-hidden', 'true');
            gridEl.appendChild(skeleton);
        }
    }

    function showStatus(text, isError = false) {
        if (!statusEl) return;
        statusEl.textContent = text;
        statusEl.classList.toggle('is-error', isError);
        statusEl.classList.toggle('d-none', !text);
    }

    function renderCatalog() {
        if (!gridEl) return;
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const ui = TEXTS[lang] || TEXTS.ru;
        const query = (searchInput?.value || '').trim().toLowerCase();

        gridEl.replaceChildren();
        let visibleCount = 0;

        CATALOG_CITIES.forEach((city, index) => {
            if (activeRegion !== 'all' && city.region !== activeRegion) return;

            const cityName = city.name[lang] || city.name.ru;
            const countryName = city.country[lang] || city.country.ru;
            const searchable = `${city.name.ru} ${city.name.kk} ${city.name.en} ${city.country.ru} ${city.country.kk} ${city.country.en}`.toLowerCase();
            if (query && !searchable.includes(query)) return;

            visibleCount += 1;
            const current = liveWeatherByIndex[index]?.current;

            const card = document.createElement('article');
            card.className = 'city-card';

            const top = document.createElement('div');
            top.className = 'city-card-top';

            const info = document.createElement('div');
            const nameEl = document.createElement('h2');
            nameEl.className = 'city-card-name';
            nameEl.textContent = cityName;
            const countryEl = document.createElement('p');
            countryEl.className = 'city-card-country';
            countryEl.textContent = countryName;
            info.append(nameEl, countryEl);

            const tempBox = document.createElement('div');
            tempBox.className = 'city-card-temp-box';
            if (current) {
                const condition = core.getCondition(current.weather_code, current.is_day, lang);
                const icon = document.createElement('i');
                icon.className = `fa-solid ${condition.icon}`;
                icon.setAttribute('aria-hidden', 'true');
                const tempSpan = document.createElement('span');
                tempSpan.textContent = core.formatTemp(current.temperature_2m);
                tempBox.append(icon, tempSpan);
            } else {
                tempBox.textContent = `—${core.getTempUnitSymbol()}`;
            }

            top.append(info, tempBox);

            const meta = document.createElement('div');
            meta.className = 'city-card-meta';
            const condSpan = document.createElement('span');
            condSpan.className = 'city-card-condition';
            const windSpan = document.createElement('span');
            if (current) {
                condSpan.textContent = core.getCondition(current.weather_code, current.is_day, lang).text;
                windSpan.textContent = `${ui.wind}: ${core.formatWind(current.wind_speed_10m, core.getWindUnit(), lang)}`;
            } else {
                condSpan.textContent = `${city.lat.toFixed(2)}, ${city.lon.toFixed(2)}`;
            }
            meta.append(condSpan, windSpan);

            const actions = document.createElement('div');
            actions.className = 'city-card-actions';

            const forecastLink = document.createElement('a');
            forecastLink.className = 'city-card-link is-primary';
            const forecastParams = new URLSearchParams({
                city: cityName,
                lat: String(city.lat),
                lon: String(city.lon),
                country: countryName
            });
            forecastLink.href = `../index.html?${forecastParams.toString()}`;
            forecastLink.innerHTML = `<i class="fa-solid fa-cloud-sun" aria-hidden="true"></i>`;
            const forecastText = document.createElement('span');
            forecastText.textContent = ui.forecast;
            forecastLink.appendChild(forecastText);

            const mapLink = document.createElement('a');
            mapLink.className = 'city-card-link';
            const mapParams = new URLSearchParams({
                lat: String(city.lat),
                lon: String(city.lon),
                city: `${cityName}, ${countryName}`
            });
            mapLink.href = `map.html?${mapParams.toString()}`;
            mapLink.innerHTML = `<i class="fa-solid fa-map-location-dot" aria-hidden="true"></i>`;
            const mapText = document.createElement('span');
            mapText.textContent = ui.onMap;
            mapLink.appendChild(mapText);

            actions.append(forecastLink, mapLink);
            card.append(top, meta, actions);
            gridEl.appendChild(card);
        });

        emptyEl?.classList.toggle('d-none', visibleCount > 0);
    }

    async function loadCatalogWeather() {
        const lang = core.getCurrentLang();
        const ui = TEXTS[lang] || TEXTS.ru;

        try {
            const cached = JSON.parse(localStorage.getItem(CATALOG_WEATHER_CACHE_KEY) || 'null');
            if (cached && Array.isArray(cached.data) && Date.now() - cached.timestamp < CATALOG_WEATHER_CACHE_TTL) {
                liveWeatherByIndex = cached.data;
                showStatus('');
                renderCatalog();
                return;
            }
        } catch (error) {
            console.warn('Не удалось прочитать кэш каталога городов:', error);
        }

        if (navigator.onLine === false) {
            showStatus(ui.offline, true);
            renderCatalog();
            return;
        }

        showStatus('');
        renderSkeletonCatalog();
        try {
            const params = new URLSearchParams({
                latitude: CATALOG_CITIES.map((c) => c.lat).join(','),
                longitude: CATALOG_CITIES.map((c) => c.lon).join(','),
                current: 'temperature_2m,weather_code,is_day,wind_speed_10m',
                timezone: 'auto'
            });
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
            if (!response.ok) {
                throw new Error(`Batch forecast failed (${response.status})`);
            }
            const data = await response.json();
            liveWeatherByIndex = Array.isArray(data) ? data : [data];
            try {
                localStorage.setItem(CATALOG_WEATHER_CACHE_KEY, JSON.stringify({
                    timestamp: Date.now(),
                    data: liveWeatherByIndex
                }));
            } catch (error) {
                console.warn('Не удалось сохранить кэш каталога городов:', error);
            }
            showStatus('');
        } catch (error) {
            console.error('Ошибка загрузки каталога городов:', error);
            showStatus(navigator.onLine === false ? ui.offline : ui.error, true);
        } finally {
            renderCatalog();
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeRegion = btn.dataset.region || 'all';
            filterButtons.forEach((item) => {
                const isActive = item === btn;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });
            renderCatalog();
        });
    });

    searchInput?.addEventListener('input', renderCatalog);

    window.addEventListener('weatherai:langchange', () => {
        renderCatalog();
    });

    window.addEventListener('weatherai:unitchange', () => {
        renderCatalog();
    });

    renderCatalog();
    loadCatalogWeather();
})();