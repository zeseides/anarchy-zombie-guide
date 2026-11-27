(() => {
  const items = window.GUIDE_ITEMS || [];
  const q = document.getElementById('q');
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const chips = document.getElementById('chips');
  const popular = ['iron', 'gold', 'pubg_vest_3', 'mask_filter', 'weapon_carbinerifle', 'zombie_skin', 'diamond', 'bandage'];

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  popular.forEach((id) => {
    const it = items.find((i) => i.id === id);
    if (!it) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    b.addEventListener('click', () => { q.value = it.label; render(); });
    chips.appendChild(b);
  });

  const card = (it) => {
    const icon = it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" width="48" height="48">` : '<span class="noimg"></span>';
    const rows = it.sources.map((s) => `<tr><td class="kind">${esc(s.kind)}</td><td>${esc(s.where)}</td><td class="n">${esc(s.detail)}</td></tr>`).join('');
    const src = it.sources.length
      ? `<div class="table-wrap"><table><tbody>${rows}</tbody></table></div>`
      : '<p class="none">目前伺服器裡沒有任何取得方式</p>';
    const uses = it.uses.length
      ? `<p class="uses"><span>用途</span>${it.uses.map((u) => `${esc(u.what)} ×${u.count.toLocaleString('en-US')}`).join('、')}</p>`
      : '';
    return `<article class="item"><header>${icon}<div><h4>${esc(it.label)}</h4><code>${esc(it.id)}</code></div></header>${src}${uses}</article>`;
  };

  const render = () => {
    const term = q.value.toLowerCase().replace(/[\s?？。，,!！]|哪裡|哪邊|在哪|怎麼|如何|要去|可以|拿得到|拿到|取得|獲得|購買|買|拿|找|呢|嗎/g, '');
    const list = term
      ? items.filter((i) => i.label.toLowerCase().includes(term) || i.id.includes(term) || term.includes(i.label.toLowerCase()))
      : popular.map((id) => items.find((i) => i.id === id)).filter(Boolean);
    count.textContent = term ? `找到 ${list.length} 樣` : `常被問的 ${list.length} 樣，共收錄 ${items.length} 樣物品`;
    results.innerHTML = list.length ? list.map(card).join('') : '<p class="none">找不到這樣物品，換個名稱試試，或到 Discord 問</p>';
  };

  q.addEventListener('input', render);
  render();
})();
