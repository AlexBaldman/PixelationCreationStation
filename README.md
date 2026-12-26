# Pixelation Creation Station

A pixel-art asset creation studio for retro games.

## Sprite Machine

Run a local static server from this folder.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 and import a PNG. Set the frame width, frame height, spacing between cells, and outer margin in pixels. The workbench numbers complete cells left to right, then top to bottom. Partial cells at the right or bottom edge are skipped. Preview one frame at a time or play the sequence at eight frames per second.

**Export manifest** downloads a versioned `.sprites.json` with the PNG filename, sheet dimensions, and frame rectangles in preview order. Each rectangle uses `x`, `y`, `width`, and `height` in pixels from the top-left of the sheet. Keep the manifest alongside the original PNG.

The workbench runs in your browser. Imported PNGs stay on your device. It accepts sheets up to 8,192 pixels per side and 16 million pixels total, with up to 10,000 frames per grid.

```sh
node --test
```
