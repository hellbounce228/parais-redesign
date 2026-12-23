'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {cleanText, decode, esc} = require('./text.cjs');
const {baseUrl, trips} = require('./content.cjs');
const {dictionary, render} = require('./templates.cjs');

function expand(manifest, articles) {
  const pages = manifest.sections.map(item => {
    const html = articles.get(item.file.replace(/\.html?$/, '.html'))?.trim() || '';
    return { ...item, article: { html, summary: item.summary } };
  });
  const home = pages.find(p => p.file === 'index.htm');
  home.alias = true;
  pages.unshift({...home, file: 'index.html', alias: false});
  for (const trip of trips) {
    pages.push({
      file:'tours/' + trip.slug + '.html', title:trip.title, group:trip.kind === 'Экскурсия' ? 1 : 0,
      lang:'ru', image:trip.image, trip
    });
  }
  for (const [lang, translation] of Object.entries(dictionary)) {
    pages.push({file:lang + '/index.html', lang, title:translation.title, image:'waterfall'});
  }
  return {...manifest, pages, gallery:new Set(manifest.gallery)};
}

function compose(manifest, articles, assets) {
  const site = expand(manifest, articles);
  const published = new Map(assets);
  const pages = site.pages.filter(p => !p.alias && p.file !== '404.html');
  const searchable = [...pages.filter(p => p.trip), ...pages.filter(p => !p.trip && p.lang === 'ru')];

  for (const page of site.pages) published.set(page.file, render(page, site));
  const search = searchable.map(page => {
    const trip = page.trip;
    const copy = trip ? [trip.kind, trip.duration, trip.season, trip.price, ...trip.terms, trip.intro, ...trip.steps.flat()].join(' ')
      : cleanText(page.article?.html || published.get(page.file).split('<main id="main">')[1].split('</main>')[0]);
    return {file: page.file, title: page.title, copy: copy.slice(0,60000)};
  });
  published.set('assets/js/search-index.js', 'window.paraisIndex = ' + JSON.stringify(search).replaceAll('<','\\u003c') + ';\n');

  const urls = pages.map(page => baseUrl + (page.file === 'index.html' ? '' : encodeURI(page.file)));
  published.set('sitemap.xml', [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(url => '  <url><loc>' + esc(url) + '</loc></url>'),
    '</urlset>', ''
  ].join('\n'));
  published.set('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + baseUrl + 'sitemap.xml\n');
  published.set('.nojekyll', '');
  published.set('.htaccess', [
    'DirectoryIndex index.html index.htm',
    'AddDefaultCharset UTF-8',
    'ErrorDocument 404 /404.html',
    '<IfModule mod_alias.c>',
    '  RedirectMatch 301 ^/reference/index\\.php$ /reference/index.html',
    '  RedirectMatch 301 ^/photo(?:/.*)?$ /gallery.html',
    '  RedirectMatch 301 ^/lauga_villa_gallery(?:/.*)?$ /accommodationIc.htm',
    '  RedirectMatch 302 ^/ayda/ayda\\.php$ /Sitetree.htm',
    '  RedirectMatch 301 ^/toures\\.htm$ /tourIceland.htm',
    '</IfModule>', ''
  ].join('\n'));
  return {site, published};
}

function checkSite(site, published) {
  const problems = new Set();
  const notes = new Set();
  const ids = new Map();
  for (const page of site.pages) {
    const html = published.get(page.file);
    const list = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => decode(match[1]));
    if (new Set(list).size !== list.length) problems.add(page.file + ' - повторяется id');
    ids.set(page.file, new Set(list));
    if (!html.includes('<meta charset="utf-8">') || !html.includes('lang="' + page.lang + '"')) {
      problems.add(page.file + ' - проверьте язык и кодировку');
    }
    if ((html.match(/<h1\b/g) || []).length !== 1) problems.add(page.file + ' - нужен один заголовок h1');
    if (/\s(?:src|href)="(?:javascript:|data:|undefined|[^"]*\/undefined")/i.test(html)) {
      problems.add(page.file + ' - некорректная ссылка');
    }
    if (!html.includes('parais.ico') || !html.includes('paraislogolit.gif')) {
      problems.add(page.file + ' - нет логотипа или иконки');
    }
  }
  let links = 0;
  for (const page of site.pages) {
    const html = published.get(page.file);
    for (const match of html.matchAll(/\s(?:src|href)="([^"]+)"/gi)) {
      const value = decode(match[1]);
      if (/^(?:https?:|tel:|mailto:)/i.test(value)) continue;
      const [address, anchor] = value.split('#');
      const name = address.split('?')[0];
      const parts = name.startsWith('/') ? [] : page.file.split('/').slice(0,-1);
      for (const part of name.split('/')) {
        if (part === '..') parts.pop();
        else if (part && part !== '.') parts.push(part);
      }
      let target = name ? parts.join('/') || 'index.html' : page.file;
      try { target = decodeURIComponent(target); } catch { /* Keep the original filename. */ }
      if (!published.has(target)) problems.add(page.file + ' → ' + value);
      else if (anchor && ids.has(target) && !ids.get(target).has(anchor)) notes.add(page.file + ' → ' + value);
      links++;
    }
  }
  if (problems.size) throw new Error([...problems].join('\n'));
  return {links, notes: [...notes]};
}

// Generate into a fresh directory. The site from the previous release stays usable.
function buildSite() {
  const root = path.join(__dirname, '..');
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8'));
  const assets = new Map();
  const articles = new Map();
  for (const item of manifest.sections) {
    const file = item.file.replace(/\.html?$/, '.html');
    const article = path.join(__dirname, 'articles', file);
    if (fs.existsSync(article)) articles.set(file, fs.readFileSync(article, 'utf8'));
  }
  for (const file of manifest.assets) {
    assets.set(file, fs.readFileSync(path.join(root, file)));
  }
  const {site, published} = compose(manifest, articles, assets);
  const {links, notes} = checkSite(site, published);
  if (notes.length) throw new Error(notes.join('\n'));

  const dest = fs.mkdtempSync(path.join(__dirname, 'site-'));
  for (const [file, data] of published) {
    const address = path.resolve(dest, file);
    if (!address.startsWith(dest + path.sep)) throw new Error('Некорректный путь - ' + file);
    fs.mkdirSync(path.dirname(address), {recursive:true});
    fs.writeFileSync(address, data, {flag:'wx'});
  }
  console.log('Страниц - ' + site.pages.length + ', ссылок - ' + links);
  console.log('Сайт - ' + dest);
}

buildSite();
