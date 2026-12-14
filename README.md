# WishCard – Christmas & New Year Card Maker

Pure HTML + CSS + JavaScript. Koi backend nahi. Firebase optional hai.

## Folder
```
wishcard/
├── index.html          editor (card banao)
├── card.html           jo receiver ko dikhta hai (link yahin khulta hai)
├── css/style.css
├── js/
│   ├── render.js       canvas par card draw + templates + link encode/decode
│   ├── messages.js     ready messages (English / Hindi / Hinglish) + emojis
│   ├── app.js          editor logic, share, download
│   ├── view.js         receiver page logic
│   ├── db.js           Firebase save/load (optional)
│   └── firebase-config.js   yahan apni Firebase keys paste karo
└── firestore.rules     Firebase security rules
```

## Kaise kaam karta hai
1. User template chunta hai, name, message, sender name likhta hai.
2. **Download PNG** – card image phone mein save.
3. **Link banao / WhatsApp** – direct link banta hai. Receiver link kholta hai, "Card kholo" dabata hai, card dikhta hai.
4. **Sender ka naam**: checkbox se on/off. Off karne par naam link mein bhi save nahi hota.

## Do mode (link ke liye)
| Mode | Setup | Link |
|---|---|---|
| Bina Firebase (default) | kuch nahi | `card.html#d=...` (lamba link, card data link mein hi hota hai) |
| Firebase | 5 min setup | `card.html?id=k3j9x2a1b0` (chhota link) |

Pehle bina Firebase launch karo. Traffic aaye to Firebase on karo.

## Firebase setup (optional)
1. https://console.firebase.google.com par project banao (Spark plan = free).
2. Build > Firestore Database > Create database (production mode).
3. Rules tab mein `firestore.rules` ka content paste karke Publish karo.
4. Project settings > Your apps > Web (`</>`) > app register karo, `firebaseConfig` copy karo.
5. `js/firebase-config.js` mein `apiKey`, `authDomain`, `projectId`, `appId` paste karo.
6. Authentication > Settings > Authorized domains mein apna domain add karo (Firestore ke liye zaroori nahi, par safe rehta hai).
7. Firebase Console > Build > App Check ya Google Cloud quota alerts on rakho taaki koi spam na kare.

Note: Firebase web `apiKey` secret nahi hoti. Security rules se control hota hai.

## Free deploy (zero cost)
- **Netlify Drop**: app.netlify.com/drop par poora `wishcard` folder drag-drop karo.
- ya **Cloudflare Pages / GitHub Pages**: folder upload karo.
Local par `index.html` double-click se editor chalega, par share link tabhi kaam karega jab site live ho.

## Customize
- Naya template: `js/render.js` mein `TEMPLATES` array mein ek object add karo.
- Naye messages: `js/messages.js`.
- Naya font: `index.html` ke Google Fonts link mein add karo + `FONTS` array (render.js) + `<select>`.
- Naam badlo: `index.html` mein "WishCard".

## Limits
- WhatsApp link preview mein card image nahi dikhegi (static site mein possible nahi). Isliye "Download PNG" bhi rakha hai.
- Message max 300 characters.
- Bina Firebase mode mein link lamba hota hai, par WhatsApp par chal jata hai.

## Agle features (idea)
Valentine's / Holi / Eid / Diwali templates, Hindi-only quotes pack, corporate cards (logo upload), AdSense.
