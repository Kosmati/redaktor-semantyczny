/*
  REDAKTOR SEMANTYCZNY. Plik: js/05-stan.js
  Stan gry i zapis: Zmienne stanu gry oraz zapis postępu w localStorage (pamięć przeglądarki).
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Pusty postęp jednego trybu: numer zadania, ukończone, szkice kodu, liczba prób i podpowiedzi, kolejność losowa.
const newP = () => ({cur:1, done:{}, drafts:{}, attempts:{}, hints:{}, order:null});
// Pusty stan sprawdzianu (jeszcze nie rozpoczęty).
const freshTest = () => ({phase:'idle', minutes:45, startedAt:0, endsAt:0, finishedAt:0, result:null, prev:'easy'});
// Stan domyślny całej gry (osobny postęp dla każdego trybu).
const DEF = () => ({diff:'easy', sync:true, prog:{easy:newP(), medium:newP(), hard:newP(), test:newP()}, test:freshTest()});
// S to główny obiekt stanu. Próbujemy wczytać go z localStorage (JSON.parse); gdy się nie uda, bierzemy stan domyślny.
// try/catch jest potrzebny, bo localStorage bywa zablokowany (np. tryb prywatny).
let S = (() => { try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && typeof r === 'object') {
  const s = Object.assign(DEF(), r);
  if (!r.prog) s.prog = {easy:Object.assign(newP(), {cur:r.cur || 1, done:r.done || {}, drafts:r.drafts || {}, attempts:r.attempts || {}, hints:r.hints || {}}), medium:newP(), hard:newP()};
  ['easy','medium','hard','test'].forEach(k => { s.prog[k] = Object.assign(newP(), s.prog[k]); });
  s.test = Object.assign(freshTest(), r.test || {});
  if (!s.prog[s.diff]) s.diff = 'easy';
  return s; } } catch (e) {} return DEF(); })();
// Losowe mieszanie tablicy (algorytm Fisher-Yates).
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// P to postęp bieżącego trybu (skrót do S.prog[S.diff]).
let P = S.prog[S.diff];
// W trybie trudnym ustala losową kolejność zadań raz i zapamiętuje ją do resetu.
function ensureOrder(){ if (S.diff === 'hard' && !(P.order && P.order.length === LEVELS.length)) { P.order = shuffle(LEVELS.map(l => l.n)); P.cur = P.order[0]; } }
// Kolejność zadań w bieżącym trybie (losowa w trudnym i sprawdzianie).
const seq = () => (S.diff === 'hard' || S.diff === 'test') && P.order ? P.order : LEVELS.map(l => l.n);
// Aktualny tryb pracy: easy, medium, hard, test (trwa sprawdzian) albo review (przegląd po sprawdzianie).
const M = () => S.diff === 'test' ? (S.test.phase === 'done' ? 'review' : 'test') : S.diff;
// Krótkie odręczne dopiski naczelnego (tylko dla klimatu).
const NOTES = ['Do roboty, panie redaktorze. Skład czeka!','Spokojnie, krok po kroku. Drukarnia poczeka.','Lepiej złamać raz a dobrze.','Naczelny patrzy przez ramię. Nie przejmuj się.','Kawa stygnie, ale skład ważniejszy.','Dobrze Ci idzie, tak trzymaj.','Zerknij jeszcze raz na polecenie.','Jeszcze chwila i do druku.','Szewc bez butów? Nie u nas.','Czcionki same się nie ułożą.','Oddech, łyk herbaty i dalej.','Prawie jak zawodowiec.','Ostatni szlif przed drukiem.','Do tego wydania nie ma już odwrotu.'];
// Zapis stanu w localStorage jako tekst JSON.
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
// T to stan tymczasowy (nie zapisywany): bieżąca korekta, krok podpowiedzi itp.
const T = {revealed:false, hintStep:0, lastGood:'', prev:null, note:null, passed:false, startInfo:null, ev:null, confirm:{}};
// L to bieżące zadanie (obiekt z tablicy LEVELS).
let L = LEVELS[0];
