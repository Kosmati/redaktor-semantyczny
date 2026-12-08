/*
  REDAKTOR SEMANTYCZNY. Plik: js/02-skladnia.js
  Składnia: Własny "czytnik" kodu HTML: dzieli tekst na znaczniki, sprawdza czy każdy ma parę i potrafi zmienić nazwę znacznika razem z jego zamknięciem.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Dzieli kod na znaczniki za pomocą wyrażenia regularnego (regex). Dla każdego zapamiętuje nazwę, rodzaj (open/close/self) i pozycję w tekście.
function tokenize(src){
  const toks = [], re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g; let m;
  while ((m = re.exec(src))){
    if (m[0].startsWith('<!--')) { toks.push({kind:'comment', index:m.index, end:m.index+m[0].length}); continue; }
    const name = m[2].toLowerCase(), ns = m.index + 1 + m[1].length;
    toks.push({kind: m[1] ? 'close' : (VOID.has(name) || /\/\s*$/.test(m[3]) ? 'self' : 'open'), name, nameStart:ns, nameEnd:ns+m[2].length, index:m.index, end:m.index+m[0].length, attrs:m[3]});
  }
  return toks;
}
// Numer linii dla podanej pozycji w tekście (liczymy znaki nowej linii przed nią).
const lineOf = (src, i) => src.slice(0, i).split('\n').length;
// Sprawdza, czy każdy znacznik otwierający ma zamykający. Używa stosu: otwarcie wkładamy, zamknięcie zdejmujemy.
// Zwraca listę błędów po polsku oraz pary (który znacznik zamyka który).
function analyzeSyntax(src){
  const all = tokenize(src), toks = all.filter(t => t.kind !== 'comment'), stack = [], pair = {}, errors = [];
  toks.forEach((t, i) => {
    if (t.kind === 'open') stack.push(i);
    else if (t.kind === 'close'){
      let s = stack.length - 1; while (s >= 0 && toks[stack[s]].name !== t.name) s--;
      if (s < 0) errors.push(`Zamykający </${t.name}> w linii ${lineOf(src,t.index)+4} nie ma pary — nie było takiego otwarcia.`);
      else {
        for (let k = stack.length - 1; k > s; k--){ const u = toks[stack[k]]; errors.push(`${tg(u.name)} z linii ${lineOf(src,u.index)+4} nie został zamknięty przed </${t.name}> (linia ${lineOf(src,t.index)+4}).`); }
        pair[stack[s]] = i; pair[i] = stack[s]; stack.length = s;
      }
    }
  });
  stack.forEach(i => { const u = toks[i]; errors.push(`${tg(u.name)} z linii ${lineOf(src,u.index)+4} nie ma zamknięcia </${u.name}>.`); });
  const cover = all.map(t => [t.index, t.end]);
  const lt = /<(?=[a-zA-Z\/])/g; let m;
  while ((m = lt.exec(src))) if (!cover.some(c => m.index >= c[0] && m.index < c[1])) errors.push(`Niedokończony znacznik w linii ${lineOf(src,m.index)+4} (brakuje znaku >).`);
  return {toks, pair, errors};
}
// Zmienia nazwę znacznika (otwierającego i zamykającego) bloku o danym id. Używana do generowania rozwiązań wzorcowych.
function retag(code, id, newTag){
  const {toks, pair} = analyzeSyntax(code);
  const re = new RegExp('\\bid\\s*=\\s*["\']' + id + '["\']');
  const i = toks.findIndex(t => t.kind === 'open' && re.test(t.attrs));
  if (i < 0 || pair[i] === undefined) return code;
  const a = toks[i], b = toks[pair[i]];
  let out = code.slice(0, b.nameStart) + newTag + code.slice(b.nameEnd);
  return out.slice(0, a.nameStart) + newTag + out.slice(a.nameEnd);
}
/* synchronizacja pary: zmiana nazwy jednego znacznika zmienia drugi */
// Funkcja 'Synchronizuj parę znaczników': gdy uczeń zmieni nazwę jednego znacznika, zwraca zmianę do wykonania na drugim.
function syncPair(oldSrc, newSrc){
  const o = analyzeSyntax(oldSrc); if (o.errors.length) return null;
  const n = analyzeSyntax(newSrc);
  if (o.toks.length !== n.toks.length) return null;
  const diff = []; o.toks.forEach((t, i) => { if (t.name !== n.toks[i].name || t.kind !== n.toks[i].kind) diff.push(i); });
  if (diff.length !== 1) return null;
  const i = diff[0], j = o.pair[i]; if (j === undefined || o.toks[i].kind === 'self') return null;
  const nt = n.toks[i], target = n.toks[j];
  if (target.name !== o.toks[j].name) return null;
  return {pos: target.nameStart, end: target.nameEnd, name: nt.name};
}
