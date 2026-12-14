(async function () {
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  let d = null;
  try {
    if (q.get('id')) d = await CardDB.load(q.get('id'));
    else if (location.hash.startsWith('#d=')) d = CardCore.decode(location.hash.slice(3));
  } catch (e) { console.error(e); }

  $('loading').hidden = true;
  if (!d) { $('err').hidden = false; return; }

  if (d.from) $('gateTitle').textContent = d.from + ' ne aapke liye ek card bheja hai';
  $('gate').hidden = false;

  $('openBtn').onclick = async () => {
    await CardCore.draw($('card'), d);
    $('gate').hidden = true; $('reveal').hidden = false;
  };
  $('dlBtn').onclick = () => CardCore.download($('card'), 'wishcard.png');
})();
