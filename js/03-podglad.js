/*
  REDAKTOR SEMANTYCZNY. Plik: js/03-podglad.js
  Kolorowanie i podgląd: Koloruje kod w edytorze oraz zamienia kod ucznia na bezpieczny podgląd gazety.
  Autor: Mateusz Kostrzeński.
  Plik wczytywany jest zwykłym znacznikiem <script>, kolejność wczytywania podana jest w index.html.
*/
'use strict';

// Zamienia kod na HTML z kolorowymi <span>. To dzięki temu edytor ma kolory. Użyto regex i funkcji esc() dla bezpieczeństwa.
function highlight(src){
  const re = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^<>]*>?/g; let out = '', last = 0, m;
  while ((m = re.exec(src))){
    out += esc(src.slice(last, m.index)); last = m.index + m[0].length;
    if (m[0].startsWith('<!--')) { out += `<span class="t-cm">${esc(m[0])}</span>`; continue; }
    const t = /^(<\/?)([a-zA-Z0-9-]+)([\s\S]*?)(\/?>?)$/.exec(m[0]);
    const nm = t[2].toLowerCase(), cls = SEM.has(nm) ? 't-sem' : (nm === 'div' ? 't-div' : 't-tag');
    const attrs = esc(t[3]).replace(/([\w:-]+)(=)("[^"]*"|'[^']*')/g, '<span class="t-at">$1</span><span class="t-br">$2</span><span class="t-av">$3</span>');
    out += `<span class="t-br">${esc(t[1])}</span><span class="${cls}">${esc(t[2])}</span>${attrs}<span class="t-br">${esc(t[4])}</span>`;
  }
  return out + esc(src.slice(last)) + '\n ';
}

// Zamienia tekst na drzewo DOM za pomocą DOMParser. To działa jak przeglądarka: nie wykonuje skryptów, tylko buduje strukturę elementów.
const parseDoc = code => new DOMParser().parseFromString('<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>x</title></head><body>' + code + '</body></html>', 'text/html');
// Rysuje podgląd gazety. Najpierw usuwa niebezpieczne elementy (script, iframe, atrybuty onclick), potem zostawia tylko potrzebne atrybuty i dodaje data-tag, żeby CSS mógł pokolorować ramki.
function renderInto(el, code){
  const doc = parseDoc(code);
  doc.body.querySelectorAll('script,style,link,meta,base,iframe,object,embed,form,input,button,textarea,select,svg,math,template,title,noscript').forEach(n => n.remove());
  doc.body.querySelectorAll('*').forEach(n => {
    const id = n.getAttribute('id'), tag = n.tagName.toLowerCase(), keep = {};
    ['alt','datetime'].forEach(a => { if (n.hasAttribute(a)) keep[a] = n.getAttribute(a); });
    [...n.attributes].forEach(a => n.removeAttribute(a.name));
    Object.keys(keep).forEach(k => n.setAttribute(k, keep[k]));
    if (tag === 'a') n.setAttribute('href', '#');
    if (id) n.setAttribute('data-bid', id);
    if (BADGE.has(tag)) n.setAttribute('data-tag', tag);
    if (tag === 'img') n.setAttribute('src', PH);
  });
  el.textContent = '';
  [...doc.body.childNodes].forEach(n => el.appendChild(document.importNode(n, true)));
}
