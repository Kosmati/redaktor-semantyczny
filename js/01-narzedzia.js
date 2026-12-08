/*
  REDAKTOR SEMANTYCZNY. Plik: js/01-narzedzia.js
  Narzędzia: Małe pomocnicze skróty i stałe używane w całej grze (selektor $, escapowanie HTML, listy znaczników, słownik znaczeń).
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Skrót: $('#id') zamiast document.querySelector('#id'). Zwraca pierwszy element pasujący do selektora CSS.
const $ = s => document.querySelector(s);
// Zamienia znaki specjalne HTML (&, <, >) na bezpieczne kody. Bez tego tekst z '<div>' zostałby wzięty za prawdziwy znacznik.
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
// Dokleja nawiasy ostre: tg('div') zwraca '<div>'. Używamy w komunikatach dla ucznia.
const tg = t => '<' + t + '>';
// Znaczniki puste (bez zamknięcia), np. <img>, <br>, <meta>. Sprawdzanie par je pomija.
const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
// Znaczniki, przy których podgląd rysuje plakietkę z nazwą (np. <header>).
const BADGE = new Set(['div','header','nav','main','article','section','aside','footer','figure','figcaption','address','blockquote']);
// Znaczniki semantyczne. Edytor koloruje je innym kolorem niż zwykłe.
const SEM = new Set(['header','nav','main','article','section','aside','footer','figure','figcaption','address','time','blockquote','strong']);
// Wcięcie tekstu o n spacji. Używane do składania czytelnego kodu startowego.
const ind = (s, n = 2) => s.split('\n').map(l => ' '.repeat(n) + l).join('\n');
// Klucz, pod którym zapisujemy postęp w localStorage.
const KEY = 'redaktor-semantyczny-v1';
// Zablokowane linie na górze i dole edytora (uczeń edytuje tylko środek, czyli zawartość <body>).
const LOCK_TOP = ['<!DOCTYPE html>', '<html lang="pl">', '<head><meta charset="UTF-8"><title>Dziennik Nadwiślański</title></head>', '<body>'];
const LOCK_BOT = ['</body>', '</html>'];
// Szary obrazek zastępczy (SVG zapisany jako data URI), pokazywany zamiast prawdziwych zdjęć.
const PH = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 112"><rect width="200" height="112" fill="#cfc8b3"/><circle cx="150" cy="30" r="12" fill="#e9e3d0"/><path d="M0 112 L60 46 L100 86 L130 58 L200 112Z" fill="#9c957f"/></svg>');

// Słownik: co oznacza dany znacznik. Z niego powstają komunikaty korektora, gdy uczeń użyje złego znacznika.
const MEAN = {
  div:'zwykły kontener bez znaczenia (wybieraj go dopiero wtedy, gdy żaden znacznik semantyczny nie pasuje)',
  span:'zwykły element liniowy bez znaczenia', p:'akapit tekstu', b:'tekst pogrubiony tylko wizualnie, bez wagi znaczeniowej',
  header:'wstęp strony, sekcji lub artykułu (tytuł, autor, data)', nav:'blok głównej nawigacji (odnośniki do działów)',
  main:'główna treść dokumentu (tylko jedna na stronie)', article:'samodzielna całość, którą można opublikować osobno (artykuł, wpis)',
  section:'tematyczna grupa treści z własnym nagłówkiem (dział, rozdział)', aside:'treść poboczna, luźno związana z główną (szpalta boczna, ramka)',
  footer:'stopka strony, sekcji lub artykułu (autor, tagi, prawa)', figure:'samodzielna ilustracja lub zdjęcie, zwykle z podpisem',
  figcaption:'podpis do elementu figure', address:'dane kontaktowe autora lub właściciela strony', time:'data lub godzina w formie czytelnej dla maszyn',
  blockquote:'dłuższy cytat z innego źródła', strong:'tekst o dużej wadze znaczeniowej (ostrzeżenie)', ul:'lista punktowana', li:'pozycja listy', a:'odnośnik'
};
