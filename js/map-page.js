(() => {
    const mapElement = document.getElementById('weather-world-map');
    const searchForm = document.getElementById('map-city-search');
    const cityInput = document.getElementById('map-city-input');
    const pageStatus = document.getElementById('map-page-status');
    const layerStatus = document.getElementById('map-layer-status');
    const layerButtons = document.querySelectorAll('[data-map-layer]');
    const cityButtons = document.querySelectorAll('.map-city-chip');
    const legendTitle = document.getElementById('map-legend-title');
    const legendGradient = document.getElementById('map-legend-gradient');

    if (!mapElement) {
        console.error('Не удалось инициализировать интерактивную карту погоды.');
        return;
    }

    const messages = {
        ru: {
            cityRequired: 'Введите название города.',
            citySearching: 'Ищем город...',
            cityNotFound: 'Город не найден. Проверьте название и попробуйте снова.',
            requestError: 'Не удалось получить данные. Попробуйте позже.',
            offline: 'Нет подключения к интернету. Проверьте сеть и попробуйте снова.',
            loadingWeather: 'Загружаем погоду для выбранной точки...',
            loadingLayer: 'Обновляем погодный слой...',
            mapUnavailable: 'Карта не загрузилась. Обновите страницу и попробуйте снова.',
            temperature: 'Температура',
            precipitation: 'Осадки',
            wind: 'Ветер',
            clouds: 'Облачность',
            mmUnit: 'мм',
            windUnit: 'км/ч'
        },
        kk: {
            cityRequired: 'Қала атауын енгізіңіз.',
            citySearching: 'Қала ізделуде...',
            cityNotFound: 'Қала табылмады. Атауын тексеріп, қайта көріңіз.',
            requestError: 'Деректерді алу мүмкін болмады. Кейінірек қайталаңыз.',
            offline: 'Интернет байланысы жоқ. Желіні тексеріп қайта көріңіз.',
            loadingWeather: 'Таңдалған нүктенің ауа райы жүктелуде...',
            loadingLayer: 'Ауа райы қабаты жаңартылуда...',
            mapUnavailable: 'Карта жүктелмеді. Бетті жаңартып, қайта көріңіз.',
            temperature: 'Температура',
            precipitation: 'Жауын-шашын',
            wind: 'Жел',
            clouds: 'Бұлттылық',
            mmUnit: 'мм',
            windUnit: 'км/сағ'
        },
        en: {
            cityRequired: 'Enter a city name.',
            citySearching: 'Searching for the city...',
            cityNotFound: 'City not found. Check the name and try again.',
            requestError: 'Unable to load weather data. Please try again later.',
            offline: 'No internet connection. Please check your network and try again.',
            loadingWeather: 'Loading weather for this point...',
            loadingLayer: 'Updating weather layer...',
            mapUnavailable: 'The map failed to load. Refresh the page and try again.',
            temperature: 'Temperature',
            precipitation: 'Precipitation',
            wind: 'Wind',
            clouds: 'Clouds',
            mmUnit: 'mm',
            windUnit: 'km/h'
        }
    };

    function getCurrentLang() {
        const lang = document.documentElement.lang || 'ru';
        return messages[lang] ? lang : 'ru';
    }

    function getMessages() {
        return messages[getCurrentLang()];
    }

    const layers = {
        temperature: {
            field: 'temperature_2m',
            colors: ['#3b4cc0', '#6cc5e9', '#74c476', '#f7df65', '#e95d3d'],
            color: (value) => value <= 0 ? '#3b4cc0' : value <= 10 ? '#6cc5e9' : value <= 20 ? '#74c476' : value <= 30 ? '#f7df65' : '#e95d3d',
            format: (value) => window.weatherAICore.formatTemp(value)
        },
        precipitation: {
            field: 'precipitation',
            colors: ['#e2e8f0', '#94d6f5', '#4596e6', '#6253c7', '#b52b91'],
            color: (value) => value <= 0 ? '#e2e8f0' : value <= 1 ? '#94d6f5' : value <= 5 ? '#4596e6' : value <= 15 ? '#6253c7' : '#b52b91',
            format: (value) => `${value.toFixed(1)} ${getMessages().mmUnit}`
        },
        wind: {
            field: 'wind_speed_10m',
            colors: ['#52b788', '#c8d94c', '#f5cb4b', '#ef8b3a', '#d94a4a'],
            color: (value) => value <= 10 ? '#52b788' : value <= 25 ? '#c8d94c' : value <= 40 ? '#f5cb4b' : value <= 60 ? '#ef8b3a' : '#d94a4a',
            format: (value) => window.weatherAICore.formatWind(value)
        },
        clouds: {
            field: 'cloud_cover',
            colors: ['#f8fafc', '#bfdbfe', '#94a3b8', '#475569', '#1e293b'],
            color: (value) => value <= 20 ? '#f8fafc' : value <= 40 ? '#bfdbfe' : value <= 60 ? '#94a3b8' : value <= 80 ? '#475569' : '#1e293b',
            format: (value) => `${Math.round(value)}%`
        }
    };

    let activeLayer = 'temperature';
    let map;
    let baseLayer;
    let weatherOverlay;
    let rainRadarLayer = null;
    let pendingLayerController = null;
    let pendingLayerTimer = null;
    let layerRequestId = 0;
    let pointRequestId = 0;
    let citySearchRequestId = 0;
    let lastGridKey = '';
    let lastGridData = null;
    let lastPopupState = null;

    function isOffline() {
        return typeof navigator !== 'undefined' && navigator.onLine === false;
    }

    function showPageStatus(message, isError = false) {
        if (!pageStatus) return;
        pageStatus.textContent = message;
        pageStatus.classList.toggle('d-none', !message);
        pageStatus.classList.toggle('is-error', isError);
    }

    function showLayerStatus(message, isError = false) {
        if (!layerStatus) return;
        layerStatus.textContent = message;
        layerStatus.classList.toggle('d-none', !message);
        layerStatus.classList.toggle('is-error', isError);
    }

    if (!window.L) {
        console.error('Не удалось загрузить библиотеку интерактивной карты.');
        showPageStatus(getMessages().mapUnavailable, true);
        return;
    }

    function createBaseLayer() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return window.WeatherAIMapTiles.createBaseLayer(isDark);
    }

    function switchBaseLayer() {
        if (!map) return;
        if (baseLayer) map.removeLayer(baseLayer);
        baseLayer = createBaseLayer().addTo(map);
    }

    function getGridPoints() {
        const bounds = map.getBounds();
        const north = Math.min(85, bounds.getNorth());
        const south = Math.max(-85, bounds.getSouth());
        let west = bounds.getWest();
        let east = bounds.getEast();
        if (east - west > 360) {
            west = -180;
            east = 180;
        }

        const rows = 5;
        const columns = 5;
        const points = [];
        for (let row = 0; row < rows; row += 1) {
            for (let column = 0; column < columns; column += 1) {
                const latitude = north - ((north - south) * row) / (rows - 1);
                const longitude = west + ((east - west) * column) / (columns - 1);
                const normalizedLongitude = ((longitude + 180) % 360 + 360) % 360 - 180;
                points.push({
                    latitude: Number(latitude.toFixed(3)),
                    longitude: Number(normalizedLongitude.toFixed(3))
                });
            }
        }
        return points;
    }

    async function fetchWeatherPoints(points, signal) {
        const params = new URLSearchParams({
            latitude: points.map((point) => point.latitude).join(','),
            longitude: points.map((point) => point.longitude).join(','),
            current: 'temperature_2m,precipitation,wind_speed_10m,cloud_cover',
            timezone: 'auto'
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
        if (!response.ok) throw new Error(`Forecast request failed (${response.status})`);
        const data = await response.json();
        return Array.isArray(data) ? data : [data];
    }

    function updateLegend() {
        const layer = layers[activeLayer];
        const button = document.querySelector(`[data-map-layer="${activeLayer}"] span`);
        if (legendTitle && button) legendTitle.textContent = button.textContent;
        if (legendGradient) {
            legendGradient.style.background = `linear-gradient(to right, ${layer.colors.join(', ')})`;
        }
    }

    function renderWeatherLayer(points, forecasts) {
        const layer = layers[activeLayer];
        weatherOverlay.clearLayers();
        forecasts.forEach((forecast, index) => {
            const value = forecast.current?.[layer.field];
            if (!Number.isFinite(value)) return;

            const point = points[index];
            window.L.circleMarker([point.latitude, point.longitude], {
                radius: 19,
                color: '#ffffff',
                weight: 1.5,
                fillColor: layer.color(value),
                fillOpacity: 0.76
            })
                .bindTooltip(layer.format(value), { direction: 'top', sticky: true })
                .addTo(weatherOverlay);
        });
        updateLegend();
    }

    async function refreshRainRadar() {
        const requestId = ++layerRequestId;
        if (isOffline()) {
            showLayerStatus(getMessages().offline, true);
            return;
        }
        showLayerStatus(getMessages().loadingLayer);
        try {
            const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
            if (!response.ok) throw new Error(`RainViewer request failed (${response.status})`);
            const data = await response.json();
            const frames = data.radar?.past || [];
            const latest = frames[frames.length - 1];
            if (!latest?.path) throw new Error('RainViewer radar frame is missing');
            if (activeLayer !== 'precipitation' || requestId !== layerRequestId) return;

            if (rainRadarLayer && map) map.removeLayer(rainRadarLayer);
            weatherOverlay.clearLayers();
            rainRadarLayer = window.L.tileLayer(
                `${data.host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`,
                {
                    tileSize: 256,
                    maxNativeZoom: 7,
                    opacity: 0.72,
                    zIndex: 5,
                    attribution: '&copy; <a href="https://www.rainviewer.com/">RainViewer</a>'
                }
            ).addTo(map);
            showLayerStatus('');
        } catch (error) {
            console.error('Ошибка загрузки радара осадков:', error);
            showLayerStatus(isOffline() ? getMessages().offline : getMessages().requestError, true);
        }
    }

    async function refreshWeatherLayer(force = false) {
        window.clearTimeout(pendingLayerTimer);
        pendingLayerTimer = null;

        if (activeLayer === 'precipitation') {
            await refreshRainRadar();
            return;
        }

        if (rainRadarLayer && map) {
            map.removeLayer(rainRadarLayer);
            rainRadarLayer = null;
        }

        if (isOffline()) {
            showLayerStatus(getMessages().offline, true);
            return;
        }

        const points = getGridPoints();
        const gridKey = points.map((point) => `${point.latitude},${point.longitude}`).join(';');
        if (!force && gridKey === lastGridKey && lastGridData) {
            renderWeatherLayer(points, lastGridData);
            return;
        }

        if (pendingLayerController) pendingLayerController.abort();
        const controller = new AbortController();
        pendingLayerController = controller;
        const requestId = ++layerRequestId;
        showLayerStatus(getMessages().loadingLayer);

        try {
            const forecasts = await fetchWeatherPoints(points, controller.signal);
            if (requestId !== layerRequestId) return;
            lastGridKey = gridKey;
            lastGridData = forecasts;
            renderWeatherLayer(points, forecasts);
            showLayerStatus('');
        } catch (error) {
            if (error.name === 'AbortError') return;
            console.error('Ошибка загрузки погодного слоя:', error);
            if (requestId === layerRequestId) {
                showLayerStatus(isOffline() ? getMessages().offline : getMessages().requestError, true);
            }
        }
    }

    function scheduleLayerRefresh() {
        window.clearTimeout(pendingLayerTimer);
        pendingLayerTimer = window.setTimeout(() => refreshWeatherLayer(), 450);
    }

    function appendPopupLine(container, label, value) {
        const line = document.createElement('p');
        line.className = 'map-popup-line';
        line.textContent = `${label}: ${value}`;
        container.appendChild(line);
    }

    function renderPointPopup(latitude, longitude, place, current) {
        lastPopupState = { latitude, longitude, place, current };
        const msg = getMessages();
        const popup = document.createElement('div');
        const title = document.createElement('p');
        title.className = 'map-popup-title';
        title.textContent = place || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        popup.appendChild(title);
        appendPopupLine(popup, msg.temperature, window.weatherAICore.formatTemp(current.temperature_2m));
        appendPopupLine(popup, msg.precipitation, `${Number(current.precipitation).toFixed(1)} ${msg.mmUnit}`);
        appendPopupLine(popup, msg.wind, window.weatherAICore.formatWind(current.wind_speed_10m));
        appendPopupLine(popup, msg.clouds, `${Math.round(current.cloud_cover)}%`);

        window.L.popup()
            .setLatLng([latitude, longitude])
            .setContent(popup)
            .openOn(map);
    }

    async function showPointWeather(latitude, longitude, place = '') {
        const msg = getMessages();
        if (isOffline()) {
            showPageStatus(msg.offline, true);
            return;
        }

        citySearchRequestId += 1;
        const requestId = ++pointRequestId;
        showPageStatus(msg.loadingWeather);

        try {
            const [forecast] = await fetchWeatherPoints([{ latitude, longitude }]);
            if (requestId !== pointRequestId) return;
            const current = forecast.current;
            if (!current) throw new Error('Current weather is missing from the response');

            renderPointPopup(latitude, longitude, place, current);
            showPageStatus('');
        } catch (error) {
            if (requestId !== pointRequestId) return;
            console.error('Ошибка получения погоды для точки карты:', error);
            showPageStatus(isOffline() ? getMessages().offline : getMessages().requestError, true);
        }
    }

    function focusCity(latitude, longitude, place) {
        map.setView([latitude, longitude], 9);
        showPointWeather(latitude, longitude, place);
    }

    async function searchCity(city) {
        if (isOffline()) {
            showPageStatus(getMessages().offline, true);
            return;
        }

        const requestId = ++citySearchRequestId;
        const params = new URLSearchParams({
            name: city,
            count: '5',
            language: getCurrentLang(),
            format: 'json'
        });
        showPageStatus(getMessages().citySearching);

        try {
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
            if (!response.ok) throw new Error(`Geocoding request failed (${response.status})`);
            const data = await response.json();
            if (requestId !== citySearchRequestId) return;
            const location = window.weatherAICore.pickBestLocation(data.results, city);
            if (!location) {
                showPageStatus(getMessages().cityNotFound, true);
                return;
            }
            cityInput.value = location.name;
            const admin1 = location.admin1 !== location.name ? location.admin1 : '';
            focusCity(
                location.latitude,
                location.longitude,
                [location.name, admin1, location.country].filter(Boolean).join(', ')
            );
        } catch (error) {
            if (requestId !== citySearchRequestId) return;
            console.error('Ошибка поиска города на карте:', error);
            showPageStatus(isOffline() ? getMessages().offline : getMessages().requestError, true);
        }
    }

    function selectLayer(button) {
        activeLayer = button.dataset.mapLayer;
        layerButtons.forEach((item) => {
            const isActive = item === button;
            item.classList.toggle('active', isActive);
            item.setAttribute('aria-pressed', String(isActive));
        });
        updateLegend();
        refreshWeatherLayer();
    }

    const queryParams = new URLSearchParams(window.location.search);
    const paramLat = Number(queryParams.get('lat'));
    const paramLon = Number(queryParams.get('lon'));
    const paramCity = queryParams.get('city')?.trim() || '';
    const hasInitialCoords = queryParams.has('lat') && queryParams.has('lon') && Number.isFinite(paramLat) && Number.isFinite(paramLon);

    map = window.L.map(mapElement, { worldCopyJump: true }).setView(
        hasInitialCoords ? [paramLat, paramLon] : [25, 10],
        hasInitialCoords ? 9 : 2
    );
    weatherOverlay = window.L.layerGroup().addTo(map);
    switchBaseLayer();
    updateLegend();
    map.on('click', (event) => showPointWeather(event.latlng.lat, event.latlng.lng));
    map.on('moveend', scheduleLayerRefresh);
    map.on('zoomend', scheduleLayerRefresh);
    window.requestAnimationFrame(() => map.invalidateSize());

    searchForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        const city = cityInput?.value.trim() || '';
        if (!city) {
            showPageStatus(getMessages().cityRequired, true);
            cityInput?.focus();
            return;
        }
        searchCity(city);
    });

    layerButtons.forEach((button) => {
        button.addEventListener('click', () => selectLayer(button));
    });

    cityButtons.forEach((button) => {
        button.addEventListener('click', () => {
            cityButtons.forEach((item) => item.classList.toggle('active', item === button));
            focusCity(Number(button.dataset.lat), Number(button.dataset.lon), button.textContent.trim());
        });
    });

    const themeObserver = new MutationObserver(switchBaseLayer);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('weatherai:langchange', () => {
        updateLegend();
        if (lastGridData) renderWeatherLayer(getGridPoints(), lastGridData);
        if (lastPopupState && map?._popup?.isOpen()) {
            renderPointPopup(
                lastPopupState.latitude,
                lastPopupState.longitude,
                lastPopupState.place,
                lastPopupState.current
            );
        }
    });

    window.addEventListener('offline', () => {
        showPageStatus(getMessages().offline, true);
    });

    if (hasInitialCoords) {
        showPointWeather(paramLat, paramLon, paramCity);
    }
    refreshWeatherLayer(true);
})();
