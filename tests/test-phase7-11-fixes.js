#!/usr/bin/env node
'use strict';

// Source-level regression and cleanup guards for phases 7–11.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('html/index.html');
const settings = read('js/renderer/settings.js');
const views = read('js/renderer/views.js');
const mainCss = read('css/Main.css');
const presetCss = read('css/Preset-overide.css');
const findMusic = read('js/renderer/find-music.js');
const findMusicCss = read('css/find-music.css');
const playlists = read('js/renderer/playlists.js');
const startup = read('js/renderer/startup.js');
const tracks = read('js/renderer/tracks.js');
const updates = read('js/main/updates.js');
const downloads = read('js/main/downloads.js');
const mainFindMusic = read('js/main/find-music.js');
const presetSource = presetCss;

// 7. Dynamic artwork has its own settings section and Settings tab.
assert.match(html, /class="drawer-section dynamic-artwork-settings-section"/);
assert.match(settings, /\{ id: 'artwork', label: 'Artwork' \}/);
assert.match(settings, /contains\('dynamic-artwork-settings-section'\)\) currentSection = 'artwork'/);
for (const id of [
  'toggleDynamicArtworkBackground',
  'artworkBackgroundBlurRange',
  'artworkBackgroundIntensityRange',
  'artworkBackgroundSaturationRange',
  'thumbnailFitSeg'
]) {
  assert.match(html, new RegExp('id="' + id + '"'));
  if (id === 'thumbnailFitSeg') assert.match(settings, /setSegmented\('thumbnailFitSeg'/);
  else assert.match(settings, new RegExp("getElementById\\('" + id + "'\\)"));
}

// 8. Browse and Artist Radio controls have visible keyboard focus and responsive styling.
assert.match(mainCss, /\.browse-switch-btn:focus-visible/);
assert.match(mainCss, /\.artist-radio-card-art:focus-visible/);
assert.match(mainCss, /\.artist-radio-page-hero/);
assert.match(mainCss, /@media\(max-width:680px\)/);

// 9. Navigation and pagination have explicit focus and responsive layout rules.
assert.match(mainCss, /\.top-page-nav \.nav-item:focus-visible/);
assert.match(mainCss, /\.pagination-btn:focus-visible/);
assert.match(mainCss, /\.pagination-controls\{[\s\S]*?flex-wrap:wrap/);
assert.match(mainCss, /@media\(max-width:620px\)[\s\S]*?\.pagination-info/);

// 10. Remove obsolete Home sorting without removing the dedicated Statistics page.
assert.doesNotMatch(html, /librarySortSelect|library-sort-control/);
assert.doesNotMatch(views, /librarySortSelect|homeSortBy/);
assert.doesNotMatch(settings, /homeSortBy/);
assert.match(html, /id="statisticsPage"/);
assert.match(views, /function openStatisticsPage\(\)/);
assert.doesNotMatch(settings, /settingsStatsSection|statsOverlay|settingsStats/);

// 11. Guard against reintroducing the known orphaned sort selector and legacy settings UI.
const sourceBundle = html + '\n' + settings + '\n' + views + '\n' + mainCss + '\n' + presetCss;
assert.doesNotMatch(sourceBundle, /library-sort-control|librarySortSelect|settingsStatsSection|statsOverlay|topPageNavItems|profileRadioCover|profileRadioSimilar|partialAlbumsForRange/);
assert.doesNotMatch(findMusic, /const escapeHtml/);
assert.doesNotMatch(findMusicCss, /fm-spotify-card|fm-quick-download-card/);
assert.doesNotMatch(playlists, /renderSmartHome|smartHomeWrap|formatRelativeTime/);
assert.doesNotMatch(settings, /smartRecentlyAdded|smartRecentlyPlayed|smartMostPlayed|smartNeverPlayed|smartCollapsed|topPageNavItems/);
assert.doesNotMatch(startup, /writeMiniState|playAllStems|pauseAllStems/);
assert.doesNotMatch(tracks, /function deleteTrack\(/);
assert.doesNotMatch(updates, /APP_SHELL_RESOURCES/);
assert.doesNotMatch(downloads, /function uniqueDestinationSync|function extractZipToSleeveDownloads/);
assert.doesNotMatch(mainFindMusic, /function searchTasteRecommendations/);
assert.doesNotMatch(presetSource, /\.(side-panel|settings-panel|settings-modal|library-panel|primary-btn|play-button|accent-text|sidebar-item|nav-link|secondary-text|text-muted|hairlines-off|progress-fill)(?![A-Za-z0-9_-])/);
for (const retiredClass of ['track-delete-btn','track-meta-btn','track-add-btn','track-lyrics-btn','track-rename-btn','dupe-row','card-select-check','artist-radio-feature','smart-home-wrap','smart-section','smart-track-row']) {
  assert.doesNotMatch(mainCss, new RegExp('\\.' + retiredClass + '(?![A-Za-z0-9_-])'));
}
assert.match(mainCss, /\.library-view-controls/);
assert.match(mainCss, /\.library-mode-toggle/);

console.log('[Sleeve tests] Phases 7–11 regression and cleanup checks passed.');
