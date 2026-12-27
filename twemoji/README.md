The files in `svg/` are not Twemoji artwork: each one is a small SVG that draws a system emoji as text on a coloured square, named by codepoint.

The page does not load them: `script.js` generates the same SVGs as data URIs (see `EMOJIS`), because local SVG files prevent exporting the share image when `index.html` is opened from disk (`file://`).
