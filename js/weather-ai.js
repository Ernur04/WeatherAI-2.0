(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const aiPanel = document.getElementById('ai-analysis-panel');
    const aiCloseBtn = document.getElementById('ai-close');
    const aiCityLabel = document.getElementById('ai-city-label');
    const aiTipsGrid = document.getElementById('ai-tips-grid');

    function buildInsights(state) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const { current, daily, airQuality } = state.forecast;
        const feels = Math.round(current.apparent_temperature);
        const windText = core.formatWind(current.wind_speed_10m, core.getWindUnit(), lang);
        const humidity = current.relative_humidity_2m;
        const code = current.weather_code;
        const uv = current.uv_index;
        const aqi = airQuality?.european_aqi;
        const minTemp = daily?.temperature_2m_min?.[0];
        const maxTemp = daily?.temperature_2m_max?.[0];
        const swing = typeof minTemp === 'number' && typeof maxTemp === 'number'
            ? Math.round(maxTemp - minTemp)
            : 0;
        const swingText = core.getTempUnit() === 'F'
            ? `${Math.round(swing * 1.8)}°F`
            : `${swing}°C`;

        const texts = {
            ru: {
                cold: 'Морозно — наденьте тёплую куртку, шапку и перчатки.',
                chilly: 'Прохладно — подойдёт демисезонная куртка или тёплый свитер.',
                mild: 'Умеренно — комфортно в лёгкой куртке или толстовке.',
                warm: 'Тепло — достаточно футболки и лёгкой кофты на вечер.',
                hot: 'Жарко — выбирайте лёгкую дышащую одежду и пейте больше воды.',
                rain: 'Ожидаются осадки — возьмите зонт и выберите непромокаемую обувь.',
                snow: 'Снег или гололедица — одевайтесь теплее и будьте осторожны на дорогах.',
                storm: 'Гроза или град — по возможности оставайтесь в помещении и избегайте открытых мест.',
                fog: 'Туман — снижена видимость, закладывайте запас времени в пути.',
                swing: `Перепад температуры за день ~${swingText} — лучше одеться слоями.`,
                dryDay: 'Осадков не ожидается — отличная погода для прогулок и дел на улице.',
                poorAir: `Повышенное загрязнение воздуха (AQI ${Math.round(aqi)}) — ограничьте интенсивные нагрузки на улице и закройте окна.`,
                highUv: `Высокий УФ-индекс (${uv?.toFixed(1)}) — используйте солнцезащитный крем и очки.`,
                windy: `Порывистый ветер (${windText}) — защитите шею и планируйте маршруты с укрытием.`,
                breezy: `Лёгкий ветер (${windText}), влажность ${humidity}% — комфортные условия.`,
                humid: `Высокая влажность (${humidity}%) — воздух ощущается тяжелее обычного.`
            },
            kk: {
                cold: 'Аязды — жылы күрте, бас киім және қолғап киіңіз.',
                chilly: 'Салқын — маусымдық күрте немесе жылы жемпір киген жөн.',
                mild: 'Қоңыржай — жеңіл күрте немесе худимен жайлы болады.',
                warm: 'Жылы — футболка және кешке арналған жеңіл жейде жеткілікті.',
                hot: 'Ыстық — жеңіл, ауа өткізетін киім таңдап, суды көбірек ішіңіз.',
                rain: 'Жауын-шашын бар — қолшатыр алып, су өткізбейтін аяқ киім киіңіз.',
                snow: 'Қар немесе көктайғақ — жылы киініп, жолда абай болыңыз.',
                storm: 'Найзағай немесе бұршақ — мүмкіндігінше ғимарат ішінде болыңыз.',
                fog: 'Тұман — көріну нашарлауы мүмкін, жолға қосымша уақыт алыңыз.',
                swing: `Тәуліктік температура ауытқуы ~${swingText} — қабаттап киінген дұрыс.`,
                dryDay: 'Жауын-шашын күтілмейді — серуендеу мен сыртқы істерге қолайлы күн.',
                poorAir: `Ауаның ластануы жоғары (AQI ${Math.round(aqi)}) — сырттағы белсенді жаттығуларды шектеп, терезені жабыңыз.`,
                highUv: `УК-индекс жоғары (${uv?.toFixed(1)}) — күннен қорғайтын крем мен көзілдірік қолданыңыз.`,
                windy: `Екпінді жел (${windText}) — желден қорғанатын киім киіңіз.`,
                breezy: `Жеңіл жел (${windText}), ылғалдылық ${humidity}% — жайлы ауа райы.`,
                humid: `Ылғалдылық жоғары (${humidity}%) — ауа сәл ауырлау сезілуі мүмкін.`
            },
            en: {
                cold: 'Freezing outside — wear a winter coat, hat, and gloves.',
                chilly: 'Chilly — a mid-season jacket or warm sweater is recommended.',
                mild: 'Mild — a light jacket or hoodie will keep you comfortable.',
                warm: 'Warm — a t-shirt with a light layer for the evening works great.',
                hot: 'Hot — choose light breathable clothes and stay hydrated.',
                rain: 'Rain expected — bring an umbrella and waterproof shoes.',
                snow: 'Snow or icy rain — dress warmly and take extra care on roads.',
                storm: 'Thunderstorm or hail — stay indoors if possible and avoid open areas.',
                fog: 'Foggy — reduced visibility, allow extra travel time.',
                swing: `Daily temperature swing of ~${swingText} — layering is ideal.`,
                dryDay: 'No rain expected — great conditions for outdoor plans.',
                poorAir: `Elevated air pollution (AQI ${Math.round(aqi)}) — limit intense outdoor exercise and keep windows closed.`,
                highUv: `High UV index (${uv?.toFixed(1)}) — wear sunscreen and sunglasses.`,
                windy: `Breezy/windy (${windText}) — wear a windproof layer.`,
                breezy: `Gentle wind (${windText}) and ${humidity}% humidity — comfortable air.`,
                humid: `High humidity (${humidity}%) — air may feel heavier than usual.`
            }
        }[lang];

        let clothTip = texts.hot;
        if (feels < 0) clothTip = texts.cold;
        else if (feels < 10) clothTip = texts.chilly;
        else if (feels < 18) clothTip = texts.mild;
        else if (feels < 25) clothTip = texts.warm;

        let precipIcon = 'fa-umbrella';
        let precipTip = texts.dryDay;
        if (core.STORM_CODES.has(code)) {
            precipIcon = 'fa-cloud-bolt';
            precipTip = texts.storm;
        } else if (core.SNOW_ICE_CODES.has(code)) {
            precipIcon = 'fa-snowflake';
            precipTip = texts.snow;
        } else if (core.RAIN_CODES.has(code)) {
            precipIcon = 'fa-umbrella';
            precipTip = texts.rain;
        } else if (core.FOG_CODES.has(code)) {
            precipIcon = 'fa-smog';
            precipTip = texts.fog;
        } else if (swing >= 10) {
            precipIcon = 'fa-temperature-half';
            precipTip = texts.swing;
        }

        let comfortIcon = 'fa-wind';
        let comfortTip = texts.breezy;
        if (Number.isFinite(aqi) && aqi >= 61) {
            comfortIcon = 'fa-lungs';
            comfortTip = texts.poorAir;
        } else if (Number.isFinite(uv) && uv >= 6) {
            comfortIcon = 'fa-sun';
            comfortTip = texts.highUv;
        } else if (Math.round(current.wind_speed_10m) >= 25 || Math.round(current.wind_gusts_10m || 0) >= 35) {
            comfortTip = texts.windy;
        } else if (humidity >= 80) {
            comfortTip = texts.humid;
        }

        return [
            { icon: 'fa-shirt', title: msg.aiClothTitle, text: clothTip },
            { icon: precipIcon, title: msg.aiPrecipTitle, text: precipTip },
            { icon: comfortIcon, title: msg.aiComfortTitle, text: comfortTip }
        ];
    }

    function render(state) {
        if (!state || !aiPanel || !aiTipsGrid || !aiCityLabel) return;
        const { location, forecast } = state;
        const place = location.country ? `${location.name}, ${location.country}` : location.name;
        aiCityLabel.textContent = `${place} · ${core.formatTemp(forecast.current.temperature_2m)}`;

        aiTipsGrid.replaceChildren();
        buildInsights(state).forEach((tip) => {
            const card = document.createElement('div');
            card.className = 'ai-tip-card';

            const head = document.createElement('div');
            head.className = 'ai-tip-head';
            const icon = document.createElement('i');
            icon.className = `fa-solid ${tip.icon}`;
            icon.setAttribute('aria-hidden', 'true');
            const title = document.createElement('span');
            title.textContent = tip.title;
            head.append(icon, title);

            const body = document.createElement('p');
            body.className = 'ai-tip-text';
            body.textContent = tip.text;

            card.append(head, body);
            aiTipsGrid.appendChild(card);
        });

        aiPanel.classList.remove('d-none');
    }

    function toggle(forceOpen) {
        if (!aiPanel) return;
        const shouldOpen = typeof forceOpen === 'boolean'
            ? forceOpen
            : aiPanel.classList.contains('d-none');
        aiPanel.classList.toggle('d-none', !shouldOpen);
    }

    aiCloseBtn?.addEventListener('click', () => toggle(false));

    window.weatherAIAI = Object.freeze({
        buildInsights,
        render,
        toggle,
        isOpen: () => Boolean(aiPanel && !aiPanel.classList.contains('d-none'))
    });
})();
