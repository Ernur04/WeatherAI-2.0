(() => {
    const FAVORITES_KEY = 'weatherai-favorite-cities';
    const HISTORY_KEY = 'weatherai-search-history';
    const grid = document.getElementById('favorites-grid');
    const tabs = document.querySelectorAll('.favorites-tab');
    const clearBtn = document.getElementById('favorites-clear');
    const countEl = document.getElementById('favorites-count');
    const searchInput = document.getElementById('favorites-search');
    const sortSelect = document.getElementById('favorites-sort');
    const favoriteStatEl = document.getElementById('favorites-stat-count');
    const historyStatEl = document.getElementById('history-stat-count');
    let activeTab = 'favorites';
    let dictionary = {};

    function read(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function save(key, values) {
        localStorage.setItem(key, JSON.stringify(values.slice(0, 8)));
    }

    function getText(key, fallback) {
        return dictionary[key] || window.WeatherAILocales?.[document.documentElement.lang]?.[key] || fallback;
    }

    function openCity(name) {
        const url = new URL('../index.html', window.location.href);
        url.searchParams.set('city', name);
        window.location.href = url.toString();
    }

    function sortItems(items) {
        const mode = sortSelect?.value || 'recent';
        if (mode === 'recent') return [...items];
        const locale = document.documentElement.lang === 'kk' ? 'kk-KZ'
            : document.documentElement.lang === 'en' ? 'en-US' : 'ru-RU';
        return [...items].sort((a, b) => {
            const result = a.localeCompare(b, locale, { sensitivity: 'base' });
            return mode === 'za' ? -result : result;
        });
    }

    function render() {
        const favorites = read(FAVORITES_KEY);
        const history = read(HISTORY_KEY);
        favoriteStatEl.textContent = String(favorites.length);
        historyStatEl.textContent = String(history.length);

        const query = (searchInput?.value || '').trim().toLocaleLowerCase();
        const sourceItems = activeTab === 'favorites' ? favorites : history;
        const filtered = sourceItems.filter((name) =>
            !query || name.toLocaleLowerCase().includes(query)
        );
        const items = sortItems(filtered);
        grid.replaceChildren();
        clearBtn.textContent = activeTab === 'favorites'
            ? getText('favorites-clear', 'Clear favorites')
            : getText('history-clear', 'Clear history');
        countEl.textContent = `${items.length} ${activeTab === 'favorites'
            ? getText('favorites-count', 'favorites')
            : getText('history-count', 'history')}`;

        if (!items.length) {
            const empty = document.createElement('p');
            empty.className = 'favorites-empty';
            empty.textContent = activeTab === 'favorites'
                ? getText('noFavorites', 'No favorite cities')
                : getText('noHistory', 'Search history is empty');
            grid.appendChild(empty);
            return;
        }

        items.forEach((name) => {
            const card = document.createElement('article');
            card.className = 'favorite-card';
            const head = document.createElement('div');
            head.className = 'favorite-card-head';
            const title = document.createElement('h2');
            title.className = 'favorite-card-name';
            title.textContent = name;
            const icon = document.createElement('i');
            icon.className = activeTab === 'favorites' ? 'fa-solid fa-star favorite-card-icon' : 'fa-solid fa-clock favorite-card-icon';
            head.append(title, icon);

            let meta = null;
            if (activeTab === 'history') {
                meta = document.createElement('p');
                meta.className = 'favorite-card-meta';
                meta.textContent = getText('favorites-recent-item', 'Recently viewed');
            }

            const actions = document.createElement('div');
            actions.className = `favorite-card-actions${activeTab === 'history' ? ' is-history' : ''}`;
            const open = document.createElement('button');
            open.type = 'button';
            open.className = 'favorite-card-open';
            open.innerHTML = '<i class="fa-solid fa-cloud-sun" aria-hidden="true"></i>';
            const openText = document.createElement('span');
            openText.textContent = getText('favorites-open', 'Open weather');
            open.appendChild(openText);
            open.addEventListener('click', () => openCity(name));
            actions.appendChild(open);

            if (activeTab === 'favorites') {
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'favorite-card-remove';
                remove.setAttribute('aria-label', getText('favorites-remove', 'Remove from favorites'));
                remove.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
                remove.addEventListener('click', () => {
                    save(FAVORITES_KEY, read(FAVORITES_KEY).filter((city) => city !== name));
                    render();
                });
                actions.appendChild(remove);
            } else {
                const favorite = document.createElement('button');
                favorite.type = 'button';
                favorite.className = 'favorite-card-favorite';
                favorite.setAttribute('aria-label', getText('favorites-add', 'Add to favorites'));
                favorite.innerHTML = '<i class="fa-solid fa-star" aria-hidden="true"></i>';
                favorite.addEventListener('click', () => {
                    const next = [name, ...read(FAVORITES_KEY).filter((city) => city !== name)];
                    save(FAVORITES_KEY, next);
                    favorite.classList.add('active');
                    render();
                });
                actions.appendChild(favorite);

                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'favorite-card-remove';
                remove.setAttribute('aria-label', getText('history-remove', 'Remove from history'));
                remove.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
                remove.addEventListener('click', () => {
                    save(HISTORY_KEY, read(HISTORY_KEY).filter((city) => city !== name));
                    render();
                });
                actions.appendChild(remove);
            }

            card.append(head);
            if (meta) card.append(meta);
            card.append(actions);
            grid.appendChild(card);
        });
    }

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activeTab = tab.dataset.tab || 'favorites';
            tabs.forEach((item) => {
                const isActive = item === tab;
                item.classList.toggle('active', isActive);
                item.setAttribute('aria-selected', String(isActive));
            });
            grid.setAttribute('aria-labelledby', tab.id);
            render();
        });
    });

    clearBtn.addEventListener('click', () => {
        save(activeTab === 'favorites' ? FAVORITES_KEY : HISTORY_KEY, []);
        render();
    });

    searchInput?.addEventListener('input', render);
    sortSelect?.addEventListener('change', render);

    window.addEventListener('weatherai:langchange', (event) => {
        dictionary = event.detail?.dictionary || {};
        render();
    });
    render();
})();
