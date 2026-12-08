/*
  REDAKTOR SEMANTYCZNY. Plik: js/08-zdarzenia.js
  Zdarzenia: Reakcje na działania użytkownika: pisanie, klawisze, kliknięcia przycisków.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Zdarzenie 'input' (uczeń coś wpisał): synchronizacja pary znaczników, zapis szkicu, odświeżenie podglądu i korekty.
ta.addEventListener('input', () => {
  let v = ta.value;
  if (S.sync){
    const r = syncPair(T.lastGood, v);
    if (r){ const caret = ta.selectionStart, delta = r.name.length - (r.end - r.pos);
      v = v.slice(0, r.pos) + r.name + v.slice(r.end);
      ta.value = v; const c = r.pos < caret ? caret + delta : caret; ta.setSelectionRange(c, c); }
  }
  if (!analyzeSyntax(v).errors.length) T.lastGood = v;
  P.drafts[L.n] = v; if (S.diff !== 'easy') T.revealed = false; save();
  refreshEditor(); update(true);
});
// Przewijanie edytora przesuwa też kolory i numery linii.
ta.addEventListener('scroll', syncScroll);
// Klawisze: Tab wstawia wcięcie, Enter zachowuje wcięcie poprzedniej linii, Ctrl+Enter sprawdza skład.
ta.addEventListener('keydown', e => {
  if (ta.readOnly) return;
  if (e.key === 'Tab'){ e.preventDefault(); ins('  '); }
  else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey){
    const p = ta.selectionStart, ls = ta.value.lastIndexOf('\n', p - 1) + 1, indent = (/^[ \t]*/.exec(ta.value.slice(ls, p)) || [''])[0];
    const prev = ta.value.slice(ls, p).trim(), extra = /<[a-z][^>]*>$/i.test(prev) && !/<\/|\/>/.test(prev.slice(-12)) ? '  ' : '';
    e.preventDefault(); ins('\n' + indent + extra);
  } else if (e.key === 'Enter') { e.preventDefault(); check(); }
});
// Wstawia tekst w miejscu kursora tak, żeby działało cofanie (Ctrl+Z).
function ins(s){ ta.focus(); if (!document.execCommand('insertText', false, s)) { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } }
// Podpięcie przycisków do funkcji (obsługa kliknięć).
$('#btnCheck').onclick = check;
$('#btnNext').onclick = () => { const s = seq(), i = s.indexOf(L.n); loadLevel(s[Math.min(s.length - 1, i + 1)]); };
$('#btnHint').onclick = () => { if (S.diff !== 'easy') return; if (T.hintStep < 3) { T.hintStep = 3; P.hints[L.n] = (P.hints[L.n] || 0) + 1; save(); } renderHint(); update(false); };
$('#btnReset').onclick = function(){ confirmTwice(this, 'lvl', 'Resetuj poziom', () => { delete P.drafts[L.n]; save(); loadLevel(L.n); toast('Poziom zresetowany do wersji wyjściowej.'); }); };
// Pole wyboru 'Synchronizuj parę znaczników' zapamiętujemy w stanie.
$('#sync').checked = !!S.sync;
$('#sync').onchange = e => { S.sync = e.target.checked; save(); };
// Przełącznik widoku podglądu: zmienia klasę kontenera (v-live, v-target, v-overlay), a CSS pokazuje właściwy widok.
document.querySelectorAll('.tabs .seg').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs .seg').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  $('#stage').className = 'stage v-' + b.dataset.view;
});
// Linki w podglądzie nie mogą nigdzie prowadzić, więc blokujemy ich domyślne działanie.
$('#stagewrap').addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
// Po najechaniu na uwagę korektora podświetlamy odpowiedni blok w podglądzie.
$('#korekta').addEventListener('mouseover', e => {
  document.querySelectorAll('#paperLive .hl').forEach(n => n.classList.remove('hl'));
  const r = e.target.closest('[data-hl]'); if (r) { const t = document.querySelector('#paperLive [data-bid="' + r.dataset.hl + '"]'); if (t) t.classList.add('hl'); }
});
$('#korekta').addEventListener('mouseleave', () => document.querySelectorAll('#paperLive .hl').forEach(n => n.classList.remove('hl')));
