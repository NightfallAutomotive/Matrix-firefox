# Nightfall Matrix for Firefox

White-on-black matrix rain for Firefox, in two add-ons, plus a matching live wallpaper for Wallpaper Engine.

![New tab page](preview.png)

| Folder | What it is |
|---|---|
| `theme/` | Animated theme: matrix rain behind the tabs and toolbar |
| `newtab/` | New tab page: live matrix rain, a 24-hour matrix clock and the Nightfall Automotive logo |
| `wallpaper-engine/` | Live desktop wallpaper for [Wallpaper Engine](https://www.wallpaperengine.io): the same rain, clock and logo |

## Try it

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and pick `manifest.json` in `theme/` or `newtab/`.

Temporary add-ons go when Firefox restarts. The new tab add-on needs Firefox 142 or newer.

## Use the wallpaper

Copy `wallpaper-engine/` into Wallpaper Engine's `projects\myprojects` folder and restart it. Full steps are in [its README](wallpaper-engine/README.md).

## Change it

- **New tab page:** colour, brightness and speed are at the top of `newtab/matrix.js`.
- **Theme animation:** edit the settings at the top of `make_matrix.py`, then run it from this folder. It needs Python 3, `pip install pillow numpy` and the Noto Sans CJK font (set its location in `FONT`). It redraws `theme/images/matrix.png` and the theme icon.

## Release a new version

1. Raise `version` in that add-on's `manifest.json`.
2. Zip the contents of the folder, with `manifest.json` at the top level of the zip.
3. Upload it to the existing listing on addons.mozilla.org.

The Nightfall Automotive name and logo belong to [Nightfall Automotive](https://www.nightfallautomotive.co.uk).
