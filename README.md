# Ambient Display

A Google-style ambient display. Plain HTML, CSS and JavaScript, hosted on GitHub Pages.

- `index.html`, `style.css`, `app.js` - the display
- `config.js` - owner name, credit and optional photos
- `version.json` - version and release notes shown in the Updates panel
- `photos/photos.json` (optional) - a list of image file names in `photos/`, for the background slideshow

## Turn it on
Repo Settings > Pages > Build and deployment > Deploy from a branch > `main` / `(root)` > Save.
Your display is then at `https://<your-name>.github.io/<repo>/`.

## Release an update
1. Edit the files and raise `version` in `app.js` (`const VERSION="..."`) and in `version.json`. Keep them equal.
2. Commit. The display offers the update in its Updates panel.

## Beta channel
Put a full copy of the site in a `beta/` folder with its own `version.json`. Developer mode checks that folder.
