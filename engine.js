// ---------- Geoly engine (rules ported from Huez) ----------
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const NOW=new Date();
const TODAY=`${NOW.getFullYear()}-${pad(NOW.getMonth()+1)}-${pad(NOW.getDate())}`;
const XMAS=TODAY.slice(5)>='12-21'||TODAY.slice(5)<='01-01'||/[?&]xmas\b/.test(location.search),XMAS_DAY=d=>d.slice(5)==='12-25';
if(XMAS)document.documentElement.classList.add('xmas');
const EPOCH=Date.UTC(2026,11,17); // launch: stage 1 is the day the game goes live
const dayIdx=ds=>{const [y,m,d]=ds.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-EPOCH)/864e5)};
const dateOf=i=>{const t=new Date(EPOCH+i*864e5);return `${t.getUTCFullYear()}-${pad(t.getUTCMonth()+1)}-${pad(t.getUTCDate())}`};
const labelOf=ds=>{const [y,m,d]=ds.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})};
const PER=25, TIME=30;
const INK='#140a24',NAVY='#ffe066',RED='#ff4fa3',CREAM='#7dffb2';
const TODAY_N=Math.max(0,dayIdx(TODAY));
const SEED=JSON.parse(document.getElementById('seed').textContent);

// Leaderboard and question bank: a Google Sheet behind an Apps Script web app (see apps-script/README.md).
// Until you paste the web app URL, Geoly uses the bank built into this page and has no leaderboard.
const API_URL='https://script.google.com/macros/s/AKfycbzagnIpXhqLOQj5Ds8Xl4d1k1-_IH7iBPPp3AxWUEQH8RLEwvEghZgf7Y6jzhNgbREk6Q/exec';
const API_ON=/^https:\/\/script\.google\.com\//.test(API_URL);

// ---------- Bank: prompts, map rounds and riders, from the Sheet (or the built-in copy) ----------
let TEXT=[],MAPQS=[],RIDERS=[],SCHEDULE=[],PEOPLE=[];
function apply(bank){
TEXT=bank.prompts.map(p=>({q:p.q,themes:p.themes||[],a:p.a}));
MAPQS=bank.maps.map(m=>{const v=(m.themes||[]).find(t=>/^view:/.test(t));return {map:m.map,q:m.q,ll:m.ll||null,name:m.name||null,countries:m.countries||null,noflag:(m.themes||[]).includes('noflag'),themes:(m.themes||[]).filter(t=>!/^view:/.test(t)&&t!=='noflag'),view:v?v.slice(5).split(';').map(Number):null}});
RIDERS=bank.riders.map(r=>({name:r.name,al:r.al||[],clues:r.clues}));
// Every name a player might type for the mystery rider gets the full spelling back.
const seen=new Map();
for(const q of TEXT)for(const a of q.a)if(/ /.test(a.n))seen.set(a.n,{n:a.n,al:a.al||[]});
for(const r of RIDERS)seen.set(r.name,{n:r.name,al:r.al});
PEOPLE=[...seen.values()];
buildSchedule();
}
// Variety rules: a stage never repeats a theme, and its map round never shares a theme with that stage’s prompts.
// The bank is dealt in its own order (sheet row order), so a stage that has been played never changes when rows are added at the end.
function buildSchedule(){
// One stage per map, so every map round is seen before any repeats. Prompts are dealt in sheet order and wrap round when used up.
const PALAEO=new Set(['fossils','periods','extinction','dinosaurs','palaeoclimate']);
const isPal=x=>x.themes.some(t=>PALAEO.has(t));
const D=Math.max(MAPQS.length,Math.ceil(TEXT.length/5));
let pool=TEXT.slice(),maps=MAPQS.slice(),days=[],prevMap=null;
for(let d=0;d<D&&TEXT.length>=5;d++){
if(pool.length<5){const left=pool.slice();pool=left.concat(TEXT.filter(q=>!left.includes(q)))}
const picks=[],used=new Set();let pal=0;
for(const strict of [true,false])for(let k=0;k<pool.length&&picks.length<5;k++){
const q=pool[k];
if(strict&&q.themes.some(t=>used.has(t)))continue;
if(strict&&isPal(q)&&pal>=1)continue;
picks.push(q);if(isPal(q))pal++;q.themes.forEach(t=>used.add(t));pool.splice(k,1);k=-1;
}
if(!maps.length)maps=MAPQS.slice();
const ok=m=>!m.themes.some(t=>used.has(t))&&m.map!==prevMap&&!(pal>=1&&m.themes.some(t=>PALAEO.has(t)));
let mi=maps.findIndex(ok);if(mi<0)mi=maps.findIndex(m=>m.map!==prevMap);if(mi<0)mi=0;
const m=maps.length?maps.splice(mi,1)[0]:null;
if(m)prevMap=m.map;
days.push({round:[picks[0],picks[1],picks[2],m,picks[3],picks[4]].filter(Boolean),rider:RIDERS.length?RIDERS[d%RIDERS.length]:null});
}
SCHEDULE=days;
}
function stageFor(ds){const n=Math.max(0,dayIdx(ds));const s=SCHEDULE.length?SCHEDULE[n%SCHEDULE.length]:{round:[],rider:null};if(n<1||!s.round.length)return {n,...s};// From stage 2 on, mix the order of the five prompts; the map round always comes last, before the mystery.
const ps=shuffled(s.round.filter(q=>!q.map),'order-'+n),m=s.round.find(q=>q.map);if(m)ps.push(m);return {n,...s,round:ps}}
let ROUND,RIDER,STAGE_DAY,STAGE_N;
let MAPVB=null;
function setStage(ds){const s=stageFor(ds);ROUND=s.round;RIDER=s.rider;STAGE_DAY=ds;STAGE_N=s.n}

