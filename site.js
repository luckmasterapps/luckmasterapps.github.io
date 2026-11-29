function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function appCard(app) {
  const card = element('article', 'app-card' + (app.status === 'coming' ? ' app-card-ca' : ''));
  const top = element('div', 'app-card-top');
  const icon = element('img');
  icon.width = 88;
  icon.height = 88;
  icon.loading = 'lazy';
  icon.referrerPolicy = 'no-referrer';
  icon.alt = app.brand + ' app icon';
  icon.onerror = () => {
    icon.onerror = null;
    icon.src = app.fallbackIcon;
  };
  icon.src = app.icon;
  top.append(icon, element('span', app.status === 'live' ? 'status live' : 'status',
    app.status === 'live' ? 'Available now' : 'Coming soon'));
  const tags = element('div', 'tags');
  app.tags.forEach(tag => tags.append(element('span', '', tag)));
  const action = element(app.status === 'live' ? 'a' : 'span',
    app.status === 'live' ? 'button button-dark' : 'button button-disabled',
    app.status === 'live' ? 'Get it on Google Play' : 'Coming soon to Google Play');
  if (app.status === 'live') action.href = app.playUrl;
  else action.setAttribute('aria-disabled', 'true');
  card.append(top, element('p', 'app-kicker', app.brand.toUpperCase()),
    element('h3', '', app.title), element('p', '', app.pitch), tags, action);
  return card;
}

function appRow(app) {
  const row = element('tr');
  const store = element('td');
  if (app.status === 'live') {
    const link = element('a', '', 'Google Play');
    link.href = app.playUrl;
    store.append(link);
  } else {
    store.textContent = 'Coming soon';
  }
  row.append(element('td', '', app.title + ' (' + app.brand + ')'),
    element('td', '', app.package), store);
  return row;
}

fetch('data/apps.json', { cache: 'no-store' })
  .then(response => {
    if (!response.ok) throw new Error('App data unavailable');
    return response.json();
  })
  .then(data => {
    if (!Array.isArray(data.apps) || !data.apps.every(app =>
      app && ['package', 'brand', 'title', 'pitch', 'icon', 'fallbackIcon', 'playUrl', 'status']
        .every(field => typeof app[field] === 'string') && Array.isArray(app.tags) &&
      app.tags.every(tag => typeof tag === 'string') && ['live', 'coming'].includes(app.status))) {
      throw new Error('Invalid app data');
    }
    const grid = document.querySelector('[data-apps-grid]');
    const table = document.querySelector('[data-apps-table]');
    const cards = grid ? data.apps.map(appCard) : [];
    const rows = table ? data.apps.map(appRow) : [];
    if (grid) grid.replaceChildren(...cards);
    if (table) table.replaceChildren(...rows);
    const firstLive = data.apps.find(app => app.status === 'live');
    const primary = document.querySelector('[data-play-primary]');
    if (primary && firstLive) primary.href = firstLive.playUrl;
  })
  .catch(() => {}); // Keep the static fallback if the catalog cannot be loaded.

const copyButton = document.querySelector('#copy-email');
if (copyButton) {
  copyButton.addEventListener('click', async () => {
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText('luckmasterapps@gmail.com');
      status.textContent = 'Email address copied.';
    } catch {
      status.textContent = 'Please select and copy luckmasterapps@gmail.com.';
    }
  });
}
