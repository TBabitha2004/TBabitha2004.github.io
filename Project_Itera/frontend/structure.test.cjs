const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const html = read('index.html');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs');
for(const file of ['app.js','sync-ui.js']){
 for(const match of read(file).matchAll(/\$\('([^']+)'\)/g)){
  assert.ok(ids.includes(match[1]),file+' references missing element '+match[1]);
 }
}
for(const match of html.matchAll(/<script[^>]+src="([^"]+)"/g)){
 assert.ok(fs.existsSync(path.join(__dirname,match[1])),'Missing script '+match[1]);
}
console.log('Frontend DOM contract checks passed');
