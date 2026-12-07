"""Build static Field Notes pages from locally stored Markdown sources."""
from __future__ import annotations

import datetime as dt
import html
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

import markdown
import yaml
from markdown.extensions import Extension
from markdown.treeprocessors import Treeprocessor

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / '_journal-drafts'
OUTPUT = ROOT / 'journal'
SLUG = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
POSITION = re.compile(r'^\d{1,3}%\s+\d{1,3}%$')


def portfolio_identifiers():
    """Read identifiers from the single JavaScript portfolio source, failing closed."""
    source = (ROOT / 'portfolio-data.js').read_text(encoding='utf-8')
    records = source.split('const portfolioObjects = [', 1)
    if len(records) != 2 or '];' not in records[1]:
        raise ValueError('Cannot find portfolioObjects in portfolio-data.js')
    records = records[1].split('];', 1)[0]
    starts = list(re.finditer(r"(?m)^  \{id:'([a-z0-9-]+)', primaryRevision:'([a-z0-9-]+)'", records))
    if not starts:
        raise ValueError('Cannot read portfolio IDs; check portfolio-data.js formatting')
    result = {}
    for i, match in enumerate(starts):
        object_id, primary = match.groups()
        end = starts[i + 1].start() if i + 1 < len(starts) else len(records)
        entry = records[match.start():end]
        revisions = re.findall(r"\{id:'([a-z0-9-]+)', number:\s*\d+", entry)
        if object_id in result or not revisions or len(revisions) != len(set(revisions)) or primary not in revisions:
            raise ValueError(f'Invalid or duplicate IDs for portfolio object {object_id}')
        result[object_id] = set(revisions)
    if records.count('primaryRevision:') != len(starts):
        raise ValueError('Cannot read all portfolio IDs; check portfolio-data.js formatting')
    return result


def validate_relationships(meta, portfolio):
    for key in ('relatedObjects', 'relatedRevisions'):
        if len(meta[key]) != len(set(meta[key])):
            raise ValueError(f"Article {meta['id']}: duplicate {key} relationship")
    for object_id in meta['relatedObjects']:
        if object_id not in portfolio:
            raise ValueError(f"Article {meta['id']}: unknown object '{object_id}'; check portfolio-data.js")
    for reference in meta['relatedRevisions']:
        parts = reference.split(':')
        if len(parts) != 2 or parts[0] not in portfolio:
            raise ValueError(f"Article {meta['id']}: invalid revision '{reference}'; use object-id:revision-id")
        if parts[1] not in portfolio[parts[0]]:
            raise ValueError(f"Article {meta['id']}: revision '{parts[1]}' does not belong to object '{parts[0]}'")


def esc(value):
    return html.escape(str(value), quote=True)


def asset_url(value, prefix):
    """Paths beginning assets/ are relative to the site root, including project sites."""
    return prefix + value if value.startswith('assets/') else value


class ImageFigures(Treeprocessor):
    def run(self, root):
        for parent in root.iter():
            for index, child in enumerate(list(parent)):
                if child.tag != 'p' or len(child) != 1 or child[0].tag != 'img' or (child.text or '').strip() or (child[0].tail or '').strip():
                    continue
                image = child[0]
                image.set('src', asset_url(image.get('src', ''), '../../'))
                image.set('loading', 'lazy')
                image.set('decoding', 'async')
                figure = ET.Element('figure')
                figure.append(image)
                caption = image.attrib.pop('title', '')
                if caption:
                    ET.SubElement(figure, 'figcaption').text = caption
                parent.remove(child)
                parent.insert(index, figure)
        for image in root.iter('img'):
            image.set('src', asset_url(image.get('src', ''), '../../'))
            image.set('loading', 'lazy')
            image.set('decoding', 'async')


class Figures(Extension):
    def extendMarkdown(self, md):
        md.treeprocessors.register(ImageFigures(md), 'field-note-images', 5)


def date_value(value, name, optional=False):
    if optional and not value:
        return ''
    try:
        return dt.date.fromisoformat(str(value)).isoformat()
    except ValueError as exc:
        raise ValueError(f'{name} must be a date in YYYY-MM-DD format') from exc


