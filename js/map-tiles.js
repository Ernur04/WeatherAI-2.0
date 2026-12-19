(() => {
    const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    // Сколько ошибок подряд (при нуле загруженных тайлов) считаем отказом провайдера
    const FALLBACK_ERROR_LIMIT = 6;

    const PROVIDERS = {
        openstreetmap: {
            requiresKey: false,
            options: { maxZoom: 19, subdomains: 'abc' },
            attribution: OSM_ATTRIBUTION,
            url: () => 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        },
        carto: {
            requiresKey: false,
            options: { maxZoom: 19, subdomains: 'abcd' },
            attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
            url: (isDark) => (isDark
                ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
                : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png')
        },
        maptiler: {
            requiresKey: true,
            options: { maxZoom: 19 },
            attribution: `&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> ${OSM_ATTRIBUTION} contributors`,
            url: (isDark, key) => `https://api.maptiler.com/maps/${isDark ? 'streets-v2-dark' : 'streets-v2'}/256/{z}/{x}/{y}.png?key=${encodeURIComponent(key)}`
        },
        stadia: {
            requiresKey: true,
            options: { maxZoom: 20 },
            attribution: `&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> ${OSM_ATTRIBUTION} contributors`,
            url: (isDark, key) => `https://tiles.stadiamaps.com/tiles/${isDark ? 'alidade_smooth_dark' : 'alidade_smooth'}/{z}/{x}/{y}{r}.png?api_key=${encodeURIComponent(key)}`
        }
    };

    const warned = new Set();
    function warnOnce(message) {
        if (warned.has(message)) return;
        warned.add(message);
        console.warn(message);
    }

    function resolveProvider() {
        const config = (window.WEATHERAI_CONFIG && window.WEATHERAI_CONFIG.mapTiles) || {};
        const name = String(config.provider || 'openstreetmap').toLowerCase();
        const apiKey = String(config.apiKey || '').trim();
        const provider = PROVIDERS[name];

        if (!provider) {
            warnOnce(`Неизвестный провайдер карты «${name}», используется OpenStreetMap.`);
            return { name: 'openstreetmap', provider: PROVIDERS.openstreetmap, apiKey: '' };
        }
        if (provider.requiresKey && !apiKey) {
            warnOnce(`Для провайдера «${name}» не указан apiKey (js/config.js), используется OpenStreetMap.`);
            return { name: 'openstreetmap', provider: PROVIDERS.openstreetmap, apiKey: '' };
        }
        return { name, provider, apiKey };
    }

    function createLayer(provider, isDark, apiKey) {
        return window.L.tileLayer(provider.url(isDark, apiKey), {
            ...provider.options,
            attribution: provider.attribution
        });
    }

    /**
     * Возвращает слой-группу с подложкой карты. Если выбранный провайдер не отдаёт
     * ни одного тайла (неверный ключ, превышен лимит), внутри группы подложка
     * автоматически заменяется на OpenStreetMap. Группу, как и обычный слой, можно
     * добавлять через addTo(map) и убирать через map.removeLayer().
     */
    function createBaseLayer(isDark) {
        const { name, provider, apiKey } = resolveProvider();
        const group = window.L.layerGroup();
        const primary = createLayer(provider, isDark, apiKey);
        group.addLayer(primary);

        if (name !== 'openstreetmap' && name !== 'carto') {
            let loaded = 0;
            let failed = 0;
            let switched = false;

            primary.on('tileload', () => { loaded += 1; });
            primary.on('tileerror', () => {
                failed += 1;
                if (switched || loaded > 0 || failed < FALLBACK_ERROR_LIMIT) return;
                switched = true;
                warnOnce(`Провайдер карты «${name}» не отвечает, переключаюсь на OpenStreetMap.`);
                group.removeLayer(primary);
                group.addLayer(createLayer(PROVIDERS.openstreetmap, isDark, ''));
            });
        }

        return group;
    }

    window.WeatherAIMapTiles = { createBaseLayer };
})();
