# The Vault — Idea Archive

A personal archive for every idea worth keeping: tech, pharma, and the curious in-between.
Paste in the summary of any conversation you want to remember, tag it, and it's filed permanently in your browser.

No build tools, no npm install, no framework — just three files. That means deploying it takes about two minutes.

## What it does

- **Add entries**: title, category (Tech / Pharma / Curious), tags, and a summary you paste in
- **Search & filter**: by keyword or category
- **Read view**: click any card to read the full entry
- **Export / Import**: download all entries as a JSON backup, or restore from one — do this occasionally so your ideas survive even if you clear your browser
- **Storage**: everything lives in your browser's `localStorage`, tied to whichever URL you deploy this at. No backend, no account, no cost.

## Deploy in 2 minutes (GitHub Pages)

1. Create a new **public** repository on GitHub (e.g. `ideas-vault`)
2. Upload these three files to the repo root: `index.html`, `style.css`, `app.js`
   (drag-and-drop on the GitHub web UI works fine — no git commands needed)
3. Go to **Settings → Pages** in your repo
4. Under "Build and deployment", set **Source: Deploy from a branch**, branch: `main`, folder: `/ (root)`
5. Save. GitHub gives you a live URL in about a minute:
   `https://<your-username>.github.io/ideas-vault/`

That's it — bookmark that URL. Every entry you add there is saved locally in that browser.

## Deploy alternative (Vercel/Netlify)

If you'd rather use Vercel or Netlify: just drag this folder into their dashboard's "deploy" upload area — no config needed, since there's no build step.

## Important note on storage

Your entries are saved in the browser's local storage, scoped to the exact URL you're using. That means:
- Same URL, same browser → your entries persist across visits
- Different browser or device → won't see the same entries (this is why the Export/Import buttons exist — use Export regularly as a backup, especially before clearing browser data)
- If you want entries to sync across your phone and laptop, that would need a real backend (e.g. Firebase, which you already use elsewhere) — happy to help you add that later if the local-only version isn't enough

## Customizing later

- Add more categories: edit the `<select>` options in `index.html` and the filter tabs, plus add a matching `.stamp.YourCategory` color rule in `style.css`
- Change colors: everything is driven by the CSS variables at the top of `style.css` (`--ink`, `--green`, `--rust`, etc.)
