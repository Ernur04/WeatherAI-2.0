const THEME_STORAGE_KEY = 'weatherai-theme';
const DEFAULT_THEME = 'light';

function getSavedTheme() {
    return localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_THEME;
}

// Применяем тему сразу, чтобы уменьшить мерцание при переходе между страницами
document.documentElement.setAttribute('data-theme', getSavedTheme());

document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menu-toggle');
    const menuDropdown = document.getElementById('menu-dropdown');
    const themeToggle = document.getElementById('theme-toggle');
    const iconDark = document.querySelector('.theme-icon-dark');
    const iconLight = document.querySelector('.theme-icon-light');

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        iconDark?.classList.toggle('d-none', isDark);
        iconLight?.classList.toggle('d-none', !isDark);
    }

    function closeMenuDropdown() {
        menuDropdown?.classList.remove('open');
    }

    applyTheme(getSavedTheme());

    menuToggle?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = menuDropdown?.classList.toggle('open');
        if (isOpen) {
            document.getElementById('lang-dropdown')?.classList.remove('open');
            document.getElementById('lang-toggle')?.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-menu-container')) {
            closeMenuDropdown();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeMenuDropdown();
        }
    });

    themeToggle?.addEventListener('click', () => {
        const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    });
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        const swUrl = window.location.pathname.includes('/pages/') ? '../sw.js' : 'sw.js';
        navigator.serviceWorker.register(swUrl).catch((error) => {
            console.warn('Не удалось зарегистрировать Service Worker:', error);
        });
    });
}
