(() => {
    const TEMP_UNIT_KEY = 'weatherai-unit-temp';
    const WIND_UNIT_KEY = 'weatherai-unit-wind';

    const UI_MESSAGES = {
        ru: {
            empty: 'Введите название города для поиска.',
            loading: 'Загружаем данные о погоде...',
            locating: 'Определяем ваше местоположение...',
            notFound: 'Город не найден. Проверьте название и попробуйте снова.',
            error: 'Не удалось получить данные о погоде. Попробуйте позже.',
            offline: 'Нет подключения к интернету. Проверьте сеть и попробуйте снова.',
            geoUnsupported: 'Ваш браузер не поддерживает геолокацию.',
            geoDenied: 'Доступ к геолокации запрещён. Разрешите доступ или введите город вручную.',
            geoUnavailable: 'Не удалось определить местоположение. Попробуйте ещё раз.',
            myLocation: 'Моё местоположение',
            nowLabel: 'Сейчас',
            todayLabel: 'Сегодня',
            compareEmpty: 'Введите оба города для сравнения.',
            compareLoading: 'Сравниваем погоду в городах...',
            compareNotFound: 'Один из городов не найден. Проверьте названия.',
            compareEqual: 'Сейчас температура в обоих городах одинаковая.',
            compareCityPlaceholder: 'Город...',
            compareWarmer: (warmer, colder, diff, unit) => `В городе ${warmer} сейчас на ${diff}${unit} теплее, чем в городе ${colder}.`,
            feelsLike: 'Ощущается',
            humidity: 'Влажность',
            wind: 'Ветер',
            gusts: 'Порывы ветра',
            precip: 'Осадки',
            pressure: 'Давление',
            uvIndex: 'УФ-индекс',
            visibility: 'Видимость',
            sunrise: 'Восход',
            sunset: 'Закат',
            daylight: 'Световой день',
            aqiTitle: 'Качество воздуха',
            aqiUnavailable: 'Нет данных',
            aqiRequestError: 'Не удалось загрузить качество воздуха',
            shareTitle: 'WeatherAI 2.0 — Прогноз погоды',
            shareDefaultText: 'Актуальный прогноз погоды и AI-анализ в WeatherAI 2.0',
            shareCopied: 'Прогноз и ссылка скопированы в буфер обмена!',
            shareFailed: 'Не удалось скопировать данные для отправки.',
            aiNeedCity: 'Введите город или выберите направление для AI-анализа.',
            aiClothTitle: 'Одежда',
            aiPrecipTitle: 'Осадки и дорога',
            aiComfortTitle: 'Ветер, УФ и воздух',
            aiActivitiesTitle: 'Советы по активностям',
            aiMedicalDisclaimer: 'Это общая погодная рекомендация, а не медицинский совет.',
            aiStatusGood: 'Хорошо',
            aiStatusCaution: 'С оговорками',
            aiStatusBad: 'Не рекомендуется',
            aiBestTime: 'Лучшее время',
            aiActivityRun: 'Бег',
            aiActivityWalk: 'Прогулка',
            aiActivityBike: 'Велосипед',
            aiActivityFishing: 'Рыбалка',
            aiActivityDrive: 'Поездка на машине',
            aiActivityGarden: 'Полив огорода',
            aiActivityWeather: 'Метеозависимость',
            noFavorites: 'Нет избранных городов',
            noHistory: 'История поиска пуста',
            warningWindTitle: 'Сильный ветер',
            warningWindText: 'Ожидаются порывы ветра 35 км/ч и выше. Будьте осторожны.',
            warningStormTitle: 'Грозовая активность',
            warningStormText: 'В ближайшие часы возможны грозы. Ограничьте пребывание на открытых территориях.',
            warningFrostTitle: 'Сильный мороз',
            warningFrostText: 'Температура опускается до -10°C / 14°F и ниже. Наденьте тёплую одежду.',
            notificationsEnable: 'Включить уведомления',
            notificationsDisable: 'Уведомления включены',
            notificationsGranted: 'Уведомления о погоде включены.',
            notificationsDenied: 'Браузер запретил уведомления. Разрешите их в настройках сайта.',
            notificationsUnsupported: 'Уведомления не поддерживаются этим браузером.',
            exportNeedCity: 'Введите город или выберите направление для экспорта данных.',
            exportSuccess: (ext) => `Файл (${ext.toUpperCase()}) успешно скачан!`,
            exportCopied: 'Содержимое экспорта скопировано в буфер обмена!',
            exportSelectAll: 'Выбрать все',
            exportDeselectAll: 'Снять все',
            exportEmptyOptions: 'Выберите хотя бы один раздел для экспорта.',
            windUnit: 'км/ч',
            msUnit: 'м/с',
            pressureUnit: 'гПа',
            mmUnit: 'мм',
            kmUnit: 'км',
            mUnit: 'м',
            hourShort: 'ч',
            minShort: 'мин',
            windDirs: ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'],
            uvLevels: ['Низкий', 'Умеренный', 'Высокий', 'Очень высокий', 'Экстремальный'],
            aqiLevels: ['Хорошее', 'Приемлемое', 'Умеренное', 'Плохое', 'Очень плохое', 'Опасное']
        },
        kk: {
            empty: 'Іздеу үшін қала атауын енгізіңіз.',
            loading: 'Ауа райы деректері жүктелуде...',
            locating: 'Орналасқан жеріңіз анықталуда...',
            notFound: 'Қала табылмады. Атауын тексеріп қайта көріңіз.',
            error: 'Ауа райы деректерін алу мүмкін болмады. Кейінірек қайталаңыз.',
            offline: 'Интернет байланысы жоқ. Желіні тексеріп қайта көріңіз.',
            geoUnsupported: 'Браузеріңіз геолокацияны қолдамайды.',
            geoDenied: 'Геолокацияға рұқсат берілмеді. Рұқсат беріңіз немесе қаланы қолмен енгізіңіз.',
            geoUnavailable: 'Орналасқан жерді анықтау мүмкін болмады. Қайта көріңіз.',
            myLocation: 'Менің орналасқан жерім',
            nowLabel: 'Қазір',
            todayLabel: 'Бүгін',
            compareEmpty: 'Салыстыру үшін екі қаланы да енгізіңіз.',
            compareLoading: 'Қалалардағы ауа райы салыстырылуда...',
            compareNotFound: 'Қалалардың бірі табылмады. Атауларын тексеріңіз.',
            compareEqual: 'Қазір екі қалада да температура бірдей.',
            compareCityPlaceholder: 'Қала...',
            compareWarmer: (warmer, colder, diff, unit) => `${warmer} қаласында ${colder} қаласына қарағанда ${diff}${unit} жылырақ.`,
            feelsLike: 'Сезілуі',
            humidity: 'Ылғалдылық',
            wind: 'Жел',
            gusts: 'Жел екпіні',
            precip: 'Жауын-шашын',
            pressure: 'Қысым',
            uvIndex: 'УК-индекс',
            visibility: 'Көрінуі',
            sunrise: 'Күн шығуы',
            sunset: 'Күн батуы',
            daylight: 'Күндізгі ұзақтық',
            aqiTitle: 'Ауа сапасы',
            aqiUnavailable: 'Деректер жоқ',
            aqiRequestError: 'Ауа сапасы деректерін жүктеу мүмкін болмады',
            shareTitle: 'WeatherAI 2.0 — Ауа райы болжамы',
            shareDefaultText: 'WeatherAI 2.0 сайтындағы өзекті ауа райы болжамы',
            shareCopied: 'Болжам мен сілтеме алмасу буферіне көшірілді!',
            shareFailed: 'Бөлісу деректерін көшіру мүмкін болмады.',
            aiNeedCity: 'AI-талдау үшін қаланы енгізіңіз немесе бағытты таңдаңыз.',
            aiClothTitle: 'Киім кеңесі',
            aiPrecipTitle: 'Жауын-шашын және жол',
            aiComfortTitle: 'Жел, УК және ауа',
            aiActivitiesTitle: 'Белсенділік бойынша кеңестер',
            aiMedicalDisclaimer: 'Бұл жалпы ауа райы кеңесі, медициналық кеңес емес.',
            aiStatusGood: 'Жақсы',
            aiStatusCaution: 'Ескертулермен',
            aiStatusBad: 'Ұсынылмайды',
            aiBestTime: 'Ең қолайлы уақыт',
            aiActivityRun: 'Жүгіру',
            aiActivityWalk: 'Серуен',
            aiActivityBike: 'Велосипед',
            aiActivityFishing: 'Балық аулау',
            aiActivityDrive: 'Көлікпен жүру',
            aiActivityGarden: 'Бағаны суару',
            aiActivityWeather: 'Ауа райына тәуелділік',
            noFavorites: 'Таңдаулы қалалар жоқ',
            noHistory: 'Іздеу тарихы бос',
            warningWindTitle: 'Күшті жел',
            warningWindText: 'Жел екпіні 35 км/сағ және одан жоғары күтіледі. Абай болыңыз.',
            warningStormTitle: 'Найзағай белсенділігі',
            warningStormText: 'Жақын сағаттарда найзағай мүмкін. Ашық жерде болмаңыз.',
            warningFrostTitle: 'Қатты аяз',
            warningFrostText: 'Температура -10°C / 14°F және одан төменге түседі. Жылы киіңіз.',
            notificationsEnable: 'Хабарламаларды қосу',
            notificationsDisable: 'Хабарламалар қосулы',
            notificationsGranted: 'Ауа райы хабарламалары қосылды.',
            notificationsDenied: 'Браузер хабарламаларға тыйым салды. Сайт параметрлерінен рұқсат беріңіз.',
            notificationsUnsupported: 'Бұл браузер хабарламаларды қолдамайды.',
            exportNeedCity: 'Деректерді экспорттау үшін қаланы енгізіңіз немесе бағытты таңдаңыз.',
            exportSuccess: (ext) => `Файл (${ext.toUpperCase()}) сәтті жүктелді!`,
            exportCopied: 'Экспорт деректері алмасу буферіне көшірілді!',
            exportSelectAll: 'Барлығын таңдау',
            exportDeselectAll: 'Барлығын алу',
            exportEmptyOptions: 'Экспорттау үшін кемінде бір бөлімді таңдаңыз.',
            windUnit: 'км/сағ',
            msUnit: 'м/с',
            pressureUnit: 'гПа',
            mmUnit: 'мм',
            kmUnit: 'км',
            mUnit: 'м',
            hourShort: 'сағ',
            minShort: 'мин',
            windDirs: ['С', 'СШ', 'Ш', 'ОШ', 'О', 'ОБ', 'Б', 'СБ'],
            uvLevels: ['Төмен', 'Орташа', 'Жоғары', 'Өте жоғары', 'Төтенше'],
            aqiLevels: ['Жақсы', 'Қолайлы', 'Орташа', 'Нашар', 'Өте нашар', 'Қауіпті']
        },
        en: {
            empty: 'Please enter a city name to search.',
            loading: 'Loading weather data...',
            locating: 'Detecting your location...',
            notFound: 'City not found. Please check the name and try again.',
            error: 'Unable to fetch weather data. Please try again later.',
            offline: 'No internet connection. Please check your network and try again.',
            geoUnsupported: 'Your browser does not support geolocation.',
            geoDenied: 'Location access denied. Allow access or enter your city manually.',
            geoUnavailable: 'Unable to determine your location. Please try again.',
            myLocation: 'My location',
            nowLabel: 'Now',
            todayLabel: 'Today',
            compareEmpty: 'Please enter both cities to compare.',
            compareLoading: 'Comparing weather between cities...',
            compareNotFound: 'One of the cities was not found. Please check the names.',
            compareEqual: 'Both cities currently have the same temperature.',
            compareCityPlaceholder: 'City...',
            compareWarmer: (warmer, colder, diff, unit) => `${warmer} is currently ${diff}${unit} warmer than ${colder}.`,
            feelsLike: 'Feels like',
            humidity: 'Humidity',
            wind: 'Wind',
            gusts: 'Wind gusts',
            precip: 'Precipitation',
            pressure: 'Pressure',
            uvIndex: 'UV index',
            visibility: 'Visibility',
            sunrise: 'Sunrise',
            sunset: 'Sunset',
            daylight: 'Daylight',
            aqiTitle: 'Air quality',
            aqiUnavailable: 'Unavailable',
            aqiRequestError: 'Unable to load air quality data',
            shareTitle: 'WeatherAI 2.0 — Weather Forecast',
            shareDefaultText: 'Live weather forecast and AI insights on WeatherAI 2.0',
            shareCopied: 'Forecast and link copied to clipboard!',
            shareFailed: 'Unable to copy share details.',
            aiNeedCity: 'Enter a city or pick a destination for AI analysis.',
            aiClothTitle: 'What to wear',
            aiPrecipTitle: 'Rain & Travel',
            aiComfortTitle: 'Wind, UV & Air',
            aiActivitiesTitle: 'Activity recommendations',
            aiMedicalDisclaimer: 'This is a general weather recommendation, not medical advice.',
            aiStatusGood: 'Good',
            aiStatusCaution: 'Caution',
            aiStatusBad: 'Not recommended',
            aiBestTime: 'Best time',
            aiActivityRun: 'Running',
            aiActivityWalk: 'Walking',
            aiActivityBike: 'Cycling',
            aiActivityFishing: 'Fishing',
            aiActivityDrive: 'Driving',
            aiActivityGarden: 'Watering the garden',
            aiActivityWeather: 'Weather sensitivity',
            noFavorites: 'No favorite cities',
            noHistory: 'Search history is empty',
            warningWindTitle: 'Strong wind',
            warningWindText: 'Wind gusts of 35 km/h or more are expected. Take care outdoors.',
            warningStormTitle: 'Thunderstorm activity',
            warningStormText: 'Thunderstorms are possible in the next few hours. Avoid open areas.',
            warningFrostTitle: 'Severe frost',
            warningFrostText: 'Temperature is forecast at -10°C / 14°F or below. Dress warmly.',
            notificationsEnable: 'Enable notifications',
            notificationsDisable: 'Notifications enabled',
            notificationsGranted: 'Weather notifications have been enabled.',
            notificationsDenied: 'The browser blocked notifications. Allow them in the site settings.',
            notificationsUnsupported: 'Notifications are not supported by this browser.',
            exportNeedCity: 'Enter a city or pick a destination to export data.',
            exportSuccess: (ext) => `File (${ext.toUpperCase()}) downloaded successfully!`,
            exportCopied: 'Exported content copied to clipboard!',
            exportSelectAll: 'Select all',
            exportDeselectAll: 'Clear all',
            exportEmptyOptions: 'Select at least one section to export.',
            windUnit: 'km/h',
            msUnit: 'm/s',
            pressureUnit: 'hPa',
            mmUnit: 'mm',
            kmUnit: 'km',
            mUnit: 'm',
            hourShort: 'h',
            minShort: 'm',
            windDirs: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
            uvLevels: ['Low', 'Moderate', 'High', 'Very high', 'Extreme'],
            aqiLevels: ['Good', 'Fair', 'Moderate', 'Poor', 'Very poor', 'Hazardous']
        }
    };

    const WMO_CONDITIONS = {
        0: { iconDay: 'fa-sun', iconNight: 'fa-moon', ru: 'Ясно', kk: 'Ашық', en: 'Clear sky' },
        1: { iconDay: 'fa-cloud-sun', iconNight: 'fa-cloud-moon', ru: 'Преимущественно ясно', kk: 'Негізінен ашық', en: 'Mainly clear' },
        2: { iconDay: 'fa-cloud-sun', iconNight: 'fa-cloud-moon', ru: 'Переменная облачность', kk: 'Ауыспалы бұлтты', en: 'Partly cloudy' },
        3: { iconDay: 'fa-cloud', iconNight: 'fa-cloud', ru: 'Пасмурно', kk: 'Бұлтты', en: 'Overcast' },
        45: { iconDay: 'fa-smog', iconNight: 'fa-smog', ru: 'Туман', kk: 'Тұман', en: 'Fog' },
        48: { iconDay: 'fa-smog', iconNight: 'fa-smog', ru: 'Изморозь', kk: 'Қыраулы тұман', en: 'Depositing rime fog' },
        51: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Лёгкая морось', kk: 'Жеңіл сіркіреу', en: 'Light drizzle' },
        53: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Морось', kk: 'Сіркіреу', en: 'Drizzle' },
        55: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Сильная морось', kk: 'Қатты сіркіреу', en: 'Dense drizzle' },
        56: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Слабая ледяная морось', kk: 'Әлсіз мұзды сіркіреу', en: 'Light freezing drizzle' },
        57: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Сильная ледяная морось', kk: 'Қатты мұзды сіркіреу', en: 'Dense freezing drizzle' },
        61: { iconDay: 'fa-cloud-rain', iconNight: 'fa-cloud-rain', ru: 'Небольшой дождь', kk: 'Аздаған жаңбыр', en: 'Slight rain' },
        63: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Дождь', kk: 'Жаңбыр', en: 'Moderate rain' },
        65: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Сильный дождь', kk: 'Нөсер жаңбыр', en: 'Heavy rain' },
        66: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Ледяной дождь', kk: 'Мұзды жаңбыр', en: 'Light freezing rain' },
        67: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Сильный ледяной дождь', kk: 'Қатты мұзды жаңбыр', en: 'Heavy freezing rain' },
        71: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Небольшой снег', kk: 'Аздаған қар', en: 'Slight snow' },
        73: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Снег', kk: 'Қар', en: 'Moderate snow' },
        75: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Сильный снег', kk: 'Қалың қар', en: 'Heavy snow' },
        77: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Снежные зёрна', kk: 'Қар қиыршықтары', en: 'Snow grains' },
        80: { iconDay: 'fa-cloud-sun-rain', iconNight: 'fa-cloud-moon-rain', ru: 'Небольшой ливень', kk: 'Аздаған өткінші жаңбыр', en: 'Slight rain showers' },
        81: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Умеренный ливень', kk: 'Өткінші жаңбыр', en: 'Moderate rain showers' },
        82: { iconDay: 'fa-cloud-showers-heavy', iconNight: 'fa-cloud-showers-heavy', ru: 'Сильный ливень', kk: 'Қатты нөсер', en: 'Violent rain showers' },
        85: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Снегопад', kk: 'Қар жаууы', en: 'Slight snow showers' },
        86: { iconDay: 'fa-snowflake', iconNight: 'fa-snowflake', ru: 'Сильный снегопад', kk: 'Қатты қар жаууы', en: 'Heavy snow showers' },
        95: { iconDay: 'fa-cloud-bolt', iconNight: 'fa-cloud-bolt', ru: 'Гроза', kk: 'Найзағай', en: 'Thunderstorm' },
        96: { iconDay: 'fa-cloud-bolt', iconNight: 'fa-cloud-bolt', ru: 'Гроза с небольшим градом', kk: 'Аздаған бұршақты найзағай', en: 'Thunderstorm with slight hail' },
        99: { iconDay: 'fa-cloud-bolt', iconNight: 'fa-cloud-bolt', ru: 'Гроза с сильным градом', kk: 'Қатты бұршақты найзағай', en: 'Thunderstorm with heavy hail' }
    };

    const RAIN_CODES = new Set([51, 53, 55, 61, 63, 65, 80, 81, 82]);
    const SNOW_ICE_CODES = new Set([56, 57, 66, 67, 71, 73, 75, 77, 85, 86]);
    const STORM_CODES = new Set([95, 96, 99]);
    const FOG_CODES = new Set([45, 48]);

    let statusToastTimer = null;

    function getCurrentLang() {
        const lang = document.documentElement.lang || localStorage.getItem('weatherai-lang') || 'ru';
        return UI_MESSAGES[lang] ? lang : 'ru';
    }

    function getMessages(lang = getCurrentLang()) {
        return UI_MESSAGES[lang] || UI_MESSAGES.ru;
    }

    function getTempUnit() {
        return localStorage.getItem(TEMP_UNIT_KEY) === 'F' ? 'F' : 'C';
    }

    function getWindUnit() {
        return localStorage.getItem(WIND_UNIT_KEY) === 'ms' ? 'ms' : 'kmh';
    }

    function setTempUnit(unit) {
        const normalized = unit === 'F' ? 'F' : 'C';
        localStorage.setItem(TEMP_UNIT_KEY, normalized);
        window.dispatchEvent(new CustomEvent('weatherai:unitchange', {
            detail: { tempUnit: normalized, windUnit: getWindUnit() }
        }));
    }

    function setWindUnit(unit) {
        const normalized = unit === 'ms' ? 'ms' : 'kmh';
        localStorage.setItem(WIND_UNIT_KEY, normalized);
        window.dispatchEvent(new CustomEvent('weatherai:unitchange', {
            detail: { tempUnit: getTempUnit(), windUnit: normalized }
        }));
    }

    function convertTemp(tempC, unit = getTempUnit()) {
        return unit === 'F' ? Math.round((tempC * 9) / 5 + 32) : Math.round(tempC);
    }

    function getTempUnitSymbol(unit = getTempUnit()) {
        return unit === 'F' ? '°F' : '°C';
    }

    function formatTemp(tempC, unit = getTempUnit()) {
        return `${convertTemp(tempC, unit)}${getTempUnitSymbol(unit)}`;
    }

    function convertWind(kmh, unit = getWindUnit()) {
        return unit === 'ms' ? Number((kmh / 3.6).toFixed(1)) : Math.round(kmh);
    }

    function getWindUnitLabel(unit = getWindUnit(), lang = getCurrentLang()) {
        const msg = getMessages(lang);
        return unit === 'ms' ? msg.msUnit : msg.windUnit;
    }

    function formatWind(kmh, unit = getWindUnit(), lang = getCurrentLang()) {
        return `${convertWind(kmh, unit)} ${getWindUnitLabel(unit, lang)}`;
    }

    function getWindDirectionLabel(degrees, lang = getCurrentLang()) {
        if (!Number.isFinite(degrees)) return '';
        const dirs = getMessages(lang).windDirs;
        const idx = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
        return dirs[idx];
    }

    function formatVisibility(meters, lang = getCurrentLang()) {
        if (!Number.isFinite(meters)) return '—';
        const msg = getMessages(lang);
        if (meters >= 1000) {
            return `${(meters / 1000).toFixed(1)} ${msg.kmUnit}`;
        }
        return `${Math.round(meters)} ${msg.mUnit}`;
    }

    function getUvLevelLabel(uv, lang = getCurrentLang()) {
        const levels = getMessages(lang).uvLevels;
        if (uv < 3) return levels[0];
        if (uv < 6) return levels[1];
        if (uv < 8) return levels[2];
        if (uv < 11) return levels[3];
        return levels[4];
    }

    function getAqiInfo(aqi, lang = getCurrentLang()) {
        const levels = getMessages(lang).aqiLevels;
        if (!Number.isFinite(aqi)) return { label: getMessages(lang).aqiUnavailable, className: 'aqi-unknown' };
        if (aqi <= 20) return { label: levels[0], className: 'aqi-good' };
        if (aqi <= 40) return { label: levels[1], className: 'aqi-fair' };
        if (aqi <= 60) return { label: levels[2], className: 'aqi-moderate' };
        if (aqi <= 80) return { label: levels[3], className: 'aqi-poor' };
        if (aqi <= 100) return { label: levels[4], className: 'aqi-very-poor' };
        return { label: levels[5], className: 'aqi-extreme' };
    }

    function formatDaylightDuration(sunriseIso, sunsetIso, lang = getCurrentLang()) {
        if (!sunriseIso || !sunsetIso) return '—';
        const diffMs = new Date(sunsetIso).getTime() - new Date(sunriseIso).getTime();
        if (!Number.isFinite(diffMs) || diffMs <= 0) return '—';
        const totalMinutes = Math.round(diffMs / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        const msg = getMessages(lang);
        return `${hours} ${msg.hourShort} ${minutes} ${msg.minShort}`;
    }

    function getCondition(code, isDay = 1, lang = getCurrentLang()) {
        const item = WMO_CONDITIONS[code] || WMO_CONDITIONS[3];
        return {
            icon: isDay ? item.iconDay : item.iconNight,
            text: item[lang] || item.ru
        };
    }

    function isOffline() {
        return typeof navigator !== 'undefined' && navigator.onLine === false;
    }

    function setStatus(targetBox, message, isError = false, isLoading = false) {
        if (!targetBox) return;
        if (targetBox.id === 'weather-status') {
            window.clearTimeout(statusToastTimer);
        }
        targetBox.replaceChildren();

        if (isLoading) {
            const spinner = document.createElement('i');
            spinner.className = 'fa-solid fa-spinner fa-spin';
            spinner.setAttribute('aria-hidden', 'true');
            targetBox.appendChild(spinner);
        }

        const textNode = document.createElement('span');
        textNode.textContent = message;
        targetBox.appendChild(textNode);

        targetBox.classList.toggle('is-error', isError);
        targetBox.classList.remove('d-none');
    }

    function hideStatus(targetBox) {
        targetBox?.classList.add('d-none');
    }

    function showTemporaryStatus(targetBox, message, isError = false) {
        window.clearTimeout(statusToastTimer);
        setStatus(targetBox, message, isError, false);
        statusToastTimer = window.setTimeout(() => hideStatus(targetBox), 3200);
    }

    function pickBestLocation(results, query) {
        if (!Array.isArray(results) || results.length === 0) return null;
        const normalizedQuery = query.trim().toLowerCase();
        const featureBoost = { PPLC: 35, PPLA: 22, PPLA2: 12, PPLA3: 6 };

        return results
            .slice()
            .sort((a, b) => {
                const score = (loc) => {
                    let s = 0;
                    if ((loc.name || '').trim().toLowerCase() === normalizedQuery) s += 50;
                    s += featureBoost[loc.feature_code] || 0;
                    if (loc.population > 0) s += Math.log10(loc.population + 1) * 6;
                    return s;
                };
                return score(b) - score(a);
            })[0];
    }

    async function fetchWithRetry(url, signal, options = {}) {
        let lastError = null;
        for (let attempt = 0; attempt < 2; attempt += 1) {
            try {
                const response = await fetch(url, { signal, ...options });
                if (response.ok) return response;
                lastError = new Error(`Request failed (${response.status})`);
            } catch (error) {
                if (error?.name === 'AbortError') throw error;
                lastError = error;
            }
            if (attempt === 0) {
                await new Promise((resolve) => window.setTimeout(resolve, 400));
            }
        }
        throw lastError || new Error('Request failed');
    }

    async function fetchAirQuality(latitude, longitude, signal) {
        try {
            const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi,pm2_5,pm10`;
            const response = await fetchWithRetry(url, signal);
            if (!response.ok) {
                return { error: 'request', status: response.status };
            }
            const data = await response.json();
            return data.current
                ? { current: data.current }
                : { error: 'empty' };
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            return { error: 'network' };
        }
    }

    async function fetchForecast(latitude, longitude, signal) {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,surface_pressure,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation,visibility,uv_index&hourly=temperature_2m,apparent_temperature,weather_code,is_day,precipitation_probability,precipitation,pressure_msl,wind_speed_10m,wind_gusts_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=14&past_days=1`;
        const [weatherResponse, airQuality] = await Promise.all([
            fetchWithRetry(weatherUrl, signal),
            fetchAirQuality(latitude, longitude, signal)
        ]);
        if (!weatherResponse.ok) {
            throw new Error(`Forecast request failed (${weatherResponse.status})`);
        }
        const forecast = await weatherResponse.json();
        // past_days=1 добавляет «вчера» в начало daily: убираем, чтобы индекс 0 был «сегодня»
        const todayIndex = forecast.daily?.time?.indexOf(forecast.current?.time?.slice(0, 10)) ?? -1;
        if (todayIndex > 0) {
            Object.keys(forecast.daily).forEach((key) => {
                if (Array.isArray(forecast.daily[key])) forecast.daily[key] = forecast.daily[key].slice(todayIndex);
            });
        }
        return {
            ...forecast,
            airQuality: airQuality?.current ? airQuality.current : (airQuality?.error ? { error: airQuality.error, status: airQuality.status } : null)
        };
    }

    async function fetchCityWeather(city, lang = getCurrentLang(), signal) {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=${lang}&format=json`;
        const geoResponse = await fetchWithRetry(geoUrl, signal);
        if (!geoResponse.ok) {
            throw new Error(`Geocoding failed (${geoResponse.status})`);
        }
        const geoData = await geoResponse.json();
        const location = pickBestLocation(geoData.results, city);
        if (!location) return null;

        const forecast = await fetchForecast(location.latitude, location.longitude, signal);
        return { location, forecast };
    }

    async function fetchCitySuggestions(query, lang = getCurrentLang(), signal) {
        if (!query || query.trim().length < 2) return [];
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=${lang}&format=json`;
        const response = await fetchWithRetry(geoUrl, signal);
        if (!response.ok) throw new Error(`Geocoding failed (${response.status})`);
        const data = await response.json();
        return data.results || [];
    }

    async function reverseGeocode(latitude, longitude, lang = getCurrentLang(), signal) {
        const msg = getMessages(lang);
        try {
            const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${lang}`;
            const response = await fetch(url, { signal });
            if (!response.ok) {
                throw new Error(`Reverse geocode failed (${response.status})`);
            }
            const data = await response.json();
            const cityName = data.city || data.locality || data.principalSubdivision || msg.myLocation;
            return {
                name: cityName,
                admin1: data.principalSubdivision && data.principalSubdivision !== cityName ? data.principalSubdivision : '',
                country: data.countryName || '',
                latitude,
                longitude
            };
        } catch (error) {
            if (error?.name === 'AbortError') throw error;
            return {
                name: msg.myLocation,
                admin1: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`,
                country: '',
                latitude,
                longitude
            };
        }
    }

    async function copyTextToClipboard(value) {
        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(value);
            return;
        }
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!ok) {
            throw new Error('execCommand copy failed');
        }
    }

    window.weatherAICore = Object.freeze({
        RAIN_CODES,
        SNOW_ICE_CODES,
        STORM_CODES,
        FOG_CODES,
        getCurrentLang,
        getMessages,
        getTempUnit,
        setTempUnit,
        getWindUnit,
        setWindUnit,
        convertTemp,
        getTempUnitSymbol,
        formatTemp,
        convertWind,
        getWindUnitLabel,
        formatWind,
        getWindDirectionLabel,
        formatVisibility,
        getUvLevelLabel,
        getAqiInfo,
        formatDaylightDuration,
        getCondition,
        isOffline,
        setStatus,
        hideStatus,
        showTemporaryStatus,
        pickBestLocation,
        fetchForecast,
        fetchCityWeather,
        fetchCitySuggestions,
        reverseGeocode,
        copyTextToClipboard
    });
})();
