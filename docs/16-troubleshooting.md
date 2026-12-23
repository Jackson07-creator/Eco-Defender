# Troubleshooting

**The page is blank:** confirm that `index.html`, `style.css`, and `game.js` are in the repository root and that the script and stylesheet paths match their filenames.

**The start button does nothing:** open the browser developer console and check for JavaScript errors. Confirm that the `startBtn` element exists and that `game.js` loads after the HTML elements.

**GitHub Pages is not updating:** verify the Pages source is `main` and `/(root)`, then inspect the latest Pages build in the Actions tab. Allow a short time for deployment and refresh without using a stale cached page.

**No sound:** check the in-game sound toggle and browser audio permissions. Gameplay should work without audio.