def read_article(path):
    text = path.read_text(encoding='utf-8-sig')
    parts = re.split(r'^---\s*$', text, maxsplit=2, flags=re.MULTILINE)
    if len(parts) != 3 or parts[0].strip():
        raise ValueError(f'{path.name}: expected YAML front matter between --- lines')
    meta = yaml.safe_load(parts[1]) or {}
    if not isinstance(meta, dict):
        raise ValueError(f'{path.name}: front matter must be a mapping')
    if meta.get('published') is not True:
        return None
    for key in ('id', 'slug', 'title', 'date', 'category', 'excerpt'):
        if not meta.get(key):
            raise ValueError(f'{path.name}: missing {key}')
    for key in ('id', 'slug'):
        if not isinstance(meta[key], str) or not SLUG.fullmatch(meta[key]):
            raise ValueError(f'{path.name}: {key} must contain lowercase letters, digits and hyphens')
    meta['date'] = date_value(meta['date'], 'date')
    meta['updated'] = date_value(meta.get('updated'), 'updated', True)
    meta['language'] = meta.get('language') or 'en'
    if not re.fullmatch(r'[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*', str(meta['language'])):
        raise ValueError(f'{path.name}: invalid language tag')
    for key in ('tags', 'relatedObjects', 'relatedRevisions'):
        meta[key] = meta.get(key) or []
        if not isinstance(meta[key], list) or not all(isinstance(item, str) for item in meta[key]):
            raise ValueError(f'{path.name}: {key} must be a list of strings')
    meta['cover'] = meta.get('cover') or ''
    meta['coverAlt'] = meta.get('coverAlt') or ''
    if meta['cover'] and not meta['coverAlt']:
        raise ValueError(f'{path.name}: coverAlt is required when cover is set')
    meta['coverPosition'] = meta.get('coverPosition') or '50% 50%'
    if not POSITION.fullmatch(str(meta['coverPosition'])) or any(int(part[:-1]) > 100 for part in meta['coverPosition'].split()):
        raise ValueError(f'{path.name}: coverPosition must be two percentages between 0% and 100%')
    body = markdown.markdown(parts[2], extensions=['extra', Figures()])
    words = len(re.findall(r'\b\w+\b', parts[2], flags=re.UNICODE))
    meta['readingMinutes'] = max(1, (words + 199) // 200)
    return meta, body


def page(title, description, prefix, content, lang='en'):
    nav = ''.join(f'<a href="{prefix}{target}">{label}</a>' for target, label in [('#gallery', 'Gallery'), ('#equipment', 'Equipment'), ('journal/', 'Field Notes'), ('#about', 'About'), ('#contact', 'Contact')])
    return f'''<!doctype html>
<html lang="{esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{esc(description)}"><title>{esc(title)} — Maurice Astrophotography</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{prefix}style.css"><link rel="stylesheet" href="{prefix}journal.css"></head>
<body class="journal-page"><a class="skip-link" href="#main-content">Skip to content</a>
<header class="site-header"><a class="brand" href="{prefix}" aria-label="Maurice, home">MAURICE<span>ASTROPHOTOGRAPHY</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span><span class="sr-only">Menu</span></button><nav class="site-nav" id="site-nav" aria-label="Main navigation">{nav}</nav></header>
<main id="main-content">{content}</main><footer class="journal-footer"><a href="{prefix}">Maurice · Astrophotography</a><a href="{prefix}journal/">Field Notes</a></footer>
<script src="{prefix}journal-nav.js" defer></script></body></html>'''


def cover(meta, prefix, lazy=True):
    if not meta['cover']:
        return ''
    return f'<img src="{esc(asset_url(meta["cover"], prefix))}" alt="{esc(meta["coverAlt"])}" style="object-position:{esc(meta["coverPosition"])}" {"loading=lazy" if lazy else "fetchpriority=high"} decoding="async">'


def article_page(meta, body):
    updated = f' · Updated <time datetime="{esc(meta["updated"])}">{esc(meta["updated"])}</time>' if meta['updated'] else ''
    tags = ''.join(f'<span>{esc(tag)}</span>' for tag in meta['tags'])
    cover_html = f'<figure class="article-cover">{cover(meta, "../../", False)}</figure>' if meta['cover'] else ''
    relationships = [(item, '') for item in meta['relatedObjects']] + [tuple(item.split(':')) for item in meta['relatedRevisions']]
    links = []
    for obj, rev in relationships:
        suffix = '&amp;revision=' + esc(rev) if rev else ''
        label = esc(obj) + (' · ' + esc(rev) if rev else '')
        links.append(f'<li><a href="../../?object={esc(obj)}{suffix}" data-object="{esc(obj)}" data-revision="{esc(rev)}">{label}</a></li>')
    links = ''.join(links)
    related = f'<section class="related-photographs"><h2>Related photographs</h2><ul>{links}</ul></section><script src="../../portfolio-data.js" defer></script><script src="../../journal-related.js" defer></script>' if links else ''
    content = f'''<article class="field-article" lang="{esc(meta["language"])}"><header class="article-header"><a class="journal-back" href="../">← All Field Notes</a><p class="eyebrow">{esc(meta["category"])}</p><h1>{esc(meta["title"])}</h1><p class="article-meta"><time datetime="{esc(meta["date"])}">{esc(meta["date"])}</time>{updated} · {meta["readingMinutes"]} min read</p><p class="article-excerpt">{esc(meta["excerpt"])}</p></header>{cover_html}<div class="article-body">{body}</div><div class="article-tags">{tags}</div>{related}<a class="journal-back article-end" href="../">← Back to Field Notes</a></article>'''
    return page(meta['title'], meta['excerpt'], '../../', content, meta['language'])


def index_page(articles):
    items = []
    for index, (meta, _) in enumerate(articles):
        image = cover(meta, '../')
        feature = ' is-featured' if len(articles) >= 3 and index == 0 else ''
        picture = f'<div class="note-image">{image}</div>' if image else ''
        items.append(f'''<article class="note-entry{feature}{' has-image' if image else ''}"><a href="{esc(meta['slug'])}/">{picture}<div class="note-copy"><p class="note-meta">{esc(meta['category'])} · <time datetime="{esc(meta['date'])}">{esc(meta['date'])}</time></p><h2>{esc(meta['title'])}</h2><p>{esc(meta['excerpt'])}</p><span class="note-link">Read the note ↗</span></div></a></article>''')
    listing = f'<div class="notes-list">{"".join(items)}</div>' if items else '<p class="notes-empty">The first field notes are taking shape. More stories from beneath the stars will follow.</p>'
    content = f'''<section class="journal-intro"><p class="eyebrow">The stories behind the images</p><h1>Field Notes<span>.</span></h1><p>Thoughts, experiments and discoveries from nights beneath the stars.</p></section><section class="journal-listing" aria-label="Published field notes">{listing}</section>'''
    return page('Field Notes', 'Thoughts, experiments and discoveries from nights beneath the stars.', '../', content)


def build():
    sources = sorted(SOURCES.glob('*.md')) if SOURCES.exists() else []
    articles = [result for path in sources if (result := read_article(path)) is not None]
    portfolio = portfolio_identifiers()
    for meta, _ in articles:
        validate_relationships(meta, portfolio)
    ids = [meta['id'] for meta, _ in articles]
    slugs = [meta['slug'] for meta, _ in articles]
    if len(ids) != len(set(ids)) or len(slugs) != len(set(slugs)):
        raise ValueError('Published article IDs and slugs must be unique')
    articles.sort(key=lambda item: (item[0]['date'], item[0]['id']), reverse=True)
    # Validate all inputs and render every page before changing any published output.
    pages = {meta['slug']: article_page(meta, body) for meta, body in articles}
    overview = index_page(articles)
    manifest_path = OUTPUT / 'index.json'
    previous = json.loads(manifest_path.read_text(encoding='utf-8')) if manifest_path.exists() else []
    if not isinstance(previous, list) or any(not isinstance(item, dict) or not isinstance(item.get('slug'), str) or not SLUG.fullmatch(item['slug']) for item in previous):
        raise ValueError('Invalid existing journal index; no output changed')
    managed = {item['slug'] for item in previous}
    for slug in pages:
        if slug not in managed and (OUTPUT / slug / 'index.html').exists():
            raise ValueError(f'Cannot overwrite an unmanaged page at journal/{slug}/index.html')
    OUTPUT.mkdir(exist_ok=True)
    for slug, rendered in pages.items():
        folder = OUTPUT / slug
        folder.mkdir(exist_ok=True)
        (folder / 'index.html').write_text(rendered, encoding='utf-8')
    (OUTPUT / 'index.html').write_text(overview, encoding='utf-8')
    manifest_path.write_text(json.dumps([meta for meta, _ in articles], ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for entry in previous:
        slug = entry['slug']
        if slug not in pages:
            old_page = OUTPUT / slug / 'index.html'
            if old_page.is_file():
                old_page.unlink()
            if old_page.parent.is_dir() and not any(old_page.parent.iterdir()):
                old_page.parent.rmdir()
    print(f'Generated {len(articles)} published Field Notes.')


if __name__ == '__main__':
    try:
        build()
    except (OSError, ValueError, yaml.YAMLError) as exc:
        sys.exit(f'Field Notes build failed: {exc}')
