// 언어 주소(/en/…, /ko/…): 지금 언어를 기억하고(맨 앞 주소·옛 주소가 다음에 이 언어로 보낸다),
// 언어 단추(data-lang-switch)는 같은 페이지의 다른 언어 주소로 보낸다
(() => {
  const m = location.pathname.match(/^\/(en|ko)(\/.*)$/);
  if (!m) return;
  const [, cur, rest] = m;
  const other = cur === 'ko' ? 'en' : 'ko';
  const keep = (l) => { try { localStorage.setItem('lang', l); } catch {} };
  keep(cur);
  for (const a of document.querySelectorAll('a[data-lang-switch]')) {
    a.href = `/${other}${rest}${location.search}${location.hash}`;
    a.addEventListener('click', () => keep(other));
  }
})();
