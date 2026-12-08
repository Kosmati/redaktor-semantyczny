# Redaktor Semantyczny: Łamanie Gazety INF.03

**Autor: Mateusz Kostrzeński**

Gra edukacyjna do nauki semantyki HTML5 pod egzamin zawodowy INF.03. Wcielasz się w redaktora gazety z 1880 roku
i poprawiasz strukturę strony znacznikami semantycznymi (`header`, `nav`, `main`, `article`, `section`, `aside`, `footer`,
`figure`, `address`...). Gra działa w przeglądarce, bez internetu i bez serwera.

![Podgląd gry](docs/screenshot.png)

## Możliwości
- 14 zadań od prostych (`<header>`, `<nav>`) do egzaminacyjnych (pełne łamanie strony).
- Cztery tryby: **łatwy** (wskazówka na górze), **średni** (samo polecenie), **trudny** (samo polecenie, losowa kolejność),
  **sprawdzian** (własny czas, wynik i przegląd odpowiedzi na końcu).
- Podgląd gazety na żywo, korekta redakcyjna z wyjaśnieniem pułapek egzaminacyjnych, ściągawka INF.03.
- Postęp zapisuje się w przeglądarce (`localStorage`) aż do resetu.

## Jak uruchomić
Otwórz plik `index.html` w przeglądarce (dwuklik).

## Jak włączyć GitHub Pages
1. Wrzuć pliki projektu do repozytorium tak, żeby `index.html` leżał w głównym katalogu.
2. Wejdź w **Settings → Pages**.
3. W sekcji **Build and deployment** wybierz **Deploy from a branch**, gałąź `main` i folder `/ (root)`.
4. Po minucie strona będzie dostępna pod adresem podanym na górze ekranu Pages. Możesz wkleić ten link na górze README.

## Struktura projektu
```
index.html               szkielet strony (HTML5, znaczniki semantyczne)
css/style.css            wygląd (zmienne, układ Grid/Flex, edytor, makieta gazety, motyw 1880)
js/
  01-narzedzia.js         skróty i stałe ($, esc, listy znaczników, słownik znaczeń)
  02-skladnia.js          czytnik znaczników, sprawdzanie par, zmiana nazwy pary
  03-podglad.js           kolorowanie kodu i bezpieczny podgląd gazety (DOMParser)
  04-poziomy.js           dane 14 zadań (kod startowy, wymagania, komunikaty)
  05-stan.js              stan gry i zapis w localStorage
  06-ocena.js             ocena rozwiązania
  07-edytor-interfejs.js  edytor, lista zadań, polecenie, korekta, sprawdzanie
  08-zdarzenia.js         obsługa klawiszy i kliknięć
  09-sciagawka.js         ściągawka INF.03 i okno modalne
  10-tryby.js             tryby: łatwy, średni, trudny, sprawdzian
  11-sprawdzian.js        sprawdzian na czas, wynik i przegląd
  12-start.js             uruchomienie gry
docs/screenshot.png      zrzut ekranu do README
INSTRUKCJA-ZADANIA.txt   jak zmieniać i dodawać zadania
LICENSE                  licencja MIT
```
Pliki JavaScript wczytują się w tej kolejności (patrz koniec `index.html`). Każdy używa tego, co zdefiniowały wcześniejsze.
To zwykłe skrypty, nie moduły, żeby gra działała po otwarciu pliku z dysku.

## Czego można się z niego nauczyć
- **HTML:** sam `index.html` jest przykładem semantyki: `header`, `main`, `section`, `aside`, `footer`, nagłówki, `aria-label`.
- **CSS:** zmienne `--nazwa`, Grid i Flex, `position: sticky`, selektor `:has()`, motyw ciemny przez `prefers-color-scheme`.
- **JavaScript:** DOM (`querySelector`, `innerHTML`, `addEventListener`), wyrażenia regularne, `localStorage` + JSON, `setInterval`, tablice i obiekty.

## Jak dodać własne zadanie
Dopisz obiekt na końcu tablicy `LEVELS` w `js/04-poziomy.js`. Pełna instrukcja jest w pliku `INSTRUKCJA-ZADANIA.txt`.

## Uwaga
To materiał pomocniczy do nauki, a nie oficjalne wytyczne CKE. Opisy dotyczące przebiegu egzaminu INF.03 są ogólne,
dlatego sprawdź aktualne informacje na stronach Centralnej Komisji Egzaminacyjnej.

## Licencja
MIT, patrz plik `LICENSE`.

---
Autor: Mateusz Kostrzeński
