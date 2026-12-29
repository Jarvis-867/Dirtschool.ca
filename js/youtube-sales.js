(() => {
  const here = new URL(location.href), q = here.searchParams;
  const store = 'ds.youtube.v1', sites = ['dirtschool.ca', 'dirtcalculator.ca'];
  const valid = x => x && /^[A-Za-z0-9_-]{1,80}$/.test(x.video || '') &&
    ['description','pinned_comment'].includes(x.place) && sites.includes(x.site) &&
    x.until > Date.now() && x.until <= Date.now()+1800000;
  let touch;
  try { touch = JSON.parse(sessionStorage.getItem(store)); } catch {}
  if (q.get('utm_source') === 'youtube') {
    touch = {video:q.get('utm_campaign'), place:q.get('utm_content'), site:location.hostname, until:Date.now()+1800000};
  } else if (q.has('ds_video')) {
    touch = {video:q.get('ds_video'), place:q.get('ds_place'), site:q.get('ds_site'), until:Number(q.get('ds_until'))};
  } else if (q.has('utm_source') || (document.referrer && !sites.includes(new URL(document.referrer).hostname))) {
    touch = null;
  }
  try {
    if (valid(touch)) sessionStorage.setItem(store,JSON.stringify(touch));
    else sessionStorage.removeItem(store);
  } catch {}
  if (!valid(touch)) return;
  function tag(e) {
    const a = e.target.closest?.('a[href]');
    if (!a || !valid(touch)) return;
    let u;
    try { u = new URL(a.href); } catch { return; }
    const checkout = u.hostname === 'dirtschool.gumroad.com';
    if (u.protocol !== 'https:' || !(checkout || (sites.includes(u.hostname) &&
        u.hostname !== location.hostname && !u.pathname.startsWith('/go/')))) return;
    u.searchParams.set('ds_video',touch.video);
    u.searchParams.set('ds_place',touch.place);
    u.searchParams.set('ds_site',touch.site);
    if (!checkout) u.searchParams.set('ds_until',touch.until);
    const old = a.href;
    a.href = u.href;
    setTimeout(() => { if (a.href === u.href) a.href = old; }, 0);
  }
  for (const event of ['click','auxclick']) document.addEventListener(event,tag,true);
})();
