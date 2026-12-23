'use strict';
document.documentElement.classList.remove('no-js');

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const root = document.documentElement.dataset.root;

function setupHeader() {
  const toggle = one('.mobile-toggle');
  const menu = one('#sections');
  const languages = one('.languages');
  const languageButton = one('button', languages);
  const languageOpen = () => languageButton.getAttribute('aria-expanded') === 'true';
  const setLanguageOpen = open => languageButton.setAttribute('aria-expanded', String(open));
  languageButton.addEventListener('click', () => setLanguageOpen(!languageOpen()));
  languages.addEventListener('focusout', event => {
    if (!languages.contains(event.relatedTarget)) setLanguageOpen(false);
  });

  function expand(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  }

  toggle.addEventListener('click', () => {
    setLanguageOpen(false);
    expand(!menu.classList.contains('open'));
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) expand(false);
    if (!languages.contains(event.target)) setLanguageOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (menu.classList.contains('open')) {
      expand(false);
      toggle.focus();
    }
    if (languageOpen()) {
      setLanguageOpen(false);
      languageButton.focus();
    }
  });
  matchMedia('(max-width: 1160px)').addEventListener('change', () => expand(false));
}

function navigation(container, step) {
  all('[data-step]', container).forEach(button => {
    button.addEventListener('click', () => step(Number(button.dataset.step)));
  });
  container.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  container.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  container.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.7) step(dx > 0 ? -1 : 1);
    start = null;
  }, {passive: true});
}

function setupHero(hero) {
  const slides = all('[data-slide]', hero);
  const dots = all('[data-photo]', hero);
  let index = 0;
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', String(!active));
      dots[i].setAttribute('aria-pressed', String(active));
    });
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));
  navigation(hero, delta => show(index + delta));
}

function setupGallery(dialog) {
  const links = all('[data-gallery]');
  const image = one('img', dialog);
  const caption = one('figcaption', dialog);
  let current = 0;

  function show(i) {
    current = (i + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = one('img', link).alt;
    caption.textContent = (current + 1) + ' / ' + links.length + '     ·     ' + image.alt;
  }

  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
    event.preventDefault();
    show(i);
    dialog.showModal();
  }));
  navigation(dialog, delta => show(current + delta));
  dialog.addEventListener('close', () => image.removeAttribute('src'));
}

