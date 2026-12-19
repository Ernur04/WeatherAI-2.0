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
        { region: 'europe', lat: 51.5072, lon: -0.1276, name: { ru: 'Лондон', kk: 'Лондон', en: 'London' }, country: { ru: 'Великобритания', kk: 'Ұлыбритания', en: 'United Kingdom' } },
        { region: 'europe', lat: 48.8566, lon: 2.3522, name: { ru: 'Париж', kk: 'Париж', en: 'Paris' }, country: { ru: 'Франция', kk: 'Франция', en: 'France' } },
        { region: 'europe', lat: 52.5200, lon: 13.4050, name: { ru: 'Берлин', kk: 'Берлин', en: 'Berlin' }, country: { ru: 'Германия', kk: 'Германия', en: 'Germany' } },
        { region: 'europe', lat: 41.9028, lon: 12.4964, name: { ru: 'Рим', kk: 'Рим', en: 'Rome' }, country: { ru: 'Италия', kk: 'Италия', en: 'Italy' } },
        { region: 'europe', lat: 55.7558, lon: 37.6173, name: { ru: 'Москва', kk: 'Мәскеу', en: 'Moscow' }, country: { ru: 'Россия', kk: 'Ресей', en: 'Russia' } },
        { region: 'europe', lat: 41.0082, lon: 28.9784, name: { ru: 'Стамбул', kk: 'Ыстамбұл', en: 'Istanbul' }, country: { ru: 'Турция', kk: 'Түркия', en: 'Turkey' } },
        { region: 'asia', lat: 35.6762, lon: 139.6503, name: { ru: 'Токио', kk: 'Токио', en: 'Tokyo' }, country: { ru: 'Япония', kk: 'Жапония', en: 'Japan' } },
        { region: 'asia', lat: 37.5665, lon: 126.9780, name: { ru: 'Сеул', kk: 'Сеул', en: 'Seoul' }, country: { ru: 'Южная Корея', kk: 'Оңтүстік Корея', en: 'South Korea' } },
        { region: 'asia', lat: 1.3521, lon: 103.8198, name: { ru: 'Сингапур', kk: 'Сингапур', en: 'Singapore' }, country: { ru: 'Сингапур', kk: 'Сингапур', en: 'Singapore' } },
        { region: 'asia', lat: 41.2995, lon: 69.2401, name: { ru: 'Ташкент', kk: 'Ташкент', en: 'Tashkent' }, country: { ru: 'Узбекистан', kk: 'Өзбекстан', en: 'Uzbekistan' } },
        { region: 'mena', lat: 25.2048, lon: 55.2708, name: { ru: 'Дубай', kk: 'Дубай', en: 'Dubai' }, country: { ru: 'ОАЭ', kk: 'БАӘ', en: 'UAE' } },
        { region: 'mena', lat: 25.2854, lon: 51.5310, name: { ru: 'Доха', kk: 'Доха', en: 'Doha' }, country: { ru: 'Катар', kk: 'Катар', en: 'Qatar' } },
        { region: 'america', lat: 40.7128, lon: -74.0060, name: { ru: 'Нью-Йорк', kk: 'Нью-Йорк', en: 'New York' }, country: { ru: 'США', kk: 'АҚШ', en: 'USA' } },
        { region: 'america', lat: 43.6532, lon: -79.3832, name: { ru: 'Торонто', kk: 'Торонто', en: 'Toronto' }, country: { ru: 'Канада', kk: 'Канада', en: 'Canada' } }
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
