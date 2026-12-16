// Create a navigation menu for the available apps
const appModules = import.meta.glob('./*/app.js');
const appIds = Object.keys(appModules)
  .map(path => path.match(/^\.\/(\d{2})\/app\.js$/)?.[1])
  .filter(Boolean)
  .sort();

const pathname = window.location.pathname;
const pathMatch = pathname.match(/\/\d{2}\/?$/);
const basePath = pathMatch
  ? pathname.slice(0, pathMatch.index + 1)
  : pathname.slice(0, pathname.lastIndexOf('/') + 1);
const navigation = document.createElement('nav');
navigation.setAttribute('aria-label', 'Applications');
navigation.className = 'app-navigation';

const appList = document.createElement('ul');
for (const id of appIds) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `${basePath}${id}`;
  link.textContent = id;
  item.append(link);
  appList.append(item);
}
navigation.append(appList);
document.body.prepend(navigation);

// Resolve app from URL parameter (e.g. ?app=01)  or from the pathname (e.g. /01) or default to '01'
const appId =
  new URLSearchParams(window.location.search).get('app') ??
  window.location.pathname.match(/\/(\d{2})\/?$/)?.[1] ??
  '01';

const appModule = appModules[`./${appId}/app.js`];

if (!appModule) {
  const message = `App "${appId}" was not found`;
  window.alert(message);
  throw new Error(message);
}

await appModule();
