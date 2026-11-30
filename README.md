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

**Worldbuilding depth (v3)**
- Every field explains what it's asking for; write your own descriptions for your own kinds (“Cost: what using it takes from you”).
- **Secrets** with who knows each one, and a Secrets page to see what any character knows.
- **Other versions of the truth**: legends, rumors and propaganda beside what really happened.
- **Places inside places** with breadcrumbs and a Places tree; maps can belong to a place and open from its pin.
- **Titles and succession** (dynasties), **who lives here** (population mix), **name styles** for cultures, **language dictionaries** that can invent new words.
- **Family trees** from parent/child/married/sibling relationships, and **automatic ages** from your calendar's “story now”.
- **Faction relations grid** (allies, trade, rivals, war), shown in the web.
- **Full calendar**: eras, months, weekdays, moons, holidays, a month view, and dates shown in every era.
- **Side-by-side timelines** with one lane per faction, place or character.
- **Maps**: borders and regions, routes, a scale, measuring, and travel times on foot, horse and ship.
- **Ripple check** flags entries that mention something you changed; **version history** keeps the last 40 copies of every entry.
- **World guide**: world foundations questions, a world health meter, next steps, question prompts in the editor, settlement and character generators, your own random tables, and an optional **chat with Claude** (bring your own API key) that suggests entries you can add with one tap.

**Writing (v3)**: plot board with drag-and-drop and story structures (three acts, Hero's Journey, Save the Cat, seven-point, Kishōtenketsu), character arcs, writing sprints, revision notes on scenes, and export to Word, ePub, web page or text.

**Sharing (v3)**: a read-only reader's wiki website (secrets always left out), Markdown import, quick idea capture, text size and writing fonts.

Files:
- `src/` the app. `src/index.html` loads each script; `node build.js` combines them into `story-bible.html`.
- `story-bible.html` the single file the Android APK and Windows .exe are built from. You can also open it in any browser.
- `.github/workflows/build.yml` builds `StoryBible.apk`; `build-exe.yml` builds `StoryBible.exe`. Both post under **Releases** on every push.
- `tests/check.js` runs before every build. Run: `node tests/check.js`
