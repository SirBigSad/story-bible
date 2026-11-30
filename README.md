# Story Bible

A world-building wiki for writing stories, for phone and PC. Works offline.

**Wiki**
- Entries for characters, places, factions, creatures, items, lore, events, stories and notes, plus **your own kinds** (magic systems, religions, ships…) with their own colours, icons and fields.
- **Links**: type `[[Name]]` to link entries; typing `[[` suggests names. Missing pages show in orange. Renaming updates every link.
- **Relationships** like “enemy of” or “lives in”, shown on both pages and in the web.
- **Pictures**: a portrait and a gallery on any entry.
- Stars, recently viewed, search, tags.

**Smart editor**: formatting toolbar, lists that continue themselves, undo/redo, find and replace, preview, focus mode, outline headings for each kind, word count, one-tap linking of names you mention, and drafts that survive closing the app.

**Write**: stories made of chapters and scenes. Each scene has a status, point of view, place and cast, and saves as you type. Daily word goal with a streak, story word targets, read-through mode and plain-text export. Every entry shows the scenes it appears in.

**Atlas**: a relationship web you can pan, zoom, filter and focus, and your own maps with pins for places.

**Timeline** with your own calendar and eras (“312 AS”, “40 BS”), filtered by era or by who's involved.

**More**: story sparks, a name generator (presets, or your own style from example names), a continuity check (broken links, people dead or unborn at events, places used before they're founded, duplicates, loose ends), backup and restore, and **sync** between devices through a private GitHub gist.

Files:
- `src/` the app. `src/index.html` loads each script; `node build.js` combines them into `story-bible.html`.
- `story-bible.html` the single file the Android APK and Windows .exe are built from. You can also open it in any browser.
- `.github/workflows/build.yml` builds `StoryBible.apk`; `build-exe.yml` builds `StoryBible.exe`. Both post under **Releases** on every push.
- `tests/check.js` runs before every build. Run: `node tests/check.js`
