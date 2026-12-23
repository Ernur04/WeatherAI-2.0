(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const aiPanel = document.getElementById('ai-analysis-panel');
    const aiCloseBtn = document.getElementById('ai-close');
    const aiCityLabel = document.getElementById('ai-city-label');
    const aiTipsGrid = document.getElementById('ai-tips-grid');
    const aiActivitiesGrid = document.getElementById('ai-activities-grid');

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
        const hourly = state.forecast.hourly;
        let futureRain = false;
        let futureSnow = false;
        if (Array.isArray(hourly?.time) && Array.isArray(hourly?.weather_code)) {
            const start = hourly.time.findIndex((time) => time >= state.forecast.current.time);
            if (start >= 0) {
                for (let i = start; i < Math.min(start + 24, hourly.weather_code.length); i += 1) {
                    const prob = hourly.precipitation_probability?.[i] || 0;
                    if (core.SNOW_ICE_CODES.has(hourly.weather_code[i]) || (prob >= 30 && Number(hourly.temperature_2m?.[i]) <= 1)) {
                        futureSnow = true;
                        break;
                    }
                    if (prob >= 30 || core.RAIN_CODES.has(hourly.weather_code[i])) {
                        futureRain = true;
                        break;
                    }
                }
            }
        }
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
        } else if (futureSnow) {
            precipIcon = 'fa-snowflake';
            precipTip = texts.snow;
        } else if (futureRain) {
            precipIcon = 'fa-cloud-rain';
            precipTip = texts.rain;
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

    function getLocaleText(lang, key, fallback) {
        return window.WeatherAILocales?.[lang]?.[key] || fallback;
    }

    function buildActivityCards(state) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const { current, hourly } = state.forecast;
        const aqi = state.forecast.airQuality?.european_aqi;
        const temp = current.temperature_2m;
        const feels = current.apparent_temperature;
        const gust = current.wind_gusts_10m || 0;
        const wind = current.wind_speed_10m || 0;
        const rain = current.precipitation || 0;
        const prob = state.forecast.daily?.precipitation_probability_max?.[0];
        const uv = current.uv_index;
        const code = current.weather_code;
        const visibility = current.visibility;
        const pressure = Number.isFinite(current.pressure_msl)
            ? current.pressure_msl
            : current.surface_pressure;

        let pressureDrop = null;
        if (hourly?.time && hourly?.pressure_msl && Number.isFinite(pressure)) {
            const nowPrefix = hourly.time.find((time) => time === state.forecast.current.time);
            let index = nowPrefix
                ? hourly.time.indexOf(nowPrefix)
                : hourly.time.findIndex((time) => time.startsWith(state.forecast.current.time.slice(0, 13)));
            if (index < 0) index = Math.max(0, hourly.time.findIndex((time) => time >= state.forecast.current.time));
            const ago = hourly.pressure_msl[index - 24];
            if (Number.isFinite(ago)) pressureDrop = Math.round((pressure - ago) * 10) / 10;
        }

        function activity(key, icon, status, adviceKey) {
            return {
                title: getLocaleText(lang, `activity-${key}-title`, msg[`aiActivity${key[0].toUpperCase()}${key.slice(1)}`]),
                icon,
                status,
                advice: getLocaleText(lang, `activity-${key}-${status}`, ''),
                statusLabel: status === 'good' ? msg.aiStatusGood : status === 'caution' ? msg.aiStatusCaution : msg.aiStatusBad,
                statusClass: status
            };
        }

        const stormy = core.STORM_CODES.has(code);
        const snowy = core.SNOW_ICE_CODES.has(code);
        const rainy = core.RAIN_CODES.has(code);
        const foggy = core.FOG_CODES.has(code);
        const poorAir = Number.isFinite(aqi) && aqi >= 61;
        const veryPoorAir = Number.isFinite(aqi) && aqi >= 100;
        const hot = feels >= 30;
        const cold = feels <= 0;
        const safeTemp = feels >= 5 && feels <= 27;
        const heavyRain = rain >= 2.5 || (Number.isFinite(prob) && prob >= 70);

        let runStatus = 'good';
        if (stormy || heavyRain || gust >= 45 || hot || veryPoorAir) runStatus = 'bad';
        else if (!safeTemp || windyTemp(gust) || snowy || rainy || poorAir || (Number.isFinite(uv) && uv >= 8)) runStatus = 'caution';

        let walkStatus = 'good';
        if (stormy || gust >= 55 || (Number.isFinite(visibility) && visibility < 1000) || veryPoorAir) walkStatus = 'bad';
        else if (heavyRain || snowy || cold || hot || poorAir || (Number.isFinite(uv) && uv >= 8)) walkStatus = 'caution';

        let bikeStatus = 'good';
        if (stormy || snowy || gust >= 45 || foggy || (Number.isFinite(visibility) && visibility < 1000)) bikeStatus = 'bad';
        else if (heavyRain || wind >= 25 || gust >= 30 || cold || hot || poorAir) bikeStatus = 'caution';

        let fishStatus = 'good';
        if (stormy || gust >= 50 || snowy) fishStatus = 'bad';
        else if (heavyRain || rainy || wind >= 25 || gust >= 35 || cold || hot) fishStatus = 'caution';

        let driveStatus = 'good';
        if (stormy || snowy || foggy || (Number.isFinite(visibility) && visibility < 500) || gust >= 55) driveStatus = 'bad';
        else if (rainy || heavyRain || wind >= 35 || gust >= 45) driveStatus = 'caution';

        let gardenStatus = 'good';
        if (stormy || heavyRain || gust >= 40 || hot) gardenStatus = 'bad';
        else if (rainy || wind >= 25 || feels >= 25) gardenStatus = 'caution';

        let weatherStatus = 'good';
        if (Math.abs(pressureDrop || 0) >= 8) weatherStatus = 'bad';
        else if (Math.abs(pressureDrop || 0) >= 4 || stormy || snowy || windyTemp(gust)) weatherStatus = 'caution';

        function windyTemp(gustValue) {
            return gustValue >= 30;
        }

        const cards = [
            activity('run', 'fa-person-running', runStatus, ''),
            activity('walk', 'fa-person-walking', walkStatus, ''),
            activity('bike', 'fa-person-biking', bikeStatus, ''),
            activity('fishing', 'fa-fish-fins', fishStatus, ''),
            activity('drive', 'fa-car', driveStatus, ''),
            activity('garden', 'fa-seedling', gardenStatus, ''),
            activity('weather', 'fa-heart-pulse', weatherStatus, '')
        ];

        cards.forEach((card) => {
            const activityKey = card.icon === 'fa-person-running' ? 'run'
                : card.icon === 'fa-person-walking' ? 'walk'
                    : card.icon === 'fa-person-biking' ? 'bike'
                        : card.icon === 'fa-fish-fins' ? 'fishing'
                            : card.icon === 'fa-car' ? 'drive'
                                : card.icon === 'fa-seedling' ? 'garden'
                                    : 'weather';
            const hours = findBestHours(hourly, state.forecast.current.time, activityKey);
            card.bestTime = hours;
        });
        return cards;
    }

    function findBestHours(hourly, currentTime, activityKey = 'run') {
        if (!hourly?.time?.length || !currentTime) return '';
        const start = hourly.time.findIndex((t) => t >= `${currentTime.slice(0, 13)}:00`);
        if (start < 0) return '';
        let best = null;
        for (let i = start; i < Math.min(start + 24, hourly.time.length); i += 1) {
            const hour = Number(hourly.time[i].slice(11, 13));
            if (hour < 6 || hour > 21 || hourly.is_day?.[i] === 0) continue;
            const wind = hourly.wind_gusts_10m?.[i] || hourly.wind_speed_10m?.[i] || 0;
            const rainProb = hourly.precipitation_probability?.[i] || 0;
            const temperature = hourly.temperature_2m?.[i];
            let score = rainProb + wind * 0.5;
            if (activityKey === 'garden') score = rainProb * 2 + wind * 0.35;
            if (activityKey === 'drive') score = rainProb * 1.5 + wind * 0.7;
            if (activityKey === 'walk' || activityKey === 'run') {
                if (Number.isFinite(temperature) && (temperature < 5 || temperature > 27)) score += 15;
            }
            if (!best || score < best.score) best = { time: hourly.time[i].slice(11, 16), score };
        }
        return best ? best.time : '';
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

        if (aiActivitiesGrid) {
            const lang = core.getCurrentLang();
            const msg = core.getMessages(lang);
            aiActivitiesGrid.replaceChildren();
            buildActivityCards(state).forEach((activity) => {
                const card = document.createElement('article');
                card.className = 'ai-activity-card';

                const head = document.createElement('div');
                head.className = 'ai-activity-head';
                const name = document.createElement('span');
                name.className = 'ai-activity-name';
                const icon = document.createElement('i');
                icon.className = `fa-solid ${activity.icon}`;
                icon.setAttribute('aria-hidden', 'true');
                name.append(icon, document.createTextNode(activity.title));

                const status = document.createElement('span');
                status.className = `ai-status ${activity.statusClass}`;
                status.textContent = activity.statusLabel;
                head.append(name, status);

                const advice = document.createElement('p');
                advice.className = 'ai-activity-advice';
                advice.textContent = activity.advice;

                const time = document.createElement('p');
                time.className = 'ai-activity-time';
                time.textContent = activity.bestTime
                    ? `${msg.aiBestTime}: ${activity.bestTime}`
                    : '';
                card.append(head, advice, time);
                aiActivitiesGrid.appendChild(card);
            });
            const title = document.querySelector('.ai-activities-title');
            const disclaimer = document.querySelector('.ai-medical-disclaimer');
            if (title) title.textContent = msg.aiActivitiesTitle;
            if (disclaimer) disclaimer.textContent = msg.aiMedicalDisclaimer;
        }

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
