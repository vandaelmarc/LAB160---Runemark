// Kopie van de FIT-schrijver uit LAB160 Viking Workout, om te testen of Runemark die bestanden leest.
const FIT_CT=[0x0000,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400];
function fitCrc(a,c=0){for(const x of a){let t=FIT_CT[c&15];c=(c>>4)&0xFFF;c=c^t^FIT_CT[x&15];t=FIT_CT[c&15];c=(c>>4)&0xFFF;c=c^t^FIT_CT[(x>>4)&15]}return c}
// info: {startMs, timer (s), laps:[{startMs,dur}], records:[{ms,hr|null}]}
function buildFit(info){
 const EP=631065600,b=[];const w8=v=>b.push(v&255),w16=v=>{w8(v);w8(v>>8)},w32=v=>{w16(v&0xffff);w16(Math.floor(v/65536))};
 const T=ms=>Math.round(ms/1000)-EP,S=s=>Math.round(s*1000);
 const def=(loc,num,fs)=>{w8(0x40|loc);w8(0);w8(0);w16(num);w8(fs.length);for(const f of fs){w8(f[0]);w8(f[1]);w8(f[2])}};
 const U8=2,U16=0x84,U32=0x86,U32Z=0x8C,EN=0;
 const endMs=info.startMs+info.timer*1000;
 def(0,0,[[0,1,EN],[1,2,U16],[2,2,U16],[3,4,U32Z],[4,4,U32]]);
 w8(0);w8(4);w16(255);w16(1);w32(160160);w32(T(info.startMs));
 def(1,20,[[253,4,U32],[3,1,U8]]);
 for(const r of info.records){w8(1);w32(T(r.ms));w8(r.hr==null?255:r.hr)}
 def(2,19,[[253,4,U32],[2,4,U32],[7,4,U32],[8,4,U32],[0,1,EN],[1,1,EN],[25,1,EN]]);
 for(const l of info.laps){w8(2);w32(T(l.startMs+l.dur*1000));w32(T(l.startMs));w32(S(l.dur));w32(S(l.dur));w8(9);w8(1);w8(10)}
 def(3,18,[[253,4,U32],[2,4,U32],[7,4,U32],[8,4,U32],[0,1,EN],[1,1,EN],[5,1,EN],[6,1,EN],[25,2,U16],[26,2,U16],[16,1,U8],[17,1,U8]]);
 w8(3);w32(T(endMs));w32(T(info.startMs));w32(S(info.timer));w32(S(info.timer));w8(8);w8(1);w8(10);w8(26);w16(0);w16(info.laps.length);w8(info.avgHr==null?255:info.avgHr);w8(info.maxHr==null?255:info.maxHr);
 def(4,34,[[253,4,U32],[0,4,U32],[1,2,U16],[2,1,EN],[3,1,EN],[4,1,EN]]);
 w8(4);w32(T(endMs));w32(S(info.timer));w16(1);w8(0);w8(26);w8(1);
 const h=[14,0x20,0x5C,0x08];const n=b.length;h.push(n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255,0x2E,0x46,0x49,0x54);
 const hc=fitCrc(h);h.push(hc&255,hc>>8);
 const all=h.concat(b);const c=fitCrc(all);all.push(c&255,c>>8);
 return new Uint8Array(all)}
export { buildFit };
