/*
  REDAKTOR SEMANTYCZNY. Plik: js/11-sprawdzian.js
  Sprawdzian: Sprawdzian na czas: odliczanie, ocena na końcu i przegląd odpowiedzi.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Zamienia sekundy na zapis mm:ss (lub g:mm:ss).
const fmt = s => { s = Math.max(0, s | 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, z = n => String(n).padStart(2, '0'); return (h ? h + ':' + z(m) : z(m)) + ':' + z(x); };
// Orientacyjna ocena szkolna z procentów.
const gradeOf = p => p >= 95 ? 'celujący (6)' : p >= 85 ? 'bardzo dobry (5)' : p >= 70 ? 'dobry (4)' : p >= 50 ? 'dostateczny (3)' : p >= 30 ? 'dopuszczający (2)' : 'niedostateczny (1)';
// Odliczanie: co sekundę przeliczamy pozostały czas z godziny zakończenia (endsAt), a nie przez zmniejszanie licznika,
// dzięki temu czas jest prawdziwy nawet po odświeżeniu strony.
let tickH = 0;
// Aktualizuje zegar i kończy sprawdzian, gdy czas minie.
function tickUpdate(){
  const run = S.test.phase === 'running', rem = run ? Math.max(0, S.test.endsAt - Date.now()) : S.test.minutes * 60000;
  $('#timer').textContent = fmt(Math.ceil(rem / 1000)); $('#timer').classList.toggle('low', run && rem < 300000);
  if (run && rem <= 0) finishTest(true);
}
// Start i stop odliczania (setInterval / clearInterval).
const stopTick = () => clearInterval(tickH);
const startTick = () => { stopTick(); tickH = setInterval(tickUpdate, 1000); };
// Pasek sprawdzianu: zegar, przycisk zakończenia albo wynik.
function renderTestBar(){
  const m = M(), tb = $('#testbar'); tb.hidden = !(m === 'test' || m === 'review');
  if (tb.hidden) return;
  const run = m === 'test';
  $('#tfinish').hidden = !run; $('#tresult').hidden = run; $('#tnew').hidden = run; $('#timer').hidden = !run;
  $('#tlabel').textContent = run ? 'Sprawdzian · pozostało' : (S.test.result ? `Wynik sprawdzianu: ${S.test.result.score} z ${S.test.result.total}` : 'Sprawdzian');
  if (run) tickUpdate();
}
// Okno ustawiania czasu sprawdzianu.
function openSetup(){
  $('#tmin').value = S.test.minutes || 45; $('#terr').textContent = ''; $('#setup').hidden = false; $('#tmin').focus(); $('#tmin').select();
}
// Rozpoczyna sprawdzian: losuje zadania, zapisuje godzinę końca i włącza odliczanie.
function startTest(min){
  const prev = S.diff === 'test' ? S.test.prev : S.diff;
  S.prog.test = newP(); P = S.prog.test; P.order = shuffle(LEVELS.map(l => l.n)); P.cur = P.order[0];
  const now = Date.now(); S.test = Object.assign(freshTest(), {phase:'running', minutes:min, startedAt:now, endsAt:now + min * 60000, prev});
  S.diff = 'test'; save(); $('#setup').hidden = true; closeModal(); applyMode(); loadLevel(P.cur); startTick();
}
// Ocenia jedno zadanie ze sprawdzianu na podstawie zapisanej odpowiedzi.
function evalTask(n){
  const l = LEVELS[n - 1], code = P.drafts[n] != null ? P.drafts[n] : l.code, sL = L, sI = T.startInfo;
  L = l; T.startInfo = infoOf(parseDoc(l.code), l);
  const ev = evaluate(code); L = sL; T.startInfo = sI;
  return {ev, l, code};
}
// Kończy sprawdzian: ocenia wszystkie zadania, zapisuje wynik i pokazuje ekran wyniku.
function finishTest(auto){
  if (S.test.phase !== 'running') return;
  stopTick();
  const items = P.order.map(n => { const r = evalTask(n); return {n, ok: r.ev.pass, answered: P.drafts[n] != null && P.drafts[n] !== r.l.code}; });
  const now = Math.min(Date.now(), S.test.endsAt);
  S.test.phase = 'done'; S.test.finishedAt = now;
  S.test.result = {score: items.filter(i => i.ok).length, total: items.length, usedSec: Math.round((now - S.test.startedAt) / 1000), auto: !!auto, items};
  save(); applyMode(); loadLevel(P.cur); openModal('wynik');
}
// Szczegóły jednego zadania w przeglądzie: które bloki są dobre, Twój kod i wzorzec.
function reviewBody(it){
  const {ev, l, code} = evalTask(it.n);
  const li = (ok, h) => `<li class="${ok ? 'ok' : 'bad'}"><span class="ico">${ok ? '✔' : '✖'}</span> ${h}</li>`;
  const blocks = ev.blocks.map(r => li(r.ok, `<code>#${esc(r.b.id)}</code> ${r.cur ? esc(tg(r.cur)) : ''}${r.ok ? '' : ' — ' + esc(r.msg)}`)).join('');
  const ex = ev.extras.filter(e => !e.ok).map(e => li(false, esc(e.label))).join('');
  const syn = ev.syn.errors.map(e => li(false, esc(e))).join('');
  return `<p>${esc(l.task)}</p><ul class="rl">${syn}${blocks}${ex}</ul><details><summary>Twoja odpowiedź</summary><pre>${esc(code)}</pre></details><details><summary>Wzorcowe rozwiązanie</summary><pre>${esc(solutionOf(l))}</pre></details>`;
}
// Ekran wyniku: punkty, procent, ocena, czas i lista zadań.
function resultHtml(){
  const r = S.test.result, pct = Math.round(100 * r.score / r.total);
  const list = r.items.map((it, i) => `<details class="rev ${it.ok ? 'ok' : 'bad'}"><summary><span class="ico">${it.ok ? '✔' : '✖'}</span> Zadanie ${i + 1}: ${esc(LEVELS[it.n - 1].title)} · ${it.ok ? 'poprawnie' : (it.answered ? 'błędnie' : 'bez odpowiedzi')}</summary>${reviewBody(it)}</details>`).join('');
  return `<div class="score"><div class="big">${r.score} / ${r.total}</div><div><strong>${pct}%</strong> · orientacyjnie: ${esc(gradeOf(pct))}</div><div class="meta">Czas: ${fmt(r.usedSec)} z ${S.test.minutes}:00${r.auto ? ' · czas minął, sprawdzian zakończył się sam' : ''}</div></div><p><button class="btn" type="button" data-act="edit">Przejrzyj w edytorze</button> <button class="btn primary" type="button" data-act="new">Nowy sprawdzian</button></p><div class="sub">Przegląd odpowiedzi (kliknij zadanie)</div>${list}`;
}
// Podpięcie przycisków sprawdzianu.
$('#tfinish').onclick = function(){ confirmTwice(this, 'fin', 'Zakończ sprawdzian', () => finishTest(false)); };
$('#tresult').onclick = () => openModal('wynik');
$('#tnew').onclick = openSetup;
$('#tstart').onclick = () => { const v = Number($('#tmin').value); if (!Number.isInteger(v) || v < 1 || v > 180) { $('#terr').textContent = 'Podaj czas w pełnych minutach, od 1 do 180.'; return; } startTest(v); };
$('#tcancel').onclick = () => { $('#setup').hidden = true; };
$('#tmin').addEventListener('keydown', e => { if (e.key === 'Enter') $('#tstart').click(); });
[15, 30, 45, 60, 90].forEach(m => { const b = document.createElement('button'); b.type = 'button'; b.className = 'seg'; b.textContent = m + ' min'; b.onclick = () => { $('#tmin').value = m; }; $('#tpresets').appendChild(b); });
