(function () {
  const $ = id => document.getElementById(id);
  const TP = CardCore.TEMPLATES;
  const st = { t: TP[0].id, title: '', to: '', msg: '', from: '', showFrom: true, font: 'Kalam', emoji: '🎄' };
  let lang = 'all', token = 0;

  const payload = () => ({ t: st.t, title: st.title, to: st.to, msg: st.msg, from: st.showFrom ? st.from : '', font: st.font, emoji: st.emoji });
  function render() { const my = ++token; CardCore.draw($('card'), payload()).then(() => { if (my !== token) return; }); }
  function say(m, bad) { const s = $('status'); s.textContent = m; s.className = 'status' + (bad ? ' bad' : ''); }

  // templates
  TP.forEach(tp => {
    const b = document.createElement('button');
    b.className = 'chip'; b.setAttribute('aria-pressed', tp.id === st.t);
    b.innerHTML = `<div class="sw" style="background:linear-gradient(${tp.bg[0]},${tp.bg[1]})"></div><span>${tp.name}</span>`;
    b.onclick = () => { st.t = tp.id; document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); $('title').placeholder = tp.title; render(); };
    $('templates').appendChild(b);
  });

  // emojis
  EMOJIS.forEach(e => {
    const b = document.createElement('button'); b.textContent = e; b.setAttribute('aria-pressed', e === st.emoji); b.setAttribute('aria-label', 'Emoji ' + e);
    b.onclick = () => { st.emoji = e; document.querySelectorAll('#emojis button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); };
    $('emojis').appendChild(b);
  });

  // ready messages
  function listMsgs() {
    const box = $('msgList'); box.innerHTML = '';
    MESSAGES.filter(m => lang === 'all' || m.l === lang).forEach(m => {
      const b = document.createElement('button'); b.textContent = m.t;
      b.onclick = () => { st.msg = m.t; $('msg').value = m.t; $('count').textContent = m.t.length; render(); };
      box.appendChild(b);
    });
  }
  document.querySelectorAll('#langTabs button').forEach(b => b.onclick = () => {
    lang = b.dataset.l; document.querySelectorAll('#langTabs button').forEach(x => x.classList.toggle('on', x === b)); listMsgs();
  });
  listMsgs();

  // inputs
  [['title','title'],['to','to'],['msg','msg'],['from','from'],['font','font']].forEach(([id, key]) => {
    $(id).addEventListener('input', e => { st[key] = e.target.value; if (id === 'msg') $('count').textContent = e.target.value.length; render(); });
  });
  $('showFrom').onchange = e => { st.showFrom = e.target.checked; render(); };
  $('title').placeholder = TP[0].title;

  // share
  async function makeLink() {
    const d = payload();
    const url = new URL('card.html', location.href);
    if (CardDB.enabled()) { url.searchParams.set('id', await CardDB.save(d)); }
    else { url.hash = 'd=' + CardCore.encode(d); }
    return url.href;
  }
  async function withLink(btn, fn) {
    btn.disabled = true; say('Link ban raha hai…');
    try {
      const link = await makeLink();
      $('link').value = link; $('result').hidden = false; say('Link ready hai.');
      await fn(link);
    } catch (e) { console.error(e); say('Link nahi ban paya. Internet ya Firebase config check karo.', true); }
    btn.disabled = false;
  }
  $('shareBtn').onclick = e => withLink(e.target, async () => {});
  $('waBtn').onclick = e => withLink(e.target, link => {
    const text = (st.showFrom && st.from ? st.from + ' ne aapke liye ek card bheja hai: ' : 'Aapke liye ek card: ') + link;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  });
  $('copyBtn').onclick = async () => {
    try { await navigator.clipboard.writeText($('link').value); say('Link copy ho gaya.'); }
    catch (e) { $('link').select(); say('Link select ho gaya, ab copy karo.'); }
  };
  $('dlBtn').onclick = async () => { await CardCore.draw($('card'), payload()); CardCore.download($('card'), 'wishcard.png'); };

  render();
})();
