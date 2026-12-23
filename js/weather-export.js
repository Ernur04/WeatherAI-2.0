(() => {
    const core = window.weatherAICore;
    if (!core) return;

    const exportModal = document.getElementById('export-modal');
    const exportCloseBtn = document.getElementById('export-close');
    const exportCancelBtn = document.getElementById('export-cancel');
    const exportCopyBtn = document.getElementById('export-copy');
    const exportConfirmBtn = document.getElementById('export-confirm');
    const exportCityLabel = document.getElementById('export-city-label');
    const exportPreview = document.getElementById('export-preview');
    const exportFormatButtons = document.querySelectorAll('.export-format-btn');
    const exportUnitButtons = document.querySelectorAll('.export-unit-btn');
    const exportFilenameInput = document.getElementById('export-filename');
    const exportExtBadge = document.getElementById('export-ext-badge');
    const exportSizeBadge = document.getElementById('export-size-badge');
    const exportToggleAllBtn = document.getElementById('export-toggle-all');
    const expIncludeCurrent = document.getElementById('exp-include-current');
    const expIncludeAi = document.getElementById('exp-include-ai');
    const expIncludeHourly = document.getElementById('exp-include-hourly');
    const expIncludeDaily = document.getElementById('exp-include-daily');
    const statusBox = document.getElementById('weather-status');

    let selectedFormat = 'json';
    let selectedUnit = core.getTempUnit();
    let currentStateRef = null;

    function getCheckboxes() {
        return [expIncludeCurrent, expIncludeAi, expIncludeHourly, expIncludeDaily].filter(Boolean);
    }

    function getOptions() {
        return {
            includeCurrent: expIncludeCurrent ? expIncludeCurrent.checked : true,
            includeAi: expIncludeAi ? expIncludeAi.checked : true,
            includeHourly: expIncludeHourly ? expIncludeHourly.checked : true,
            includeDaily: expIncludeDaily ? expIncludeDaily.checked : true
        };
    }

    function syncUnitButtons() {
        exportUnitButtons.forEach((btn) => {
            const isActive = btn.dataset.unit === selectedUnit;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    }

    function buildDefaultFilename(state) {
        const safeCity = (state.location.name || 'weather')
            .toLowerCase()
            .replace(/[^\p{L}\p{N}-]+/gu, '-')
            .replace(/^-+|-+$/g, '') || 'weather';
        const now = new Date();
        const dateStamp = [
            String(now.getFullYear()),
            String(now.getMonth() + 1).padStart(2, '0'),
            String(now.getDate()).padStart(2, '0')
        ].join('-');
        return `weatherai-${safeCity}-${dateStamp}`;
    }

    function buildPayload(state, options = getOptions()) {
        const lang = core.getCurrentLang();
        const msg = core.getMessages(lang);
        const windUnit = core.getWindUnit();
        const windUnitLabel = core.getWindUnitLabel(windUnit, lang);
        const { location, forecast } = state;
        const current = forecast.current;
        const condition = core.getCondition(current.weather_code, current.is_day, lang);
        const unitSymbol = core.getTempUnitSymbol(selectedUnit);

        const payload = {
            source: 'WeatherAI 2.0',
            exportedAt: new Date().toISOString(),
            language: lang,
            temperatureUnit: unitSymbol,
            windUnit: windUnitLabel,
            pressureUnit: msg.pressureUnit,
            location: {
                name: location.name,
                region: location.admin1 || null,
                country: location.country || null
            }
        };

        if (options.includeCurrent) {
            const sunrise = forecast.daily?.sunrise?.[0] || null;
            const sunset = forecast.daily?.sunset?.[0] || null;
            payload.current = {
                time: current.time,
                temperature: core.convertTemp(current.temperature_2m, selectedUnit),
                apparentTemperature: core.convertTemp(current.apparent_temperature, selectedUnit),
                unit: unitSymbol,
                condition: condition.text,
                humidityPercent: current.relative_humidity_2m,
                precipitationMm: current.precipitation ?? 0,
                precipitationProbabilityPercent: forecast.daily?.precipitation_probability_max?.[0] ?? null,
                windSpeed: core.convertWind(current.wind_speed_10m, windUnit),
                windGusts: Number.isFinite(current.wind_gusts_10m) ? core.convertWind(current.wind_gusts_10m, windUnit) : null,
                windDirection: core.getWindDirectionLabel(current.wind_direction_10m, lang) || null,
                windUnit: windUnitLabel,
                pressure: Math.round(current.surface_pressure),
                pressureUnit: msg.pressureUnit,
                uvIndex: current.uv_index ?? null,
                visibilityMeters: current.visibility ?? null,
                cloudCoverPercent: current.cloud_cover,
                sunrise,
                sunset,
                daylight: core.formatDaylightDuration(sunrise, sunset, lang)
            };

            if (forecast.airQuality && Number.isFinite(forecast.airQuality.european_aqi)) {
                payload.airQuality = {
                    europeanAqi: Math.round(forecast.airQuality.european_aqi),
                    rating: core.getAqiInfo(forecast.airQuality.european_aqi, lang).label,
                    pm2_5: forecast.airQuality.pm2_5 ?? null,
                    pm10: forecast.airQuality.pm10 ?? null
                };
            }
        }

        if (options.includeAi && window.weatherAIAI) {
            payload.aiInsights = window.weatherAIAI.buildInsights(state).map(({ title, text }) => ({ title, text }));
        }

        if (options.includeHourly && forecast.hourly?.time) {
            const hourly = [];
            const currentHourPrefix = current.time.slice(0, 13);
            const startIndex = Math.max(0, forecast.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)));
            const endIndex = Math.min(startIndex + 24, forecast.hourly.time.length);
            for (let i = startIndex; i < endIndex; i += 1) {
                const isDayHour = forecast.hourly.is_day ? forecast.hourly.is_day[i] : 1;
                hourly.push({
                    time: forecast.hourly.time[i],
                    temperature: core.convertTemp(forecast.hourly.temperature_2m[i], selectedUnit),
                    unit: unitSymbol,
                    precipitationProbabilityPercent: forecast.hourly.precipitation_probability?.[i] ?? null,
                    condition: core.getCondition(forecast.hourly.weather_code[i], isDayHour, lang).text
                });
            }
            payload.hourly = hourly;
        }

        if (options.includeDaily) {
            payload.daily = (forecast.daily?.time || []).map((date, i) => ({
                date,
                tempMax: core.convertTemp(forecast.daily.temperature_2m_max[i], selectedUnit),
                tempMin: core.convertTemp(forecast.daily.temperature_2m_min[i], selectedUnit),
                unit: unitSymbol,
                precipitationProbabilityMaxPercent: forecast.daily.precipitation_probability_max?.[i] ?? null,
                condition: core.getCondition(forecast.daily.weather_code[i], 1, lang).text
            }));
        }

        return payload;
    }

    function escapeCsvCell(value) {
        let text = String(value ?? '');
        if (/^-\d/.test(text)) {
            text = '\u2212' + text.slice(1);
        } else if (/^[=+\-@\t\r]/.test(text)) {
            text = `'${text}`;
        }
        return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    }

    function escapeHtml(value) {
        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function buildCsvContent(payload) {
        const msg = core.getMessages(payload.language);
        const rows = [['Section', 'Time/Title', 'Value/Temp', 'Details']];
        const u = payload.temperatureUnit;
        if (payload.current) {
            rows.push([
                'Current',
                payload.current.time,
                `${payload.current.temperature}${u} (${msg.feelsLike}: ${payload.current.apparentTemperature}${u})`,
                `${payload.current.condition}; ${msg.humidity}: ${payload.current.humidityPercent}%; ${msg.wind}: ${payload.current.windSpeed} ${payload.windUnit}; ${msg.pressure}: ${payload.current.pressure} ${payload.pressureUnit}; ${msg.uvIndex}: ${payload.current.uvIndex ?? '—'}`
            ]);
            if (payload.airQuality) {
                rows.push(['AQI', 'EAQI', payload.airQuality.europeanAqi, `${payload.airQuality.rating}; PM2.5: ${payload.airQuality.pm2_5} µg/m³`]);
            }
        }
        (payload.aiInsights || []).forEach((tip) => rows.push(['AI', tip.title, '', tip.text]));
        (payload.hourly || []).forEach((item) => rows.push(['Hourly', item.time, `${item.temperature}${u}`, `${item.condition} (${item.precipitationProbabilityPercent ?? 0}%)`]));
        (payload.daily || []).forEach((item) => rows.push(['Daily', item.date, `${item.tempMin}..${item.tempMax}${u}`, item.condition]));
        return `\uFEFF${rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n')}`;
    }

    function buildTxtContent(payload) {
        const msg = core.getMessages(payload.language);
        const u = payload.temperatureUnit;
        const lines = [
            `WeatherAI 2.0 — ${payload.location.name}${payload.location.country ? `, ${payload.location.country}` : ''}`,
            `Exported: ${payload.exportedAt}`,
            ''
        ];
        if (payload.current) {
            lines.push(
                `${payload.current.temperature}${u} (${msg.feelsLike}: ${payload.current.apparentTemperature}${u}) — ${payload.current.condition}`,
                `${msg.humidity}: ${payload.current.humidityPercent}% | ${msg.wind}: ${payload.current.windSpeed} ${payload.windUnit} | ${msg.pressure}: ${payload.current.pressure} ${payload.pressureUnit} | ${msg.uvIndex}: ${payload.current.uvIndex ?? '—'}`,
                `${msg.sunrise}: ${payload.current.sunrise?.slice(11, 16) || '—'} | ${msg.sunset}: ${payload.current.sunset?.slice(11, 16) || '—'} | ${msg.daylight}: ${payload.current.daylight}`
            );
            if (payload.airQuality) {
                lines.push(`${msg.aqiTitle}: ${payload.airQuality.europeanAqi} (${payload.airQuality.rating}) | PM2.5: ${payload.airQuality.pm2_5} µg/m³`);
            }
            lines.push('');
        }
        if (payload.aiInsights?.length) {
            lines.push('AI:');
            payload.aiInsights.forEach((tip) => lines.push(`- ${tip.title}: ${tip.text}`));
            lines.push('');
        }
        if (payload.hourly?.length) {
            lines.push('24h:');
            payload.hourly.forEach((h) => lines.push(`${h.time.slice(11, 16)}: ${h.temperature}${u} (${h.condition}, ${h.precipitationProbabilityPercent ?? 0}%)`));
            lines.push('');
        }
        if (payload.daily?.length) {
            lines.push(`${payload.daily.length}d:`);
            payload.daily.forEach((d) => lines.push(`${d.date}: ${d.tempMin}${u} .. ${d.tempMax}${u} (${d.condition})`));
        }
        return lines.join('\n');
    }

    function buildHtmlContent(payload) {
        const msg = core.getMessages(payload.language);
        const u = payload.temperatureUnit;
        const title = `${escapeHtml(payload.location.name)}${payload.location.country ? `, ${escapeHtml(payload.location.country)}` : ''}`;
        const currentHtml = payload.current ? `
    <section class="card">
        <h2>${payload.current.temperature}${u} — ${escapeHtml(payload.current.condition)}</h2>
        <p>${escapeHtml(msg.feelsLike)}: ${payload.current.apparentTemperature}${u} · ${escapeHtml(msg.humidity)}: ${payload.current.humidityPercent}% · ${escapeHtml(msg.wind)}: ${payload.current.windSpeed} ${escapeHtml(payload.windUnit)} · ${escapeHtml(msg.pressure)}: ${payload.current.pressure} ${escapeHtml(payload.pressureUnit)} · ${escapeHtml(msg.uvIndex)}: ${payload.current.uvIndex ?? '—'}</p>
        ${payload.airQuality ? `<p>${escapeHtml(msg.aqiTitle)}: ${payload.airQuality.europeanAqi} (${escapeHtml(payload.airQuality.rating)}) · PM2.5: ${payload.airQuality.pm2_5} µg/m³</p>` : ''}
    </section>` : '';
        const aiHtml = payload.aiInsights?.length ? `
    <section class="card">
        <h2>AI</h2>
        <ul>${payload.aiInsights.map((t) => `<li><strong>${escapeHtml(t.title)}:</strong> ${escapeHtml(t.text)}</li>`).join('')}</ul>
    </section>` : '';
        const hourlyHtml = payload.hourly?.length ? `
    <section class="card">
        <h2>24h</h2>
        <table><tr><th>Time</th><th>Temp</th><th>%</th><th>Condition</th></tr>${payload.hourly.map((h) => `<tr><td>${escapeHtml(h.time.slice(11, 16))}</td><td>${h.temperature}${u}</td><td>${h.precipitationProbabilityPercent ?? 0}%</td><td>${escapeHtml(h.condition)}</td></tr>`).join('')}</table>
    </section>` : '';
        const dailyHtml = payload.daily?.length ? `
    <section class="card">
        <h2>${payload.daily.length}d</h2>
        <table><tr><th>Date</th><th>Min / Max</th><th>Condition</th></tr>${payload.daily.map((d) => `<tr><td>${escapeHtml(d.date)}</td><td>${d.tempMin}${u} / ${d.tempMax}${u}</td><td>${escapeHtml(d.condition)}</td></tr>`).join('')}</table>
    </section>` : '';

        return `<!DOCTYPE html>
<html lang="${escapeHtml(payload.language)}">
<head>
<meta charset="UTF-8">
<title>WeatherAI 2.0 — ${title}</title>
<style>
body{font-family:Inter,system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 16px;color:#0f172a;background:#f8fafc}
h1{color:#1e62b5;margin-bottom:4px}.meta{color:#64748b;font-size:14px;margin-bottom:20px}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin-bottom:16px}
h2{margin:0 0 10px;font-size:18px}table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e2e8f0}ul{margin:0;padding-left:18px;line-height:1.6}
</style>
</head>
<body>
<h1>WeatherAI 2.0 — ${title}</h1>
<div class="meta">${escapeHtml(payload.exportedAt)}</div>${currentHtml}${aiHtml}${hourlyHtml}${dailyHtml}
</body>
</html>`;
    }

    function createFileContent(state, format) {
        const payload = buildPayload(state);
        if (format === 'csv') return { content: buildCsvContent(payload), mime: 'text/csv;charset=utf-8', ext: 'csv' };
        if (format === 'txt') return { content: buildTxtContent(payload), mime: 'text/plain;charset=utf-8', ext: 'txt' };
        if (format === 'html') return { content: buildHtmlContent(payload), mime: 'text/html;charset=utf-8', ext: 'html' };
        return { content: JSON.stringify(payload, null, 2), mime: 'application/json;charset=utf-8', ext: 'json' };
    }

    function formatBytesSize(bytes) {
        return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
    }

    function syncSelectAllLabel() {
        if (!exportToggleAllBtn) return;
        const msg = core.getMessages();
        const boxes = getCheckboxes();
        const allChecked = boxes.length > 0 && boxes.every((box) => box.checked);
        exportToggleAllBtn.textContent = allChecked ? msg.exportDeselectAll : msg.exportSelectAll;
    }

    function updatePreview() {
        if (!currentStateRef || !exportPreview) return;
        const msg = core.getMessages();
        const opts = getOptions();
        const hasAnySection = opts.includeCurrent || opts.includeAi || opts.includeHourly || opts.includeDaily;

        if (exportExtBadge) exportExtBadge.textContent = `.${selectedFormat}`;
        if (exportConfirmBtn) exportConfirmBtn.disabled = !hasAnySection;
        if (exportCopyBtn) exportCopyBtn.disabled = !hasAnySection;
        syncSelectAllLabel();
        syncUnitButtons();

        if (!hasAnySection) {
            exportPreview.textContent = msg.exportEmptyOptions;
            if (exportSizeBadge) exportSizeBadge.textContent = '0 B';
            return;
        }

        const { content } = createFileContent(currentStateRef, selectedFormat);
        const cleanText = content.replace(/^\uFEFF/, '');
        if (exportSizeBadge) {
            exportSizeBadge.textContent = formatBytesSize(new Blob([content]).size);
        }
        exportPreview.textContent = cleanText;
        exportPreview.scrollTop = 0;
    }

    function close() {
        exportModal?.classList.add('d-none');
    }

    function open(state) {
        if (!state || !exportModal) return;
        currentStateRef = state;
        selectedUnit = core.getTempUnit();

        if (exportCityLabel) {
            const place = state.location.country ? `${state.location.name}, ${state.location.country}` : state.location.name;
            exportCityLabel.textContent = `${place} · ${core.formatTemp(state.forecast.current.temperature_2m, selectedUnit)}`;
        }
        if (exportFilenameInput) {
            exportFilenameInput.value = buildDefaultFilename(state);
        }
        updatePreview();
        exportModal.classList.remove('d-none');
    }

    function downloadBlobFile(filename, content, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function getSanitizedFilename(state, ext) {
        const raw = exportFilenameInput?.value.trim() || buildDefaultFilename(state);
        const cleanBase = raw
            .replace(/\.(json|csv|txt|html)$/i, '')
            .replace(/[\\/:*?"<>|]+/g, '-')
            .replace(/^-+|-+$/g, '') || buildDefaultFilename(state);
        return `${cleanBase}.${ext}`;
    }

    function confirmDownload() {
        if (!currentStateRef) return;
        const msg = core.getMessages();
        const { content, mime, ext } = createFileContent(currentStateRef, selectedFormat);
        downloadBlobFile(getSanitizedFilename(currentStateRef, ext), content, mime);
        close();
        core.showTemporaryStatus(statusBox, msg.exportSuccess(ext), false);
    }

    async function copyExport() {
        if (!currentStateRef) return;
        const msg = core.getMessages();
        const { content } = createFileContent(currentStateRef, selectedFormat);
        try {
            await core.copyTextToClipboard(content.replace(/^\uFEFF/, ''));
            close();
            core.showTemporaryStatus(statusBox, msg.exportCopied, false);
        } catch (error) {
            console.error('Ошибка копирования экспорта:', error);
            core.showTemporaryStatus(statusBox, msg.shareFailed, true);
        }
    }

    exportCloseBtn?.addEventListener('click', close);
    exportCancelBtn?.addEventListener('click', close);
    exportCopyBtn?.addEventListener('click', copyExport);
    exportConfirmBtn?.addEventListener('click', confirmDownload);
    exportModal?.addEventListener('click', (e) => {
        if (e.target === exportModal) close();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && exportModal && !exportModal.classList.contains('d-none')) {
            close();
        }
    });

    exportFormatButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedFormat = btn.dataset.format || 'json';
            exportFormatButtons.forEach((item) => {
                const isActive = item === btn;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-pressed', String(isActive));
            });
            updatePreview();
        });
    });

    exportUnitButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            selectedUnit = btn.dataset.unit === 'F' ? 'F' : 'C';
            if (currentStateRef && exportCityLabel) {
                const place = currentStateRef.location.country
                    ? `${currentStateRef.location.name}, ${currentStateRef.location.country}`
                    : currentStateRef.location.name;
                exportCityLabel.textContent = `${place} · ${core.formatTemp(currentStateRef.forecast.current.temperature_2m, selectedUnit)}`;
            }
            updatePreview();
        });
    });

    exportToggleAllBtn?.addEventListener('click', () => {
        const boxes = getCheckboxes();
        const shouldCheckAll = !boxes.every((box) => box.checked);
        boxes.forEach((box) => {
            box.checked = shouldCheckAll;
        });
        updatePreview();
    });

    getCheckboxes().forEach((checkbox) => {
        checkbox.addEventListener('change', updatePreview);
    });

    window.weatherAIExport = Object.freeze({
        open,
        close,
        updatePreview,
        isOpen: () => Boolean(exportModal && !exportModal.classList.contains('d-none'))
    });
})();
