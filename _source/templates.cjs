const {esc} = require('./text.cjs');
const {email, baseUrl, social, nav, slides, trips} = require('./content.cjs');

const icons = {
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  photo: '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 20 6-6 3 3 5-6 4 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5.5 5.5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  menu: '<path d="M2 6h20M2 12h20M2 18h20"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
  zoom: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>'
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const logo = 'лого';

const languages = [
  ['index.html', 'RU', 'Русский', 'ru'],
  ['en/index.html', 'EN', 'English', 'en'],
  ['fr/index.html', 'FR', 'Français', 'fr'],
  ['russneskirleidsogumenn.htm', 'IS', 'Íslenska', 'is']
];

const dictionary = {
  en: {
    title: 'Welcome to Iceland', caption: 'Local guides in Reykjavík', tours: 'Our trips',
    intro: 'From Reykjavík we plan day trips, guided holidays and private journeys around Iceland. Tell us when you are coming and what you would like to see.',
    button: 'Email a guide', gallery: 'Photo gallery', home: 'Home',
    sections: [
      ['The Golden Circle', 'Visit Þingvellir, watch Strokkur erupt and walk to the rim of Gullfoss on a day trip from Reykjavík.'],
      ['The South Coast', 'Travel past waterfalls to the black sands and basalt cliffs near Vík.'],
      ['The Ring Road', 'Allow eight to fourteen days for the northern lakes, the Eastfjords and Jökulsárlón glacier lagoon.']
    ]
  },
  fr: {
    title: 'Bienvenue en Islande', caption: 'Guides locaux à Reykjavík', tours: 'Nos circuits',
    intro: 'Depuis Reykjavík, nous organisons des excursions à la journée et des séjours privés dans toute l’Islande. Écrivez-nous en précisant vos dates et vos envies.',
    button: 'Écrire à un guide', gallery: 'Galerie photo', home: 'Accueil',
    sections: [
      ['Le Cercle d’or', 'Au départ de Reykjavík, découvrez Þingvellir, le geyser Strokkur et les chutes de Gullfoss en une journée.'],
      ['La côte sud', 'Suivez la route des cascades jusqu’aux plages de sable noir et aux falaises de basalte près de Vík.'],
      ['Le tour de l’île', 'Prévoyez huit à quatorze jours pour explorer les lacs du Nord, les fjords de l’Est et la lagune glaciaire de Jökulsárlón.']
    ]
  }
};

function render(page, site) {
  const { file, title, group, lang, image, trip, article } = page;
  const captions = site.captions;
  const home = file === 'index.html' || file === 'index.htm';
  const contact = nav[7][0];
  const gallery = 'gallery.html';
  const prefix = '../'.repeat(file.split('/').length - 1);
  const url = path => prefix + path;
  const book = name => url(contact) + (name ? '?tour=' + encodeURIComponent(name) : '') + '#request';
  const t = lang === 'is' ? {
    title, home: 'Heim', tours: 'Þjónusta', gallery: 'Myndasafn', button: 'Hafa samband'
  } : dictionary[lang];
  const photo = (key, alt = captions[key], eager = false) =>
    `<img src="${esc(encodeURI(url(site.media[key])))}" alt="${esc(alt || '')}" ${eager ? 'fetchpriority="high"' : 'loading="eager"'} decoding="auto">`;
  const link = (path, text, type = 'text-link') =>
    `<a class="${type}" href="${esc(path)}">${esc(text)}</a>`;
  const brand = `<a class="brand" href="${url(t ? file : 'index.html')}" aria-label="Parais Iceland">${logo}</a>`;
  const languageMenu = `<div class="languages">
    <button type="button" aria-controls="language-list" aria-expanded="false">${languages.find(l => l[3] === lang)[1]}</button>
    <div id="language-list">${languages.map(([path, code, name, id]) => `<a href="${url(path)}" hreflang="${id}" lang="${id}" ${id === lang ? 'aria-current="true"' : ''}>${name}</a>`).join('')}</div>
  </div>`;

  function header() {
    const menu = t ? `<a href="${url(file)}">${t.home}</a><a href="#tours">${t.tours}</a><a href="${url(gallery)}">${t.gallery}</a>`
      : nav.slice(0,9).map(([path, name], i) =>
        `<a href="${url(path)}"${group === i ? ` aria-current="${file === path ? 'page' : 'true'}"` : ''}>${name}</a>`).join('\n          ');
    return `<header id="top" class="wrap site-head">
      <div class="masthead">
        ${brand}
        <div class="tools">
          ${t ? '' : `<a class="photo-link journal-link" href="${url(nav[9][0])}">Мой дом Исландия</a>`}
          <a class="photo-link" href="${url(gallery)}">${icon('photo')} ${t?.gallery || 'Фотогалерея'}</a>
          ${!t ? `<button class="icon-button search-open" type="button" aria-label="Поиск по сайту" aria-controls="search" data-search>${icon('search')}</button>` : ''}
          ${languageMenu}
          ${link(t ? 'mailto:' + email : book(), t?.button || 'Написать гиду', 'button small')}
          <button class="mobile-toggle icon-button" aria-expanded="false" aria-controls="sections" aria-label="${lang === 'is' ? 'Valmynd' : t ? 'Menu' : 'Меню'}">${icon('menu')}${icon('close')}</button>
        </div>
      </div>
      <nav id="sections" aria-label="${t?.tours || 'Разделы сайта'}">
        ${menu}
        <div class="mobile-tools">
          ${t ? '' : `<a class="journal-link" href="${url(nav[9][0])}">Мой дом Исландия</a>`}
          <a href="${url(gallery)}">${icon('photo')} ${t?.gallery || 'Фотогалерея'}</a>
          ${link(t ? 'mailto:' + email : book(), t?.button || 'Написать гиду', 'button')}
        </div>
      </nav>
    </header>`;
  }

  function footer() {
    if (t) return `<footer class="site-foot"><div class="wrap foot-line">${brand}<a href="mailto:${email}">${email}</a>${link('#top', t.home, 'text-link')}</div></footer>`;
    const footerLink = ([file, label]) => `<a href="${url(file)}">${label}</a>`;
    return `<footer class="site-foot">
      <div class="wrap">
        <div class="foot-main">
          <div>${brand}<p>Рейкьявик, Исландия</p><a class="foot-email" href="mailto:${email}">${email}</a></div>
          <div><h2>Поездки</h2>${nav.slice(0,5).map(footerLink).join('')}</div>
          <div><h2>Об острове</h2>${[...nav.slice(5,7), nav[9], ['news.htm','Новости'], ['news_archiv.htm','Хроника событий']].map(footerLink).join('')}</div>
          <div><h2>Parais</h2>${[nav[7], ['contactes/paraisGuides.htm','Наши гиды'], [gallery,'Фотогалерея'], nav[8]].map(footerLink).join('')}
            <a href="${social.instagram}">Instagram</a></div>
        </div>
        <div class="foot-line"><span>© Parais Iceland ehf.</span><a href="${url('Sitetree.htm')}">Карта сайта</a>
          <a class="to-top" href="#top">Наверх</a></div>
      </div>
    </footer>
    <dialog id="search" class="search-box" aria-labelledby="search-title">
      <div class="dialog-head"><h2 id="search-title">Поиск по сайту</h2>
        <button class="icon-button" data-close aria-label="Закрыть">${icon('close')}</button>
      </div>
      <label class="query">${icon('search')}<input type="search" placeholder="Например, водопады" aria-label="Поисковый запрос" autofocus></label>
      <p class="search-status" role="status"></p><div class="results"></div>
    </dialog>`;
  }

  function hero() {
    return `<section class="hero wrap" aria-label="Пейзажи Исландии" data-slides>
      ${slides.map(([key, place, region], i) => `<figure data-slide class="slide ${i === 0 ? 'active' : ''}" aria-hidden="${i !== 0}">
        ${photo(key, captions[key], i === 0)}
        <figcaption>${icon('pin')} ${place}<span>${region}</span></figcaption>
      </figure>`).join('\n      ')}
      <div class="hero-intro">
        <p class="overline">Путешествия с местными гидами</p>
        <h1>Добро пожаловать<br><em>в Исландию!</em></h1>
        <p class="lead">Индивидуальные и семейные туры, фотопутешествия и экскурсии на русском языке с гидами из Рейкьявика.</p>
        ${link('#journeys','Выбрать путешествие','button light')}
      </div>
      <div class="slide-controls" role="group" aria-label="Выбрать фотографию">
        ${slides.map(([, place], i) => `<button type="button" data-photo="${i}" aria-pressed="${i === 0}" aria-label="${esc(place)}"></button>`).join('')}
      </div>
    </section>`;
  }

  function card(item) {
    const { slug, image, title, kind, duration, season, price } = item;
    return `<article class="trip" data-kind="${kind}" data-season="${season}">
      <a href="${url('tours/' + slug + '.html')}">
        <div class="trip-photo">${photo(image, '')}<span>${kind}</span></div>
        <div class="trip-info">${icon('time')} ${duration}<i></i>${esc(price)}</div>
        <h3>${esc(title)}</h3>
      </a>
    </article>`;
  }

  function cards(items, heading, options = {}) {
    const choices = ['Все', 'Туры', 'Экскурсии', 'Фототуры', 'Зимой', 'Летом'];
    return `<section class="inner section" id="journeys">
      <div class="section-title"><h2>${heading}</h2>
        ${options.more ? link(url(nav[0][0]) + '#journeys', 'Все программы') : ''}
      </div>
      ${options.filter ? `<div class="filters" aria-label="Подбор программы" role="group">
        ${choices.map((choice, i) => `<button type="button" data-filter="${i}" aria-pressed="${!i}">${choice}</button>`).join('')}
      </div>` : ''}
      <div class="trip-grid">${items.map(card).join('\n      ')}</div>
    </section>`;
  }

  function homeContent() {
    return `${hero()}
    ${cards(trips.slice(0,3), 'Популярные маршруты', { more: true })}
    <section class="story wrap">
      <div class="story-image">${photo('arch')}${photo('puffins')}</div>
      <div class="story-copy">
        <p class="overline">О нас</p>
        <h2>Исландия -<br>наш дом</h2>
        <p>Мы живём в Исландии, знаем и любим её историю, вулканы и ледники, гейзеры и горячие источники, заснеженные вершины и огромные лавовые поля.</p>
        <p>У каждой долины свой характер. В одной его определяют окружающие горы, в другой - река, горячие источники или кратеры вулканов. Приезжайте с детьми и друзьями, мы покажем вам наши любимые места.</p>
        ${link(url('contactes/paraisGuides.htm'), 'Познакомиться с гидами')}
      </div>
    </section>
    <section class="inner section ideas">
      <div>
        <p class="overline">Перед поездкой</p>
        <h2>Поездка в Исландию</h2>
        ${[[nav[1][0],'Экскурсии на один день'],['routes/Familyin%20Iceland.htm','Поездки с детьми'],
           [nav[3][0],'Активный отдых'],[nav[4][0],'Где остановиться'],[nav[6][0],'Что взять в дорогу']].map(([href, label]) => link(url(href), label, 'line-link')).join('')}
      </div>
      <a class="gallery-teaser" href="${url(gallery)}">${photo('highlands')}
        <span>${icon('photo')} Фотогалерея</span>
      </a>
    </section>
    ${inquiry()}`;
  }

  function inquiry(name) {
    return `<section class="inquiry wrap">
      <div><h2>${name ? 'Обсудим поездку?' : 'Составим ваш маршрут'}</h2>
      <p>Напишите, когда вы прилетаете, сколько вас и что хочется увидеть.</p></div>
      ${link(book(name), 'Написать гиду', 'button light')}
    </section>`;
  }

  function crumb() {
    return `<nav class="crumb inner" aria-label="Путь по сайту">
      <a href="${url('index.html')}">Главная</a>
      ${group != null && nav[group][0] !== file ? `<a href="${url(nav[group][0])}">${nav[group][1]}</a>` : ''}
      <span aria-current="page">${esc(title)}</span>
    </nav>`;
  }

  function cover() {
    return `<div class="cover wrap">
      <div class="cover-photo">${photo(image, '', true)}</div><div><p class="overline">${trip ? esc(trip.kind) : 'Parais Iceland'}</p>
      <h1>${esc(title)}</h1>
      ${trip ? `<p class="duration">${icon('time')} ${trip.duration} · <span class="trip-season">${trip.season}</span><a class="mobile-price" href="#price">${esc(trip.price)}</a></p>` : ''}</div>
    </div>`;
  }

  function itinerary() {
    const downloads = (trip.documents || []).map(file =>
      link(url(file), site.documentNames[file], 'text-link')
    );
    return `${cover()}${crumb()}
      <section class="inner reading-layout">
        <article class="prose">
          <p class="opening">${esc(trip.intro)}</p>
          <h2>${esc(trip.heading || 'Программа экскурсии')}</h2>
          <ol class="itinerary">${trip.steps.map(([label, desc]) =>
            `<li><h3>${esc(label)}</h3><p>${esc(desc)}</p></li>`).join('\n          ')}</ol>
          <div class="program-links">
            ${link(url(trip.program), trip.linkLabel || 'Подробная программа')}
            ${downloads.join('\n            ')}
          </div>
        </article>
        <aside id="price" class="side-box">
          <h2>Стоимость</h2>
          <strong class="trip-price">${esc(trip.price)}</strong>
          ${trip.terms.map(text => `<p>${esc(text)}</p>`).join('\n          ')}
          ${link(book(title), 'Написать гиду', 'button')}
        </aside>
      </section>
      ${cards(trips.filter(item => item !== trip).slice(0,3), 'Другие поездки', { more: true })}`;
  }

  function album() {
    return `${crumb()}<section class="inner section compact">
      <div class="section-title"><h1>Фотогалерея</h1>
        <div class="networks">${link(social.album, 'Туристер','text-link')} ${link(social.instagram, 'Instagram','text-link')}</div>
      </div>
      <div class="mosaic">${[...site.gallery].map(id => [id, captions[id]]).map(([id, label], i) =>
        `<a href="${encodeURI(url(site.media[id]))}" data-gallery aria-label="${esc(label)}">${photo(id, label, i < 3)}<span>${icon('zoom')}</span></a>`).join('\n      ')}</div>
      <dialog id="viewer" aria-label="Просмотр фотографий">
        <button class="circle" data-close aria-label="Закрыть">${icon('close')}</button>
        <button class="photo-step" data-step="-1" aria-label="Предыдущая фотография">Назад</button>
        <figure><div class="viewer-photo"><img alt=""></div><figcaption aria-live="polite"></figcaption></figure>
        <button class="photo-step" data-step="1" aria-label="Следующая фотография">Далее</button>
      </dialog>
    </section>${inquiry()}`;
  }

  function form(guest = false) {
    return `<section class="request inner section compact" id="request">
      <div><p class="overline">${guest ? 'Гостевая книга' : 'Рейкьявик, Исландия'}</p>
        <h2>${guest ? 'Оставить отзыв' : 'Напишите нам'}</h2>
        <p>${guest ? 'Расскажите о вашей поездке. Отзывы появляются на сайте после проверки гидом. Для личного сообщения воспользуйтесь почтой.' : 'Расскажите, когда вы приезжаете, сколько вас и что хотите увидеть. Если мы на маршруте и не ответили на звонок, напишите нам.'}</p>
        ${guest ? '' : `<div class="phone-list">
          <a href="tel:+3548635478">Игорь Каревский <strong>+354 863 5478</strong></a>
          <a href="tel:+3548625478">Светлана Кабалина <strong>+354 862 5478</strong></a>
        </div>`}
        <a class="email" href="mailto:${email}">${icon('mail')} ${email}</a>
        ${link(social.instagram, 'Instagram', 'text-link')}
      </div>
      <form data-message="${guest ? 'Отзыв о поездке' : 'Путешествие в Исландию'}" action="mailto:${email}" method="post" enctype="text/plain">
        <label>Имя<input name="name" autocomplete="name" maxlength="80" required></label>
        ${guest ? '<label class="spam-check" aria-hidden="true">Компания<input name="company" tabindex="-1" autocomplete="off"></label>' : '<label>Электронная почта<input type="email" name="email" autocomplete="email" maxlength="150" required></label>'}
        ${guest ? '' : `<label>Даты поездки<input name="dates" maxlength="80"></label>
        <label>Число гостей<input type="number" min="1" max="150" name="people" value="2"></label>
        <label class="wide">Программа<select name="tour"><option>Индивидуальный маршрут</option>${trips.map(item => `<option>${esc(item.title)}</option>`).join('')}</select></label>`}
        <label class="wide">${guest ? 'Отзыв' : 'Что хотелось бы увидеть?'}<textarea rows="4" name="message" maxlength="1600" required></textarea></label>
        ${guest ? '<label class="wide consent" hidden><input type="checkbox" name="publish" value="yes"> Согласен на публикацию имени и отзыва</label>' : ''}
        <div class="wide form-actions"><button type="submit" class="button">Открыть почту</button>
        <button type="button" data-copy>Скопировать текст</button></div>
        <p class="wide form-status" role="status">Письмо откроется в почтовом приложении. Отправку вы подтвердите там.</p>
        <textarea class="wide" aria-label="Текст письма" data-plain readonly rows="6" hidden></textarea>
      </form>
    </section>`;
  }

  function sitemap() {
    const list = pages => pages.map(p => `<a href="${encodeURI(url(p.file))}">${esc(p.title)}</a>`).join('');
    return `${crumb()}<section class="inner section compact"><h1>Карта сайта</h1><div class="map-grid">
      ${nav.map(([href, label], index) => `<section><h2>${label}</h2>${list(site.pages.filter(p => p.group === index))}</section>`).join('')}
      <section><h2>Другие страницы</h2>${list(site.pages.filter(p => p.group == null && !p.alias && ![file,'404.html'].includes(p.file)))}</section>
      <section><h2>Документы</h2>${site.documents.map(doc => `<a href="${esc(url(doc.split('/').map(encodeURIComponent).join('/')))}">${esc(site.documentNames[doc] || doc.split('/').pop())}</a>`).join('')}</section>
    </div></section>`;
  }

  function routeList() {
    const options = [
      ['routesP2.htm', 'Жемчужины Севера', '13 дней', 'myvatn'],
      ['routesP3.htm', 'Лёд и огонь', '6 дней', 'gluggafoss'],
      ['routesP4.htm', 'Вокруг Исландии', '10 дней', 'kirkjufell'],
      ['Familyin%20Iceland.htm', 'По югу с детьми', '6 дней', 'pony'],
      ['FamilyinIceland.htm', 'К вулканам и айсбергам', '5-8 дней', 'jokull'],
      ['GGWru.htm', 'Ледники, гейзеры и водопады', '7 дней', 'svartifoss']
    ];
    return `<div class="route-list">${options.map(([path, name, days, picture]) =>
      `<a href="${path}">${photo(picture, '')}<span>${name}<small>${days}</small></span></a>`
    ).join('')}</div>`;
  }

  function sectionPage() {
    const isTours = file === nav[0][0];
    const isGuides = file === nav[1][0];
    const isContact = file === contact;
    const guest = file === 'reference/index.html';
    const entries = site.pages.filter(p => p.group === group && p.file !== file && !p.trip && !p.alias);
    if (guest) entries.push(...site.pages.filter(p => [nav[9][0], 'news.htm', 'My_House_Iceland/artiklesP5.htm'].includes(p.file)));
    const aside = entries.length ? `<aside class="side-links">
      <h2>${esc(nav[group]?.[1] || 'Также на сайте')}</h2>
      ${entries.map(p => link(encodeURI(url(p.file)), p.title, 'line-link')).join('')}
    </aside>` : '';
    const copy = article?.html || '';
    const routes = file === 'routes/routes.htm' ? routeList() : '';
    const content = copy || aside ? `<div class="inner reading-layout ${aside ? '' : 'single'}">
        <article class="prose">${routes}${copy}</article>
        ${aside}
      </div>` : '';
    return `${cover()}${crumb()}
    ${isTours ? cards(trips, 'Выберите путешествие', { filter: true }) : ''}
    ${isGuides ? cards(trips.filter(item => item.kind === 'Экскурсия'), 'Из Рейкьявика на один день') : ''}
    ${guest ? '<section class="inner reviews" aria-live="polite" hidden><h2>Отзывы гостей</h2></section>' : ''}
    ${isContact || guest ? form(guest) : ''}
    ${content}
    ${isContact || guest || lang !== 'ru' ? '' : inquiry()}`;
  }

  function international() {
    return `<section class="hero wrap translated">
      <figure class="slide active">${photo('waterfall', '', true)}</figure>
      <div class="hero-intro"><p class="overline">${t.caption}</p><h1>${t.title}</h1>
        <p class="lead">${t.intro}</p>${link('mailto:' + email, t.button, 'button light')}</div>
    </section>
    <section class="inner section" id="tours">
      <div class="section-title"><h2>${t.tours}</h2>
        ${link(url('contactes/paraisGuides.htm') + (lang === 'fr' ? '#frenchAd' : '#english'),lang === 'fr' ? 'Nos guides' : 'Our guides')}
      </div><div class="trip-grid">
      ${t.sections.map(([name, copy], i) => `<article class="trip"><div class="trip-photo">${photo(['thermal','coast','road'][i], '')}</div><h3>${name}</h3><p>${copy}</p>${link('mailto:' + email + '?subject=' + encodeURIComponent(name), t.button, 'text-link')}</article>`).join('')}
    </div></section>`;
  }

  function main() {
    if (home) return homeContent();
    if (lang === 'is') return `${cover()}<section class="inner reading-layout single" id="tours">
      <article class="prose">${article.html}</article>
    </section>`;
    if (t) return international();
    if (trip) return itinerary();
    if (file === gallery) return album();
    if (file === 'Sitetree.htm') return sitemap();
    if (file === '404.html') return `<section class="inner section error"><p class="overline">404</p>
      <h1>Этой страницы нет</h1>${link(url('index.html'), 'Вернуться на главную', 'button')}</section>`;
    return sectionPage();
  }

  const canonical = baseUrl + (home ? '' : encodeURI(page.canonical || file));
  const pageTitle = home ? 'Туры и экскурсии по Исландии с русскоязычными гидами' : title;
  const description = trip?.intro || t?.intro || (home ? 'Индивидуальные поездки, фототуры и экскурсии из Рейкьявика. Составьте свой маршрут по Исландии вместе с местными русскоязычными гидами.' :
    article?.summary || title + ' - путешествия с гидами Parais Iceland.');
  return `<!doctype html>
<html class="no-js" lang="${lang}" data-root="${prefix || './'}">
<head>
  <meta charset="utf-8">
  ${file === '404.html' ? '<script>if(location.protocol!=="file:"){const b=document.createElement("base");b.href=location.hostname.endsWith(".github.io")?"/"+location.pathname.split("/")[1]+"/":"/";document.head.append(b)}</script>' : ''}
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(pageTitle)} · Parais Iceland</title>
  <meta name="description" content="${esc(description)}">
  ${file === '404.html' || page.alias ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${canonical}">`}
  <link rel="shortcut icon" href="${url('images/parais.ico')}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(pageTitle)} · Parais Iceland">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${baseUrl}images/paraislogolit.gif">
  <meta property="og:image:alt" content="Parais Iceland">
  <meta name="theme-color" content="#fafbf8">
  ${home || t || lang === 'is' ? languages.map(([href,, ,locale]) => '<link rel="alternate" hreflang="' + locale + '" href="' + baseUrl + (locale === 'ru' ? '' : href) + '">').join('\n  ') : ''}
  ${home ? '<script type="application/ld+json">' + JSON.stringify({
    '@context': 'https://schema.org', '@type': 'TravelAgency', name: 'Parais Iceland',
    url: baseUrl, email, logo: baseUrl + 'images/paraislogolit.gif', sameAs: [social.instagram],
    address: {'@type':'PostalAddress',addressLocality:'Reykjavík',addressCountry:'IS'}
  }).replaceAll('<','\\u003c') + '</script>' : ''}
  ${home ? '<meta name="yandex-verification" content="565bd8dc6e820c3f">' : ''}
  <link rel="stylesheet" href="${url('assets/css/site.css')}">
  <script defer src="${url('assets/js/site.js')}"></script>
</head>
<body>
  <a class="skip" href="#main">${t?.tours || 'К содержанию'}</a>
  ${header()}
  <main id="main">${main()}</main>
  ${footer()}
</body>
</html>\n`;
}

module.exports = { dictionary, render };
