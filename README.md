# Eco Defender

A browser-based environmental awareness sorting game (G0389). Players classify everyday actions as **Sustainable** or **Harmful** across two missions.

## Play
Open `index.html` in a modern browser, or publish the repository with GitHub Pages (Settings → Pages → Deploy from a branch → `main` → `/(root)`).

## Controls
- Drag the action card onto a category.
- Click the Sustainable or Harmful bin.
- Press **1** for Sustainable and **2** for Harmful.
- Use **Restart** to return to Mission 1.
- Toggle sound with the Sound button.

## Missions
1. **The Green Initiative** — eight introductory actions with no countdown.
2. **Pollution Crisis** — ten more challenging actions with a countdown.

## Project files
- `index.html` — game interface and control labels.
- `style.css` — visual styling and responsive layout.
- `game.js` — canvas scenery, mission data, sorting logic, HUD, and sound effects.
- `docs/` — gameplay, learning, testing, and contribution notes.

## Development
No build step or package installation is required. Edit the three source files and refresh the browser. Keep gameplay logic in plain JavaScript and avoid adding external runtime dependencies.

## Learning goal
The game introduces environmental decision-making. Real-world impact can depend on context, scale, and local infrastructure; the categories are simplified for beginner-friendly gameplay.
