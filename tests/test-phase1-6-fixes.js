#!/usr/bin/env node
'use strict';

// Source-level regression checks for the first six requested fix areas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const views = read('js/renderer/views.js');
const tracks = read('js/renderer/tracks.js');
const library = read('js/renderer/library.js');
const settings = read('js/renderer/settings.js');
const folderWatch = read('js/main/library-folder-watch.js');
const html = read('html/index.html');
const mainCss = read('css/Main.css');
const presetCss = read('css/Preset-overide.css');

// 1. A track selection must replace the old context queue with the selected view.
assert.match(views, /const sourceIds = viewIds && viewIds\.length \? viewIds : playlist\.map\(track => track\.id\)/);
assert.match(views, /queueIds = buildQueue\(sourceIds\)/);
assert.match(views, /queueContextIds/);

// Disc-specific album playback must pass the chosen disc's ordered IDs into the queue builder.
assert.match(tracks, /playTrackAt\(playlist\.findIndex\(track => track\.id === ids\[0\]\), true, ids\)/);
assert.match(tracks, /playTrackAt\(playlist\.findIndex\(track => track\.id === id\), true, albumTracks\.map\(track => track\.id\)\)/);

// 2. Playlist ordering must persist, and the playlist table must use one reorder system.
assert.match(library, /tx\.oncomplete = resolve/);
assert.match(tracks, /await dbPutPlaylist\(activePlaylist\)/);
assert.doesNotMatch(tracks, /sortByAlbumArtist|playlist-track-group-label/);
assert.doesNotMatch(read('js/renderer/playlists.js'), /function getEffectiveQueueIds/);
assert.doesNotMatch(mainCss, /playlist-track-group-label/);
assert.match(mainCss, /\.album-track-table\{\s*position:relative/);
const playlistRows = tracks.slice(
  tracks.indexOf("albumDetail.querySelectorAll('.playlist-track-row')"),
  tracks.indexOf("fileInput.addEventListener('change'")
);
assert.doesNotMatch(playlistRows, /row\.draggable\s*=\s*true/);
assert.match(playlistRows, /setupReorderHandle\(handle, row, playlistTrackTable/);

// 3. Settings is rendered as a page, not opened with the drawer transition.
assert.match(settings, /document\.body\.classList\.add\('settings-page-active'\)/);
assert.doesNotMatch(settings, /customizeDrawer\.classList\.add\('open'\)/);
assert.match(presetCss, /body\.settings-page-active \.main-content > #customizeDrawer[\s\S]*?transform: none !important/);

// 4. The player lyrics page hides all Home/search siblings and has no Home-banner toggle.
assert.doesNotMatch(html, /lyricsToggleBtn/);
assert.doesNotMatch(tracks, /lyricsToggleBtn/);
assert.match(presetCss, /lyrics-page-open > :not\(#lyricsPanel\)/);

// 5. Ignored duplicate groups persist; local owned albums remain rendered after catalog load.
assert.match(views, /sleeveIgnoredDuplicateKeys\.v1/);
assert.match(views, /saveDuplicateReviewPreferences\(\)/);
assert.match(views, /ignoredDuplicateKeys\.add\(group\.key\)/);
assert.doesNotMatch(views, /if \(catalogState\.status === 'loaded'\) return/);
assert.doesNotMatch(html, /settingsStatsSection|statsOverlay/);
assert.doesNotMatch(tracks, /settingsStats|statsOverlay|function renderStats/);

// 6. Folder selection validates access before replacing the active watcher.
const startBlock = folderWatch.slice(
  folderWatch.indexOf('async function start(root)'),
  folderWatch.indexOf('\n  try {', folderWatch.indexOf('async function start(root)'))
);
assert.ok(startBlock.indexOf('fs.promises.realpath') < startBlock.indexOf('stopTimer()'));
assert.match(startBlock, /fs\.promises\.access\(realRoot, fs\.constants\.R_OK\)/);
assert.match(folderWatch, /Sleeve could not open the folder picker/);
assert.match(folderWatch, /Sleeve could not watch the selected folder/);

console.log('[Sleeve tests] Phases 1–6 regression checks passed.');
