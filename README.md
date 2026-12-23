# Dimensional Pocket brand assets

Logos, app icons and store artwork for Dimensional Pocket. Brand colours: navy `#1E2937`, gold `#B48D54`, cream `#F4F3EF`.

## logo/

| Folder | What it is | Files |
|---|---|---|
| `badge/` | Round badge logo, used in the app header and on the website | SVG, PNG at 1000, 512, 256 px |
| `mark-color/` | Full-colour pocket mark on a navy square | SVG, PNG at 627, 1254, 2000, 2508 px |
| `mark-mono/` | White-on-black pocket mark in a rounded square with transparent corners | SVG, PNG at 627, 1254, 2000, 2508 px |

The number in a PNG's name is its width and height in pixels.

## app-icon/

- `dimensional-pocket-app-icon-1024.png`: master app icon.
- `dimensional-pocket-ios-app-icon-1024.png`: the icon the iOS app ships with.
- `dimensional-pocket-play-store-icon-512.png`: the Google Play listing icon.

## social/

- `dimensional-pocket-cover-2000x848.jpg`: Bengali cover banner.

## play-store/

Google Play listing images, named in upload order.

| Folder | Size | Count |
|---|---|---|
| `phone/` | 1080 × 1920 | 5 |
| `tablet-7in/` | 1920 × 1080 | 4 |
| `tablet-10in/` | 2560 × 1440 | 4 |
| `feature-graphic-1024x500.png` | 1024 × 500 | 1 |

### Rebuilding them

The images are drawn from HTML in `play-store/source/gen.js`, using the app screenshots in `play-store/source/screens/`. To change wording or swap a screenshot, edit those and run:

```sh
play-store/source/build.sh
```

It needs Node (to fetch fonts and write the pages) and Docker (to render them with Chromium). The images are written back over the files in `play-store/`.
