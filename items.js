(() => {
  const items = window.GUIDE_ITEMS || [];
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const q = document.getElementById('q');
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const chips = document.getElementById('chips');
  const popular = ['iron', 'gold', 'pubg_vest_3', 'mask_filter', 'weapon_carbinerifle', 'zombie_skin', 'diamond', 'bandage'];
  const kindLink = { 商店: '#shops', 製作: '#craft', 搜刮: '#loot-zones', 殭屍: '#zombies', BOSS: '#boss', 事件: '#airdrop', 輻射區: '#radiation', 任務: '#escort', 每日任務: '#daily', 轉蛋: '#gacha', 簽到: '#checkin', 軍犬: '#k9', 新手禮包: '#start' };
  let focusId = null;

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n) => Number(n).toLocaleString('en-US');
  const itemLink = (id, text) => (byId[id] ? `<a href="#item/${esc(id)}">${esc(text)}</a>` : esc(text));

  popular.forEach((id) => {
    const it = byId[id];
    if (!it) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    b.addEventListener('click', () => { focusId = null; q.value = it.label; render(); });
    chips.appendChild(b);
  });

  const card = (it) => {
    const icon = it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" width="48" height="48">` : '<span class="noimg"></span>';
    const rows = it.sources.map((s) => {
      const href = s.where === '裝甲車隊' ? '#convoy' : kindLink[s.kind];
      const where = href ? `<a href="${href}">${esc(s.where)}</a>` : esc(s.where);
      const detail = s.need ? s.need.map((n) => `${itemLink(n.id, n.label)} ×${num(n.count)}`).join('、') : esc(s.detail);
      return `<tr><td class="kind">${esc(s.kind)}</td><td>${where}</td><td class="${s.need ? 'need' : 'n'}">${detail}</td></tr>`;
    }).join('');
    const src = it.sources.length
      ? `<div class="table-wrap"><table><tbody>${rows}</tbody></table></div>`
      : '<p class="none">目前伺服器裡沒有任何取得方式</p>';
    const uses = it.uses.length
      ? `<p class="uses"><span>用途</span>${it.uses.map((u) => {
        const text = `${u.what} ×${num(u.count)}`;
        if (u.id && byId[u.id]) return `<a href="#item/${esc(u.id)}">${esc(text)}</a>`;
        if (u.link) return `<a href="${esc(u.link)}">${esc(text)}</a>`;
        return esc(text);
      }).join('、')}</p>`
      : '';
    return `<article class="item${it.id === focusId ? ' focus' : ''}" id="item-${esc(it.id)}"><header>${icon}<div><h4>${esc(it.label)}</h4><code>${esc(it.id)}</code></div></header>${src}${uses}</article>`;
  };

  const render = () => {
    const term = q.value.toLowerCase().replace(/[\s?？。，,!！]|哪裡|哪邊|在哪|怎麼|如何|要去|可以|拿得到|拿到|取得|獲得|購買|買|拿|找|呢|嗎/g, '');
    let list = term
      ? items.filter((i) => i.label.toLowerCase().includes(term) || i.id.includes(term) || term.includes(i.label.toLowerCase()))
      : popular.map((id) => byId[id]).filter(Boolean);
    if (focusId && byId[focusId]) list = [byId[focusId], ...list.filter((i) => i.id !== focusId)];
    count.textContent = term ? `找到 ${list.length} 樣` : `常被問的 ${list.length} 樣，共收錄 ${items.length} 樣物品`;
    results.innerHTML = list.length ? list.map(card).join('') : '<p class="none">找不到這樣物品，換個名稱試試，或到 Discord 問</p>';
  };

  const openFromHash = (e) => {
    const m = location.hash.match(/^#item\/(.+)$/);
    if (!m) return;
    const it = byId[decodeURIComponent(m[1])];
    if (!it) return;
    focusId = it.id;
    q.value = it.label;
    render();
    document.getElementById('item-' + it.id).scrollIntoView({ block: 'start', behavior: e ? 'smooth' : 'instant' });
  };

  const linkProse = () => {
    const labels = items.filter((i) => i.label.length >= 2 && !['money', 'bank'].includes(i.id))
      .sort((a, b) => b.label.length - a.label.length);
    if (!labels.length) return;
    const re = new RegExp(labels.map((i) => i.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    const byLabel = Object.fromEntries(labels.map((i) => [i.label, i.id]));
    document.querySelectorAll('main section:not(#items)').forEach((sec) => {
      const seen = new Set();
      const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.parentElement.closest('a, code, kbd, h2, h3, h4, .tag, thead, figure') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const text = node.nodeValue;
        re.lastIndex = 0;
        let m, last = 0, frag = null;
        while ((m = re.exec(text))) {
          const id = byLabel[m[0]];
          if (seen.has(id)) continue;
          seen.add(id);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          const a = document.createElement('a');
          a.href = '#item/' + id;
          a.className = 'ilink';
          a.textContent = m[0];
          frag.appendChild(a);
          last = m.index + m[0].length;
        }
        if (!frag) return;
        frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      });
    });
  };

  const daily = document.getElementById('dailyRows');
  if (daily) {
    const goal = { zombie_kill: '擊殺殭屍 %', pvp_kill: '擊倒敵對玩家 %', loot: '搜刮物資箱 %', craft: '工作台製作 % 次', survive_time: '在線存活 % 分鐘' };
    daily.innerHTML = (window.GUIDE_DAILY || []).map((t) => {
      const g = goal[t.type] ? goal[t.type].replace('%', num(t.count)) : `${t.item ? itemLink(t.item.toLowerCase(), t.item) : esc(t.type)} ×${num(t.count)}`;
      const r = [t.money ? `$${num(t.money)}` : '', t.black ? `比特幣 ${num(t.black)}` : '', ...(t.items || []).map((i) => `${itemLink(i.id, i.label)} ×${num(i.count)}`)].filter(Boolean).join('、');
      return `<tr><td>${esc(t.title)}</td><td>${g}</td><td>${r}</td></tr>`;
    }).join('');
  }
  if (window.GUIDE_UPDATED) document.querySelectorAll('.updated').forEach((el) => { el.textContent = window.GUIDE_UPDATED; });

  q.addEventListener('input', () => { focusId = null; render(); });
  window.addEventListener('hashchange', openFromHash);
  linkProse();
  render();
  openFromHash();
})();
