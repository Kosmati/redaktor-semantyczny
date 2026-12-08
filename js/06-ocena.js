/*
  REDAKTOR SEMANTYCZNY. Plik: js/06-ocena.js
  Ocena rozwiązań: Sprawdza, czy kod ucznia spełnia wymagania zadania.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Dla każdego bloku zadania odczytuje z drzewa DOM: jaki ma znacznik i w jakim rodzicu leży.
function infoOf(doc, L){
  const m = {};
  L.blocks.forEach(b => {
    const el = doc.getElementById(b.id);
    if (!el) { m[b.id] = {missing:true}; return; }
    const p = el.parentElement;
    m[b.id] = {tag:el.tagName.toLowerCase(), parent: !p || p === doc.body ? 'root' : (p.id || tg(p.tagName.toLowerCase()))};
  });
  return m;
}
// Ocena jednego bloku: zły znacznik, złe miejsce w drzewie albo dobrze. Zwraca komunikat dla ucznia.
function evalBlock(b, info, start){
  const x = info[b.id];
  if (x.missing) return {b, ok:false, state:'missing', msg:`Nie znaleziono bloku #${b.id}. Zostaw atrybut id — to adres bloku na makiecie.`};
  const okTags = [].concat(b.tag), exp = okTags[0];
  const s = start[b.id], touched = !s || s.tag !== x.tag || s.parent !== x.parent;
  let ok = false, msg;
  if (!okTags.includes(x.tag)) msg = (b.trap && b.trap[x.tag]) || `Tu stoi ${tg(x.tag)}: ${MEAN[x.tag] || 'inny element'}. W tym miejscu pasuje ${tg(exp)}: ${MEAN[exp] || 'inny element'}.`;
  else if (b.in !== undefined && x.parent !== b.in) msg = b.inMsg || (b.in === 'root' ? `${tg(x.tag)} jest dobry, ale blok leży w #${x.parent}. W tej makiecie ma stać na najwyższym poziomie strony.` : `${tg(x.tag)} jest dobry, ale blok leży w ${x.parent.startsWith('<') ? x.parent : '#' + x.parent}. Ma być wewnątrz #${b.in}. Sprawdź zagnieżdżenie i zamknięcia znaczników.`);
  else { ok = true; msg = b.why; }
  return {b, ok, touched, state: ok ? 'ok' : 'bad', cur:x.tag, msg};
}
// Ocena całego zadania: składnia + wszystkie bloki + dodatkowe wymagania. pass=true oznacza zaliczone.
function evaluate(code){
  const syn = analyzeSyntax(code), doc = parseDoc(code), info = infoOf(doc, L);
  const blocks = L.blocks.map(b => evalBlock(b, info, T.startInfo));
  const extras = (L.extra || []).map(e => { let ok = false; try { ok = !!e.test(doc); } catch (er) {} return {label:e.label, ok}; });
  return {syn, info, blocks, extras, pass: !syn.errors.length && blocks.every(x => x.ok) && extras.every(x => x.ok)};
}
