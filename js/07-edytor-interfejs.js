/*
  REDAKTOR SEMANTYCZNY. Plik: js/07-edytor-interfejs.js
  Edytor i interfejs: Rysowanie edytora, listy zadań, polecenia, korekty oraz sprawdzanie składu.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// ta to pole tekstowe edytora (textarea).
const ta = $('#code');
// Buduje zablokowane linie (DOCTYPE, html, head, body) z numerami linii i kolorami.
function lockHtml(lines, start){ return lines.map((l, i) => `<div class="lk"><span class="ln">${start + i}</span><span class="c">${highlight(l).replace(/\n $/, '')}</span></div>`).join(''); }
// Odświeża edytor: koloruje kod, liczy numery linii i aktualizuje dolne linie zablokowane. Dodaje klasę 'on', gdy kolory są gotowe
// (dopiero wtedy tekst w textarea staje się przezroczysty, więc nigdy nie zostaje pusty ekran).
function refreshEditor(){
  const v = ta.value, n = v.split('\n').length;
  $('#hlIn').innerHTML = highlight(v);
  let g = ''; for (let i = 0; i < n; i++) g += (i + 5) + '\n';
  $('#gutIn').textContent = g;
  $('#lockBot').innerHTML = lockHtml(LOCK_BOT, 5 + n);
  ta.parentElement.classList.add('on');
  syncScroll();
}
// Przewija kolorową warstwę i numery linii razem z textarea, żeby były zawsze w tym samym miejscu.
function syncScroll(){
  $('#hlIn').style.transform = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`;
  $('#gutIn').style.transform = `translateY(${-ta.scrollTop}px)`;
}
// Pokazuje krótkie powiadomienie na 3,6 sekundy.
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 3600); }

// Rysuje przyciski z numerami zadań (kolor zależy od stanu: zaliczone, błędne, w toku).
function buildLevels(){
  const box = $('#levels'), m = M(), hid = m === 'hard' || m === 'test'; box.innerHTML = '<span class="lbl">Zadania</span>';
  const rs = S.test.result;
  seq().forEach((n, i) => {
    const l = LEVELS[n - 1], b = document.createElement('button'); b.type = 'button'; let st = '';
    if (m === 'test') st = (P.drafts[n] != null && P.drafts[n] !== l.code) ? ' ans' : '';
    else if (m === 'review') { const it = rs && rs.items.find(x => x.n === n); st = it ? (it.ok ? ' done' : ' bad') : ''; }
    else st = P.done[n] ? ' done' : '';
    b.className = 'chip' + st + (n === P.cur ? ' cur' : '');
    b.textContent = i + 1;
    b.setAttribute('aria-label', (hid ? `Zadanie ${i + 1}` : `Zadanie ${i + 1}: ${l.title}`) + (st.includes('done') ? ' (poprawne)' : st.includes('bad') ? ' (błędne)' : st.includes('ans') ? ' (odpowiedź zapisana)' : ''));
    if (!hid) b.title = l.title;
    b.onclick = () => loadLevel(n); box.appendChild(b);
  });
}
// Rysuje kartę polecenia. W trybach trudnym i sprawdzianie ukrywa tytuł, żeby nie zdradzał odpowiedzi.
function buildTask(){
  const m = M(), pos = seq().indexOf(L.n) + 1, tot = LEVELS.length;
  const head = (m === 'hard' || m === 'test') ? `<div class="dept">${m === 'test' ? 'Sprawdzian' : 'Zadanie losowe'} · ${pos} z ${tot}</div><h2>Złam stronę według polecenia</h2>` : `<div class="dept">${esc(L.dept)} · poziom ${L.n} z ${tot}</div><h2>${esc(L.title)}</h2>`;
  const scribble = (m === 'test' || m === 'review') ? '' : `<p class="scribble">${esc(NOTES[(L.n - 1) % NOTES.length])}</p>`;
  $('#task').innerHTML = head + `<p>${esc(L.task)}</p>` + (m === 'easy' ? `<details class="notes" open><summary>Notatnik egzaminacyjny INF.03</summary><p>${esc(L.exam)}</p></details>` : '') + scribble;
}
// Rysuje żółtą karteczkę ze wskazówką (tylko tryb łatwy).
function renderHint(){
  const hb = $('#hintbox');
  if (S.diff !== 'easy') { hb.hidden = true; return; }
  hb.hidden = false;
  let h = '<strong>Wskazówka od naczelnego:</strong> ' + esc(L.hints[0]) + '<br>' + esc(L.hints[1]);
  if (T.hintStep >= 3) h += '<ul>' + L.blocks.map(b => `<li><code>#${esc(b.id)}</code> → ${esc(tg([].concat(b.tag)[0]))}${b.in && b.in !== 'root' ? ' w #' + esc(b.in) : ''}</li>`).join('') + '</ul>';
  hb.innerHTML = h;
}
// Wczytuje zadanie: kod (zapisany szkic albo startowy), polecenie, makietę i korektę. Wywoływana przy każdej zmianie zadania.
function loadLevel(n){
  P.cur = n; L = LEVELS[n - 1]; save();
  T.revealed = false; T.hintStep = 0; T.passed = false; T.note = null;
  const code = P.drafts[n] != null ? P.drafts[n] : L.code;
  T.startInfo = infoOf(parseDoc(L.code), L);
  ta.value = code; T.lastGood = code; ta.scrollTop = 0; ta.scrollLeft = 0;
  T.prev = infoOf(parseDoc(code), L);
  $('#lockTop').innerHTML = lockHtml(LOCK_TOP, 1);
  buildLevels(); buildTask(); renderHint(); refreshEditor();
  renderInto($('#paperTarget'), solutionOf(L));
  $('#stamp').classList.remove('show'); $('#stagewrap').classList.remove('pass'); const sq = seq(), ix = sq.indexOf(n), mm = M();
  $('#btnNext').hidden = (mm === 'test' || mm === 'review') ? ix >= sq.length - 1 : !(P.done[n] && ix < sq.length - 1);
  $('#btnNext').textContent = (mm === 'test' || mm === 'review') ? 'Następne zadanie →' : 'Następny poziom →';
  if (mm === 'review') T.revealed = true;
  update(false);
}
// Odświeża podgląd gazety i korektę po każdej zmianie kodu.
function update(fromInput){
  const code = ta.value;
  const ev = evaluate(code); T.ev = ev;
  if (fromInput){
    const changed = L.blocks.filter(b => { const a = T.prev[b.id], c = ev.info[b.id]; return JSON.stringify(a) !== JSON.stringify(c); });
    if (changed.length) T.note = changed.map(b => ({id:b.id, from:T.prev[b.id], to:ev.info[b.id]}));
    T.prev = ev.info;
    if (T.passed) { T.passed = false; $('#stamp').classList.remove('show'); $('#stagewrap').classList.remove('pass'); }
  }
  renderInto($('#paperLive'), code);
  const er = $('#ederrs');
  const showErr = ev.syn.errors.length > 0 && M() !== 'test';
  er.classList.toggle('on', showErr);
  er.innerHTML = showErr ? ev.syn.errors.map(e => `<div>✖ ${esc(e)}</div>`).join('') : '';
  renderKorekta(ev);
  $('#meta').textContent = (M() === 'test' || M() === 'review') ? '' : `Próby: ${P.attempts[L.n] || 0} · podpowiedzi: ${P.hints[L.n] || 0}` + (P.done[L.n] ? ' · ukończony' : '');
}
// Rysuje listę uwag korektora. Szczegółowość zależy od trybu (łatwy: na żywo i z wyjaśnieniami, trudny: tylko ✔/✖).
function renderKorekta(ev){
  const mode = M(); if (mode === 'test') { $('#korekta').hidden = true; return; } $('#korekta').hidden = false;
  const total = ev.blocks.length, okN = ev.blocks.filter(b => b.ok).length, easy = mode === 'easy' || mode === 'review';
  const rev = easy ? true : T.revealed;
  const freshIds = mode === 'easy' ? new Set((T.note || []).map(x => x.id)) : new Set();
  let lead;
  if (mode === 'review') lead = `<div class="lead ${ev.pass ? 'ok' : 'bad'}">${ev.pass ? 'To zadanie zaliczone.' : 'To zadanie niezaliczone. Uwagi korektora są poniżej.'}</div>`;
  else if (easy && T.note && T.note.length){
    const nb = T.note.map(x => { const r = ev.blocks.find(b => b.b.id === x.id); const f = x.from && x.from.tag ? tg(x.from.tag) : '?', t = x.to && x.to.tag ? tg(x.to.tag) : 'brak';
      return `<div><code>#${esc(x.id)}</code>: ${esc(f)} → ${esc(t)}. ${esc(r.msg)}</div>`; }).join('');
    const allOk = T.note.every(x => ev.blocks.find(b => b.b.id === x.id).ok);
    lead = `<div class="lead ${allOk ? 'ok' : 'bad'}"><strong>Ostatnia uwaga korektora</strong>${nb}</div>`;
  } else if (easy) lead = `<div class="lead">Zacznij edytować, a korektor od razu powie, co o tym sądzi.</div>`;
  else if (!rev) lead = `<div class="lead">Korekta pojawi się po kliknięciu „Sprawdź skład”.</div>`;
  else lead = `<div class="lead ${ev.pass ? 'ok' : 'bad'}">${ev.pass ? 'Skład zgodny z poleceniem.' : (mode === 'hard' ? 'Skład ma usterki. Znajdź je sam.' : 'Skład ma usterki. Przeczytaj uwagi redaktora.')}</div>`;
  const rows = ev.blocks.map(r => {
    const idle = easy ? (!T.revealed && !r.touched && r.state !== 'missing') : !rev;
    const cls = idle ? 'idle' : r.state, ico = idle ? '•' : (r.ok ? '✔' : '✖');
    let msg = idle ? (easy ? 'Jeszcze nie ruszany. Sprawdź, czy ten blok ma właściwy znacznik.' : 'Czeka na sprawdzenie.') : r.msg;
    if (mode === 'hard' && rev && r.state !== 'missing') msg = r.ok ? 'Poprawnie.' : 'Błędny znacznik lub zagnieżdżenie.';
    const tagc = r.cur && mode !== 'hard' && !(mode === 'medium' && !rev) ? `<span class="chiptag">${esc(tg(r.cur))}</span>` : '';
    return `<li class="row ${cls}${freshIds.has(r.b.id) ? ' fresh' : ''}" data-hl="${esc(r.b.id)}"><span class="ico">${ico}</span><div><div class="rh"><code>#${esc(r.b.id)}</code>${tagc}</div><p>${esc(msg)}</p></div></li>`;
  }).join('');
  const ex = ev.extras.map(e => `<li class="row ${rev ? (e.ok ? 'ok' : 'bad') : 'idle'}"><span class="ico">${rev ? (e.ok ? '✔' : '✖') : '•'}</span><div><div class="rh">${esc(e.label)}</div></div></li>`).join('');
  const syn = ev.syn.errors.length ? `<div class="sub">Błędy składni</div><ul class="rows">${ev.syn.errors.map(e => `<li class="row bad"><span class="ico">✖</span><div><p>${esc(e)}</p></div></li>`).join('')}</ul>` : '';
  $('#korekta').innerHTML = `<div class="kh"><h3>Korekta redakcyjna</h3><span>${rev ? `${okN} z ${total} bloków zgodnych z makietą${ev.pass ? ' · wszystko gra' : ''}` : ''}</span></div>${lead}${syn}<div class="sub">Bloki</div><ul class="rows">${rows}</ul>${ex ? `<div class="sub">Wymogi zadania</div><ul class="rows">${ex}</ul>` : ''}`;
}
// Przycisk 'Sprawdź skład': liczy próbę, ocenia zadanie i pokazuje pieczątkę albo komunikat o błędach.
function check(){
  if (M() === 'test' || M() === 'review') return;
  P.attempts[L.n] = (P.attempts[L.n] || 0) + 1; T.revealed = true;
  const ev = evaluate(ta.value); T.ev = ev; renderKorekta(ev);
  if (ev.pass){
    T.passed = true; P.done[L.n] = {attempts:P.attempts[L.n], hints:P.hints[L.n] || 0}; P.drafts[L.n] = ta.value; save();
    const st = $('#stamp'); st.classList.remove('show'); void st.offsetWidth; st.classList.add('show'); $('#stagewrap').classList.add('pass');
    $('#stagewrap').scrollTop = 0; buildLevels();
    if (seq().indexOf(L.n) < LEVELS.length - 1) { $('#btnNext').hidden = false; toast('Brawo, panie redaktorze! Skład poprawny, możesz iść dalej.'); }
    else { toast('Wydanie gotowe do druku! Wszystkie zadania za Tobą, gratulacje.'); openModal('prog'); }
  } else {
    save();
    const bad = ev.blocks.filter(b => !b.ok).length + ev.extras.filter(e => !e.ok).length;
    toast(ev.syn.errors.length ? 'Coś się rozjechało: któryś znacznik nie ma pary. Sprawdź otwarcia i zamknięcia.' : `Jeszcze nie to. Do poprawy: ${bad} ${bad === 1 ? 'punkt' : (bad % 10 >= 2 && bad % 10 <= 4 && (bad % 100 < 10 || bad % 100 >= 20) ? 'punkty' : 'punktów')}. Zerknij na uwagi korektora.`);
  }
  $('#meta').textContent = `Próby: ${P.attempts[L.n]} · podpowiedzi: ${P.hints[L.n] || 0}` + (P.done[L.n] ? ' · ukończony' : '');
}
// Zabezpieczenie przed przypadkowym kliknięciem: pierwsze kliknięcie pyta 'Potwierdź?', drugie w ciągu 3 s wykonuje akcję.
function confirmTwice(btn, key, label, fn){
  if (T.confirm[key]) { clearTimeout(T.confirm[key]); T.confirm[key] = 0; btn.textContent = label; fn(); return; }
  btn.textContent = 'Potwierdź?'; T.confirm[key] = setTimeout(() => { T.confirm[key] = 0; btn.textContent = label; }, 3000);
}
