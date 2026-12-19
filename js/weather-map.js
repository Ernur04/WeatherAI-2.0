(() => {
    const mapSection = document.getElementById('weather-map-section');
    const mapElement = document.getElementById('weather-map');
    let map = null;
    let baseLayer = null;
    let marker = null;

    function createTileLayer() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return window.WeatherAIMapTiles.createBaseLayer(isDark);
    }

    function syncTileLayer() {
        if (!map || !window.L) return;
        if (baseLayer) map.removeLayer(baseLayer);
        baseLayer = createTileLayer().addTo(map);
    }

    function hide() {
        mapSection?.classList.add('d-none');
    }

    function update(location, current) {
        if (!mapSection || !mapElement || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
            return;
        }

        if (!window.L) {
            console.error('Не удалось загрузить библиотеку интерактивной карты.');
            hide();
            return;
        }

        mapSection.classList.remove('d-none');
        if (!map) {
            map = window.L.map(mapElement).setView([location.latitude, location.longitude], 10);
            baseLayer = createTileLayer().addTo(map);
            marker = window.L.marker([location.latitude, location.longitude]).addTo(map);
            const themeObserver = new MutationObserver(syncTileLayer);
            themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        } else {
            map.setView([location.latitude, location.longitude], 10);
            marker.setLatLng([location.latitude, location.longitude]);
        }

        const place = location.country ? `${location.name}, ${location.country}` : location.name;
        const tempText = window.weatherAICore
            ? window.weatherAICore.formatTemp(current.temperature_2m)
            : window.weatherAICore.formatTemp(current.temperature_2m);
        const popupContent = document.createElement('span');
        popupContent.textContent = `${place}: ${tempText}`;
        marker.bindPopup(popupContent);
        window.requestAnimationFrame(() => map.invalidateSize());
    }

    window.weatherAIWeatherMap = Object.freeze({ hide, update });
})();
