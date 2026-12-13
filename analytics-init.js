// Appended to the npm package's browser module by build.js.
inject({
  mode: 'production',
  beforeSend(event) {
    const url = new URL(event.url, location.origin);
    if (/^\/(account|study|api)(\/|$)/.test(url.pathname)) return null;
    return { ...event, url: url.origin + url.pathname };
  }
});
