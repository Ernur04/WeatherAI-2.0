(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const searchForm = document.getElementById('weather-search');
    const cityInput = document.getElementById('city-input');
    const aiBtn = document.getElementById('btn-ai');
    const locationBtn = document.getElementById('btn-location');
    const shareBtn = document.getElementById('btn-share');
    const downloadBtn = document.getElementById('btn-download');
    const statusBox = document.getElementById('weather-status');
    const resultSection = document.getElementById('weather-result');
    const weatherSkeleton = document.getElementById('weather-skeleton');
    const weatherCard = resultSection?.querySelector('.weather-card');

    const cityEl = document.getElementById('weather-city');
    const metaEl = document.getElementById('weather-meta');
    const iconEl = document.getElementById('weather-icon');
    const tempEl = document.getElementById('weather-temp');
    const descEl = document.getElementById('weather-desc');
    const apparentEl = document.getElementById('weather-apparent');
    const humidityEl = document.getElementById('weather-humidity');
    const windEl = document.getElementById('weather-wind');
    const gustsEl = document.getElementById('weather-gusts');
    const precipEl = document.getElementById('weather-precip');
    const pressureEl = document.getElementById('weather-pressure');
    const uvEl = document.getElementById('weather-uv');
    const visibilityEl = document.getElementById('weather-visibility');
    const cloudsEl = document.getElementById('weather-clouds');
    const sunriseEl = document.getElementById('weather-sunrise');
    const sunsetEl = document.getElementById('weather-sunset');
    const daylightEl = document.getElementById('weather-daylight');
    const aqiBadgeEl = document.getElementById('weather-aqi-badge');
    const aqiDetailsEl = document.getElementById('weather-aqi-details');
    const warningsEl = document.getElementById('weather-warnings');
    const notificationsBtn = document.getElementById('btn-notifications');
    const temperatureChart = document.getElementById('temperature-chart');
    const hourlyGrid = document.getElementById('hourly-grid');
    const forecastGrid = document.getElementById('forecast-grid');
    const favoriteBtn = document.getElementById('btn-favorite');
    const historyBtn = document.getElementById('btn-history');
    const historyPanel = document.getElementById('city-history-panel');
    const historyClearBtn = document.getElementById('history-clear');
    const favoriteList = document.getElementById('favorite-city-list');
    const historyList = document.getElementById('history-city-list');
    const suggestionsBox = document.getElementById('city-suggestions');

    const tempUnitButtons = document.querySelectorAll('[data-temp-unit]');
    const windUnitButtons = document.querySelectorAll('[data-wind-unit]');
    const forecastDaysButtons = document.querySelectorAll('[data-forecast-days]');
    const tipButtons = document.querySelectorAll('.tip-btn');

    let lastWeatherState = null;
    let activeController = null;
    let activeRequestId = 0;
    let selectedForecastDays = 7;
    let suggestionController = null;
    let suggestionRequestId = 0;

    const FAVORITES_KEY = 'weatherai-favorite-cities';
    const HISTORY_KEY = 'weatherai-search-history';
    const HISTORY_COORDINATES_KEY = 'weatherai-search-history-coordinates';
    const NOTIFICATIONS_ENABLED_KEY = 'weatherai-notifications-enabled';
    const NOTIFICATION_DEDUPE_KEY = 'weatherai-notification-dedupe';
    let lastHistorySignature = '';

    const COUNTRY_NAMES = {
        'Казахстан': { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' },
        'Россия': { ru: 'Россия', kk: 'Ресей', en: 'Russia' },
        'ОАЭ': { ru: 'ОАЭ', kk: 'Біріккен Араб Әмірліктері', en: 'United Arab Emirates' },
        'Великобритания': { ru: 'Великобритания', kk: 'Ұлыбритания', en: 'United Kingdom' },
        'Япония': { ru: 'Япония', kk: 'Жапония', en: 'Japan' },
        'Франция': { ru: 'Франция', kk: 'Франция', en: 'France' },
        'США': { ru: 'США', kk: 'АҚШ', en: 'United States' },
        'Турция': { ru: 'Турция', kk: 'Түркия', en: 'Turkiye' }
    };

    const CITY_ALIASES = {
        'москва': 'Москва',
        'moscow': 'Москва',
        'мәскеу': 'Москва',
        'london': 'London',
        'лондон': 'London',
        'алматы': 'Алматы',
        'almaty': 'Алматы',
        'астана': 'Астана',
        'astana': 'Астана',
        'nursultan': 'Астана',
        'тараз': 'Тараз',
        'taraz': 'Тараз',
        'шымкент': 'Шымкент',
        'shymkent': 'Шымкент',
        'қазақстан': 'Казахстан',
        'kazakhstan': 'Казахстан',
        'россия': 'Россия',
        'russia': 'Россия',
        'ресей': 'Россия'
    };

    function notificationsEnabled() {
        return localStorage.getItem(NOTIFICATIONS_ENABLED_KEY) === 'true';
    }

    function syncNotificationsButton() {
        if (!notificationsBtn) return;
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const enabled = notificationsEnabled() && typeof Notification !== 'undefined' && Notification.permission === 'granted';
        notificationsBtn.classList.toggle('active', enabled);
        notificationsBtn.setAttribute('aria-pressed', String(enabled));
        notificationsBtn.querySelector('span')?.replaceChildren(document.createTextNode(enabled ? msg.notificationsDisable : msg.notificationsEnable));
    }

    async function showWeatherNotification(warnings) {
        if (!notificationsEnabled() || typeof Notification === 'undefined' || Notification.permission !== 'granted' || !warnings.length) return;
        const city = getCurrentCityName();
        const today = new Date().toISOString().slice(0, 10);
        const types = warnings.map((warning) => warning.type).sort().join(',');
        const dedupeId = `${today}:${city}:${types}`;

        let sentIds = [];
        try {
            sentIds = JSON.parse(localStorage.getItem(NOTIFICATION_DEDUPE_KEY) || '[]');
            if (!Array.isArray(sentIds)) sentIds = [];
        } catch {
            sentIds = [];
        }
        if (sentIds.includes(dedupeId)) return;

        const title = warnings.map((warning) => warning.title).join(' · ');
        const body = warnings.map((warning) => warning.text).join(' ');
        const options = {
            body,
            icon: 'img/icon-192.png',
            badge: 'img/icon-192.png',
            tag: `weatherai-warning-${today}`,
            renotify: true,
            data: { url: './index.html' }
        };

        try {
            const registration = await navigator.serviceWorker?.ready;
            if (registration) {
                await registration.showNotification(title, options);
            } else {
                new Notification(title, options);
            }
            sentIds = [...sentIds.filter((id) => !id.startsWith(`${today}:`)), dedupeId].slice(-20);
            localStorage.setItem(NOTIFICATION_DEDUPE_KEY, JSON.stringify(sentIds));
        } catch (error) {
            console.warn('Не удалось показать уведомление о погоде:', error);
        }
    }

    function readCityStorage(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function saveCityStorage(key, values) {
        localStorage.setItem(key, JSON.stringify(values.slice(0, 8)));
    }

    function getCurrentCityName() {
        return lastWeatherState?.location?.name || cityInput?.value.trim() || '';
    }

    function addToHistory(locationName, latitude = null, longitude = null) {
        if (!locationName) return;
        const normalizedKey = locationName.trim().toLocaleLowerCase();
        const canonicalName = CITY_ALIASES[normalizedKey] || locationName;
        let coordinateMap = {};
        try {
            coordinateMap = JSON.parse(localStorage.getItem(HISTORY_COORDINATES_KEY) || '{}');
            if (!coordinateMap || Array.isArray(coordinateMap)) coordinateMap = {};
        } catch {
            coordinateMap = {};
        }
        const coordinateKey = Number.isFinite(latitude) && Number.isFinite(longitude)
            ? `${latitude.toFixed(3)},${longitude.toFixed(3)}`
            : '';
        const duplicateNames = new Set();
        if (coordinateKey) {
            Object.keys(coordinateMap).forEach((name) => {
                if (coordinateMap[name] === coordinateKey) {
                    duplicateNames.add(name);
                    delete coordinateMap[name];
                }
            });
            coordinateMap[canonicalName] = coordinateKey;
            localStorage.setItem(HISTORY_COORDINATES_KEY, JSON.stringify(coordinateMap));
        }
        const history = readCityStorage(HISTORY_KEY).filter((name) => {
            const nameKey = name.trim().toLocaleLowerCase();
            const nameCanonical = CITY_ALIASES[nameKey] || name;
            return nameCanonical !== canonicalName
                && (!coordinateKey || !duplicateNames.has(name));
        });
        saveCityStorage(HISTORY_KEY, [canonicalName, ...history]);
    }

    function getNextHourlyCodes(forecast) {
        const times = forecast.hourly?.time;
        const codes = forecast.hourly?.weather_code;
        if (!Array.isArray(times) || !Array.isArray(codes) || !forecast.current?.time) return [];
        const currentTime = forecast.current.time;
        let start = times.findIndex((time) => time >= currentTime);
        if (start < 0) start = times.findIndex((time) => time.startsWith(currentTime.slice(0, 13)));
        if (start < 0) start = 0;
        return codes.slice(start, start + 12);
    }

    function getLocalizedCountry(countryName) {
        if (!countryName) return '';
        const lang = core.getCurrentLang();
        let canonicalCountry = COUNTRY_NAMES[countryName] ? countryName : '';
        if (!canonicalCountry) {
            canonicalCountry = Object.keys(COUNTRY_NAMES).find((ruName) =>
                Object.values(COUNTRY_NAMES[ruName]).includes(countryName)
            ) || countryName;
        }
        return COUNTRY_NAMES[canonicalCountry]?.[lang] || countryName;
    }

    function getDynamicWindWarningText(msg) {
        const threshold = core.formatWind(35, core.getWindUnit(), core.getCurrentLang());
        return msg.warningWindText.replace(/35\s*(?:км\/ч|km\/h|км\/сағ)/i, threshold);
    }

    function renderCityCollections() {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const favorites = readCityStorage(FAVORITES_KEY);
        const history = readCityStorage(HISTORY_KEY);

        favoriteList?.replaceChildren();
        historyList?.replaceChildren();

        const addChip = (name, removable, container) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'city-chip';
            const star = document.createElement('i');
            star.className = removable ? 'fa-solid fa-star' : 'fa-solid fa-clock';
            const text = document.createElement('span');
            text.textContent = name;
            chip.append(star, text);
            chip.addEventListener('click', () => {
                if (cityInput) cityInput.value = name;
                searchWeatherByCity(name);
                historyPanel?.classList.add('d-none');
            });
            container?.appendChild(chip);
        };

        favorites.forEach((name) => addChip(name, true, favoriteList));
        history.forEach((name) => addChip(name, false, historyList));

        if (favoriteBtn) {
            const currentName = getCurrentCityName();
            favoriteBtn.classList.toggle('active', favorites.includes(currentName));
            favoriteBtn.setAttribute('aria-pressed', String(favorites.includes(currentName)));
        }

        if (favoriteList && !favorites.length) {
            const empty = document.createElement('span');
            empty.className = 'city-chip-empty';
            empty.textContent = msg.noFavorites;
            favoriteList.appendChild(empty);
        }
        if (historyList && !history.length) {
            const empty = document.createElement('span');
            empty.className = 'city-chip-empty';
            empty.textContent = msg.noHistory;
            historyList.appendChild(empty);
        }
    }

    async function showSuggestions(query) {
        if (!suggestionsBox) return;
        if (!query || query.length < 2) {
            suggestionsBox.replaceChildren();
            suggestionsBox.classList.add('d-none');
            return;
        }
        if (suggestionController) suggestionController.abort();
        suggestionController = new AbortController();
        const requestId = ++suggestionRequestId;
        try {
            const results = await core.fetchCitySuggestions(query, core.getCurrentLang(), suggestionController.signal);
            if (requestId !== suggestionRequestId) return;
            suggestionsBox.replaceChildren();
            if (!results.length) {
                suggestionsBox.classList.add('d-none');
                return;
            }
            results.slice(0, 5).forEach((item) => {
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'city-suggestion';
                option.setAttribute('role', 'option');
                option.setAttribute('aria-selected', 'false');
                const name = document.createElement('strong');
                name.textContent = item.name;
                const meta = document.createElement('span');
                meta.textContent = [item.admin1, item.country].filter((v, i, arr) => v && arr.indexOf(v) === i).join(', ');
                option.append(name, meta);
                option.addEventListener('click', () => {
                    if (cityInput) cityInput.value = item.name;
                    suggestionsBox.classList.add('d-none');
                    searchWeatherByCoords(item.latitude, item.longitude, {
                        name: item.name,
                        admin1: item.admin1 || '',
                        country: item.country || '',
                        latitude: item.latitude,
                        longitude: item.longitude
                    });
                });
                option.addEventListener('keydown', (event) => {
                    const options = Array.from(suggestionsBox.querySelectorAll('.city-suggestion'));
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        const current = options.indexOf(option);
                        const step = event.key === 'ArrowDown' ? 1 : -1;
                        const next = (current + step + options.length) % options.length;
                        options.forEach((itemOption, index) => itemOption.setAttribute('aria-selected', String(index === next)));
                        options[next].focus();
                    } else if (event.key === 'Enter') {
                        event.preventDefault();
                        option.click();
                    } else if (event.key === 'Escape') {
                        suggestionsBox.classList.add('d-none');
                        cityInput?.focus();
                    }
                });
                suggestionsBox.appendChild(option);
            });
            suggestionsBox.classList.remove('d-none');
        } catch (error) {
            if (error?.name !== 'AbortError') suggestionsBox.classList.add('d-none');
        }
    }

    function formatDayName(isoDate, index) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const localeMap = { ru: 'ru-RU', kk: 'kk-KZ', en: 'en-US' };
        if (index === 0) return msg.todayLabel;
        const date = new Date(`${isoDate}T00:00:00`);
        return date.toLocaleDateString(localeMap[lang] || 'ru-RU', { weekday: 'short' });
    }

    function renderTemperatureChart(forecast) {
        if (!temperatureChart || !forecast?.daily?.time) return;
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const tempUnit = core.getTempUnit();
        const count = Math.min(selectedForecastDays, forecast.daily.time.length);
        const maxTemps = forecast.daily.temperature_2m_max.slice(0, count).map((v) => core.convertTemp(v, tempUnit));
        const minTemps = forecast.daily.temperature_2m_min.slice(0, count).map((v) => core.convertTemp(v, tempUnit));
        const allTemps = [...maxTemps, ...minTemps];
        const min = Math.min(...allTemps);
        const max = Math.max(...allTemps);
        const range = Math.max(max - min, 1);
        const left = 44;
        const top = 18;
        const width = 638;
        const height = 155;
        const x = (i) => left + (count === 1 ? width / 2 : i * width / (count - 1));
        const y = (value) => top + (max - value) * height / range;
        const points = (values) => values.map((value, i) => `${x(i)},${y(value)}`).join(' ');

        temperatureChart.replaceChildren();
        const ns = 'http://www.w3.org/2000/svg';
        const line = (values, className) => {
            const polyline = document.createElementNS(ns, 'polyline');
            polyline.setAttribute('points', points(values));
            polyline.setAttribute('fill', 'none');
            polyline.setAttribute('class', className);
            temperatureChart.appendChild(polyline);
        };
        line(maxTemps, 'chart-line chart-line-max');
        line(minTemps, 'chart-line chart-line-min');

        for (let i = 0; i < count; i += 1) {
            [ [maxTemps[i], 'chart-dot chart-dot-max'], [minTemps[i], 'chart-dot chart-dot-min'] ].forEach(([value, className]) => {
                const dot = document.createElementNS(ns, 'circle');
                dot.setAttribute('cx', x(i));
                dot.setAttribute('cy', y(value));
                dot.setAttribute('r', '4');
                dot.setAttribute('class', className);
                temperatureChart.appendChild(dot);
            });
            const label = document.createElementNS(ns, 'text');
            label.setAttribute('x', x(i));
            label.setAttribute('y', '198');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('class', 'chart-label');
            label.textContent = i === 0 ? msg.todayLabel : formatDayName(forecast.daily.time[i], i);
            temperatureChart.appendChild(label);
        }
    }

    function renderWeatherWarnings(forecast) {
        if (!warningsEl) return;
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const warnings = [];
        const current = forecast.current;
        const gust = current.wind_gusts_10m;
        const temp = current.temperature_2m;
        const nextCodes = getNextHourlyCodes(forecast);

        if (Number.isFinite(gust) && gust >= 35) {
            warnings.push({ type: 'wind', icon: 'fa-wind', title: msg.warningWindTitle, text: getDynamicWindWarningText(msg) });
        }
        if (nextCodes.some((code) => core.STORM_CODES.has(code))) {
            warnings.push({ type: 'storm', icon: 'fa-cloud-bolt', title: msg.warningStormTitle, text: msg.warningStormText });
        }
        if (Number.isFinite(temp) && temp <= -10) {
            const frostText = msg.warningFrostText.replace(/-10°C(?: \/ 14°F)?/, core.formatTemp(-10));
            warnings.push({ type: 'frost', icon: 'fa-snowflake', title: msg.warningFrostTitle, text: frostText });
        }

        warningsEl.replaceChildren();
        if (!warnings.length) {
            warningsEl.classList.add('d-none');
            return;
        }
        warnings.forEach((warning) => {
            const item = document.createElement('div');
            item.className = `weather-warning weather-warning-${warning.type}`;
            const icon = document.createElement('i');
            icon.className = `fa-solid ${warning.icon}`;
            icon.setAttribute('aria-hidden', 'true');
            const textWrap = document.createElement('div');
            const title = document.createElement('strong');
            title.textContent = warning.title;
            const text = document.createElement('span');
            text.textContent = warning.text;
            textWrap.append(title, text);
            item.append(icon, textWrap);
            warningsEl.appendChild(item);
        });
        warningsEl.classList.remove('d-none');
        showWeatherNotification(warnings);
    }

    function setResultLoading(isLoading) {
        resultSection?.classList.toggle('is-loading', isLoading);
        resultSection?.classList.toggle('d-none', !isLoading && !lastWeatherState);
        weatherSkeleton?.classList.toggle('d-none', !isLoading);
        weatherCard?.classList.toggle('d-none', isLoading);
    }

    function syncUnitButtons() {
        const tempUnit = core.getTempUnit();
        const windUnit = core.getWindUnit();

        tempUnitButtons.forEach((btn) => {
            const isActive = btn.dataset.tempUnit === tempUnit;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });

        windUnitButtons.forEach((btn) => {
            const isActive = btn.dataset.windUnit === windUnit;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });

        forecastDaysButtons.forEach((btn) => {
            const isActive = Number(btn.dataset.forecastDays) === selectedForecastDays;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    }

    function renderWeather(state) {
        if (!state || !resultSection) return;
        lastWeatherState = state;

        if (state.location?.i18nKey) {
            state.location.country = getLocalizedCountry(state.location.country);
        } else if (state.location?.country) {
            state.location.country = getLocalizedCountry(state.location.country);
        }

        const historySignature = Number.isFinite(state.location?.latitude) && Number.isFinite(state.location?.longitude)
            ? `${state.location.latitude.toFixed(3)},${state.location.longitude.toFixed(3)}`
            : state.location?.name || '';
        if (historySignature && historySignature !== lastHistorySignature) {
            addToHistory(state.location.name, state.location.latitude, state.location.longitude);
            lastHistorySignature = historySignature;
        }
        renderCityCollections();

        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const tempUnit = core.getTempUnit();
        const windUnit = core.getWindUnit();
        const { location, forecast } = state;

        if (location.i18nKey) {
            const localizedName = document.querySelector(`[data-i18n="${location.i18nKey}"]`)?.textContent.trim();
            if (localizedName) location.name = localizedName;
        }

        const current = forecast.current;
        const condition = core.getCondition(current.weather_code, current.is_day, lang);

        cityEl.textContent = location.country ? `${location.name}, ${location.country}` : location.name;
        metaEl.textContent = `${location.admin1 ? `${location.admin1} · ` : ''}${new Date(current.time).toLocaleDateString(lang === 'kk' ? 'kk-KZ' : lang === 'en' ? 'en-US' : 'ru-RU', {
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit'
        })}`;

        iconEl.className = `fa-solid ${condition.icon} weather-main-icon`;
        tempEl.textContent = core.formatTemp(current.temperature_2m, tempUnit);
        descEl.textContent = condition.text;
        apparentEl.textContent = core.formatTemp(current.apparent_temperature, tempUnit);

        humidityEl.textContent = `${current.relative_humidity_2m}%`;
        const windDir = core.getWindDirectionLabel(current.wind_direction_10m, lang);
        windEl.textContent = windDir
            ? `${core.formatWind(current.wind_speed_10m, windUnit, lang)} · ${windDir}`
            : core.formatWind(current.wind_speed_10m, windUnit, lang);

        if (gustsEl) {
            gustsEl.textContent = Number.isFinite(current.wind_gusts_10m)
                ? core.formatWind(current.wind_gusts_10m, windUnit, lang)
                : '—';
        }

        if (precipEl) {
            const precipMm = Number.isFinite(current.precipitation) ? `${current.precipitation.toFixed(1)} ${msg.mmUnit}` : `0.0 ${msg.mmUnit}`;
            const maxProb = forecast.daily?.precipitation_probability_max?.[0];
            precipEl.textContent = Number.isFinite(maxProb) ? `${precipMm} · ${maxProb}%` : precipMm;
        }

        pressureEl.textContent = `${Math.round(current.surface_pressure)} ${msg.pressureUnit}`;
        if (uvEl) {
            const uvVal = Number.isFinite(current.uv_index) ? current.uv_index.toFixed(1) : '—';
            uvEl.textContent = Number.isFinite(current.uv_index)
                ? `${uvVal} (${core.getUvLevelLabel(current.uv_index, lang)})`
                : '—';
        }
        if (visibilityEl) {
            visibilityEl.textContent = core.formatVisibility(current.visibility, lang);
        }
        cloudsEl.textContent = `${current.cloud_cover}%`;

        // Восход, закат и световой день
        const todaySunrise = forecast.daily?.sunrise?.[0];
        const todaySunset = forecast.daily?.sunset?.[0];
        if (sunriseEl) sunriseEl.textContent = todaySunrise ? todaySunrise.slice(11, 16) : '—';
        if (sunsetEl) sunsetEl.textContent = todaySunset ? todaySunset.slice(11, 16) : '—';
        if (daylightEl) daylightEl.textContent = core.formatDaylightDuration(todaySunrise, todaySunset, lang);

        // Качество воздуха (AQI)
        const aqi = forecast.airQuality;
        if (aqiBadgeEl && aqiDetailsEl) {
            if (aqi && Number.isFinite(aqi.european_aqi)) {
                const aqiInfo = core.getAqiInfo(aqi.european_aqi, lang);
                aqiBadgeEl.className = `aqi-badge ${aqiInfo.className}`;
                aqiBadgeEl.textContent = `${Math.round(aqi.european_aqi)} · ${aqiInfo.label}`;
                const pm25 = Number.isFinite(aqi.pm2_5) ? `PM2.5: ${aqi.pm2_5.toFixed(1)} µg/m³` : '';
                const pm10 = Number.isFinite(aqi.pm10) ? `PM10: ${aqi.pm10.toFixed(1)} µg/m³` : '';
                aqiDetailsEl.textContent = [pm25, pm10].filter(Boolean).join(' · ') || '—';
            } else {
                aqiBadgeEl.className = 'aqi-badge aqi-unknown';
                aqiBadgeEl.textContent = aqi?.error ? msg.aqiRequestError : msg.aqiUnavailable;
                const reason = aqi?.status ? `HTTP ${aqi.status}` : '';
                aqiDetailsEl.textContent = reason || (aqi?.error === 'network' ? 'Network error' : '—');
            }
        }

        renderWeatherWarnings(forecast);
        renderTemperatureChart(forecast);

        // Почасовой прогноз на 24 часа
        if (hourlyGrid && forecast.hourly?.time) {
            hourlyGrid.replaceChildren();
            const hourly = forecast.hourly;
            const currentHourPrefix = current.time.slice(0, 13);
            const startIndex = Math.max(0, hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)));
            const endIndex = Math.min(startIndex + 24, hourly.time.length);

            for (let i = startIndex; i < endIndex; i += 1) {
                const isNow = i === startIndex;
                const isDayHour = hourly.is_day ? hourly.is_day[i] : 1;
                const hourCondition = core.getCondition(hourly.weather_code[i], isDayHour, lang);
                const prob = hourly.precipitation_probability?.[i];

                const item = document.createElement('div');
                item.className = isNow ? 'hourly-item is-now' : 'hourly-item';

                const timeSpan = document.createElement('span');
                timeSpan.className = 'hourly-time';
                timeSpan.textContent = isNow ? msg.nowLabel : hourly.time[i].slice(11, 16);

                const hourIcon = document.createElement('i');
                hourIcon.className = `fa-solid ${hourCondition.icon} forecast-icon`;
                hourIcon.setAttribute('aria-hidden', 'true');

                const tempSpan = document.createElement('span');
                tempSpan.className = 'hourly-temp';
                tempSpan.textContent = `${core.convertTemp(hourly.temperature_2m[i], tempUnit)}°`;

                item.append(timeSpan, hourIcon, tempSpan);

                if (Number.isFinite(prob) && prob > 0) {
                    const probSpan = document.createElement('span');
                    probSpan.className = 'hourly-precip';
                    const dropIcon = document.createElement('i');
                    dropIcon.className = 'fa-solid fa-droplet';
                    dropIcon.setAttribute('aria-hidden', 'true');
                    const probText = document.createElement('span');
                    probText.textContent = `${prob}%`;
                    probSpan.append(dropIcon, probText);
                    item.appendChild(probSpan);
                }

                hourlyGrid.appendChild(item);
            }
        }

        // Прогноз на 7 или 14 дней
        forecastGrid.replaceChildren();
        const daily = forecast.daily;
        const daysToRender = Math.min(selectedForecastDays, daily.time.length);
        for (let i = 0; i < daysToRender; i += 1) {
            // Сводка за сутки всегда с дневной иконкой: ночная (луна) вводила бы в заблуждение для «Сегодня»
            const dayCondition = core.getCondition(daily.weather_code[i], 1, lang);
            const item = document.createElement('div');
            item.className = 'forecast-item';

            const dayName = document.createElement('span');
            dayName.className = 'forecast-day';
            dayName.textContent = formatDayName(daily.time[i], i);

            const dayIcon = document.createElement('i');
            dayIcon.className = `fa-solid ${dayCondition.icon} forecast-icon`;
            dayIcon.setAttribute('aria-hidden', 'true');

            const temps = document.createElement('div');
            temps.className = 'forecast-temps';
            const maxSpan = document.createElement('span');
            maxSpan.textContent = `${core.convertTemp(daily.temperature_2m_max[i], tempUnit)}°`;
            const minSpan = document.createElement('span');
            minSpan.className = 'forecast-temp-min';
            minSpan.textContent = `${core.convertTemp(daily.temperature_2m_min[i], tempUnit)}°`;
            temps.append(maxSpan, minSpan);

            item.append(dayName, dayIcon, temps);
            forecastGrid.appendChild(item);
        }

        syncUnitButtons();
        core.hideStatus(statusBox);
        setResultLoading(false);
        resultSection.classList.remove('d-none');
        window.weatherAIWeatherMap?.update(location, current);

        if (window.weatherAIAI?.isOpen()) {
            window.weatherAIAI.render(state);
        }
    }

    function abortPendingWeatherRequest() {
        if (activeController) activeController.abort();
        activeController = new AbortController();
        return {
            signal: activeController.signal,
            requestId: ++activeRequestId
        };
    }

    async function searchWeatherByCity(city) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);

        if (core.isOffline()) {
            core.setStatus(statusBox, msg.offline, true, false);
            return null;
        }

        const { signal, requestId } = abortPendingWeatherRequest();
        core.hideStatus(statusBox);
        setResultLoading(true);

        try {
            const weatherData = await core.fetchCityWeather(city, lang, signal);
            if (requestId !== activeRequestId) return null;

            if (!weatherData) {
                setResultLoading(false);
                core.setStatus(statusBox, msg.notFound, true, false);
                return null;
            }
            renderWeather(weatherData);
            return weatherData;
        } catch (error) {
            if (error?.name === 'AbortError' || requestId !== activeRequestId) return null;
            console.error('Ошибка поиска погоды:', error);
            setResultLoading(false);
            core.setStatus(statusBox, core.isOffline() ? msg.offline : msg.error, true, false);
            return null;
        }
    }

    async function searchWeatherByCoords(latitude, longitude, presetLocation = null) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);

        if (core.isOffline()) {
            core.setStatus(statusBox, msg.offline, true, false);
            return null;
        }

        const { signal, requestId } = abortPendingWeatherRequest();
        core.hideStatus(statusBox);
        setResultLoading(true);

        try {
            const [location, forecast] = await Promise.all([
                presetLocation ? Promise.resolve(presetLocation) : core.reverseGeocode(latitude, longitude, lang, signal),
                core.fetchForecast(latitude, longitude, signal)
            ]);
            if (requestId !== activeRequestId) return null;

            if (cityInput && location.name !== msg.myLocation) {
                cityInput.value = location.name;
            } else if (cityInput) {
                cityInput.value = '';
            }
            const state = { location, forecast };
            renderWeather(state);
            return state;
        } catch (error) {
            if (error?.name === 'AbortError' || requestId !== activeRequestId) return null;
            console.error('Ошибка определения погоды по координатам:', error);
            setResultLoading(false);
            core.setStatus(statusBox, core.isOffline() ? msg.offline : msg.error, true, false);
            return null;
        }
    }

    function detectUserLocation() {
        const msg = core.getMessages();

        if (core.isOffline()) {
            core.setStatus(statusBox, msg.offline, true, false);
            return;
        }
        if (!navigator.geolocation) {
            core.setStatus(statusBox, msg.geoUnsupported, true, false);
            return;
        }

        if (locationBtn) locationBtn.disabled = true;
        lastWeatherState = null;
        if (cityInput) cityInput.value = '';
        core.hideStatus(statusBox);
        setResultLoading(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    await searchWeatherByCoords(latitude, longitude);
                } finally {
                    if (locationBtn) locationBtn.disabled = false;
                }
            },
            (error) => {
                if (locationBtn) locationBtn.disabled = false;
                setResultLoading(false);
                const currentMsg = core.getMessages();
                const message = error.code === error.PERMISSION_DENIED
                    ? currentMsg.geoDenied
                    : currentMsg.geoUnavailable;
                core.setStatus(statusBox, message, true, false);
            },
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    }

    async function ensureWeatherState(emptyMessage) {
        const typedCity = cityInput?.value.trim() || '';
        const loadedCity = lastWeatherState?.location?.name || '';

        if (typedCity && (!lastWeatherState || typedCity.toLowerCase() !== loadedCity.toLowerCase())) {
            const data = await searchWeatherByCity(typedCity);
            return { state: data, fetchedNow: true };
        }

        if (lastWeatherState) {
            return { state: lastWeatherState, fetchedNow: false };
        }

        core.showTemporaryStatus(statusBox, emptyMessage, true);
        cityInput?.focus();
        return { state: null, fetchedNow: false };
    }

    function buildSharePayload() {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const shareUrl = new URL(window.location.href);

        if (!lastWeatherState) {
            return {
                title: msg.shareTitle,
                text: msg.shareDefaultText,
                url: shareUrl.toString()
            };
        }

        const { location, forecast } = lastWeatherState;
        const current = forecast.current;
        const condition = core.getCondition(current.weather_code, current.is_day, lang);

        if (location.name && location.name !== msg.myLocation) {
            shareUrl.searchParams.set('city', location.name);
            shareUrl.searchParams.set('lat', String(location.latitude));
            shareUrl.searchParams.set('lon', String(location.longitude));
            if (location.country) shareUrl.searchParams.set('country', location.country);
        } else {
            shareUrl.searchParams.delete('city');
            shareUrl.searchParams.delete('lat');
            shareUrl.searchParams.delete('lon');
            shareUrl.searchParams.delete('country');
        }

        const place = location.country ? `${location.name}, ${location.country}` : location.name;
        const text = `WeatherAI 2.0 — ${place}: ${core.formatTemp(current.temperature_2m)}, ${condition.text} (${msg.feelsLike}: ${core.formatTemp(current.apparent_temperature)}, ${msg.humidity}: ${current.relative_humidity_2m}%)`;

        return {
            title: `${place} — WeatherAI 2.0`,
            text,
            url: shareUrl.toString()
        };
    }

    async function shareWeather() {
        const msg = core.getMessages();
        const payload = buildSharePayload();

        if (navigator.share) {
            try {
                await navigator.share(payload);
                return;
            } catch (error) {
                if (error?.name === 'AbortError') return;
            }
        }

        try {
            await core.copyTextToClipboard(`${payload.text}\n${payload.url}`);
            core.showTemporaryStatus(statusBox, msg.shareCopied, false);
        } catch (error) {
            console.error('Ошибка при попытке поделиться:', error);
            core.showTemporaryStatus(statusBox, msg.shareFailed, true);
        }
    }

    searchForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = cityInput?.value.trim() || '';
        if (!city) {
            core.setStatus(statusBox, core.getMessages().empty, true, false);
            cityInput?.focus();
            return;
        }
        tipButtons.forEach((btn) => btn.classList.remove('active'));
        searchWeatherByCity(city);
    });

    let suggestionTimer = null;
    cityInput?.addEventListener('input', () => {
        window.clearTimeout(suggestionTimer);
        const query = cityInput.value.trim();
        suggestionsBox?.classList.add('d-none');
        suggestionTimer = window.setTimeout(() => showSuggestions(query), 260);
    });
    cityInput?.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') suggestionsBox?.classList.add('d-none');
        if (!suggestionsBox || suggestionsBox.classList.contains('d-none')) return;
        const options = Array.from(suggestionsBox.querySelectorAll('.city-suggestion'));
        if (!options.length) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const current = options.indexOf(document.activeElement);
            const step = event.key === 'ArrowDown' ? 1 : -1;
            const next = current < 0
                ? (event.key === 'ArrowDown' ? 0 : options.length - 1)
                : (current + step + options.length) % options.length;
            options.forEach((option, index) => option.setAttribute('aria-selected', String(index === next)));
            options[next].focus();
        } else if (event.key === 'Enter' && document.activeElement === cityInput) {
            suggestionsBox.classList.add('d-none');
        } else if (event.key === 'Enter' && document.activeElement?.classList.contains('city-suggestion')) {
            event.preventDefault();
            document.activeElement.click();
        }
    });
    document.addEventListener('click', (event) => {
        if (!event.target.closest('.input-wrapper')) suggestionsBox?.classList.add('d-none');
    });

    favoriteBtn?.addEventListener('click', () => {
        const name = getCurrentCityName();
        if (!name) {
            core.showTemporaryStatus(statusBox, core.getMessages().empty, true);
            cityInput?.focus();
            return;
        }
        const favorites = readCityStorage(FAVORITES_KEY);
        const next = favorites.includes(name)
            ? favorites.filter((city) => city !== name)
            : [name, ...favorites.filter((city) => city !== name)];
        saveCityStorage(FAVORITES_KEY, next);
        renderCityCollections();
    });
    historyBtn?.addEventListener('click', () => {
        renderCityCollections();
        historyPanel?.classList.toggle('d-none');
    });
    historyClearBtn?.addEventListener('click', () => {
        saveCityStorage(HISTORY_KEY, []);
        renderCityCollections();
    });

    locationBtn?.addEventListener('click', detectUserLocation);
    shareBtn?.addEventListener('click', shareWeather);
    notificationsBtn?.addEventListener('click', async () => {
        const msg = core.getMessages();
        if (typeof Notification === 'undefined') {
            core.showTemporaryStatus(statusBox, msg.notificationsUnsupported, true);
            return;
        }
        if (Notification.permission === 'denied') {
            core.showTemporaryStatus(statusBox, msg.notificationsDenied, true);
            return;
        }
        if (notificationsEnabled() && Notification.permission === 'granted') {
            localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'false');
            syncNotificationsButton();
            return;
        }

        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'true');
            syncNotificationsButton();
            core.showTemporaryStatus(statusBox, msg.notificationsGranted, false);
            if (lastWeatherState) {
                const msgForWeather = core.getMessages();
                const current = lastWeatherState.forecast.current;
                const nextCodes = getNextHourlyCodes(lastWeatherState.forecast);
                const warnings = [];
                if (Number.isFinite(current.wind_gusts_10m) && current.wind_gusts_10m >= 35) {
                    warnings.push({ type: 'wind', title: msgForWeather.warningWindTitle, text: getDynamicWindWarningText(msgForWeather) });
                }
                if (nextCodes.some((code) => core.STORM_CODES.has(code))) {
                    warnings.push({ type: 'storm', title: msgForWeather.warningStormTitle, text: msgForWeather.warningStormText });
                }
                if (Number.isFinite(current.temperature_2m) && current.temperature_2m <= -10) {
                    const frostText = msgForWeather.warningFrostText.replace(/-10°C(?: \/ 14°F)?/, core.formatTemp(-10));
                    warnings.push({ type: 'frost', title: msgForWeather.warningFrostTitle, text: frostText });
                }
                showWeatherNotification(warnings);
            }
        } else {
            localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, 'false');
            syncNotificationsButton();
            core.showTemporaryStatus(statusBox, msg.notificationsDenied, true);
        }
    });

    aiBtn?.addEventListener('click', async () => {
        const msg = core.getMessages();
        const { state, fetchedNow } = await ensureWeatherState(msg.aiNeedCity);
        if (!state || !window.weatherAIAI) return;

        if (fetchedNow || !window.weatherAIAI.isOpen()) {
            window.weatherAIAI.render(state);
        } else {
            window.weatherAIAI.toggle(false);
        }
    });

    downloadBtn?.addEventListener('click', async () => {
        const msg = core.getMessages();
        const { state } = await ensureWeatherState(msg.exportNeedCity);
        if (state) {
            window.weatherAIExport?.open(state);
        }
    });

    tempUnitButtons.forEach((btn) => {
        btn.addEventListener('click', () => core.setTempUnit(btn.dataset.tempUnit));
    });

    windUnitButtons.forEach((btn) => {
        btn.addEventListener('click', () => core.setWindUnit(btn.dataset.windUnit));
    });

    forecastDaysButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedForecastDays = Number(btn.dataset.forecastDays) === 14 ? 14 : 7;
            if (lastWeatherState) {
                renderWeather(lastWeatherState);
            } else {
                syncUnitButtons();
            }
        });
    });

    tipButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const displayCity = btn.textContent.trim();
            const canonicalCity = btn.dataset.city || displayCity;
            const lat = Number(btn.dataset.lat);
            const lon = Number(btn.dataset.lon);

            tipButtons.forEach((item) => item.classList.remove('active'));
            btn.classList.add('active');
            if (cityInput) cityInput.value = displayCity;

            if (Number.isFinite(lat) && Number.isFinite(lon)) {
                searchWeatherByCoords(lat, lon, {
                    name: displayCity,
                    i18nKey: btn.dataset.i18n || '',
                    admin1: '',
                    country: getLocalizedCountry(btn.dataset.country || ''),
                    latitude: lat,
                    longitude: lon
                });
            } else if (canonicalCity) {
                searchWeatherByCity(canonicalCity);
            }
        });
    });

    window.addEventListener('weatherai:langchange', () => {
        syncNotificationsButton();
        if (lastWeatherState) renderWeather(lastWeatherState);
    });

    window.addEventListener('weatherai:unitchange', () => {
        syncUnitButtons();
        if (lastWeatherState) renderWeather(lastWeatherState);
    });

    window.addEventListener('offline', () => {
        core.setStatus(statusBox, core.getMessages().offline, true, false);
    });
    window.addEventListener('online', () => {
        core.hideStatus(statusBox);
    });

    renderCityCollections();
    syncUnitButtons();
    syncNotificationsButton();

    const params = new URLSearchParams(window.location.search);
    const initialCity = params.get('city')?.trim();
    const initialLat = Number(params.get('lat'));
    const initialLon = Number(params.get('lon'));
    const initialCountry = params.get('country')?.trim() || '';

    if (initialCity && Number.isFinite(initialLat) && Number.isFinite(initialLon) && params.has('lat') && params.has('lon')) {
        if (cityInput) cityInput.value = initialCity;
        searchWeatherByCoords(initialLat, initialLon, {
            name: initialCity,
            admin1: '',
            country: initialCountry,
            latitude: initialLat,
            longitude: initialLon
        });
    } else if (initialCity) {
        if (cityInput) cityInput.value = initialCity;
        searchWeatherByCity(initialCity);
    }

    window.searchWeatherByCity = searchWeatherByCity;
    window.detectUserLocation = detectUserLocation;
    window.shareWeather = shareWeather;
})();
