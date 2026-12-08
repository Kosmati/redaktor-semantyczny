/*
  REDAKTOR SEMANTYCZNY. Plik: js/12-start.js
  Start: Uruchomienie gry po załadowaniu wszystkich plików.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Obiekt pomocniczy do testów w konsoli przeglądarki (nie jest potrzebny do działania gry).
window.__game = {LEVELS, solutionOf, loadLevel, check, startTest, finishTest, get state(){ return S; }, get ev(){ return T.ev; }};
// Jeśli strona została zamknięta w trakcie ustawiania sprawdzianu, wracamy do poprzedniego trybu.

if (S.diff === 'test' && S.test.phase === 'idle') { S.diff = S.test.prev || 'easy'; P = S.prog[S.diff]; }
if (S.diff === 'test' && S.test.phase === 'running') startTick();
// Start gry. try/catch/finally: gdy coś pójdzie nie tak, pokazujemy komunikat, a w każdym przypadku odkrywamy interfejs.
try {
  applyMode(); loadLevel(P.cur);
  if (S.diff === 'test' && S.test.phase === 'running' && Date.now() >= S.test.endsAt) finishTest(true);
} catch (err) {
  $('#task').textContent = 'Nie udało się uruchomić gry: ' + err.message;
  console.error(err);
} finally {
  $('#app').classList.remove('loading');
}
