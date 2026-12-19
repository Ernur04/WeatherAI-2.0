#!/usr/bin/env python3
"""Подставляет настоящий адрес сайта вместо заглушки https://YOUR-DOMAIN/ в canonical, og:url,
og:image и twitter:image всех HTML-страниц.

Использование:
    python3 tools/set_site_url.py https://example.kz/            # подставить адрес
    python3 tools/set_site_url.py https://user.github.io/WeatherAI-2.0/   # сайт в подпапке
    python3 tools/set_site_url.py --check                         # найти оставшиеся заглушки
Адрес должен заканчиваться на «/» (если забыли, добавится сам).
"""
import pathlib
import sys

PLACEHOLDER = 'https://YOUR-DOMAIN/'
ROOT = pathlib.Path(__file__).resolve().parent.parent


def html_files():
    return sorted(ROOT.rglob('*.html'))


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2

    if sys.argv[1] == '--check':
        left = [p for p in html_files() if PLACEHOLDER in p.read_text(encoding='utf-8')]
        for p in left:
            print('Заглушка осталась в', p.relative_to(ROOT))
        print('Готово: заглушек нет.' if not left else f'Файлов с заглушкой: {len(left)}')
        return 1 if left else 0

    url = sys.argv[1].strip()
    if not url.startswith(('http://', 'https://')):
        print('Адрес должен начинаться с http:// или https://')
        return 2
    if not url.endswith('/'):
        url += '/'

    changed = 0
    for p in html_files():
        text = p.read_text(encoding='utf-8')
        if PLACEHOLDER in text:
            p.write_text(text.replace(PLACEHOLDER, url), encoding='utf-8', newline='\n')
            changed += 1
    print(f'Обновлено файлов: {changed}, адрес сайта: {url}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