// ---------- Matching ----------
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[łŁ]/g,'l').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Every alias and spelling maps to one canonical answer, so a niche variant scores the same as the common one.
const keys=a=>[a.n,...(a.al||[])].map(norm);
const find=(list,n)=>list.find(a=>keys(a).includes(n));
function lev(a,b){const m=a.length,n=b.length;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function cands(list,n){
if(n.length<3)return[];
const out=[];
for(const a of list){let bd=1e9;
for(const k of keys(a))for(const s of new Set([k,...k.split(' ').filter(w=>w.length>=4)])){if(s.length<3)continue;const d=lev(n,s),tol=Math.max(1,Math.floor(s.length/3));if(d<=tol&&d<bd)bd=d}
if(bd<1e9)out.push([bd,a]);}
return out.sort((x,y)=>x[0]-y[0]).slice(0,3).map(x=>x[1]);
}
const TIERS=[[0,'Missed','⚫'],[10,'Common','⚪'],[30,'Uncommon','🟡'],[50,'Rare','🟠'],[80,'Very rare','🔴'],[100,'Meteorite','🟣']];
const tierOf=p=>p<=0?TIERS[0]:TIERS.find((t,i)=>i>0&&p<=t[0])||TIERS[5];
function hav(a,b){const t=x=>x*Math.PI/180;const dl=t(b[0]-a[0]),dn=t(b[1]-a[1]);const q=Math.sin(dl/2)**2+Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(dn/2)**2;return 2*6371*Math.asin(Math.sqrt(q))}

// ---------- The descent: a stratigraphic column from today down to Earth’s origin ----------
// 21 steps, as in Huez. Each band is drawn with its icon; an icon appears when the drill reaches that layer.
const BANDS=[
{n:'Quaternary',age:'2.6 Ma to now',c:'#ffe066',ic:'volcano',f:'Ice ages and the first people.'},
{n:'Neogene',age:'23 to 2.6 Ma',c:'#7dffb2',ic:'fern',f:'Grasslands spread.'},
{n:'Palaeogene',age:'66 to 23 Ma',c:'#c9b8ff',ic:'fern',f:'Mammals take over.'},
{n:'Cretaceous',age:'145 to 66 Ma',c:'#ff4fa3',ic:'meteor',f:'Dinosaurs, then a huge impact.'},
{n:'Jurassic',age:'201 to 145 Ma',c:'#7dffb2',ic:'ammonite',f:'Ichthyosaurs in the Dorset seas.'},
{n:'Triassic',age:'252 to 201 Ma',c:'#c9b8ff',ic:'ammonite',f:'The first dinosaurs appear.'},
{n:'Permian',age:'298 to 252 Ma',c:'#ffe066',ic:'fern',f:'Pangaea, then the Great Dying.'},
{n:'Carboniferous',age:'359 to 298 Ma',c:'#7dffb2',ic:'fern',f:'Vast swamps become coal.'},
{n:'Devonian',age:'419 to 359 Ma',c:'#ff4fa3',ic:'fish',f:'Fish with limbs step onto land.'},
{n:'Silurian',age:'444 to 419 Ma',c:'#c9b8ff',ic:'fish',f:'Reefs and early plants.'},
{n:'Ordovician',age:'485 to 444 Ma',c:'#7dffb2',ic:'trilobite',f:'Life spreads through the seas.'},
{n:'Cambrian',age:'539 to 485 Ma',c:'#ffe066',ic:'trilobite',f:'The Burgess Shale and the explosion of animals.'},
{n:'Proterozoic',age:'2.5 Ga to 539 Ma',c:'#c9b8ff',ic:'crystal',f:'Snowball Earth, then Ediacaran life.'},
{n:'Archean',age:'4.0 to 2.5 Ga',c:'#7dffb2',ic:'crystal',f:'The first life, in microbial mats.'},
{n:'Hadean',age:'4.6 to 4.0 Ga',c:'#ff4fa3',ic:'geode',f:'Earth forms from dust and debris.'}
];
const UNLOCK=BANDS.map((_,i)=>Math.round(i*21/(BANDS.length-1)));
const SPR={
volcano:['...y....','..yp....','.pppp...','pppppp..','pppppppp','llllllll','llllllll','........'],
fern:['...g....','..gggg..','.gg..gg.','..gggg..','...g....','..gg....','.gg.....','g.......'],
meteor:['w.......','.w......','..ww..y.','...wyyy.','....yyyy','.....yy.','........','........'],
ammonite:['..pppp..','.pl..lp.','pl.pp.lp','pl.lll.p','p..l..lp','.pppppp.','........','........'],
trilobite:['...gg...','.gggggg.','gg.gg.gg','gggggggg','.gggggg.','g.gggg.g','g......g','........'],
fish:['........','..yyy...','.yyyyyy.','yyyyyyy.','yyyyyyy.','.yyyyy..','..yyy...','........'],
crystal:['...l....','..lwl...','.lwwwl..','lwwwwwl.','.lwwwl..','..lwl...','...l....','........'],
geode:['..kkkk..','.kllllk.','klpppllk','klpwwplk','klpppllk','.kllllk.','..kkkk..','........']
};
const PXC={k:INK,p:RED,g:CREAM,l:'#c9b8ff',w:'#ffffff',y:NAVY};
function spriteSVG(name,x,y,s){
const rows=SPR[name];let out='';
rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.'&&PXC[ch])out+=`<rect x="${x+i*s}" y="${y+j*s}" width="${s}" height="${s}" fill="${PXC[ch]}"/>`}));
return out;
}
function bandAt(hp){let i=0;UNLOCK.forEach((u,j)=>{if(hp>=u)i=j});return {...BANDS[i],i}}
function placeName(hp){if(hp<=0)return 'the surface, '+BANDS[0].n;if(hp>=21)return 'Earth’s origin';return bandAt(hp).n}
function drawClimb(hp){
const top=36,bh=30,W=600,H=top+BANDS.length*bh+28;
let s='';
BANDS.forEach((b,i)=>{
const y=top+i*bh,open=hp>=UNLOCK[i];
s+=`<rect x="0" y="${y}" width="${W}" height="${bh}" fill="${open?b.c:'#0d0519'}" opacity="${open?.22:1}"/>`;
s+=`<rect x="0" y="${y+bh-2}" width="${W}" height="2" fill="${INK}"/>`;
s+=`<text x="16" y="${y+14}" font-family="Press Start 2P,monospace" font-size="9" fill="${open?'#f1e9ff':'#4a2d7a'}">${open?b.n:'? ? ?'}</text>`;
s+=`<text x="16" y="${y+26}" font-family="VT323,monospace" font-size="15" fill="${open?'#c9b8ff':'#2a1447'}">${open?b.age:'locked'}</text>`;
if(open)s+=spriteSVG(b.ic,W-44,y+3,3);
else s+=`<rect x="${W-40}" y="${y+6}" width="24" height="18" fill="#2a1447"/><text x="${W-28}" y="${y+20}" text-anchor="middle" font-family="Press Start 2P,monospace" font-size="9" fill="#4a2d7a">?</text>`;
});
const band=bandAt(hp);
const dy=top+Math.min(21,Math.max(0,hp))/21*(BANDS.length*bh);
s+=`<g transform="translate(6 ${dy.toFixed(1)})"><rect x="0" y="-6" width="18" height="12" fill="${RED}" stroke="${INK}" stroke-width="2"/><rect x="18" y="-2" width="10" height="4" fill="#ffffff"/></g>`;
$('climb').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Descent through Earth’s history, drill at ${placeName(hp)}"><rect width="${W}" height="${H}" fill="#0d0519"/>${s}<text x="16" y="22" font-family="Press Start 2P,monospace" font-size="10" fill="${YELLOW_T}">${hp>=21?'ORIGIN REACHED':'DEPTH '+Math.min(hp,21)+' / 21'}</text></svg><p class="muted" style="margin-top:8px">${hp>=21?'You have reached Earth’s origin.':(hp<=0?'You are at the surface.':'You have drilled down to the '+band.n+'.')+' Every 25 points takes you one layer deeper.'}</p>`;
}
const YELLOW_T='#ffe066';

// ---------- Maps ----------
// (Map outlines and flags are the Huez map engine; see src/maps-data.js.)


// ---------- Dig animation between questions ----------
// A little miner drills down the column; layers light up as he passes them.
const MINER=["....yyyy....","...yyyyyw...","...ssssss...","...skssks...","...ssssss...","..bbbbbbbb..",".sbbbbbbbbs.",".spppppppps.","..pppppppp..","....gggg....","....gGgG....",".....gg.....",".....Gg.....","......g....."];
const MC={y:'#ffe066',w:'#ffffff',s:'#f2c79a',k:'#140a24',b:'#7dffb2',p:'#ff4fa3',g:'#c9c3d6',G:'#6f6585'};
function minerSVG(x,y,f){let o='';MINER.forEach((r,j)=>{for(let i=0;i<r.length;i++){let c=r[i];if(c==='.')continue;if(f&&(c==='g'||c==='G'))c=c==='g'?'G':'g';o+=`<rect x="${x+i*5}" y="${y+j*5}" width="5.2" height="5.2" fill="${MC[c]}"/>`}});return o}
let DIG=null;
function stopDig(){if(DIG){cancelAnimationFrame(DIG.raf);DIG=null}const el=$('dig');if(el)el.innerHTML=''}
function digAnim(fromScore,toScore){
const el=$('dig');if(!el)return;stopDig();
const a=hpOf(fromScore),b=hpOf(toScore),N=BANDS.length,bh=34,W=600,H=168,VY=112;
const tipY=hp=>hp/21*((N-1)*bh)+bh/2;
let bands='';
BANDS.forEach((bd,i)=>{const y=i*bh;
bands+=`<g id="dg${i}"><rect x="0" y="${y}" width="${W}" height="${bh}" fill="#0d0519"/><rect class="lit" x="0" y="${y}" width="${W}" height="${bh}" fill="${bd.c}" opacity="0"/>`+
`<rect x="0" y="${y+bh-2}" width="${W}" height="2" fill="${INK}"/>`+
`<text class="nm" x="16" y="${y+15}" font-family="Press Start 2P,monospace" font-size="10" fill="#4a2d7a">? ? ?</text>`+
`<text class="ag" x="16" y="${y+29}" font-family="VT323,monospace" font-size="16" fill="#2a1447">locked</text>`+
`<g class="ic" opacity="0">${spriteSVG(bd.ic,W-46,y+4,3)}</g></g>`});
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Drilling down through Earth’s history"><rect width="${W}" height="${H}" fill="#1a0b2e"/><g id="dgw">`+
`<rect x="0" y="-400" width="${W}" height="400" fill="#1a0b2e"/><rect x="0" y="-6" width="${W}" height="6" fill="#7dffb2"/>${bands}`+
`<rect id="dgshaft" x="${W/2-10}" y="-6" width="20" height="0" fill="#0d0519" opacity=".75"/><g id="dgdust"></g><g id="dgminer"></g></g></svg><p id="dgcap" class="muted"></p>`;
const w=$('dgw'),sh=$('dgshaft'),mn=$('dgminer'),du=$('dgdust');
const lit=new Array(N).fill(false);
const light=(i,flash)=>{if(lit[i])return;lit[i]=true;const g=$('dg'+i);const bd=BANDS[i];
g.querySelector('.lit').setAttribute('opacity',flash?'.9':'.24');g.querySelector('.nm').textContent=bd.n;g.querySelector('.nm').setAttribute('fill','#f1e9ff');
g.querySelector('.ag').textContent=bd.age;g.querySelector('.ag').setAttribute('fill','#c9b8ff');g.querySelector('.ic').setAttribute('opacity','1');
if(flash)setTimeout(()=>{try{g.querySelector('.lit').setAttribute('opacity','.24')}catch(e){}},260)};
UNLOCK.forEach((u,i)=>{if(a>=u)light(i,false)});
const nextU=UNLOCK.find(u=>u>b),toNext=nextU==null?0:nextU*PER-toScore;
const gained=UNLOCK.filter(u=>u>a&&u<=b).length;
const cap=()=>{$('dgcap').innerHTML=b>=21?'Origin reached. You drilled all the way to the start of the Earth.':
(gained?`Broke into the <b>${bandAt(b).n}</b>${gained>1?` (${gained} new layers)`:''}. `:a===b&&fromScore===toScore?'No progress this time. ':'Drilling… ')+(nextU!=null?`${toNext} pts to the next layer.`:'')};
const draw=(hp,t)=>{const ty=tipY(hp),f=Math.floor(t/70)%2;
w.setAttribute('transform',`translate(0 ${(VY-ty).toFixed(1)})`);
sh.setAttribute('height',Math.max(0,ty-12+6).toFixed(1));
const jit=drilling?(f?1:-1):0;
mn.innerHTML=minerSVG(W/2-30+jit,ty-68,drilling&&f);
if(drilling){let d='';for(let k=0;k<6;k++){const r=(t/90+k*1.7)%1,ang=k%2?1:-1;d+=`<rect x="${W/2+ang*(6+r*34)}" y="${ty-4-r*18+((k*7)%5)}" width="4" height="4" fill="${BANDS[bandAt(hp).i].c}" opacity="${(1-r).toFixed(2)}"/>`}du.innerHTML=d}else du.innerHTML='';
UNLOCK.forEach((u,i)=>{if(hp>=u)light(i,true)})};
const reduce=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
const sa=fromScore/PER,sb=toScore/PER;
const cl=v=>Math.min(21,v);
const dur=reduce?0:Math.min(2600,700+380*Math.max(0,cl(sb)-cl(sa)));
let drilling=!reduce,t0=null;
const st={raf:0};DIG=st;
const step=ts=>{if(DIG!==st)return;if(t0==null)t0=ts;const t=ts-t0,k=dur?Math.min(1,t/dur):1,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
drilling=k<1&&sb>sa;draw(cl(sa+(sb-sa)*e),t);
if(k<1)st.raf=requestAnimationFrame(step);else{drilling=false;draw(cl(sb),t);cap();}};
cap();if(reduce){drilling=false;draw(cl(sb),0)}else st.raf=requestAnimationFrame(step);
}

// ---------- Game flow ----------
let S={};
const fresh=()=>({mode:'prompt',i:0,score:0,log:[],k:0,mys:null,wrong:[]});
const keyFor=ds=>'geoly:'+ds;
const saved=ds=>{try{return JSON.parse(localStorage.getItem(keyFor(ds)))}catch(e){return null}};
const save=v=>{try{localStorage.setItem(keyFor(v.day),JSON.stringify(v))}catch(e){}};
function show(id){['home','play','result'].forEach(s=>$(s).hidden=s!==id);$('archive').hidden=$('bonus').hidden=id==='play'}

function renderPast(){
const rows=[];
for(let n=TODAY_N-1;n>=0;n--){const ds=dateOf(n),v=saved(ds);
rows.push(`<li><span class="d">Stage ${n+1}<small>${labelOf(ds)}</small></span>${v?`<span class="muted">${v.score} pts · ${placeName(v.hp)}</span><button class="ghost" data-day="${ds}">Answers</button>`:`<button data-day="${ds}">Dig</button>`}</li>`)}
$('past').innerHTML=rows.join('')||'<li class="muted">No past stages yet.</li>';
$('past').querySelectorAll('button').forEach(b=>b.onclick=()=>openStage(b.dataset.day));
}
// ---------- Streak: days in a row you've dug that day's stage (catching up on old stages doesn't count) ----------
function onDay(n){const ds=dateOf(n),v=saved(ds);return !!v&&(!v.on||v.on===ds)}
function streak(){let n=onDay(TODAY_N)?TODAY_N:TODAY_N-1,c=0;while(n>=0&&onDay(n)){c++;n--}let best=0,run=0;for(let i=0;i<=TODAY_N;i++){run=onDay(i)?run+1:0;best=Math.max(best,run)}return {cur:c,best,today:onDay(TODAY_N)}}
function streakLine(){const s=streak();if(!s.cur)return s.best>1?`Best streak: ${s.best} days`:'';const d=s.cur===1?'1 day':`${s.cur} days`;
return s.today?`🔥 ${d} in a row${s.best>s.cur?` · best ${s.best}`:''}`:`🔥 ${d} in a row. Dig today’s stage to keep it going.`}
function home(){
setStage(TODAY);
show('home');
$('hdrStage').innerHTML=`Stage ${TODAY_N+1}<br>${labelOf(TODAY)}`;
$('homeLabel').textContent=XMAS_DAY(TODAY)?`Christmas Day · Stage ${TODAY_N+1} 🎄`:`Today · Stage ${TODAY_N+1}`;
const v=saved(TODAY);
$('homemsg').textContent=v?`You dug today’s stage: ${v.score} points, ${placeName(v.hp)}.`:'';
$('start').textContent=v?'See your stage':'Start the dig';
$('streak').textContent=streakLine();
drawClimb(v?v.hp:0);
renderPast();bonusBest();
$('homelb').hidden=!API_ON;if(API_ON)loadBoard(TODAY_N+1,'homeboard',5);
try{window.scrollTo(0,0)}catch(e){}
}
function openStage(ds){
setStage(ds);
const v=saved(ds);
if(v)showResult(v);else{S=fresh();S.day=ds;nextPrompt()}
try{window.scrollTo(0,0)}catch(e){}
}

function nextPrompt(){
stopDig();
if(S.i>=ROUND.length){if(S.bonus)return finishBonus();startMystery(0);return}
const cur=ROUND[S.i];
Object.assign(S,{mode:'prompt',t:TIME,ended:false,guess:null});
show('play');
$('pnum').innerHTML=`${pad(S.i+1)}<span> / ${pad(ROUND.length+(S.bonus?0:1))}</span>`;
$('pkind').textContent=S.bonus?`Where on Earth is Geoly? · ${MAPNAME[cur.map]}`:cur.map?`Map round · ${MAPNAME[cur.map]}`:(STAGE_DAY===TODAY?'Prompt':`Stage ${STAGE_N+1} · prompt`);
$('barwrap').hidden=false;
$('prompt').textContent=cur.q;
$('fb').innerHTML='';
$('clues').hidden=true;$('wrong').innerHTML='';$('giveup').hidden=true;$('next').hidden=true;
$('mapwrap').hidden=!cur.map;$('answerrow').hidden=!!cur.map;
if(cur.map){const def=MAPDEF[cur.map];MAPVB=viewOf(def,cur.view);MAPBASE={...MAPVB};S.rv=null;$('mapbox').innerHTML=mapSVG(def,MAPVB);$('lockpin').disabled=true;initZoom();setTouch()}
else{$('ans').disabled=false;$('go').disabled=false;$('ans').value='';$('ans').placeholder='Your one answer';$('ans').focus()}
tickUI();clearInterval(S.tid);S.tid=setInterval(tick,100);
}
function tickUI(){$('tbar').style.width=Math.max(0,S.t/TIME*100)+'%';$('ptimer').textContent=Math.ceil(Math.max(0,S.t))+'s'}
function tick(){S.t-=.1;tickUI();if(S.t<=0){clearInterval(S.tid);timeUp()}}
function timeUp(){
if(S.ended)return;const cur=ROUND[S.i];
if(cur.map&&S.guess)return finishMap();
lock({qi:S.i,a:cur.map?'No pin':'No answer',p:0},`<span class="tier">Out of time</span>`);
if(cur.map)revealMap(cur,MAPDEF[cur.map],null);
}
function lock(entry,html){
S.ended=true;clearInterval(S.tid);
S.log.push(entry);S.score+=entry.p;if(!S.bonus)digAnim(S.score-entry.p,S.score);
$('fb').innerHTML=html;
$('ans').disabled=true;$('go').disabled=true;$('lockpin').disabled=true;
$('next').hidden=false;$('next').textContent=S.i>=ROUND.length-1?(S.bonus?'See your score →':'Mystery round →'):'Next →';
if(!S.bonus)drawClimb(hpOf(S.score));
}
const hpOf=s=>Math.min(21,Math.floor(s/PER));
// During play only the score shows. Every answer comes out on the results card.
function lockText(a,typed){
const t=tierOf(a.p);
const as=typed&&norm(typed)!==norm(a.n)?` <span class="muted">(counted as ${a.n})</span>`:'';
lock({qi:S.i,a:a.n,p:a.p},`<span class="tier">${t[2]} ${t[1]}</span> · ${a.n} · +${a.p}${as}`);
}
function submitText(){
if(S.ended)return;const cur=ROUND[S.i];
const raw=$('ans').value,n=norm(raw);if(!n)return;
const m=find(cur.a,n);if(m)return lockText(m,raw);
const c=cands(cur.a,n);
if(c.length){
$('fb').innerHTML='Did you mean…<div class="picks">'+c.map((a,i)=>`<button data-i="${i}">${a.n}</button>`).join('')+'</div>';
$('fb').querySelectorAll('.picks button').forEach(b=>b.onclick=()=>lockText(c[+b.dataset.i],null));
}else $('fb').textContent='Not in the bank. Your answer is still open.';
$('ans').select();
}
// ---------- Map zoom: pinch or scroll to zoom, drag to pan when zoomed, buttons for + / − / reset ----------
let MAPBASE=null,ZT=0;
const curMapDef=()=>{const c=ROUND&&ROUND[S.i];return c&&c.map?MAPDEF[c.map]:null};
function mapRender(){const def=curMapDef();if(!def||!MAPVB)return;$('mapbox').innerHTML=mapSVG(def,MAPVB);drawPins();if(S.rv)revealMap(...S.rv);setTouch()}
function setTouch(){const svg=$('mapbox').querySelector('svg');if(svg&&MAPBASE)svg.style.touchAction=MAPVB.w<MAPBASE.w-0.5?'none':'pan-y'}
function clampVB(){const def=curMapDef();if(!def)return;const v=MAPVB,b=MAPBASE;
const ex0=Math.min(0,b.x),ex1=Math.max(600,b.x+b.w),ey0=Math.min(0,b.y),ey1=Math.max(def.H,b.y+b.h);
v.x=v.w>=ex1-ex0?(ex0+ex1-v.w)/2:Math.min(Math.max(v.x,ex0),ex1-v.w);
v.y=v.h>=ey1-ey0?(ey0+ey1-v.h)/2:Math.min(Math.max(v.y,ey0),ey1-v.h)}
function zoomTo(cx,cy,f){const def=curMapDef();if(!def||!MAPVB)return;const a=MAPBASE.h/MAPBASE.w;
const w=Math.min(Math.max(MAPVB.w/f,MAPBASE.w/8),Math.max(MAPBASE.w,600)),h=w*a;
MAPVB={x:cx-(cx-MAPVB.x)*w/MAPVB.w,y:cy-(cy-MAPVB.y)*h/MAPVB.h,w,h};clampVB()}
function applyVB(live){const svg=$('mapbox').querySelector('svg');if(svg)svg.setAttribute('viewBox',`${MAPVB.x} ${MAPVB.y} ${MAPVB.w} ${MAPVB.h}`);setTouch();clearTimeout(ZT);ZT=setTimeout(mapRender,live?160:0)}
function toMap(e){const svg=$('mapbox').querySelector('svg'),r=svg.getBoundingClientRect();return [MAPVB.x+(e.clientX-r.left)/r.width*MAPVB.w,MAPVB.y+(e.clientY-r.top)/r.height*MAPVB.h]}
function zoomBtn(f){if(!MAPVB)return;if(f===0)MAPVB={...MAPBASE};else zoomTo(MAPVB.x+MAPVB.w/2,MAPVB.y+MAPVB.h/2,f);applyVB(false)}
function initZoom(){const box=$('mapbox');if(box.dataset.z)return;box.dataset.z='1';
const P=new Map();let moved=false,last=null,pd=0;
box.addEventListener('pointerdown',e=>{if(!curMapDef())return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(P.size===1){moved=false;last={x:e.clientX,y:e.clientY}}else{moved=true;const [a,b]=[...P.values()];pd=Math.hypot(a.x-b.x,a.y-b.y)}});
box.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!box.querySelector('svg'))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
if(P.size>=2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd>0&&d>0){const [cx,cy]=toMap({clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2});zoomTo(cx,cy,d/pd);applyVB(true)}pd=d;return}
if(!last)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;
if(MAPVB.w>=MAPBASE.w-0.5)return;const r=box.querySelector('svg').getBoundingClientRect();
MAPVB.x-=dx/r.width*MAPVB.w;MAPVB.y-=dy/r.height*MAPVB.h;clampVB();last={x:e.clientX,y:e.clientY};applyVB(true)});
const end=e=>{const tap=e.type==='pointerup'&&P.size===1&&!moved&&P.has(e.pointerId);P.delete(e.pointerId);
if(P.size===1){const v=[...P.values()][0];last={x:v.x,y:v.y}}if(tap)onMapTap(e)};
box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
box.addEventListener('wheel',e=>{if(!curMapDef()||!MAPVB)return;e.preventDefault();const [cx,cy]=toMap(e);zoomTo(cx,cy,Math.exp(-e.deltaY*0.0015));applyVB(true)},{passive:false});
$('zin').onclick=()=>zoomBtn(1.6);$('zout').onclick=()=>zoomBtn(1/1.6);$('zreset').onclick=()=>zoomBtn(0)}
function onMapTap(e){
if(S.ended)return;
const def=MAPDEF[ROUND[S.i].map];
const [x,y]=toMap(e);
S.guess=unproj(def,x,y);
drawPins();$('lockpin').disabled=false;
}
function finishMap(){
if(S.ended||!S.guess)return;const cur=ROUND[S.i],def=MAPDEF[cur.map];
const dz=disputedAt(def,S.guess),c=dz?null:countryAt(def,S.guess);
if(cur.countries){
if(dz){lock({qi:S.i,a:'Pinned a spot that doesn’t count',p:0},`<span class="tier">${tierOf(0)[2]} ${tierOf(0)[1]}</span> · That spot doesn’t count in this round · +0`);return revealMap(cur,def,null)}
const p=c&&cur.countries[c]!=null?cur.countries[c]:0;const t=tierOf(p);
lock({qi:S.i,a:c?`Pinned ${c}`:'Pinned the sea',p,c},`<span class="tier">${t[2]} ${t[1]}</span> · ${c?(p?c:`${c}, not one of them`):'That’s the sea'} · +${p}`);
return revealMap(cur,def,c);
}
// Score falls away smoothly with distance; landing in the right country adds a small bonus.
const d=Math.round(hav(S.guess,cur.ll)),tc=countryAt(def,cur.ll)||nearestCountry(def,...proj(def,cur.ll[0],cur.ll[1]));
// A pin in the sea just off the right place still counts as the right country.
const same=!cur.noflag&&!dz&&!disputedAt(def,cur.ll)&&tc&&(c===tc||(!c&&d<=Math.max(150,def.D*0.5)));
const dp=Math.round(80*Math.exp(-d/def.D)/5)*5,p=dp+(same?5:0);const t=tierOf(p);
lock({qi:S.i,a:`${d.toLocaleString('en-GB')} km off`,p},`<span class="tier">${t[2]} ${t[1]}</span> · ${d.toLocaleString('en-GB')} km off · +${dp}${same?' (+5 right country)':''}`);
revealMap(cur,def,same?tc:null);
}

