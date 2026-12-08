/*
  REDAKTOR SEMANTYCZNY. Plik: js/09-sciagawka.js
  Ściągawka i okna: Treść ściągawki INF.03 oraz obsługa okna modalnego.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// TREŚĆ ŚCIĄGAWKI: znacznik, do czego służy, pułapka egzaminacyjna, przykład.
const CHEAT = [
 ['header','Wstęp strony, sekcji lub artykułu: winieta, tytuł, byline.','Nie jest zarezerwowany dla jednego miejsca: może być w każdym article i section.','<header>\n  <h1>Dziennik</h1>\n</header>'],
 ['nav','Główna nawigacja: odnośniki do działów lub podstron.','Nie każda grupa linków to nav. Przy kilku nav opisuj je aria-label.','<nav>\n  <ul>…</ul>\n</nav>'],
 ['main','Główna treść dokumentu. Tylko jeden na stronie, bez header i footer strony w środku.','Wiele <main> na jednej stronie to błąd egzaminacyjny.','<main>\n  …\n</main>'],
 ['article','Samodzielna całość, którą można opublikować osobno: tekst, wpis, komentarz.','Test: czy blok ma sens po wycięciu ze strony?','<article>\n  <h2>Tytuł</h2>\n</article>'],
 ['section','Tematyczna grupa treści, zwykle z nagłówkiem: dział, rozdział.','Section bez nagłówka to usterka. Nie używaj go jako zamiennika div.','<section>\n  <h2>Kraj</h2>\n</section>'],
 ['aside','Treść poboczna: szpalta, ramka, powiązane linki.','Aside opisuje znaczenie, nie położenie z boku.','<aside>\n  <h2>Pogoda</h2>\n</aside>'],
 ['footer','Stopka strony, sekcji lub artykułu: autor, tagi, prawa.','Nie myl z header. Footer też może leżeć w article.','<footer>\n  <p>© 1880</p>\n</footer>'],
 ['figure + figcaption','Ilustracja z podpisem jako jedna całość.','Figcaption musi być pierwszym lub ostatnim dzieckiem figure. Obraz zawsze z alt.','<figure>\n  <img src="a.jpg" alt="Opis">\n  <figcaption>Fot. …</figcaption>\n</figure>'],
 ['address','Kontakt do autora lub właściciela dokumentu.','Nie służy do dowolnego adresu pocztowego w treści.','<address>\n  <a href="mailto:a@b.pl">a@b.pl</a>\n</address>'],
 ['time','Data lub godzina z atrybutem datetime.','Bez datetime maszyna nie zrozumie daty.','<time datetime="1880-11-27">27 listopada</time>'],
 ['blockquote','Dłuższy cytat z innego źródła.','Nie używaj do wcięć wizualnych.','<blockquote>\n  <p>„Cytat”</p>\n</blockquote>'],
 ['strong / em','Waga i akcent znaczeniowy.','<b> i <i> to tylko wygląd. W tekście ważnym używaj strong i em.','<strong>Uwaga!</strong>']
];
// Najczęstsze błędy uczniów.
const ERRORS = [
 ['Nadużywanie div','Cała strona z samych <div> działa wizualnie, ale nic nie mówi robotom i czytnikom ekranu. Div to ostateczność.'],
 ['Section zamiast article','Dział z wieloma tekstami to section, pojedynczy tekst który może żyć osobno to article.'],
 ['Wiele znaczników main','Strona ma jeden main. Szpalta boczna to aside, a stopka to footer.'],
 ['Section i article bez nagłówka','Każda sekcja i każdy artykuł powinny mieć nagłówek h1–h6.'],
 ['Nav na każdą listę linków','Nav jest dla głównych bloków nawigacji, nie dla każdej grupy odnośników.'],
 ['Aside jako „kolumna z boku”','Aside opisuje treść poboczną. Układ kolumn robi CSS.'],
 ['Address na każdy adres','Address to kontakt do autora lub właściciela, nie adres miejsca wydarzenia.'],
 ['Figcaption poza figure','Podpis musi być w figure, najlepiej pierwszym lub ostatnim dzieckiem.'],
 ['Zapomniany alt','Każdy img wymaga alt: opis dla informacyjnych, pusty alt tylko dla dekoracyjnych.'],
 ['Niezamknięte znaczniki','Zmieniasz znacznik otwierający? Zmień też zamykający. Wyłącz synchronizację w edytorze, żeby ćwiczyć ręcznie.']
];
// Jak wygląda egzamin INF.03 (informacje ogólne).
const EXAM = [
 ['Typowe polecenie','„Wykonaj stronę zgodnie z opisem i makietą, stosując znaczniki semantyczne HTML5.” Do pracy dostajesz zwykle opis, grafiki i pliki z treścią.'],
 ['Na co zwykle zwracają uwagę oceniający','Poprawny szkielet dokumentu (DOCTYPE, lang, meta charset, title), znaczniki semantyczne zamiast samych div, hierarchia nagłówków, atrybuty alt, zgodność z makietą, brak błędów w walidatorze HTML.'],
 ['Strategia pracy','1) Szkielet semantyczny: header, nav, main, aside, footer. 2) Artykuły i sekcje z nagłówkami. 3) Treść i obrazy z alt. 4) CSS (Grid/Flex). 5) Walidacja i szybki przegląd.'],
 ['Pytania testowe','Często pada „który znacznik służy do…” albo „co jest błędem w kodzie”. Zwykle chodzi o pary header/footer, section/article, nav/aside oraz zasady dotyczące main.'],
 ['Zasada praktyczna','Zawsze zapytaj: jakie znaczenie ma ten blok? Dopiero gdy odpowiedzią jest „żadne”, użyj div.']
];
// Która karta okna modalnego jest otwarta.
let modalTab = 'cheat';
// Otwiera okno modalne na wybranej karcie.
function openModal(tab){ modalTab = tab || modalTab; $('#ov').hidden = false; renderModal(); $('#mclose').focus(); }
// Zamyka okno modalne.
function closeModal(){ $('#ov').hidden = true; }
// Rysuje zawartość okna zależnie od karty: ściągawka, błędy, egzamin, postęp i wynik sprawdzianu.
function renderModal(){
  const tabs = [['cheat','Znaczniki'],['err','Typowe błędy'],['exam','INF.03'],['prog','Postęp']].concat(S.test.result ? [['wynik','Wynik sprawdzianu']] : []);
  $('#mtitle').textContent = modalTab === 'prog' ? 'Postęp redaktora' : modalTab === 'wynik' ? 'Wynik sprawdzianu' : 'Ściągawka INF.03';
  $('#mtabs').innerHTML = tabs.map(t => `<button class="seg" type="button" data-t="${t[0]}" aria-pressed="${t[0] === modalTab}">${t[1]}</button>`).join('');
  $('#mtabs').querySelectorAll('button').forEach(b => b.onclick = () => { modalTab = b.dataset.t; renderModal(); });
  let h = '';
  if (modalTab === 'cheat') h = '<div class="cards">' + CHEAT.map(c => `<div class="card"><h3>${esc('<' + c[0].replace(' + ', '> + <').replace(' / ', '> / <') + '>')}</h3><p>${esc(c[1])}</p><p class="trap">Pułapka: ${esc(c[2])}</p><pre>${esc(c[3])}</pre></div>`).join('') + '</div>';
  else if (modalTab === 'err') h = '<ol>' + ERRORS.map(e => `<li><strong>${esc(e[0])}.</strong> ${esc(e[1])}</li>`).join('') + '</ol>';
  else if (modalTab === 'exam') h = '<h3>Jak to wygląda na egzaminie INF.03</h3><ul>' + EXAM.map(e => `<li><strong>${esc(e[0])}.</strong> ${esc(e[1])}</li>`).join('') + '</ul><p class="meta">Opis ogólny, oparty na typowym przebiegu egzaminu. Zawsze sprawdź aktualne wytyczne CKE.</p>';
  else if (modalTab === 'wynik' && S.test.result) h = resultHtml();
  else {
    const modes = [['easy','Łatwy'],['medium','Średni'],['hard','Trudny']], sq = seq(), hard = S.diff === 'hard';
    const sum = modes.map(([k, n]) => { const p = S.prog[k]; return `<tr><td>${n}${k === S.diff ? ' (bieżący)' : ''}</td><td>${LEVELS.filter(l => p.done[l.n]).length} z ${LEVELS.length}</td><td>${LEVELS.reduce((a, l) => a + (p.attempts[l.n] || 0), 0)}</td><td>${LEVELS.reduce((a, l) => a + (p.hints[l.n] || 0), 0)}</td></tr>`; }).join('');
    const rows = sq.map((n, i) => { const l = LEVELS[n - 1]; return `<tr><td>${i + 1}</td><td>${esc(hard && !P.done[n] ? 'zadanie losowe' : l.title)}</td><td>${P.done[n] ? 'ukończone' : 'do złamania'}</td><td>${P.attempts[n] || 0}</td><td><button class="btn" type="button" data-go="${n}">Wróć</button></td></tr>`; }).join('');
    h = `<p>Odpowiedzi i postęp zapisują się w tej przeglądarce aż do resetu.</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tryb</th><th>Ukończone</th><th>Próby</th><th>Podp.</th></tr></thead><tbody>${sum}${S.test.result ? `<tr><td>Sprawdzian (ostatni)</td><td>${S.test.result.score} z ${S.test.result.total}</td><td colspan="2">${fmt(S.test.result.usedSec)}</td></tr>` : ''}</tbody></table></div><div class="sub">Zadania w trybie: ${esc(({easy:'Łatwy', medium:'Średni', hard:'Trudny', test:'Sprawdzian'})[S.diff])}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nr</th><th>Temat</th><th>Status</th><th>Próby</th><th></th></tr></thead><tbody>${rows}</tbody></table></div><p><button class="btn warn" type="button" id="resetMode">Zeruj ten tryb</button> <button class="btn warn" type="button" id="resetAll">Zeruj cały postęp</button></p>`;
  }
  $('#mbody').innerHTML = h;
  $('#mbody').querySelectorAll('[data-act]').forEach(b => b.onclick = () => { closeModal(); if (b.dataset.act === 'edit') loadLevel(P.order[0]); else openSetup(); });
  $('#mbody').querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeModal(); loadLevel(+b.dataset.go); });
  const rm = $('#resetMode'); if (rm) rm.onclick = function(){ confirmTwice(this, 'mode', 'Zeruj ten tryb', () => { if (S.diff === 'test') { S.prog.test = newP(); S.test = freshTest(); S.diff = 'easy'; } else S.prog[S.diff] = newP(); P = S.prog[S.diff]; save(); applyMode(); closeModal(); loadLevel(P.cur); toast('Tryb wyzerowany.'); }); };
  const ra = $('#resetAll'); if (ra) ra.onclick = function(){ confirmTwice(this, 'all', 'Zeruj cały postęp', () => { const d = S.diff, sy = S.sync; S = DEF(); S.diff = d === 'test' ? 'easy' : d; S.sync = sy; P = S.prog[S.diff]; save(); applyMode(); closeModal(); loadLevel(P.cur); toast('Cały postęp wyzerowany.'); }); };
}
// Przyciski otwierające okno i zamykające je (także klawiszem Esc).
$('#btnCheat').onclick = () => openModal('cheat');
$('#btnProg').onclick = () => openModal('prog');
$('#mclose').onclick = closeModal;
$('#ov').addEventListener('click', e => { if (e.target.id === 'ov') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#ov').hidden) closeModal(); });
