'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path');
const {pageSlice}=require('../docs/shell.js');
const items=Array.from({length:54},(_,i)=>i);
assert.deepStrictEqual(pageSlice(items,0,1).items,[0]);
assert.strictEqual(pageSlice(items,0,1).total,54);
assert.deepStrictEqual(pageSlice(items,2,8).items,[16,17,18,19,20,21,22,23]);
assert.strictEqual(pageSlice(items,99,8).page,6);
assert.strictEqual(pageSlice([],0,6).total,1);
assert.strictEqual(pageSlice(items,1,6).start,7);

const docs=path.join(__dirname,'..','docs');
const html=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const css=fs.readFileSync(path.join(docs,'styles.css'),'utf8');
const shell=fs.readFileSync(path.join(docs,'shell.js'),'utf8');
const sw=fs.readFileSync(path.join(docs,'sw.js'),'utf8');
assert.ok(html.includes('id="bottomNav"')&&html.includes('shell.js'));
['home','library','create','ai','games'].forEach(n=>
 assert.ok(html.includes('data-nav="'+n+'"'),'bottom nav '+n));
['Play','Create','Deploy','AI'].forEach(t=>
 assert.ok(shell.includes("'"+t+"'"),'kw tab '+t));
assert.ok(shell.includes('kwTabBar')&&shell.includes('paginateShelves'));
assert.ok(shell.includes("paginate($('worldMap'),'.portal',8)"));
assert.ok(shell.includes("paginate($('libraryGrid'),'.card',6)"));
assert.ok(css.includes('body.appShell{height:100dvh'));
assert.ok(css.includes('#screen-home{overflow:hidden'));
assert.ok(css.includes('#bottomNav')&&css.includes('.kwTabBar'));
assert.ok(css.includes('.pfScreen{position:absolute;inset:0;overflow-y:auto'));
assert.ok(shell.includes('makeSubTabs')&&shell.includes('activateSubTab'));
assert.ok(css.includes('.pfSubTabs'));
assert.ok(sw.includes('shell.js')&&sw.includes('playforge-v6'));
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
assert.strictEqual(new Set(ids).size,ids.length,'duplicate ids');
console.log('shell.test.js: all passed — one-screen gate, bottom tabs, pagination');
