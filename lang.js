// 언어 주소(/en/…, /ko/…, /ja/… 7개): 지금 언어를 기억하고(맨 앞 주소·옛 주소가 다음에 이 언어로 보낸다),
// 언어 단추(data-lang-switch)를 누르면 7개 언어 목록이 열리고, 고르면 같은 페이지의 그 언어 주소로 간다
(() => {
  const LANGS = [['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-cn', '简体中文'], ['zh-tw', '繁體中文'], ['es', 'Español'], ['pt', 'Português']];
  const m = location.pathname.match(/^\/(en|ko|ja|zh-cn|zh-tw|es|pt)(\/.*)$/);
  if (!m) return;
  const [, cur, rest] = m;
  const keep = (l) => { try { localStorage.setItem('lang', l); } catch {} };
  keep(cur);

  const css = document.createElement('style');
  css.textContent = `.lang-menu{position:absolute;z-index:50;min-width:160px;padding:6px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#1f1a2e;box-shadow:0 12px 32px rgba(0,0,0,.45)}
.lang-menu a{display:block;padding:9px 12px;border-radius:8px;color:#d8d3e6;text-decoration:none;font-size:14px}
.lang-menu a:hover{background:rgba(255,255,255,.07);color:#fff;text-decoration:none}
.lang-menu a[aria-current]{color:#f9a568;font-weight:700}`;
  document.head.appendChild(css);

  for (const btn of document.querySelectorAll('a[data-lang-switch]')) {
    btn.href = `/en${rest}`;
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    let menu = null;
    const close = () => { menu?.remove(); menu = null; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (menu) return close();
      menu = document.createElement('div');
      menu.className = 'lang-menu';
      menu.setAttribute('role', 'menu');
      for (const [code, name] of LANGS) {
        const a = document.createElement('a');
        a.href = `/${code}${rest}${location.search}${location.hash}`;
        a.lang = code;
        a.textContent = name;
        a.setAttribute('role', 'menuitem');
        if (code === cur) a.setAttribute('aria-current', 'true');
        a.addEventListener('click', () => keep(code));
        menu.appendChild(a);
      }
      const r = btn.getBoundingClientRect();
      menu.style.top = `${r.bottom + window.scrollY + 6}px`;
      menu.style.right = `${Math.max(8, document.documentElement.clientWidth - r.right)}px`;
      document.body.appendChild(menu);
      btn.setAttribute('aria-expanded', 'true');
    });
    document.addEventListener('click', (e) => { if (menu && !menu.contains(e.target) && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
})();
