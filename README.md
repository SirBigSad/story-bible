# Story Bible

A world-building wiki for writing stories, for phone and PC. Works offline; everything is saved on the device.

- **Entries** for characters, places, factions, creatures, items, lore, events, stories and notes, each with its own fields.
- **Links**: type `[[Name]]` anywhere to link entries. Typing `[[` suggests names. Links to pages that don't exist yet show in orange; tap to create them. Every page shows what links back to it, and renaming an entry updates every link to it.
- **Timeline** of everything with a Year, Born, Died or Founded date.
- **Spark**: random story situations built from your own cast and places.
- **Worlds**: keep several worlds; back them up to a file and restore them on another device.

Files:
- `story-bible.html` the whole app. Open it in a browser on a PC, or install the APK on Android.
- `.github/workflows/build.yml` builds `StoryBible.apk` on every push and posts it under **Releases**.
- `tests/check.js` runs before every build so a broken version never reaches your phone. Run: `node tests/check.js`
