/*
  REDAKTOR SEMANTYCZNY. Plik: js/04-poziomy.js
  Poziomy gry: Dane wszystkich 14 zadań: kod startowy, wymagania, komunikaty korekty i wzorcowe rozwiązania.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Gotowe fragmenty gazety (winieta, pasek działów, stopka...). Parametr t to nazwa znacznika, dzięki temu ten sam fragment
// można zapisać jako <div> (wersja startowa) albo <header> (wersja poprawna).
const FR = {
  winieta: t => `<${t} id="winieta">\n  <h1>Dziennik Nadwiślański</h1>\n  <p>Wydanie specjalne · sobota, 27 listopada 1880 · cena 5 kop.</p>\n</${t}>`,
  dzialy: t => `<${t} id="dzialy">\n  <ul>\n    <li><a href="#kraj">Kraj</a></li>\n    <li><a href="#swiat">Świat</a></li>\n    <li><a href="#tech">Technologia</a></li>\n    <li><a href="#sport">Sport</a></li>\n    <li><a href="#kultura">Kultura</a></li>\n  </ul>\n</${t}>`,
  stopka: t => `<${t} id="stopka">\n  <p>© 1880 Dziennik Nadwiślański. Wszelkie prawa zastrzeżone.</p>\n</${t}>`,
  tresc: t => `<${t} id="tresc">\n  <h2>Ruszyła budowa nowego mostu</h2>\n  <p>Miasto podpisało umowę z wykonawcą nowej przeprawy przez Wisłę. Prace potrwają do końca 1884 roku.</p>\n</${t}>`,
  most: t => `<${t} id="art-most">\n  <h2>Ruszyła budowa nowego mostu</h2>\n  <p>Miasto podpisało umowę z wykonawcą nowej przeprawy przez Wisłę. Pierwsze prace potrwają do wiosny, a otwarcie planowane jest na koniec 1884 roku.</p>\n  <p>– To największe przedsięwzięcie budowlane w dziejach regionu – mówi wiceprezydent miasta.</p>\n</${t}>`,
  sport: t => `<${t} id="art-sport">\n  <h2>Gonitwa na Polu Mokotowskim rozstrzygnięta</h2>\n  <p>Konie ze stajni hrabiego R. dobiegły do mety o długość przed rywalami. Widzowie zgromadzili się tłumnie mimo mrozu.</p>\n</${t}>`,
  baner: () => `<div id="baner">\n  <p>Reklama: Księgarnia „Pod Zegarem” — 20% rabatu na nowości</p>\n</div>`,
  boczna: t => `<${t} id="boczna">\n  <h2>Najnowsze depesze</h2>\n  <ul>\n    <li>10:42 Depesza z Wiednia: zakończono obrady kongresu kolejowego</li>\n    <li>10:15 Giełda: kurs rubla w górę o 0,8%</li>\n    <li>09:50 Kolej Warszawsko-Wiedeńska: pociągi spóźnione o godzinę</li>\n  </ul>\n  <h2>Pogoda</h2>\n  <p>Warszawa 4°C, pochmurno. Gdańsk 6°C, wiatr zachodni.</p>\n</${t}>`,
  glowny: (t, inner) => `<${t} id="glowny">\n${ind(inner)}\n</${t}>`
};
// Czy element zawiera jakiś nagłówek h1-h6 (potrzebne do wymagań: sekcje i artykuły muszą mieć nagłówek).
const hasH = el => !!el.querySelector('h1,h2,h3,h4,h5,h6');
// Skrót: blok, który na razie może zostać <div> albo być już docelowym znacznikiem.
const fut = t => ['div', t];

// TABLICA ZADAŃ. Każde zadanie to obiekt z polami:
//   dept, title  nazwa działu i tytuł zadania,
//   task         polecenie widoczne dla ucznia,
//   exam         notatka egzaminacyjna (tylko w trybie łatwym),
//   hints        dwie wskazówki,
//   code         kod startowy w edytorze,
//   blocks       bloki do sprawdzenia, każdy z polami:
//                  id    atrybut id elementu w kodzie,
//                  tag   dozwolony znacznik (lub lista dozwolonych),
//                  in    id rodzica ('root' = bezpośrednio w <body>),
//                  why   komunikat, gdy jest dobrze,
//                  trap  komunikaty na typowe pomyłki (np. section zamiast article),
//   extra        dodatkowe wymagania, każde to funkcja zwracająca true/false,
//   patch/solution  jak zbudować rozwiązanie wzorcowe, gdy sama zmiana znaczników nie wystarcza.
const LEVELS = [
{ dept:'WYDANIE SPECJALNE', title:'Winieta na górze strony',
  task:'Winieta „Dziennik Nadwiślański” z datą wydania otwiera całą stronę. Zamień zwykły <div> na znacznik oznaczający nagłówek strony. Zostaw atrybuty id — to adresy bloków na makiecie.',
  exam:'Na egzaminie pytanie „którym znacznikiem oznaczysz nagłówek strony” ma jedną dobrą odpowiedź: <header>. Pamiętaj, że div nie jest błędem składniowym, tylko brakiem znaczenia.',
  hints:['Szukaj znacznika, który po angielsku znaczy „nagłówek” i jest wstępem strony.','Blok #winieta potrzebuje <header>. Zmień znacznik otwierający i zamykający.'],
  code:[FR.winieta('div'), FR.tresc('div')].join('\n'),
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'<header> to wstęp strony: tytuł gazety i data wydania. Dobrze.',
     trap:{section:'<section> to tematyczna grupa z własnym nagłówkiem. Winieta jest wstępem całej strony, więc pasuje <header>.', nav:'<nav> służy do odnośników, a winieta to tytuł i data.', footer:'<footer> to stopka na dole. Winieta jest na górze strony: to <header>.'}},
    {id:'tresc', tag:fut('main'), in:'root', why:'Treść może na razie zostać <div> (za dwa poziomy zamienisz ją na <main>).'}
  ] },
{ dept:'DZIAŁY', title:'Pasek działów gazety',
  task:'Pod winietą jest pasek z odnośnikami do działów: Kraj, Świat, Technologia, Sport, Kultura. Nadaj mu znacznik nawigacji.',
  exam:'<nav> to blok głównej nawigacji. Nie każda grupa linków to nav: stopkowe odnośniki do regulaminu zwykle zostają zwykłą listą.',
  hints:['Po angielsku „nawigacja” to navigation. Znacznik ma trzy litery.','Blok #dzialy potrzebuje <nav>.'],
  code:[FR.winieta('header'), FR.dzialy('div'), FR.tresc('div')].join('\n'),
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'Winieta nadal jest <header>.'},
    {id:'dzialy', tag:'nav', in:'root', why:'<nav> oznacza główną nawigację: czytnik ekranu pozwoli przeskoczyć prosto do działów.',
     trap:{header:'<header> to wstęp strony. Może zawierać <nav>, ale sam pasek linków to nawigacja.', section:'<section> to treść tematyczna z nagłówkiem. Pasek linków do działów to <nav>.', ul:'<ul> jest już w środku, a blok zewnętrzny potrzebuje znacznika <nav>.'}},
    {id:'tresc', tag:fut('main'), in:'root', why:'Treść może zostać <div> lub (docelowo) <main>.'}
  ] },
{ dept:'KRAJ', title:'Główny obszar łamania',
  task:'Treść wydania leży w jednym bloku #glowny. Oznacz go jako główną zawartość strony. Na stronie może być tylko jeden taki znacznik.',
  exam:'Częsty błąd z egzaminu: kilka znaczników <main> na jednej stronie. Dokument ma tylko jedną główną zawartość i nie powinna ona obejmować nagłówka ani stopki.',
  hints:['To jest „główna” część dokumentu. Po angielsku: main.','Blok #glowny potrzebuje <main>. Drugiego <main> nie dodawaj.'],
  code:[FR.winieta('header'), FR.dzialy('nav'), FR.glowny('div', FR.tresc('div').replace('id="tresc"','id="art-glowna"') ), FR.stopka('div')].join('\n'),
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'Winieta nadal jest <header>.'},
    {id:'dzialy', tag:'nav', in:'root', why:'Pasek działów nadal jest <nav>.'},
    {id:'glowny', tag:'main', in:'root', why:'<main> wskazuje główną treść strony. Przeglądarki i czytniki ekranu mogą przeskoczyć prosto do niej.',
     trap:{article:'<article> to jedna samodzielna publikacja. #glowny obejmuje cały obszar treści strony, więc to <main>.', section:'<section> byłby tematycznym fragmentem. Cały obszar treści strony to <main>.', div:'<div> działa wizualnie, ale nie mówi nic o roli bloku. Tu pasuje <main>.'}},
    {id:'art-glowna', tag:['div','article','section'], in:'glowny', why:'Ten blok wewnątrz <main> poprawisz na kolejnych poziomach.'},
    {id:'stopka', tag:fut('footer'), in:'root', why:'Stopka może zostać <div> (zmienisz ją w następnym poziomie).'}
  ],
  extra:[{label:'Na stronie jest dokładnie jeden <main>', test:d => d.querySelectorAll('main').length === 1}] },
{ dept:'KOREKTA', title:'Stopka redakcyjna',
  task:'Na dole strony stoi stopka z prawami zastrzeżonymi. Zamień jej <div> na odpowiedni znacznik.',
  exam:'Pułapka: <header> i <footer> nie są zarezerwowane tylko dla całej strony. Mogą też stać w <article> i <section>. Tu mowa o stopce całej strony.',
  hints:['To „stopa” dokumentu. Po angielsku: footer.','Blok #stopka potrzebuje <footer>.'],
  code:[FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', FR.tresc('div').replace('id="tresc"','id="art-glowna"')), FR.stopka('div')].join('\n'),
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'Winieta nadal jest <header>.'},
    {id:'dzialy', tag:'nav', in:'root', why:'Pasek działów nadal jest <nav>.'},
    {id:'glowny', tag:'main', in:'root', why:'<main> zostaje bez zmian.'},
    {id:'art-glowna', tag:['div','article','section'], in:'glowny', why:'Ten blok poprawisz w kolejnym poziomie.'},
    {id:'stopka', tag:'footer', in:'root', why:'<footer> to stopka: prawa autorskie, informacje o wydawcy. Dobrze.',
     trap:{header:'<header> otwiera stronę, a ta stopka jest na dole. Najczęstsza pomyłka header/footer.', aside:'<aside> to treść poboczna. Informacje o prawach i wydawcy to stopka.', section:'<section> to dział tematyczny. Prawa autorskie zamykają stronę: <footer>.'}}
  ] },
{ dept:'TECHNOLOGIA', title:'Samodzielny artykuł prasowy',
  task:'W głównym obszarze leżą trzy bloki: tekst o moście, baner reklamowy i tekst o sporcie. Oznacz jako artykuły tylko te bloki, które są samodzielnymi publikacjami. Baner zostaw bez zmian.',
  exam:'Test na <article>: czy ten blok można wyciąć i opublikować osobno (np. w kanale RSS) i nadal ma sens? Jeśli tak, to <article>. Reklama i dekoracje zostają <div>.',
  hints:['Zapytaj o każdy blok: czy ma sens poza stroną? Baner reklamowy nie ma.','#art-most i #art-sport to <article>, #baner zostaje <div>.'],
  code:[FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', [FR.most('div'), FR.baner(), FR.sport('div')].join('\n')), FR.stopka('footer')].join('\n'),
  blocks:[
    {id:'glowny', tag:'main', in:'root', why:'<main> zostaje bez zmian.'},
    {id:'art-most', tag:'article', in:'glowny', why:'Tekst o moście ma nagłówek, treść i da się go opublikować osobno: to <article>.',
     trap:{section:'<section> to grupa tematyczna. Pojedynczy tekst, który może żyć sam, to <article>. Na egzaminie to najczęściej mylona para.', main:'<main> może być tylko jeden na stronie i obejmuje całość treści.'}},
    {id:'baner', tag:'div', in:'glowny', why:'Reklama nie jest samodzielnym tekstem, więc <div> jest tu w porządku. Nie wszystko musi być semantyczne.',
     trap:{article:'Baner reklamowy nie ma sensu poza stroną, więc nie jest <article>. Zostaw <div>.', aside:'Tu baner jest elementem treści, więc zostaje <div>. <aside> będzie w poziomie 6.'}},
    {id:'art-sport', tag:'article', in:'glowny', why:'Relacja z gonitwy to osobna publikacja: <article>.',
     trap:{section:'To pojedynczy tekst, nie dział. Tu pasuje <article>.'}}
  ],
  extra:[{label:'Każdy <article> ma nagłówek (h1–h6)', test:d => { const a=[...d.querySelectorAll('article')]; return a.length>=2 && a.every(hasH); }}] },
{ dept:'POGODA', title:'Szpalta boczna z depeszami',
  task:'Obok głównego obszaru stoi szpalta z „Najnowszymi depeszami” i pogodą. To treść poboczna: ma stać obok <main>, nie w środku. Zamień blok #boczna na odpowiedni znacznik.',
  exam:'<aside> opisuje znaczenie (treść poboczna), nie wygląd. To, że coś stoi z boku, nie czyni go <aside>, a <aside> można wyświetlić także pod tekstem.',
  hints:['Poboczna, „na boku”: po angielsku aside.','#boczna to <aside>, na najwyższym poziomie strony, po <main>. Nie używaj drugiego <main>.'],
  code:[FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', FR.most('article')), FR.boczna('div'), FR.stopka('footer')].join('\n'),
  blocks:[
    {id:'glowny', tag:'main', in:'root', why:'<main> zostaje bez zmian.'},
    {id:'art-most', tag:'article', in:'glowny', why:'Artykuł w <main> pozostaje bez zmian.'},
    {id:'boczna', tag:'aside', in:'root', why:'<aside> to treść poboczna: depesze i pogoda uzupełniają stronę, ale nie są jej głównym tematem. Szpalta ustawiła się obok <main>.',
     trap:{main:'Drugi <main> to błąd: na stronie jest jedna główna zawartość. Szpalta boczna to <aside>.', nav:'<nav> to odnośniki do działów. Depesze i pogoda to treść poboczna.', section:'<section> to dział tematyczny z nagłówkiem w głównym nurcie. Depesze są treścią poboczną: <aside>.', article:'Depesze i pogoda nie są samodzielnym tekstem. Tu pasuje <aside>.', footer:'<footer> zamyka stronę, a szpalta jest obok treści: <aside>.'}},
    {id:'stopka', tag:'footer', in:'root', why:'Stopka zostaje bez zmian.'}
  ],
  extra:[{label:'Na stronie jest dokładnie jeden <main>', test:d => d.querySelectorAll('main').length === 1}] },
{ dept:'KRAJ / TECHNOLOGIA', title:'Działy i artykuły',
  task:'Główny obszar dzieli się na działy Kraj i Technologia. Dział jest tematyczną grupą, w której leżą artykuły. Oznacz działy i leżące w nich teksty.',
  exam:'<section> bez nagłówka to najczęstsza usterka w ocenie semantyki. Dział ma mieć h2 (lub inny nagłówek), a artykuł w dziale — nagłówek niższego poziomu lub ten sam.',
  hints:['Dział to grupa tematyczna: section. Pojedyncze teksty w nim to article.','#dz-kraj i #dz-tech to <section>. #a-sejm, #a-ai, #a-sieci to <article>.'],
  code:(()=>{
    const kraj = `<div id="dz-kraj">\n  <h2>Kraj</h2>\n  <div id="a-sejm">\n    <h3>Magistrat uchwalił oświetlenie gazowe ulic</h3>\n    <p>Radni zdecydowali większością głosów. Lampy gazowe staną przy głównych ulicach od przyszłej zimy.</p>\n  </div>\n</div>`;
    const tech = `<div id="dz-tech">\n  <h2>Technologia</h2>\n  <div id="a-ai">\n    <h3>Telefon w ratuszu: pierwsze rozmowy odbyte</h3>\n    <p>Magistrat zainstalował aparaty łączące urzędy. Pierwsze rozmowy odbyto w środę.</p>\n  </div>\n  <div id="a-sieci">\n    <h3>Telegraf dociera do małych miast</h3>\n    <p>Zarząd Telegrafów rozpoczął budowę linii do miast poniżej 20 tysięcy mieszkańców.</p>\n  </div>\n</div>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', kraj + '\n' + tech), FR.stopka('footer')].join('\n'); })(),
  blocks:[
    {id:'dz-kraj', tag:'section', in:'glowny', why:'Dział Kraj zbiera teksty tematycznie: <section> z nagłówkiem h2.',
     trap:{article:'Dział zawiera wiele tekstów, więc to nie jest jeden <article>. Grupa tematyczna to <section>.', main:'<main> jest już jeden. Dział to <section>.'}},
    {id:'a-sejm', tag:'article', in:'dz-kraj', why:'Pojedyncza informacja o uchwale: <article> w dziale.', trap:{section:'To jeden tekst, nie dział. <article>.'}},
    {id:'dz-tech', tag:'section', in:'glowny', why:'Dział Technologia: <section> z nagłówkiem.', trap:{article:'To grupa kilku tekstów, nie jeden artykuł. <section>.'}},
    {id:'a-ai', tag:'article', in:'dz-tech', why:'Samodzielny tekst o telefonie: <article>.', trap:{section:'Pojedynczy tekst to <article>, nie <section>.'}},
    {id:'a-sieci', tag:'article', in:'dz-tech', why:'Samodzielny tekst o telegrafie: <article>.', trap:{section:'Pojedynczy tekst to <article>, nie <section>.'}}
  ],
  extra:[{label:'Każdy <section> ma własny nagłówek', test:d => { const s=[...d.querySelectorAll('section')]; return s.length>=2 && s.every(x=>x.querySelector(':scope > h1,:scope > h2,:scope > h3')); }}] },
{ dept:'REPORTAŻ', title:'Nagłówek i stopka artykułu',
  task:'<header> i <footer> mogą stać także wewnątrz artykułu. Oznacz blok z tytułem i autorem jako nagłówek artykułu, a blok z tagami jako jego stopkę.',
  exam:'Na egzaminie sprawdza się, czy uczeń wie, że header i footer nie są jednorazowe: strona i każdy article mogą mieć własne. Byline (autor, data) to klasyczny header artykułu.',
  hints:['Wstęp artykułu: header. Zakończenie z tagami: footer.','#a-naglowek to <header>, #a-stopka to <footer>, oba wewnątrz #art-most.'],
  code:(()=>{ const art = `<article id="art-most">\n  <div id="a-naglowek">\n    <h2>Ruszyła budowa nowego mostu w Płocku</h2>\n    <p>Autor: Adam Zieliński · 27 listopada 1880, godz. 9 rano</p>\n  </div>\n  <p>Miasto podpisało umowę z wykonawcą nowej przeprawy przez Wisłę. Pierwsze prace potrwają do wiosny.</p>\n  <p>– To największe przedsięwzięcie budowlane w dziejach regionu – mówi wiceprezydent miasta.</p>\n  <div id="a-stopka">\n    <p>Tagi: budownictwo, Wisła, przeprawy</p>\n  </div>\n</article>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', art), FR.stopka('footer')].join('\n'); })(),
  blocks:[
    {id:'art-most', tag:'article', in:'glowny', why:'Artykuł zostaje bez zmian.'},
    {id:'a-naglowek', tag:'header', in:'art-most', why:'Tytuł, autor i data to wstęp artykułu: <header> wewnątrz <article>.',
     trap:{section:'To wstęp artykułu, a nie osobna grupa tematyczna: <header>.', nav:'Autor i data to nie nawigacja. <header> artykułu.', article:'Zagnieżdżony <article> byłby osobnym tekstem (np. komentarzem). Tu potrzebny <header>.'}},
    {id:'a-stopka', tag:'footer', in:'art-most', why:'Tagi i dane końcowe artykułu: <footer> wewnątrz <article>.',
     trap:{aside:'Tagi są częścią artykułu, nie treścią poboczną całej strony. Tu <footer>.', section:'Tagi nie są osobnym działem. <footer> artykułu.', header:'To dane na końcu tekstu: <footer>, nie <header>.'}},
    {id:'stopka', tag:'footer', in:'root', why:'Stopka strony zostaje bez zmian.'}
  ],
  extra:[{label:'Nagłówek h2 leży wewnątrz <header> artykułu', test:d => !!d.querySelector('#art-most > header h2')}] },
{ dept:'ILUSTRACJA', title:'Rycina z podpisem',
  task:'Rycina z projektem mostu ma własny podpis. Oznacz blok #zdjecie jako samodzielną ilustrację, a podpis jako jego opis. Atrybut alt musi zostać.',
  exam:'Para figure i figcaption powinna być razem: figcaption musi być pierwszym albo ostatnim dzieckiem figure. Obraz dekoracyjny bez podpisu nie wymaga figure, ale zawsze potrzebuje alt.',
  hints:['Zdjęcie z podpisem to figure, a podpis to figcaption.','#zdjecie to <figure>, a akapit #podpis to <figcaption> wewnątrz figure.'],
  code:(()=>{ const art = `<article id="art-most">\n  <h2>Ruszyła budowa nowego mostu</h2>\n  <div id="zdjecie">\n    <img src="most.jpg" alt="Rycina: projekt nowego mostu nad Wisłą">\n    <p id="podpis">Tak będzie wyglądać nowa przeprawa. Rys. S. Kowalski, litografia</p>\n  </div>\n  <p>Miasto podpisało umowę z wykonawcą. Otwarcie mostu planowane jest na koniec 1884 roku.</p>\n</article>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', art), FR.stopka('footer')].join('\n'); })(),
  blocks:[
    {id:'art-most', tag:'article', in:'glowny', why:'Artykuł zostaje bez zmian.'},
    {id:'zdjecie', tag:'figure', in:'art-most', why:'<figure> opakowuje ilustrację razem z podpisem jako jedną całość.',
     trap:{article:'Samo zdjęcie nie jest samodzielnym tekstem. <figure>.', section:'Nie jest to dział tematyczny, tylko ilustracja z podpisem: <figure>.', aside:'Zdjęcie ilustruje tekst, więc zostaje w treści: <figure>.'}},
    {id:'podpis', tag:'figcaption', in:'zdjecie', why:'<figcaption> to podpis powiązany z <figure>, więc czytnik ekranu wie, do którego zdjęcia należy.',
     trap:{p:'Akapit <p> nie łączy się z figure. Podpis ilustracji to <figcaption>.', div:'<div> nie niesie znaczenia podpisu. Użyj <figcaption>.', footer:'<footer> to stopka sekcji lub artykułu. Podpis zdjęcia to <figcaption>.'}}
  ],
  extra:[
    {label:'<figure> zawiera <img> z niepustym alt', test:d => { const i=d.querySelector('figure img'); return !!i && (i.getAttribute('alt')||'').trim().length>0; }},
    {label:'<figcaption> jest pierwszym lub ostatnim dzieckiem <figure>', test:d => { const f=d.querySelector('figure'); return !!f && [f.firstElementChild,f.lastElementChild].some(x=>x&&x.tagName==='FIGCAPTION'); }}
  ] },
{ dept:'REDAKCJA', title:'Adres redakcji w stopce',
  task:'W stopce są dane kontaktowe redakcji. Oznacz je właściwym znacznikiem. Uwaga: w artykule jest też adres miejsca wydarzenia, który nie jest kontaktem do redakcji.',
  exam:'<address> dotyczy kontaktu do autora lub właściciela dokumentu (telefon, e-mail, adres redakcji), a nie dowolnego adresu pocztowego w treści.',
  hints:['Kontakt do redakcji to address. Adres miejsca konferencji zostaje zwykłym akapitem.','#kontakt to <address> wewnątrz stopki. #miejsce zostaje <p>.'],
  code:(()=>{ const art = `<article id="art-most">\n  <h2>Debata o moście w ratuszu</h2>\n  <p>Spotkanie z mieszkańcami odbędzie się w czwartek o 18:00.</p>\n  <p id="miejsce">Miejsce: Sala Obrad, ul. Rynkowa 1, Płock</p>\n</article>`;
    const stopka = `<footer id="stopka">\n  <p>© 1880 Dziennik Nadwiślański. Wszelkie prawa zastrzeżone.</p>\n  <div id="kontakt">\n    <p>Redakcja: ul. Wiślana 12, Warszawa</p>\n    <p>telegraf nr 12</p>\n    <p><a href="mailto:redakcja@example.com">redakcja@example.com</a></p>\n  </div>\n</footer>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', art), stopka].join('\n'); })(),
  blocks:[
    {id:'stopka', tag:'footer', in:'root', why:'Stopka zostaje bez zmian.'},
    {id:'kontakt', tag:'address', in:'stopka', why:'<address> opisuje kontakt do redakcji, czyli właściciela strony. Dobrze.',
     trap:{footer:'Stopka już jest. Samą daną kontaktową oznacz jako <address>.', p:'Zwykły akapit nie mówi, że to dane kontaktowe. Użyj <address>.', div:'<div> nie niesie znaczenia. Kontakt to <address>.', section:'To nie dział tematyczny. Kontakt to <address>.'}},
    {id:'miejsce', tag:['p'], in:'art-most', why:'Adres sali obrad to treść artykułu, a nie kontakt do redakcji, więc zostaje <p>.',
     trap:{address:'<address> jest tylko dla kontaktu do autora lub właściciela strony. Miejsce wydarzenia to zwykły tekst.'}}
  ],
  extra:[{label:'<address> w stopce zawiera odnośnik mailto:', test:d => !!d.querySelector('footer address a[href^="mailto:"]')}] },
{ dept:'ŁAMANIE', title:'Układ dwuszpaltowy',
  task:'Główny obszar ma pokazać dwa artykuły obok siebie, a szpalta boczna ma stanąć jako osobna kolumna strony: po <main>, nie w jego środku. Zmień znaczniki i przenieś blok szpalty poza <main>.',
  exam:'Układ nie wynika ze znacznika, tylko z CSS (Grid/Flex), ale struktura dokumentu decyduje, co jest czym. Tu w makiecie szpalta to oddzielna kolumna strony, więc leży obok main.',
  hints:['Dwa bloki w <main> zmień na <article>. Blok #boczna to <aside>, ale musi wyjść z <main>.','Wytnij cały blok #boczna z <main> i wklej go zaraz po zamykającym </main>.'],
  code:(()=>{ const a = `<div id="a-lewy">\n  <h2>Magistrat uchwalił oświetlenie gazowe ulic</h2>\n  <p>Radni zdecydowali większością głosów. Lampy gazowe staną przy głównych ulicach od przyszłej zimy.</p>\n</div>\n<div id="a-prawy">\n  <h2>Pierwsze aparaty telefoniczne w urzędach</h2>\n  <p>Urzędy otrzymały aparaty, a urzędnicy lekcje ich obsługi.</p>\n</div>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', a + '\n' + FR.boczna('div')), FR.stopka('footer')].join('\n'); })(),
  solution:(()=>{ const a = `<article id="a-lewy">\n  <h2>Magistrat uchwalił oświetlenie gazowe ulic</h2>\n  <p>Radni zdecydowali większością głosów. Lampy gazowe staną przy głównych ulicach od przyszłej zimy.</p>\n</article>\n<article id="a-prawy">\n  <h2>Pierwsze aparaty telefoniczne w urzędach</h2>\n  <p>Urzędy otrzymały aparaty, a urzędnicy lekcje ich obsługi.</p>\n</article>`;
    return [FR.winieta('header'), FR.dzialy('nav'), FR.glowny('main', a), FR.boczna('aside'), FR.stopka('footer')].join('\n'); })(),
  blocks:[
    {id:'glowny', tag:'main', in:'root', why:'<main> zawiera teraz tylko treść główną.'},
    {id:'a-lewy', tag:'article', in:'glowny', why:'Lewa szpalta: samodzielny tekst, <article>. Zmiana znacznika ułożyła go w kolumnie.', trap:{section:'To pojedynczy tekst. <article>.'}},
    {id:'a-prawy', tag:'article', in:'glowny', why:'Prawa szpalta: osobny tekst, <article>. Dwa <article> w <main> ułożyły się obok siebie.', trap:{section:'To pojedynczy tekst. <article>.'}},
    {id:'boczna', tag:'aside', in:'root', inMsg:'Szpalta boczna ma być osobną kolumną strony, więc stoi po <main>, a nie w jego środku. Wytnij cały blok i wklej go za </main>.', why:'<aside> jako sąsiad <main> tworzy boczną kolumnę.',
     trap:{section:'To treść poboczna, nie dział: <aside>.', main:'Drugi <main> jest błędem. Szpalta boczna to <aside>.'}}
  ],
  extra:[
    {label:'<aside> leży po <main> (jest jego sąsiadem)', test:d => { const m=d.querySelector('main'), a=d.querySelector('aside'); return !!m&&!!a&&a.parentElement===m.parentElement&&!!(m.compareDocumentPosition(a)&4); }},
    {label:'W <main> są dwa <article> obok siebie', test:d => d.querySelectorAll('main > article').length === 2}
  ] },
{ dept:'WYDANIE NA SOBOTĘ', title:'Pełne łamanie strony głównej',
  task:'Pełna strona wydania z kilkoma usterkami naraz: brakujące znaczniki semantyczne, pomylone section i article, drugi <main> i dział bez nagłówka. Złam ją poprawnie.',
  exam:'Takie zadanie łączy wszystkie reguły: jeden main, section z nagłówkiem, article jako samodzielne teksty, aside na treść poboczną i footer na dole. Dodaj brakujący nagłówek h2.',
  hints:['Zacznij od największych bloków, potem zejdź do artykułów. Policz, ile jest <main>.','Zmień #winieta, #dzialy, #stopka, #dz-sport, #a-derby, #a-puchar, #boczna. Do działu Sport dodaj <h2>Sport</h2>.'],
  code:`<div id="winieta">\n  <h1>Dziennik Nadwiślański</h1>\n  <p>Wydanie niedzielne · 28 listopada 1880 · cena 5 kop.</p>\n</div>\n${FR.dzialy('div')}\n<main id="glowny">\n  <div id="dz-sport">\n    <section id="a-derby">\n      <h3>Gonitwa na Polu Mokotowskim: faworyt wygrał o długość</h3>\n      <p>Konie ze stajni hrabiego R. dobiegły do mety o długość przed rywalami.</p>\n    </section>\n    <div id="a-puchar">\n      <h3>Wioślarze awansowali do finału regat na Wiśle</h3>\n      <p>Po zaciętym wyścigu załoga z Gdańska powalczy w niedzielę o puchar.</p>\n    </div>\n  </div>\n  <section id="dz-kultura">\n    <h2>Kultura</h2>\n    <article id="a-festiwal">\n      <h3>Wystawa malarstwa otwarta w Zachęcie</h3>\n      <p>Pokazano ponad sto obrazów polskich malarzy, w tym 12 nowych płócien.</p>\n    </article>\n  </section>\n</main>\n<main id="boczna">\n  <h2>Pogoda</h2>\n  <p>Warszawa 4°C, pochmurno. Gdańsk 6°C, wiatr zachodni.</p>\n</main>\n<div id="stopka">\n  <p>© 1880 Dziennik Nadwiślański</p>\n</div>`,
  patch:[['<section id="dz-sport">','<section id="dz-sport">\n    <h2>Sport</h2>']],
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'Winieta to <header> strony.'},
    {id:'dzialy', tag:'nav', in:'root', why:'Pasek działów to <nav>.'},
    {id:'glowny', tag:'main', in:'root', why:'Główny obszar to jedyny <main>.'},
    {id:'dz-sport', tag:'section', in:'glowny', why:'Dział Sport to <section>. Pamiętaj o jego nagłówku.', trap:{article:'Dział zawiera kilka tekstów: <section>.'}},
    {id:'a-derby', tag:'article', in:'dz-sport', why:'Relacja z gonitwy to samodzielny tekst: <article>, nie <section>.', trap:{section:'Pomyłka section/article: pojedynczy tekst to <article>.'}},
    {id:'a-puchar', tag:'article', in:'dz-sport', why:'Informacja o regatach to samodzielny tekst: <article>.'},
    {id:'dz-kultura', tag:'section', in:'glowny', why:'Dział Kultura był już poprawnie oznaczony.'},
    {id:'a-festiwal', tag:'article', in:'dz-kultura', why:'Tekst o wystawie był już poprawnie oznaczony.'},
    {id:'boczna', tag:'aside', in:'root', inMsg:'Pogoda ma stać obok <main>, nie w nim.', why:'Pogoda to treść poboczna: <aside>.', trap:{main:'Drugi <main> to błąd. Pogoda to <aside>.'}},
    {id:'stopka', tag:'footer', in:'root', why:'Stopka strony to <footer>.'}
  ],
  extra:[
    {label:'Na stronie jest dokładnie jeden <main>', test:d => d.querySelectorAll('main').length === 1},
    {label:'Każdy <section> ma własny nagłówek', test:d => { const s=[...d.querySelectorAll('section')]; return s.length>=2 && s.every(x=>x.querySelector(':scope > h1,:scope > h2,:scope > h3')); }},
    {label:'Każdy <article> ma nagłówek', test:d => { const a=[...d.querySelectorAll('article')]; return a.length>=3 && a.every(hasH); }}
  ] },
{ dept:'FELIETON', title:'Data, cytat i ważne ostrzeżenie',
  task:'Artykuł zawiera datę publikacji, cytat burmistrza i ostrzeżenie dla kierowców. Nadaj im znaczniki o właściwym znaczeniu i uzupełnij atrybut datetime.',
  exam:'Pułapka: <b> i <strong> wyglądają podobnie, ale <strong> niesie wagę znaczeniową, a <b> tylko wygląd. <time> potrzebuje datetime w formacie RRRR-MM-DD, by maszyny rozumiały datę.',
  hints:['Data to time z datetime, cytat to blockquote, ważne ostrzeżenie to strong.','#data to <time datetime="1880-11-27">, #cytat to <blockquote>, #ostrzezenie to <strong>.'],
  code:`<header id="winieta">\n  <h1>Dziennik Nadwiślański</h1>\n  <p>Wydanie specjalne · 27 listopada 1880</p>\n</header>\n${FR.dzialy('nav')}\n<main id="glowny">\n  <article id="art-most">\n    <header id="a-naglowek">\n      <h2>Objazdy na czas budowy mostu</h2>\n      <p>Opublikowano: <span id="data">27 listopada 1880</span></p>\n    </header>\n    <p>Od poniedziałku ruch na ulicy Mostowej będzie kierowany objazdami.</p>\n    <div id="cytat">\n      <p>„Prosimy o cierpliwość. Utrudnienia potrwają krócej, niż zakładaliśmy.”</p>\n    </div>\n    <p><b id="ostrzezenie">Uwaga: ulica Mostowa będzie całkowicie zamknięta w godzinach 6–18.</b></p>\n  </article>\n</main>\n${FR.stopka('footer')}`,
  patch:[['<time id="data">','<time id="data" datetime="1880-11-27">']],
  blocks:[
    {id:'art-most', tag:'article', in:'glowny', why:'Artykuł zostaje bez zmian.'},
    {id:'data', tag:'time', why:'<time> z datetime pozwala maszynom odczytać datę, a człowiek widzi ją w zwykłej formie.', trap:{span:'<span> nie niesie znaczenia. Data publikacji to <time>.', b:'Data to <time>, nie wyróżnienie wizualne.'}},
    {id:'cytat', tag:'blockquote', in:'art-most', why:'<blockquote> oznacza dłuższy cytat z innego źródła.', trap:{aside:'Cytat jest częścią tekstu. Użyj <blockquote>.', section:'To cytat, nie dział: <blockquote>.', p:'Akapit <p> nie mówi, że to cytat. Użyj <blockquote>.', div:'Tu pasuje <blockquote>.'}},
    {id:'ostrzezenie', tag:'strong', why:'<strong> oznacza ważny tekst, a przeglądarki zwykle pokazują go pogrubionym. To znaczenie, nie tylko wygląd.', trap:{b:'<b> tylko pogrubia i nie mówi, że to ważne. Ostrzeżenie to <strong>.', span:'<span> nie niesie znaczenia. Użyj <strong>.'}}
  ],
  extra:[{label:'<time> ma atrybut datetime w formacie RRRR-MM-DD', test:d => { const t=d.querySelector('time'); return !!t && /^\d{4}-\d{2}-\d{2}$/.test(t.getAttribute('datetime')||''); }}] },
{ dept:'EGZAMIN PRÓBNY', title:'Strona główna wydania od zera',
  task:'Wszystkie bloki to zwykłe <div>, a strona nie ma żadnych podpowiedzi. Oznacz wszystko znaczeniowo, jak na egzaminie. Pamiętaj o bloku reklamowym i podpisie zdjęcia.',
  exam:'Egzamin ocenia całość: poprawne zagnieżdżenie, jeden main, nagłówki, alt, figure z figcaption oraz brak nadużywania div. Zostaw div tam, gdzie nic nie pasuje.',
  hints:['Pracuj od zewnątrz do środka: header, nav, main, aside, footer, a potem article, figure i address.','Blok #reklama zostaje <div>. Podpis #podpis to <figcaption>.'],
  code:`<div id="winieta">\n  <h1>Dziennik Nadwiślański</h1>\n  <p>Wydanie specjalne · sobota, 27 listopada 1880</p>\n</div>\n${FR.dzialy('div')}\n<div id="glowny">\n  <div id="a-lotnisko">\n    <div id="a-naglowek">\n      <h2>Nowy dworzec kolejowy otwarty dla podróżnych</h2>\n      <p>Autor: Piotr Nowak</p>\n    </div>\n    <div id="zdjecie">\n      <img src="dworzec.jpg" alt="Hala odjazdów nowego dworca">\n      <p id="podpis">Hala odjazdów nowego dworca. Rys. P. Nowak</p>\n    </div>\n    <p>Pierwsi podróżni przeszli przez nowy dworzec w sobotę rano. Obiekt obsłuży kilkanaście pociągów dziennie.</p>\n    <div id="a-stopka">\n      <p>Tagi: kolej, budownictwo</p>\n    </div>\n  </div>\n  <div id="reklama">\n    <p>Reklama: Kawiarnia „Pod Zegarem” — druga kawa gratis</p>\n  </div>\n  <div id="a-biblioteki">\n    <h2>Czytelnie miejskie pełne czytelników</h2>\n    <p>W listopadzie odwiedziło je ponad 8 tysięcy czytelników, najwięcej od lat.</p>\n  </div>\n</div>\n<div id="boczna">\n  <h2>Pogoda</h2>\n  <p>Warszawa 4°C, pochmurno. Gdańsk 6°C, wiatr zachodni.</p>\n</div>\n<div id="stopka">\n  <p>© 1880 Dziennik Nadwiślański</p>\n  <div id="kontakt">\n    <p>Redakcja: ul. Wiślana 12, Warszawa</p>\n    <p><a href="mailto:redakcja@example.com">redakcja@example.com</a></p>\n  </div>\n</div>`,
  blocks:[
    {id:'winieta', tag:'header', in:'root', why:'Winieta strony to <header>.'},
    {id:'dzialy', tag:'nav', in:'root', why:'Pasek działów to <nav>.'},
    {id:'glowny', tag:'main', in:'root', why:'Główna treść to <main>.'},
    {id:'a-lotnisko', tag:'article', in:'glowny', why:'Tekst o dworcu to <article>.', trap:{section:'To pojedynczy tekst: <article>.'}},
    {id:'a-naglowek', tag:'header', in:'a-lotnisko', why:'Tytuł i autor to <header> artykułu.'},
    {id:'zdjecie', tag:'figure', in:'a-lotnisko', why:'Zdjęcie z podpisem to <figure>.'},
    {id:'podpis', tag:'figcaption', in:'zdjecie', why:'Podpis zdjęcia to <figcaption>.'},
    {id:'a-stopka', tag:'footer', in:'a-lotnisko', why:'Tagi na końcu artykułu to <footer> artykułu.'},
    {id:'reklama', tag:'div', in:'glowny', why:'Reklama nie ma własnego znaczenia, więc <div> jest dobrym wyborem.', trap:{article:'Reklama nie jest samodzielnym tekstem. Zostaw <div>.', aside:'Ten blok jest w treści głównej i nie jest poboczną szpaltą. Zostaw <div>.', section:'Reklama nie jest działem tematycznym. Zostaw <div>.'}},
    {id:'a-biblioteki', tag:'article', in:'glowny', why:'Tekst o bibliotekach to <article>.'},
    {id:'boczna', tag:'aside', in:'root', why:'Pogoda to treść poboczna: <aside>.', inMsg:'Pogoda ma stać obok <main>.'},
    {id:'stopka', tag:'footer', in:'root', why:'Stopka strony to <footer>.'},
    {id:'kontakt', tag:'address', in:'stopka', why:'Kontakt do redakcji to <address>.'}
  ],
  extra:[
    {label:'Na stronie jest dokładnie jeden <main>', test:d => d.querySelectorAll('main').length === 1},
    {label:'Każdy <article> ma nagłówek', test:d => { const a=[...d.querySelectorAll('article')]; return a.length>=2 && a.every(hasH); }},
    {label:'<figcaption> jest pierwszym lub ostatnim dzieckiem <figure>', test:d => { const f=d.querySelector('figure'); return !!f && [f.firstElementChild,f.lastElementChild].some(x=>x&&x.tagName==='FIGCAPTION'); }},
    {label:'Obraz ma niepusty atrybut alt', test:d => { const i=d.querySelector('img'); return !!i && (i.getAttribute('alt')||'').trim().length>0; }}
  ] }
];
LEVELS.forEach((L, i) => { L.n = i + 1; });
// Buduje rozwiązanie wzorcowe: bierze kod startowy i podmienia znaczniki wg listy blocks. Używane do makiety docelowej i do testów.
function solutionOf(L){
  if (L.solution) return L.solution;
  let c = L.code;
  L.blocks.forEach(b => { const t = [].concat(b.tag)[0]; c = retag(c, b.id, t); });
  (L.patch || []).forEach(p => { c = c.replace(p[0], p[1]); });
  return c;
}
