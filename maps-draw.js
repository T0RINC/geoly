// ---------- Map drawing ----------
// Scale of the current view: pins, labels and reference dots keep the same size on screen when the map is zoomed.
let MAPK=1;
const PIN='M0 0C-4 -6 -10 -12 -10 -19A10 10 0 1 1 10 -19C10 -12 4 -6 0 0Z';
// The map's visible window: the whole map, or a zoomed box given as [lonMin,lonMax,latMin,latMax].
function viewOf(def,view){if(!view)return {x:0,y:0,w:600,h:def.H};const [x0,y0]=proj(def,view[3],view[0]),[x1,y1]=proj(def,view[2],view[1]);return {x:x0,y:y0,w:x1-x0,h:y1-y0}}
function mapSVG(def,vb){vb=vb||viewOf(def,null);MAPK=vb.w/600;
const K=MAPK,[cx,cy]=def.compass;
const refs=def.refs.map(([n,la,lo])=>{const [x,y]=proj(def,la,lo);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.4*K).toFixed(2)}" fill="${INK}"/><text x="${(x+5*K).toFixed(1)}" y="${(y+3.5*K).toFixed(1)}" class="ref" style="font-size:${(10.5*K).toFixed(2)}px">${n}</text>`}).join('');
return `<svg viewBox="${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}" role="img" aria-label="Hand-drawn map of ${MAPNAME[Object.keys(MAPDEF).find(k=>MAPDEF[k]===def)]}">
<defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="#4a2d7a" stroke-width="1.2"/></pattern><clipPath id="mclip"><path id="mclipd" d=""/></clipPath></defs>
<rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="#2a1447"/><rect x="${vb.x.toFixed(1)}" y="${vb.y.toFixed(1)}" width="${vb.w.toFixed(1)}" height="${vb.h.toFixed(1)}" fill="url(#hatch)"/>
<path d="${def.land}" fill="${CREAM}"/>
<g id="mflag" clip-path="url(#mclip)"></g>
<path d="${def.land}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
${def.water?`<path d="${def.water}" fill="#2a1447" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`:''}
<path d="${borders(def)}" fill="none" stroke="${INK}" stroke-width=".9" stroke-opacity=".4"/>
<g>${refs}</g>
<g transform="translate(${cx} ${cy}) scale(${K})" stroke="${INK}" stroke-linejoin="round">
<circle r="20" fill="${CREAM}" stroke-width="1.5"/>
<path d="M-15 0L0 -3L15 0L0 3Z" fill="${CREAM}" stroke-width="1.1"/>
<path d="M0 -16L4 0L0 16L-4 0Z" fill="${NAVY}" stroke-width="1.1"/>
<path d="M0 -16L4 0L-4 0Z" fill="${RED}" stroke-width="1.1"/>
<text y="-25" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="${INK}" stroke="none">N</text>
</g>
<g id="mtruth"></g>
<g id="mpins"></g>
</svg>`;
}
function pinSVG(x,y,col){return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${MAPK.toFixed(4)})"><path d="${PIN}" fill="${col}" stroke="${INK}" stroke-width="2"/><circle cy="-19" r="3.8" fill="${CREAM}" stroke="${INK}" stroke-width="1.4"/></g>`}
function drawPins(){const g=document.getElementById('mpins');if(!g)return;const def=MAPDEF[ROUND[S.i].map];g.innerHTML=S.guess?pinSVG(...proj(def,...S.guess),RED):''}
// After locking: flag-fill the pinned country, and for a place, show where it really is.
function revealMap(cur,def,country){
S.rv=[cur,def,country];
if(country){const reg=regionOf(def,country);if(reg){$('mclipd').setAttribute('d',reg.d);$('mflag').innerHTML=flagSVG(country,reg.box)}}
if(cur.ll){
const [tx,ty]=proj(def,...cur.ll);let s='';
const K=MAPK,vb=MAPVB||{x:0,y:0,w:600,h:def.H};
if(S.guess){const [gx,gy]=proj(def,...S.guess);s+=`<line x1="${gx.toFixed(1)}" y1="${(gy-12*K).toFixed(1)}" x2="${tx.toFixed(1)}" y2="${(ty-12*K).toFixed(1)}" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 5"/>`}
const lw=(cur.name.length*7.2+16)*K,lh=22*K,lx=Math.min(vb.x+vb.w-lw-4,Math.max(vb.x+4,tx-lw/2)),ly=Math.max(vb.y+4,ty-58*K);
s+=pinSVG(tx,ty,NAVY)+`<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${lw.toFixed(1)}" height="${lh.toFixed(1)}" rx="${(11*K).toFixed(2)}" fill="${INK}"/><text x="${(lx+lw/2).toFixed(1)}" y="${(ly+15*K).toFixed(1)}" text-anchor="middle" class="tlabel" style="font-size:${(10*K).toFixed(2)}px">${cur.name}</text>`;
$('mtruth').innerHTML=s;
}
}

