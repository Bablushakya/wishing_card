// Draws the card on a canvas and encodes/decodes card data for share links.
(function () {
  const W = 1080, H = 1350;
  const FONTS = ['Kalam', 'Baloo 2', 'Playfair Display', 'Caveat'];
  const TEMPLATES = [
    {id:'xmas-night', name:'Christmas Night', title:'Merry Christmas', bg:['#0b2a3a','#0f4d3a'], text:'#ffffff', accent:'#ffd166', deco:['stars','snow','trees','lights'], palette:['#ff5a5f','#ffd166','#6ee7b7','#7dd3fc']},
    {id:'santa-red', name:'Santa Red', title:'Merry Christmas', bg:['#b3123a','#5c0a22'], text:'#fff7ee', accent:'#ffd166', deco:['snow','lights'], palette:['#ffd166','#ffffff','#6ee7b7','#7dd3fc']},
    {id:'winter-day', name:'Winter Frost', title:'Happy Holidays', bg:['#e3f4ff','#9ccbf0'], text:'#12324d', accent:'#b3123a', deco:['snow','trees'], palette:['#b3123a']},
    {id:'ny-gold', name:'New Year Gold', title:'Happy New Year', bg:['#0a0a1f','#2a1050'], text:'#ffffff', accent:'#f5c542', deco:['stars','fireworks'], palette:['#f5c542','#ff6b9d','#5eead4','#a78bfa']},
    {id:'ny-party', name:'Party Pop', title:'Happy New Year 2027', bg:['#ff7a3d','#c7137a'], text:'#ffffff', accent:'#fff3a3', deco:['confetti'], palette:['#fff3a3','#ffffff','#5eead4','#2b1a6b']},
    {id:'ny-mint', name:'Fresh Start', title:'Naya Saal Mubarak', bg:['#eafff4','#7fd8b5'], text:'#0d3b2e', accent:'#c2185b', deco:['confetti','stars'], palette:['#c2185b','#f59e0b','#0f3d2e','#6366f1']}
  ];

  function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

  const DECO = {
    snow(c,r){for(let i=0;i<70;i++){c.globalAlpha=.35+r()*.5;c.fillStyle='#fff';c.beginPath();c.arc(r()*W,r()*H,2+r()*6,0,7);c.fill()}c.globalAlpha=1},
    stars(c,r,tp){c.fillStyle=tp.accent;for(let i=0;i<26;i++){const x=r()*W,y=r()*H*.6,s=5+r()*14;c.globalAlpha=.4+r()*.6;c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,d=k%2?s*.3:s;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fill()}c.globalAlpha=1},
    confetti(c,r,tp){for(let i=0;i<90;i++){c.save();c.translate(r()*W,r()*H);c.rotate(r()*6.28);c.fillStyle=tp.palette[i%tp.palette.length];c.globalAlpha=.85;c.fillRect(-8,-4,16,8+r()*8);c.restore()}},
    fireworks(c,r,tp){[[150,240,120],[930,340,130],[880,1170,110],[200,1140,100]].forEach(([x,y,R],j)=>{c.strokeStyle=c.fillStyle=tp.palette[j%tp.palette.length];c.lineWidth=4;c.lineCap='round';for(let k=0;k<22;k++){const a=k/22*6.283,i=R*.35,o=R*(.8+r()*.25);c.beginPath();c.moveTo(x+Math.cos(a)*i,y+Math.sin(a)*i);c.lineTo(x+Math.cos(a)*o,y+Math.sin(a)*o);c.stroke();c.beginPath();c.arc(x+Math.cos(a)*(o+14),y+Math.sin(a)*(o+14),4,0,7);c.fill()}})},
    trees(c){
      c.fillStyle='rgba(255,255,255,.92)';c.beginPath();c.ellipse(W/2,H+40,W*.75,150,0,0,7);c.fill();
      const tree=(x,b,h)=>{c.fillStyle='#0a5c3b';for(let i=0;i<3;i++){const w=h*.32*(1-i*.22),y=b-h*.28*i;c.beginPath();c.moveTo(x-w*1.4,y);c.lineTo(x+w*1.4,y);c.lineTo(x,y-h*.5);c.closePath();c.fill()}c.fillStyle='#6b3f1d';c.fillRect(x-8,b,16,26)};
      [[120,220],[260,300],[830,290],[970,210]].forEach(([x,h])=>tree(x,H-95,h));
    },
    lights(c,r,tp){
      const seg=6,sw=W/seg,y=34,cy=120;let k=0;c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3;
      for(let i=0;i<seg;i++){const x0=i*sw,x1=x0+sw,mx=x0+sw/2;c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo(mx,cy,x1,y);c.stroke();
        for(let j=1;j<5;j++){const t=j/5,u=1-t,x=u*u*x0+2*u*t*mx+t*t*x1,yy=u*u*y+2*u*t*cy+t*t*y;c.fillStyle=tp.palette[k++%tp.palette.length];c.shadowColor=c.fillStyle;c.shadowBlur=18;c.beginPath();c.arc(x,yy+8,9,0,7);c.fill()}}
      c.shadowBlur=0;
    }
  };

  function wrap(c,text,maxW){
    const out=[];
    text.split('\n').forEach(p=>{let line='';p.split(/\s+/).filter(Boolean).forEach(w=>{const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});
    return out;
  }

  async function draw(canvas, d) {
    const tp = TEMPLATES.find(t => t.id === d.t) || TEMPLATES[0];
    const font = FONTS.includes(d.font) ? d.font : 'Kalam';
    const title = d.title || tp.title;
    const sample = [title, d.to, d.msg, d.from].join(' ');
    try { await Promise.all([document.fonts.load(`700 60px "${font}"`, sample), document.fonts.load(`400 40px "${font}"`, sample)]); } catch (e) {}

    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, tp.bg[0]); g.addColorStop(1, tp.bg[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    const r = rng(tp.id.length * 7919 + 13);
    ['confetti','fireworks','stars','snow','trees','lights'].forEach(n => { if (tp.deco.includes(n)) DECO[n](c, r, tp); });

    c.strokeStyle = tp.accent; c.globalAlpha = .6; c.lineWidth = 3;
    c.beginPath(); c.roundRect(36, 36, W - 72, H - 72, 28); c.stroke(); c.globalAlpha = 1;

    c.textAlign = 'center'; c.textBaseline = 'middle';
    const ff = `"${font}", sans-serif`;

    c.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.fillStyle = '#fff'; c.fillText(d.emoji || '🎄', W / 2, 220);

    let ts = 120; c.font = `700 ${ts}px ${ff}`;
    while (c.measureText(title).width > 880 && ts > 40) { ts -= 4; c.font = `700 ${ts}px ${ff}`; }
    c.fillStyle = tp.text; c.fillText(title, W / 2, 400);

    if (d.to) { c.font = `700 58px ${ff}`; c.fillStyle = tp.accent; c.fillText('♥ ' + d.to + ' ♥', W / 2, 520); }

    const msg = d.msg || 'Aapka message yahan dikhega…';
    const boxTop = 590, boxH = 420; let size = 64, lines;
    for (; size >= 30; size -= 2) { c.font = `400 ${size}px ${ff}`; lines = wrap(c, msg, 820); if (lines.length * size * 1.4 <= boxH) break; }
    c.fillStyle = tp.text; c.globalAlpha = d.msg ? 1 : .55;
    const lh = size * 1.4, y0 = boxTop + boxH / 2 - (lines.length - 1) * lh / 2;
    lines.forEach((l, i) => c.fillText(l, W / 2, y0 + i * lh));
    c.globalAlpha = 1;

    if (d.from) { c.font = `700 54px ${ff}`; c.fillStyle = tp.accent; c.fillText('— ' + d.from, W / 2, 1075); }
  }

  function clean(o) {
    const s = (v, n) => String(v || '').slice(0, n);
    return {t:s(o.t,20), title:s(o.title,40), to:s(o.to,40), msg:s(o.msg,300), from:s(o.from,40), font:s(o.font,30), emoji:s(o.emoji,8)};
  }
  function encode(o) {
    const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(x => s += String.fromCharCode(x));
    return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode(s) {
    s = s.replace(/-/g,'+').replace(/_/g,'/'); while (s.length % 4) s += '=';
    const bin = atob(s); return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0)))));
  }
  function download(canvas, name) {
    canvas.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name || 'wishcard.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, 'image/png');
  }

  window.CardCore = { TEMPLATES, FONTS, draw, clean, encode, decode, download };
})();
