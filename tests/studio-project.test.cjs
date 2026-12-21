const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=fs.existsSync(path.join(__dirname,'..','web','template.html'))?path.join(__dirname,'..','web'):__dirname;
const html=fs.readFileSync(path.join(root,'template.html'),'utf8'), INST=JSON.parse(fs.readFileSync(path.join(root,'instdata.json'),'utf8'));
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i);return html.slice(i,j)};
const sandbox={INST,gmNote:n=>n>=35&&n<=81?n:-1,HAT_OPEN:{},DataView,TextDecoder,Uint8Array,Math}; vm.createContext(sandbox);
vm.runInContext(section('function parseMidi(buf)','/* ---------- demo groove')+section('function demoTrack(){','/* ---------- built-in example grooves')+section('function studioDemoTrack(){','const tracks=')+section('const PROG_INST =','$(\'stFile\').addEventListener'),sandbox);
// Real MIDI fixture: one piano, a bass, a synth, and drums. Each note lasts 480 ticks.
const ev=[0,0xC0,0,0,0xC1,33,0,0xC2,81,0,0x90,60,100,0,0x91,40,95,0,0x92,72,80,0,0x99,36,110,0x83,0x60,0x80,60,0,0,0x81,40,0,0,0x82,72,0,0,0x89,36,0,0,0xFF,0x2F,0];
const header=[77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,0,0,0,ev.length];sandbox.buf=new Uint8Array([...header,...ev]).buffer;
let project=vm.runInContext('makeStudioProject(parseMidi(buf),"Multi")',sandbox);assert.equal(project.parts.length,3);assert.equal(project.events.length,1);assert.equal(project.chan,9);
assert.equal(project.parts[0].inst,'key_piano');assert.equal(project.parts[1].inst,'bass_finger');assert.equal(project.parts[2].inst,'syn_saw');assert.equal(project.parts[0].notes[0].d,.5);assert.equal(project.parts[1].notes[0].v,95);assert.equal(project.events[0].n,36);assert(project.bars>=1);
const demo=vm.runInContext('studioDemoTrack()',sandbox);assert.equal(demo.parts.length,4);for(const p of demo.parts){assert(INST[p.inst]);assert(p.notes.length>0)} assert.equal(new Set(demo.parts.map(p=>INST[p.inst].cat)).size,4);assert(demo.events.length>0);
assert(html.includes('select(lastStudio); openStudio();'));assert(html.includes('id="stAddTools"'));assert(html.includes('id="stProject"'));assert(html.includes('id="stOpenFile"'));assert(html.includes('makeStudioProject(m,name)'));
console.log(JSON.stringify({studioDemoTracks:demo.parts.length+1,melodicBanks:Object.keys(INST).length,importedMelodicTracks:project.parts.length,drumEvents:project.events.length,noteDuration:project.parts[0].notes[0].d,studioDefault:true}));
