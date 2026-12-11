/* 헤더 검색: 빌드 때 만든 /search-index.json 을 받아 화면 안에서 바로 결과를 그립니다.
   - 아무 페이지에서나 입력하면 본문 대신 검색 결과를 보여 주고, 지우거나 Esc 를 누르면 원래 본문으로 돌아갑니다.
   - /search/?q=... 주소로 직접 들어와도 같은 결과를 그립니다. */

import { BASE, u } from '../lib/url';

type Idx = {
  categories: { id: string; name: string; en: string; count: number }[];
  brands: {
    id: string; name: string; ko: string; founded: number | null; origin: string; country: string; city: string;
    cats: string[]; tier: string; tierLabel: string; review: string; summary: string;
  }[];
};

const $q = document.getElementById('q') as HTMLInputElement | null;
const $app = document.getElementById('app') as HTMLElement | null;
const $res = document.getElementById('search-app') as HTMLElement | null;
const isSearchPage = location.pathname.replace(/\/+$/, '') === `${BASE}/search`;
const baseTitle = document.title;
const navOn = [...document.querySelectorAll<HTMLAnchorElement>('nav.main a.on')];

let idxPromise: Promise<Idx> | null = null;
const loadIdx = () => (idxPromise ??= fetch(u('/search-index.json')).then((r) => r.json() as Promise<Idx>));

const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const hl = (text: string, k: string) => {
  const t = esc(text);
  if (!k) return t;
  const ek = esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return t.replace(new RegExp(ek, 'gi'), (m) => `<mark>${m}</mark>`);
};

function html(idx: Idx, q: string) {
  const kq = q.trim();
  const k = kq.toLowerCase();
  const cats = idx.categories.filter((c) => (c.name + ' ' + c.en).toLowerCase().includes(k));
  const bs = idx.brands.filter((b) =>
    (b.name + b.ko + b.id + b.country + b.city + b.cats.join()).toLowerCase().includes(k),
  );
  return `<div class="wrap"><div class="s-head"><h1><q>${esc(kq)}</q> 검색</h1><span class="lbl">품목 ${cats.length} · 브랜드 ${bs.length}</span></div>
  <div class="s-list">
  ${cats.map((c) => `<a class="s-row cat" href="${u(`/c/${c.id}/`)}"><span class="y">품목</span><div><h3>${hl(c.name, kq)}<small>${hl(c.en, kq)}</small></h3></div><span style="font-size:13.5px;color:var(--muted)">${c.count}개 브랜드</span><span>→</span></a>`).join('')}
  ${bs.map((b) => `<a class="s-row" href="${u(`/b/${b.id}/`)}"><span class="y">${b.founded ?? '—'}</span><div><h3>${hl(b.name, kq)}<small>${hl(b.ko, kq)}</small></h3><p>${esc(b.summary)}</p></div><span style="font-size:13.5px">${hl(b.country + ' ' + b.city, kq)} · ${b.cats.map((c) => hl(c, kq)).join(', ')}</span><span><span class="tier ${b.tier}${b.review === 'verified' ? '' : ' proposed'}">${esc(b.tierLabel)}${b.review === 'verified' ? '' : '<small>제안</small>'}</span>${b.review === 'verified' ? '' : ' <span class="rv">검수 전</span>'}</span></a>`).join('')}
  ${!cats.length && !bs.length ? `<div class="empty"><b>아직 기록하지 않은 이름입니다.</b>한글·영문 이름을 바꿔 검색하거나 <a class="u" href="${u('/')}">전체 아카이브</a>에서 찾아 보세요.</div>` : ''}
  </div></div>`;
}

async function render() {
  if (!$q || !$app || !$res) return;
  const q = $q.value;
  if (isSearchPage) {
    const u = new URL(location.href);
    if (q.trim()) u.searchParams.set('q', q); else u.searchParams.delete('q');
    history.replaceState(null, '', u);
  }
  if (!q.trim()) {
    $res.hidden = true;
    $res.innerHTML = '';
    $app.hidden = false;
    document.title = baseTitle;
    navOn.forEach((a) => a.classList.add('on'));
    return;
  }
  const idx = await loadIdx();
  if ($q.value !== q) return; // 더 최근 입력이 있음
  $res.innerHTML = html(idx, q);
  $res.hidden = false;
  $app.hidden = true;
  navOn.forEach((a) => a.classList.remove('on'));
  const siteName = document.querySelector('.wordmark .nm')?.textContent ?? '';
  document.title = `‘${q.trim()}’ 검색 — ${siteName}`;
}

if ($q) {
  $q.addEventListener('input', () => void render());
  $q.form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isSearchPage && $q.value.trim()) location.href = u(`/search/?q=${encodeURIComponent($q.value.trim())}`);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== $q) {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      e.preventDefault();
      $q.focus();
    }
    if (e.key === 'Escape' && document.activeElement === $q) {
      $q.value = '';
      void render();
    }
  });
  if (isSearchPage) {
    const q0 = new URLSearchParams(location.search).get('q') ?? '';
    if (q0) { $q.value = q0; void render(); }
    else $q.focus();
  }
}
