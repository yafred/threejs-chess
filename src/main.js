// Resolve app from URL parameter (e.g. ?app=01)  or from the pathname (e.g. /01) or default to '01'
const appId =
  new URLSearchParams(window.location.search).get('app') ??
  window.location.pathname.match(/\/(\d{2})\/?$/)?.[1] ??
  '01';

const appModules = import.meta.glob('./*/app.js');
const appModule = appModules[`./${appId}/app.js`];

if (!appModule) {
  const message = `App "${appId}" was not found`;
  window.alert(message);
  throw new Error(message);
}

await appModule();
