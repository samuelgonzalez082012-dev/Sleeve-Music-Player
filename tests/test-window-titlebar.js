#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const app = read('js/main/app.js');
const preload = read('js/main/preload.js');
const html = read('html/index.html');
const css = read('css/Main.css');
const menu = read('js/renderer/native-menu.js');
const settings = read('js/renderer/settings.js');

assert.match(app, /frame:\s*false/);
assert.match(app, /ipcMain\.handle\('window:get-state'/);
assert.match(app, /window:state-changed/);
assert.match(app, /mainWindow\.on\('maximize'/);
assert.match(app, /mainWindow\.on\('unmaximize'/);
assert.match(preload, /getWindowState:\s*\(\) => ipcRenderer\.invoke\('window:get-state'\)/);
assert.match(preload, /onWindowStateChanged/);
assert.match(html, /id="sleeveMinimizeButton"/);
assert.match(html, /id="sleeveMaximizeButton"/);
assert.match(html, /id="sleeveCloseButton"/);
assert.match(html, /class="sleeve-window-drag-space"/);
assert.match(css, /\.sleeve-window-controls/);
assert.match(css, /\.sleeve-window-close:hover/);
assert.match(css, /\.sleeve-window-control\[data-maximized="true"\]/);
assert.match(menu, /dblclick/);
assert.match(menu, /syncWindowState/);
assert.match(html, /class="brand-mark"/);
assert.match(html, /id="sidebarBrandSeg"/);
assert.match(html, /Sidebar branding/);
assert.match(css, /background-image:url\('\.\.\/assets\/Icon\.ico'\)/);
assert.match(settings, /sidebarBrand:\s*'icon'/);
assert.match(settings, /sidebar-brand-icon/);
assert.match(settings, /setSegmented\('sidebarBrandSeg'/);
assert.match(settings, /updateSetting\(\{ sidebarBrand: btn\.dataset\.value \}\)/);
assert.doesNotMatch(html, /titleBarBrandSeg/);
assert.doesNotMatch(css, /titlebar-brand-icon/);

console.log('[Sleeve tests] Frameless theme-aware title bar checks passed.');
