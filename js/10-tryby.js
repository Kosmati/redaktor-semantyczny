/*
  REDAKTOR SEMANTYCZNY. Plik: js/10-tryby.js
  Tryby trudności: Przełączanie trybów: łatwy, średni, trudny i sprawdzian.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Dopasowuje cały interfejs do trybu: pokazuje lub ukrywa przyciski, makietę i pasek sprawdzianu oraz wypisuje opis trybu.
function applyMode(){
  ensureOrder();
  const m = M(), hard = m === 'hard' || m === 'test', running = m === 'test';
  document.querySelectorAll('[data-diff]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.diff === S.diff)); b.disabled = running && b.dataset.diff !== 'test'; });
  document.querySelectorAll('.tabs .seg').forEach(b => { if (b.dataset.view !== 'live') b.hidden = hard; });
  if (hard) { document.querySelectorAll('.tabs .seg').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === 'live'))); $('#stage').className = 'stage v-live'; }
  $('#btnHint').hidden = m !== 'easy';
  $('#btnCheck').hidden = running || m === 'review';
  $('#btnReset').hidden = m === 'review';
  $('#btnCheat').hidden = running; $('#btnProg').hidden = running;
  ta.readOnly = m === 'review';
  $('#diffnote').textContent = {easy:'Łatwy: wskazówka na górze, korekta na żywo, makieta docelowa.', medium:'Średni: tylko polecenie. Korekta po kliknięciu „Sprawdź skład”.', hard:'Trudny: tylko polecenie, bez makiety i opisów błędów. Zadania w losowej kolejności.', test:'Sprawdzian trwa: tylko polecenia, bez wskazówek i korekty. Zadania sprawdzę po zakończeniu.', review:'Przegląd sprawdzianu: zielone zadania zaliczone, czerwone nie. Odpowiedzi są tylko do odczytu.'}[m];
  renderTestBar();
}
// Przełącza tryb. Sprawdzian wymaga najpierw ustawienia czasu, a w trakcie trwania blokuje zmianę trybu.
function setMode(d){
  if (d === S.diff || (S.diff === 'test' && S.test.phase === 'running')) return;
  if (d === 'test' && S.test.phase === 'idle') { openSetup(); return; }
  S.diff = d; P = S.prog[d]; save(); applyMode(); loadLevel(P.cur);
}
// Przyciski trybów czytają nazwę trybu z atrybutu data-diff.
document.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => setMode(b.dataset.diff));