function startMystery(k){
stopDig();
if(!RIDER){finishMystery(false);return}
Object.assign(S,{mode:'mystery',k:k||0,ended:false});clearInterval(S.tid);
show('play');
$('pnum').innerHTML=`${pad(ROUND.length+1)}<span> / ${pad(ROUND.length+1)}</span>`;
$('pkind').textContent='Mystery';$('ptimer').textContent='';$('barwrap').hidden=true;
$('prompt').textContent='Who or what is it? Each wrong guess reveals another clue, hardest first.';
$('mapwrap').hidden=true;$('answerrow').hidden=false;$('fb').innerHTML='';
$('ans').disabled=false;$('go').disabled=false;$('ans').value='';$('ans').placeholder='Name it';
$('next').hidden=true;$('giveup').hidden=false;
S.wrong=S.wrong||[];renderClues();$('ans').focus();
}
function renderClues(){$('clues').hidden=false;$('clues').innerHTML=RIDER.clues.slice(0,S.k+1).map(c=>`<li>${c}</li>`).join('');$('wrong').innerHTML=(S.wrong||[]).map(w=>`<s>${w}</s>`).join('')}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function fullName(raw){const n=norm(raw),m=find(PEOPLE,n)||cands(PEOPLE,n)[0];return m?m.n:esc(raw.trim())}
function mysterySubmit(){
if(S.ended)return;const n=norm($('ans').value);if(!n)return;
const list=[{n:RIDER.name,al:RIDER.al}];
if(find(list,n)||cands(list,n).length)return finishMystery(true);
S.wrong.push(fullName($('ans').value));
S.k++;
if(S.k>=RIDER.clues.length){S.k=RIDER.clues.length-1;renderClues();return finishMystery(false)}
$('fb').textContent='Not that. Here’s another clue.';$('ans').value='';renderClues();
}
function finishMystery(won){
if(S.ended)return;S.ended=true;
const name=RIDER?RIDER.name:'the mystery';
const p=won?Math.max(25,100-15*S.k):0;
S.mys={won,k:S.k,p,name};S.score+=p;digAnim(S.score-p,S.score);
S.log.push({qi:-1,a:won?`${name} in ${S.k+1} clue${S.k?'s':''}`:`It was ${name}`,p,wrong:S.wrong||[]});
$('clues').innerHTML=RIDER?RIDER.clues.map(c=>`<li>${c}</li>`).join(''):'';
$('fb').innerHTML=won?`<span class="tier">Identified</span> · ${name} · +${p}`:`<span class="tier">Unlucky</span> · it was ${name}.`;
$('ans').disabled=true;$('go').disabled=true;$('giveup').hidden=true;
$('next').hidden=false;$('next').textContent='See the descent →';
drawClimb(hpOf(S.score));
}

