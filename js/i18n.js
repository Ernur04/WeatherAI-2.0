(() => {
    const LANG_STORAGE_KEY = 'weatherai-lang';
    const DICT_CACHE_PREFIX = 'weatherai-dict-';
    const DEFAULT_LANG = 'ru';
    const translationsCache = {};

    function dictionaryFingerprint(dictionary) {
        const text = JSON.stringify(dictionary);
        let hash = 0;
        for (let i = 0; i < text.length; i += 1) {
            hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
        }
        return `dict-${(hash >>> 0).toString(36)}`;
    }

    function exposeDictionary(lang, dictionary) {
        window.WeatherAILocales = window.WeatherAILocales || {};
        window.WeatherAILocales[lang] = dictionary;
    }

    function getCachedDictionary(lang) {
        if (translationsCache[lang]) {
            exposeDictionary(lang, translationsCache[lang]);
            return translationsCache[lang];
        }
        try {
            const raw = localStorage.getItem(`${DICT_CACHE_PREFIX}${lang}`);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed?.data) return null;
            translationsCache[lang] = parsed.data;
            exposeDictionary(lang, parsed.data);
            return parsed.data;
        } catch {
            return null;
        }
    }

    function saveCachedDictionary(lang, dictionary) {
        translationsCache[lang] = dictionary;
        exposeDictionary(lang, dictionary);
        try {
            localStorage.setItem(
                `${DICT_CACHE_PREFIX}${lang}`,
                JSON.stringify({ version: dictionaryFingerprint(dictionary), data: dictionary })
            );
        } catch {
            // Игнорируем ошибку переполнения хранилища
        }
    }

    function initI18n() {
        const langToggle = document.getElementById('lang-toggle');
        const langDropdown = document.getElementById('lang-dropdown');
        const currentLang = document.getElementById('current-lang');
        const langOptions = document.querySelectorAll('.lang-option');

        function closeLangDropdown() {
            langDropdown?.classList.remove('open');
            langToggle?.setAttribute('aria-expanded', 'false');
        }

        function applyTranslations(dictionary) {
            if (!dictionary) return;

            const titleKey = document.documentElement.dataset.pageTitleKey;
            if (titleKey && dictionary[titleKey] !== undefined) {
                document.title = dictionary[titleKey];
            }

            document.querySelectorAll('[data-i18n]').forEach((el) => {
                const key = el.dataset.i18n;
                if (dictionary[key] !== undefined) {
                    el.textContent = dictionary[key];
                }
            });

            document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
                const key = el.dataset.i18nPlaceholder;
                if (dictionary[key] !== undefined) {
                    el.placeholder = dictionary[key];
                }
            });

            document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
                const key = el.dataset.i18nAria;
                if (dictionary[key] !== undefined) {
                    el.setAttribute('aria-label', dictionary[key]);
                }
            });

            document.querySelectorAll('[data-i18n-title]').forEach((el) => {
                const key = el.dataset.i18nTitle;
                if (dictionary[key] !== undefined) {
                    el.setAttribute('title', dictionary[key]);
                }
            });

            // Мета-теги (description, og:*, twitter:*) обновляются только в браузере:
            // поисковые роботы и соцсети читают русский текст из HTML.
            document.querySelectorAll('[data-i18n-meta]').forEach((el) => {
                const key = el.dataset.i18nMeta;
                if (dictionary[key] !== undefined) {
                    el.setAttribute('content', dictionary[key]);
                }
            });
        }

        function updateLangUI(lang) {
            const activeOption = Array.from(langOptions).find((btn) => btn.dataset.lang === lang);

            langOptions.forEach((btn) => {
                const isSelected = btn.dataset.lang === lang;
                btn.classList.toggle('active', isSelected);
                btn.setAttribute('aria-selected', String(isSelected));
            });

            if (currentLang && activeOption) {
                currentLang.textContent = activeOption.textContent;
            }
            document.documentElement.lang = lang;

            const ogLocales = { ru: 'ru_RU', kk: 'kk_KZ', en: 'en_US' };
            document.querySelector('meta[property="og:locale"]')?.setAttribute('content', ogLocales[lang] || 'ru_RU');
        }

        async function loadDictionary(lang) {
            const localesPath = window.location.pathname.includes('/pages/') ? '../locales/' : 'locales/';
            if (window.location.protocol === 'file:') {
                if (window.WeatherAILocales?.[lang]) return window.WeatherAILocales[lang];
                await new Promise((resolve, reject) => {
                    const script = document.createElement('script');
                    script.src = `${localesPath}${lang}.js`;
                    script.type = 'module';
                    script.onload = resolve;
                    script.onerror = () => reject(new Error(`Не удалось загрузить локальный словарь: ${lang}`));
                    document.head.appendChild(script);
                });
                if (!window.WeatherAILocales?.[lang]) {
                    throw new Error(`Локальный словарь не найден: ${lang}`);
                }
                return window.WeatherAILocales[lang];
            }
            const response = await fetch(`${localesPath}${lang}.json`);
            if (!response.ok) {
                throw new Error(`Не удалось загрузить словарь для языка: ${lang}`);
            }
            const dictionary = await response.json();
            saveCachedDictionary(lang, dictionary);
            return dictionary;
        }

        async function setLanguage(lang) {
            const cached = getCachedDictionary(lang);
            if (cached) {
                applyTranslations(cached);
                updateLangUI(lang);
                document.documentElement.classList.remove('i18n-loading');
            }

            try {
                const dictionary = await loadDictionary(lang);
                applyTranslations(dictionary);
                updateLangUI(lang);
                localStorage.setItem(LANG_STORAGE_KEY, lang);
                window.dispatchEvent(new CustomEvent('weatherai:langchange', { detail: { lang, dictionary } }));
            } catch (error) {
                if (window.location.protocol === 'file:') {
                    console.warn('Для загрузки JSON-словарей запустите сайт через локальный HTTP-сервер (например, Live Server).');
                } else {
                    console.error('Ошибка переключения языка:', error);
                }
                if (cached) {
                    localStorage.setItem(LANG_STORAGE_KEY, lang);
                    window.dispatchEvent(new CustomEvent('weatherai:langchange', { detail: { lang, dictionary: cached } }));
                }
            } finally {
                document.documentElement.classList.remove('i18n-loading');
            }
        }

        langToggle?.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = langDropdown?.classList.toggle('open');
            langToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
            document.getElementById('menu-dropdown')?.classList.remove('open');
        });

        langOptions.forEach((option) => {
            option.addEventListener('click', async () => {
                const selectedLang = option.dataset.lang || DEFAULT_LANG;
                await setLanguage(selectedLang);
                closeLangDropdown();
            });
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.lang-picker-wrapper')) {
                closeLangDropdown();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeLangDropdown();
            }
        });

        const savedLang = localStorage.getItem(LANG_STORAGE_KEY) || DEFAULT_LANG;
        setLanguage(savedLang);

        window.setLanguage = setLanguage;
        window.applyI18nNow = () => {
            const lang = document.documentElement.lang || DEFAULT_LANG;
            const dict = getCachedDictionary(lang);
            if (dict) applyTranslations(dict);
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initI18n);
    } else {
        initI18n();
    }
})();
