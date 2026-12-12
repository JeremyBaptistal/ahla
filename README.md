# Ahla: Lebanese Arabic

A small app to learn Lebanese Arabic, starting with phrases you actually use.
It works offline and installs on an iPhone like a normal app.

## Put it on your iPhone (one time, ~10 minutes, free)

The app has to be online once so your phone can download it. GitHub Pages hosts it for free.

1. Create a free account at https://github.com.
2. Click **+** (top right) → **New repository**. Name it `ahla`, keep it **Public**, click **Create repository**.
3. On the new page click **uploading an existing file**. Drag in everything from this folder
   (`index.html`, `app.js`, `data.js`, `styles.css`, `manifest.json`, `sw.js` and the `icons` folder),
   then click **Commit changes**.
4. Go to **Settings → Pages**. Under *Branch* choose `main` and `/ (root)`, click **Save**.
5. Wait 1–2 minutes. Your app is at `https://YOUR-USERNAME.github.io/ahla/`.
6. On your iPhone, open that link **in Safari**, tap **Share** ⬆️ → **Add to Home Screen** → **Add**.

The "Ahla" icon is now on your home screen. It works without internet, and your progress stays on the phone.

### Audio
The app uses the iPhone's built-in Arabic voice. If you hear nothing:
Settings → Accessibility → Spoken Content → Voices → Arabic → download a voice (e.g. Maged).
It speaks standard Arabic, so trust the transliteration for the Lebanese pronunciation.

## Updating the app

After changing files, open `sw.js` and bump `VERSION` (e.g. `ahla-v1` → `ahla-v2`),
then upload the changed files to GitHub again. Open the app twice on the phone to get the new version.

## Try it on the computer

```bash
python3 -m http.server 8791
```
Then open http://localhost:8791.

## How it's organized

- `data.js`: all the phrases, dialogues and letters. Add your own phrases here.
- `app.js`: screens, quizzes and spaced repetition (correct answers come back after 1, 3, 7, 14, 30… days).
- `styles.css`: the look.

Transliteration uses Arabizi, the way Lebanese people text: **2** = glottal stop (ء, and ق in Lebanese),
**3** = ع, **7** = ح, **kh** = خ, **gh** = غ.
