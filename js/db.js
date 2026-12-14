// Firestore save/load (only used when firebase-config.js has real values).
(function () {
  const cfg = window.FIREBASE_CONFIG;
  const enabled = () => !!(cfg && cfg.apiKey && !/YOUR/.test(cfg.apiKey));
  const V = '10.12.2';
  let lib;
  async function init() {
    if (lib) return lib;
    const [a, f] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
    ]);
    lib = { f, db: f.getFirestore(a.initializeApp(cfg)) };
    return lib;
  }
  function newId() {
    const a = new Uint32Array(2); crypto.getRandomValues(a);
    return (a[0].toString(36) + a[1].toString(36)).slice(0, 10);
  }
  async function save(data) {
    const { f, db } = await init(); const id = newId();
    await f.setDoc(f.doc(db, 'cards', id), Object.assign({}, data, { createdAt: f.serverTimestamp() }));
    return id;
  }
  async function load(id) {
    const { f, db } = await init();
    const snap = await f.getDoc(f.doc(db, 'cards', id));
    return snap.exists() ? CardCore.clean(snap.data()) : null;
  }
  window.CardDB = { enabled, save, load };
})();
