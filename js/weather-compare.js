(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const cityInput = document.getElementById('city-input');
    const compareBtn = document.getElementById('btn-compare');
    const comparePanel = document.getElementById('compare-panel');
    const compareCloseBtn = document.getElementById('compare-close');
    const compareForm = document.getElementById('compare-form');
    const compareCityInputs = document.getElementById('compare-city-inputs');
    const compareAddCityBtn = document.getElementById('compare-add-city');
    const compareStatusBox = document.getElementById('compare-status');
    const compareSummaryEl = document.getElementById('compare-summary');
    const compareGrid = document.getElementById('compare-grid');

    let lastCompareState = null;
    let compareController = null;
    let compareRequestId = 0;

    function createCompareCityCard(cityData, msg, lang) {
        const { location, forecast } = cityData;
        const current = forecast.current;
        const condition = core.getCondition(current.weather_code, current.is_day, lang);

        const card = document.createElement('div');
        card.className = 'compare-city-card';

        const top = document.createElement('div');
        top.className = 'compare-city-top';

        const nameWrap = document.createElement('div');
        const cityName = document.createElement('div');
        cityName.className = 'compare-city-name';
        cityName.textContent = location.name;
        const country = document.createElement('div');
        country.className = 'compare-city-country';
        country.textContent = location.country || '';
        nameWrap.append(cityName, country);

        const tempWrap = document.createElement('div');
        tempWrap.className = 'compare-city-temp';
        const icon = document.createElement('i');
        icon.className = `fa-solid ${condition.icon}`;
        icon.setAttribute('aria-hidden', 'true');
        const tempVal = document.createElement('span');
        tempVal.textContent = core.formatTemp(current.temperature_2m);
        tempWrap.append(icon, tempVal);

        top.append(nameWrap, tempWrap);

        const desc = document.createElement('div');
        desc.className = 'compare-city-desc';
        desc.textContent = condition.text;

        const metrics = document.createElement('div');
        metrics.className = 'compare-metrics';

        const metricItems = [
            [msg.feelsLike, core.formatTemp(current.apparent_temperature)],
            [msg.humidity, `${current.relative_humidity_2m}%`],
            [msg.wind, core.formatWind(current.wind_speed_10m, core.getWindUnit(), lang)],
            [msg.pressure, `${Math.round(current.surface_pressure)} ${msg.pressureUnit}`]
        ];

        metricItems.forEach(([label, value]) => {
            const box = document.createElement('div');
            const labelSpan = document.createElement('span');
            labelSpan.textContent = label;
            const valStrong = document.createElement('strong');
            valStrong.textContent = value;
            box.append(labelSpan, valStrong);
            metrics.appendChild(box);
        });

        card.append(top, desc, metrics);
        return card;
    }

    function renderComparison(state) {
        if (!state || !compareGrid || !compareSummaryEl) return;
        lastCompareState = state;

        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const tempUnit = core.getTempUnit();
        const temperatures = state.map((item) => ({
            name: item.location.name,
            temp: core.convertTemp(item.forecast.current.temperature_2m, tempUnit)
        }));
        const warmest = temperatures.reduce((a, b) => b.temp > a.temp ? b : a);
        const coldest = temperatures.reduce((a, b) => b.temp < a.temp ? b : a);
        const diff = warmest.temp - coldest.temp;

        if (temperatures.length > 1 && diff !== 0) {
            compareSummaryEl.textContent = msg.compareWarmer(warmest.name, coldest.name, diff, core.getTempUnitSymbol(tempUnit));
        } else if (temperatures.length > 1) {
            compareSummaryEl.textContent = msg.compareEqual;
        }

        compareGrid.replaceChildren(...state.map((item) => createCompareCityCard(item, msg, lang)));

        core.hideStatus(compareStatusBox);
        compareSummaryEl.classList.remove('d-none');
        compareGrid.classList.remove('d-none');
    }

    async function compareCities(...cities) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);

        if (core.isOffline()) {
            core.setStatus(compareStatusBox, msg.offline, true, false);
            return;
        }

        if (compareController) compareController.abort();
        compareController = new AbortController();
        const requestId = ++compareRequestId;

        core.setStatus(compareStatusBox, msg.compareLoading, false, true);
        compareSummaryEl?.classList.add('d-none');
        compareGrid?.classList.add('d-none');

        try {
            const uniqueCities = [...new Set(cities.map((city) => city.trim()).filter(Boolean))];
            if (uniqueCities.length < 2) {
                core.setStatus(compareStatusBox, msg.compareEmpty, true, false);
                return;
            }
            const results = await Promise.all(
                uniqueCities.map((city) => core.fetchCityWeather(city, lang, compareController.signal))
            );
            if (requestId !== compareRequestId) return;

            if (results.some((item) => !item)) {
                core.setStatus(compareStatusBox, msg.compareNotFound, true, false);
                return;
            }

            renderComparison(results);
        } catch (error) {
            if (error?.name === 'AbortError' || requestId !== compareRequestId) return;
            console.error('Ошибка сравнения городов:', error);
            core.setStatus(compareStatusBox, core.isOffline() ? msg.offline : msg.error, true, false);
        }
    }

    function toggleComparePanel(forceOpen) {
        if (!comparePanel) return;
        const shouldOpen = typeof forceOpen === 'boolean'
            ? forceOpen
            : comparePanel.classList.contains('d-none');

        comparePanel.classList.toggle('d-none', !shouldOpen);
        compareBtn?.classList.toggle('active', shouldOpen);

        if (shouldOpen) {
            const inputs = [...(compareCityInputs?.querySelectorAll('.compare-input') || [])];
            if (inputs[0] && !inputs[0].value.trim() && cityInput?.value.trim()) {
                inputs[0].value = cityInput.value.trim();
            }
            inputs.find((input) => !input.value.trim())?.focus();
        }
    }

    compareBtn?.addEventListener('click', () => toggleComparePanel());
    compareCloseBtn?.addEventListener('click', () => toggleComparePanel(false));

    compareForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = [...(compareCityInputs?.querySelectorAll('.compare-input') || [])];
        const cities = inputs.map((input) => input.value.trim()).filter(Boolean);

        if (cities.length < 2) {
            const msg = core.getMessages();
            compareSummaryEl?.classList.add('d-none');
            compareGrid?.classList.add('d-none');
            core.setStatus(compareStatusBox, msg.compareEmpty, true, false);
            inputs.find((input) => !input.value.trim())?.focus();
            return;
        }

        compareCities(...cities);
    });

    compareAddCityBtn?.addEventListener('click', () => {
        if (!compareCityInputs) return;
        if (compareCityInputs.querySelectorAll('.compare-input').length >= 5) return;
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'compare-input';
        input.autocomplete = 'off';
        input.placeholder = core.getMessages().compareCityPlaceholder || 'City...';
        input.dataset.i18nPlaceholder = 'compare-city-placeholder';
        compareCityInputs.appendChild(input);
        input.focus();
    });

    window.addEventListener('weatherai:langchange', () => {
        if (lastCompareState) renderComparison(lastCompareState);
    });

    window.addEventListener('weatherai:unitchange', () => {
        if (lastCompareState) renderComparison(lastCompareState);
    });

    window.compareCities = compareCities;
})();