function setupFilters(filters) {
  const buttons = all('button', filters);
  const cards = all('[data-kind]', filters.parentElement);
  const tests = [
    () => true,
    trip => trip.kind === 'Тур',
    trip => trip.kind === 'Экскурсия',
    trip => trip.kind === 'Фототур',
    trip => trip.season !== 'Лето',
    trip => trip.season !== 'Зима'
  ];
  function select(i) {
    buttons.forEach((item, n) => item.setAttribute('aria-pressed', String(i === n)));
    cards.forEach(card => { card.hidden = !tests[i](card.dataset); });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
}

function setupSearch(dialog) {
  const input = one('input', dialog);
  const status = one('.search-status', dialog);
  const results = one('.results', dialog);
  const norm = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  let index;

  function lookup() {
    if (!index) return;
    const words = norm(input.value).split(/\s+/).filter(Boolean);
    const matches = words.length
      ? index.filter(item => words.every(word => item.text.includes(word)))
      : index.slice(0, 6);
    matches.sort((a, b) => Number(norm(b.title).includes(words[0])) - Number(norm(a.title).includes(words[0])));
    status.textContent = !words.length ? 'Часто ищут' : matches.length
      ? 'Найдено страниц - ' + matches.length : 'Ничего не найдено. Попробуйте другое слово.';
    results.replaceChildren();
    for (const item of matches) {
      const link = document.createElement('a');
      link.href = root + item.file;
      const title = document.createElement('strong');
      title.textContent = item.title;
      const snippet = document.createElement('small');
      const offset = words.length ? Math.max(0, norm(item.copy).indexOf(words[0]) - 42) : 0;
      snippet.textContent = (offset ? '…' : '') + item.copy.slice(offset, offset + 124).trim() +
        (item.copy.length > offset + 124 ? '…' : '');
      link.append(title, snippet);
      results.append(link);
    }
  }

  function open() {
    if (!dialog.showModal) {
      location.href = root + 'Sitetree.htm';
      return;
    }
    dialog.showModal();
    input.focus();
    if (index) return lookup();
    if (one('script[data-index]')) return;
    status.textContent = 'Загружаем список страниц…';
    const script = document.createElement('script');
    script.src = root + 'assets/js/search-index.js';
    script.dataset.index = '';
    script.onload = () => {
      index = window.paraisIndex.map(item => ({...item, text: norm(item.title + ' ' + item.copy)}));
      lookup();
    };
    script.onerror = () => {
      status.textContent = 'Не удалось открыть поиск. Разделы перечислены на карте сайта.';
      script.remove();
    };
    document.head.append(script);
  }
  one('[data-search]').addEventListener('click', open);
  input.addEventListener('input', lookup);
}

function setupForm(form) {
  const topic = new URLSearchParams(location.search).get('tour');
  const select = form.elements.namedItem('tour');
  if (select && [...select.options].some(option => option.value === topic)) select.value = topic;
  const status = one('[role="status"]', form);
  const plain = one('[data-plain]', form);
  const address = form.getAttribute('action');

  function letter() {
    const data = new FormData(form);
    const lines = [
      'Здравствуйте!',
      '',
      data.get('tour') && 'Программа - ' + data.get('tour'),
      data.get('dates') && 'Даты - ' + data.get('dates'),
      data.get('people') && 'Количество гостей - ' + data.get('people'),
      '', data.get('message').trim(), '',
      data.get('name').trim(), (data.get('email') || '').trim()
    ];
    return lines.filter(line => line !== null).join('\r\n');
  }

  function fallback(body) {
    plain.hidden = false;
    plain.value = body;
    plain.select();
    status.textContent = 'Скопируйте текст и отправьте на ' + address.slice(7) + '.';
  }
  form.addEventListener('input', () => {
    plain.hidden = true;
    status.textContent = 'Отправка письма подтверждается в почтовом приложении.';
  });
  form.addEventListener('submit', event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const subject = select ? select.value : form.dataset.message;
    const body = letter();
    const href = address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    if (href.length > 1950) return fallback(body);
    status.textContent = 'Если почта не открылась, скопируйте текст и отправьте на ' + address.slice(7) + '.';
    location.href = href;
  });
  one('[data-copy]', form).addEventListener('click', async () => {
    const body = letter();
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = 'Текст скопирован. Адрес получателя - ' + address.slice(7) + '.';
    } catch {
      fallback(body);
    }
  });
}

setupHeader();
all('dialog').forEach(dialog => {
  one('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (dialog.id === 'viewer' || event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});
all('[data-slides]').forEach(setupHero);
all('#viewer').forEach(setupGallery);
all('.filters').forEach(setupFilters);
all('#search').forEach(setupSearch);
all('form[data-message]').forEach(setupForm);
async function setupReviews(section) {
  if (location.protocol === 'file:' || location.hostname.endsWith('.github.io')) return;
  const form = one('form[data-message]');
  const button = one('button[type="submit"]', form);
  const status = one('[role="status"]', form);
  const consent = one('.consent', form);
  const checkbox = one('input', consent);
  const endpoint = root + 'reference/reviews.php';
  let online = false;
  try {
    const response = await fetch(endpoint, {headers: {Accept: 'application/json'}});
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
    const {posts} = await response.json();
    if (!Array.isArray(posts)) return;
    posts.forEach(post => {
      const item = document.createElement('article');
      const name = document.createElement('h3');
      const message = document.createElement('p');
      name.textContent = post.name;
      message.textContent = post.message;
      item.append(name, message);
      section.append(item);
    });
    section.hidden = !posts.length;
    online = true;
    consent.hidden = false;
    checkbox.required = true;
    button.textContent = 'Отправить отзыв';
    status.textContent = 'Гид проверит отзыв перед публикацией.';
  } catch {
    return;
  }
  form.addEventListener('input', () => {
    if (online) status.textContent = 'Имя и текст отзыва будут видны на сайте после проверки.';
  });
  form.addEventListener('submit', async event => {
    if (!online) return;
    event.preventDefault();
    button.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: 'POST', body: new FormData(form),
        headers: {'X-Parais-Form': 'review', Accept: 'application/json'}
      });
      if (!response.ok || !(await response.json()).queued) throw new Error();
      form.reset();
      status.textContent = 'Спасибо! Ваш отзыв отправлен на проверку.';
    } catch {
      online = false;
      consent.hidden = true;
      checkbox.required = false;
      button.textContent = 'Открыть почту';
      status.textContent = 'Не удалось подтвердить приём. При желании отправьте отзыв почтой.';
    } finally {
      button.disabled = false;
    }
  }, {capture: true});
}
all('.reviews').forEach(setupReviews);