// ---------- Bonus: Where on Earth is Geoly? ----------
const BONUS_KEY='geoly:bonusbest';
function startBonus(){
STAGE_DAY=null;ROUND=shuffled(MAPQS,'bonus-'+Date.now()).slice(0,10);
S=fresh();S.bonus=true;nextPrompt();try{window.scrollTo(0,0)}catch(e){}
}
function shuffled(list,seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}const R=()=>{h|=0;h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function finishBonus(){
S.mode='bonusdone';clearInterval(S.tid);
let best=0;try{best=+localStorage.getItem(BONUS_KEY)||0;if(S.score>best)localStorage.setItem(BONUS_KEY,S.score)}catch(e){}
show('play');
$('pnum').innerHTML='';$('ptimer').textContent='';$('barwrap').hidden=true;$('pkind').textContent='Where on Earth is Geoly?';
$('prompt').textContent=`${S.score} points from ten pins.`;
$('mapwrap').hidden=true;$('answerrow').hidden=true;
$('fb').innerHTML=(S.score>best?'<span class="tier">New best</span> · ':'')+S.log.map(e=>`${tierOf(e.p)[2]}`).join('')+(best&&S.score<=best?` · your best is ${best}`:'');
$('next').hidden=false;$('next').textContent='Play again';$('giveup').hidden=false;$('giveup').textContent='Back to Geoly';
}
function bonusBest(){let b=0;try{b=+localStorage.getItem(BONUS_KEY)||0}catch(e){}$('bonusbest').textContent=b?`Your best: ${b} points.`:''}

// ---------- Leaderboard ----------
const NICK_KEY='geoly:nick';
// Practice players for the first week (test only): shown in pink, never written to the Sheet, gone after DEMO_UNTIL.
const DEMO_UNTIL='2026-12-24';
const DEMO_NAMES=['Drillbit','Captain Schist','Gneiss Guy','Feldspar Fan','Basalt Barry','Lava Lamp','Quartzy','Ammonite Amy'];
function demoRows(stage){
const ds=dateOf(stage-1);if(ds>DEMO_UNTIL||ds>TODAY)return [];
let h=2166136261;for(const c of 'demo'+stage){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
const R=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296};
const names=DEMO_NAMES.slice().sort(()=>R()-.5).slice(0,3+Math.floor(R()*3));
const nowMin=NOW.getHours()*60+NOW.getMinutes();
return names.map(n=>({name:n,score:60+5*Math.floor(R()*53),at:7*60+Math.floor(R()*15*60),demo:true})).filter(r=>ds<TODAY||r.at<=nowMin);
}
function boardHTML(rows,me){return rows.map((r,i)=>`<li class="${me&&r.name===me?'me':''}${r.demo?' demo':''}"><span data-r="${i+1}">${esc(String(r.name))}</span><span>${r.score} pts</span></li>`).join('')||'<li class="muted">No scores yet. Be the first.</li>'}
async function loadBoard(stage,el,limit){
if(!API_ON)return;
try{const r=await fetch(`${API_URL}?stage=${stage}`);const d=await r.json();let me='';try{me=localStorage.getItem(NICK_KEY)||''}catch(e){}$(el).innerHTML=boardHTML((d.rows||[]).concat(demoRows(stage)).sort((a,b)=>b.score-a.score).slice(0,limit||20),me)}
catch(e){$(el).innerHTML='<li class="muted">Leaderboard unavailable right now.</li>'}
}
async function postScore(rec){
const name=$('nick').value.trim().slice(0,20);if(!name){$('lbmsg').textContent='Add a nickname first.';return}
try{localStorage.setItem(NICK_KEY,name)}catch(e){}
$('post').disabled=true;$('lbmsg').textContent='Posting…';
try{await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({stage:dayIdx(rec.day)+1,name,score:rec.score,hp:rec.hp})});
rec.posted=name;save(rec);$('postrow').hidden=true;$('lbmsg').textContent=`Posted as ${name}.`;loadBoard(dayIdx(rec.day)+1,'board')}
catch(e){$('post').disabled=false;$('lbmsg').textContent='Couldn’t post just now. Try again in a moment.'}
}
function showBoard(rec){
$('lb').hidden=!API_ON;if(!API_ON)return;
try{$('nick').value=localStorage.getItem(NICK_KEY)||''}catch(e){}
$('postrow').hidden=!!rec.posted;$('post').disabled=false;$('lbmsg').textContent=rec.posted?`Posted as ${rec.posted}.`:'';
$('post').onclick=()=>postScore(rec);
loadBoard(dayIdx(rec.day)+1,'board');
}

