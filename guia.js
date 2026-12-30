/* Ajuda Paizão: abas e busca do guia */
{
  const T = [...document.querySelectorAll('#tabs button')], P = (t) => document.getElementById('g-' + t);
  const sem = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = document.getElementById('busca');
  const filtra = () => {
    const v = sem(q.value.trim()), s = document.querySelector('.guia section:not([hidden])'); let n = 0;
    s.querySelectorAll('details').forEach((d) => { d.hidden = !!v && !sem(d.textContent).includes(v); if (!d.hidden) n++; });
    s.querySelectorAll(':scope>h2').forEach((h) => { h.hidden = !!v; });
    document.getElementById('achou').textContent = v ? (n ? n + (n > 1 ? ' resultados' : ' resultado') : 'Nada nesta aba. Tente outra palavra ou outra aba.') : '';
  };
  const abre = (t, grava) => { T.forEach((b) => { const on = b.dataset.t === t; b.setAttribute('aria-selected', on); P(b.dataset.t).hidden = !on; }); filtra(); if (grava) history.replaceState(null, '', '#' + t); };
  T.forEach((b) => { b.onclick = () => abre(b.dataset.t, true); });
  q.oninput = filtra;
  const h = location.hash.slice(1); if (T.some((b) => b.dataset.t === h)) abre(h);
}