function complete(){
const rec={day:STAGE_DAY,score:S.score,hp:hpOf(S.score),log:S.log,mys:S.mys,on:TODAY};
save(rec);S.mode='done';showResult(rec);try{window.scrollTo(0,0)}catch(e){}
}
function shareText(rec){
const dots=rec.log.filter(e=>e.qi>=0).map(e=>tierOf(e.p)[2]).join('');
const m=rec.mys?(rec.mys.won?`🔎 ${rec.mys.k+1} clue${rec.mys.k?'s':''}`:'🔎 ✗'):'';
const st=rec.day===TODAY?streak().cur:0;
return `Geoly · Stage ${dayIdx(rec.day)+1} · ${labelOf(rec.day)}${XMAS_DAY(rec.day)?' 🎄':''}\n${dots}  ${m}\n${rec.score} pts · ${placeName(rec.hp)} ⛏️${st>1?` · 🔥${st}`:''}`;
}
function answersFor(q,e){
if(q.a)return q.a.slice().sort((x,y)=>x.p-y.p).map(a=>`<span class="${a.n===e.a?'on':''}">${a.n}<b>${a.p}</b></span>`).join('');
if(q.countries)return Object.entries(q.countries).sort((x,y)=>x[1]-y[1]).map(([c,p])=>`<span class="${e.c===c?'on':''}">${c}<b>${p}</b></span>`).join('');
return `<span class="on">${q.name||'Pinned'}</span>`;
}
function showResult(rec){
setStage(rec.day);
show('result');
$('resLabel').textContent=`Stage ${STAGE_N+1} · ${labelOf(rec.day)}`;
$('finalscore').textContent=rec.score+' pts';
$('finalvirage').textContent=rec.hp>=21?'You reached Earth’s origin.':`You reached ${placeName(rec.hp)}, ${rec.hp} of 21 steps down.`;
$('review').innerHTML=rec.log.map(e=>{
const t=tierOf(e.p)[2];
if(e.qi<0)return `<li><p class="rq">Mystery</p><p class="ra"><span>${t} ${e.a}</span><span>+${e.p}</span></p>${e.wrong&&e.wrong.length?`<p class="wrong">${e.wrong.map(w=>`<s>${w}</s>`).join('')}</p>`:''}</li>`;
const q=ROUND[e.qi];
return `<li><p class="rq">${q.q}</p><p class="ra"><span>${t} ${e.a}</span><span>+${e.p}</span></p><div class="chips">${answersFor(q,e)}</div></li>`;
}).join('');
$('resstreak').textContent=rec.day===TODAY?streakLine():'';
$('sharebox').textContent=shareText(rec);$('sharemsg').textContent='';
showBoard(rec);
drawClimb(rec.hp);
renderPast();
}

$('start').onclick=()=>openStage(TODAY);
$('back').onclick=home;
$('go').onclick=()=>S.mode==='mystery'?mysterySubmit():submitText();
$('ans').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('go').click()}});
$('lockpin').onclick=finishMap;
$('giveup').onclick=()=>{if(S.mode==='bonusdone')home();else finishMystery(false)};
$('next').onclick=()=>{if(S.mode==='bonusdone')startBonus();else if(S.mode==='mystery')complete();else{S.i++;nextPrompt()}};
$('bonusgo').onclick=startBonus;
$('share').onclick=async()=>{try{await navigator.clipboard.writeText($('sharebox').textContent);$('sharemsg').textContent='Copied.'}catch(e){$('sharemsg').textContent='Copy the text above.'}};

// ---------- Boot: built-in bank first, then the Sheet if it is set up ----------
async function boot(){
apply(SEED);
if(API_ON){
try{const r=await fetch(`${API_URL}?bank=1`,{cache:'no-store'});const d=await r.json();
if(d&&Array.isArray(d.prompts)&&d.prompts.length>=5&&Array.isArray(d.maps)&&Array.isArray(d.riders))apply(d)}catch(e){}
}
home();
}
boot();
