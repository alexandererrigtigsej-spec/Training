const $=s=>document.querySelector(s),KEY='planner';
let S={items:[],cfg:{cleared:false,sessions:0,minutes:30},imp:{}};
try{S=JSON.parse(localStorage.getItem(KEY))||S}catch{}
let tab='Oversigt',view='Uge',cur=day(new Date),draft=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Kunne ikke gemme. Eksportér dine data.')}};
const E=s=>String(s??'').replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const NAMES={lesson:'Lektion',homework:'Lektie',deadline:'Aflevering',personal:'Aftale',activity:'Aktivitet',rest:'Hvile'};
const sort=a=>a.sort((x,y)=>(x.date+x.start).localeCompare(y.date+y.start));
const visible=()=>S.items.filter(x=>S.cfg.cleared||x.type!=='activity'||x.date<=day(new Date)&&!x.planned);
const list=(a,empty)=>a.length?sort([...a]).map(x=>`<div class="row ${x.type}"><div><b>${E(x.title)}</b><small>${NAMES[x.type]}, ${x.date} ${x.start||''}${x.min?', '+x.min+' min':''}${x.km?', '+x.km+' km':''}${x.hr?', puls '+x.hr:''}${x.km&&x.min?', '+(x.km/x.min*60).toFixed(1)+' km/t':''}${x.note?'<br>'+E(x.note):''}</small></div><span>${['homework','deadline'].includes(x.type)?`<button data-done="${x.id}">${x.done?'✓':'○'}</button>`:''}<button data-del="${x.id}" aria-label="Slet">✕</button></span></div>`).join(''):`<p class="empty">${empty}</p>`;
const card=(h,b)=>`<section><h2>${h}</h2>${b}</section>`;
const form=types=>`<form id="new"><input name="title" placeholder="Titel" required><select name="type">${types.map(t=>`<option value="${t}">${NAMES[t]}</option>`).join('')}</select><input name="date" type="date" value="${cur}" required><input name="start" type="time"><input name="min" type="number" min="0" placeholder="Minutter"><input name="note" placeholder="Note"><button>Tilføj</button></form>`;
const drop=k=>`<label class="drop" data-kind="${k}">Vælg eller træk filer hertil<input type="file" multiple data-kind="${k}"></label><small>Sidst importeret: ${S.imp[k]||'aldrig'}</small>`;
const views={
Oversigt(){const t=day(new Date),v=visible(),w=add(t,7);return `<p>${new Date().toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'})}</p>`+
 card('I dag',list(v.filter(x=>x.date===t),'Intet i dag. Importér dit skema under Skole.'))+
 card('Frister',list(v.filter(x=>['deadline','homework'].includes(x.type)&&!x.done),'Ingen åbne opgaver.'))+
 card('De næste 7 dage',list(v.filter(x=>x.date>t&&x.date<=w),'Ugen er tom.'))+
 card('Seneste aktivitet og hvile',list(sort(v.filter(x=>['activity','rest'].includes(x.type)&&x.date<=t)).slice(-5),'Intet registreret.'))+
 card('Tilføj',form(['homework','deadline','personal','activity','rest']))},
Skole(){return card('Import fra Lectio (ICS eller CSV)',drop('skole')+'<small>CSV-kolonner: titel;dato;start;slut;type. En ny import erstatter den forrige af samme filtype.</small>')+card('Skema og opgaver',list(S.items.filter(x=>['lesson','homework','deadline'].includes(x.type)),'Ingen skoledata endnu.'))+card('Tilføj',form(['homework','deadline','lesson']))},
Kalender(){const d=new Date(cur+'T12:00'),mon=add(cur,-(d.getDay()+6)%7),v=visible();let b;
 if(view==='Måned'){const f=cur.slice(0,8)+'01',s=add(f,-(new Date(f+'T12:00').getDay()+6)%7);b='<div class="month">'+[...Array(42)].map((_,i)=>{const k=add(s,i);return `<button data-day="${k}" class="${k.slice(0,7)!==cur.slice(0,7)?'dim':''}">${+k.slice(8)}<i>${v.filter(x=>x.date===k).map(x=>`<u class="${x.type}"></u>`).slice(0,4).join('')}</i></button>`}).join('')+'</div>'}
 else b=[...Array(view==='Uge'?7:1)].map((_,i)=>{const k=view==='Uge'?add(mon,i):cur;return card(k,list(v.filter(x=>x.date===k),'Fri'))}).join('');
 return `<nav class="seg">${['Dag','Uge','Måned'].map(n=>`<button data-view="${n}" aria-pressed="${n===view}">${n}</button>`).join('')}<input type="date" id="cur" value="${cur}"></nav>`+b},
Træning(){return (S.cfg.cleared?'':'<p class="note">Træningsplanlægning er slået fra, indtil en sundhedsperson har godkendt, at du må træne. Du kan stadig notere rolig aktivitet og hvile.</p>')+card('Import fra Garmin (GPX, TCX, CSV)',drop('garmin'))+card('Historik',list(S.items.filter(x=>x.type==='activity'||x.type==='rest'),'Ingen aktiviteter endnu.'))+card('Notér',form(['activity','rest']))},
Planlægger(){return card('Din næste uge',`<p><small>Gratis, regelbaseret forslag på din enhed. Intet gemmes, før du godkender.</small></p><button id="gen">Generér min uge</button>${draft.map((x,i)=>`<div class="row ${x.type}"><input type="checkbox" checked data-i="${i}"><div><b>${E(x.title)}</b><small>${E(x.why)}</small><input type="date" data-e="${i}" data-f="date" value="${x.date}"><input type="time" data-e="${i}" data-f="start" value="${x.start}"></div></div>`).join('')}${draft.length?'<button id="ok">Godkend valgte</button>':''}`)+card('Vil du spørge en AI?','<p><small>Kopiér ugens titler og tider (ingen noter eller puls) og sæt dem selv ind i en AI-chat.</small></p><button id="copy">Kopiér ugeoversigt</button>')},
Statistik(){const a=S.items.filter(x=>x.type==='activity'&&x.date<=day(new Date)),g={},w={};for(const x of a){g[x.title]=(g[x.title]||0)+(x.min||0);const k=add(x.date,-(new Date(x.date+'T12:00').getDay()+6)%7);w[k]=(w[k]||0)+(x.min||0)}
 const bars=o=>Object.entries(o).sort().slice(-8).map(([k,v])=>`<small>${E(k)}: ${v} min</small><meter max="${Math.max(...Object.values(o))||1}" value="${v}"></meter>`).join('')||'<p class="empty">Ingen data.</p>';
 const t=S.items.filter(x=>['homework','deadline'].includes(x.type));
 return card('Skoleopgaver',`${t.filter(x=>x.done).length} af ${t.length} færdige`)+card('Uger',bars(w))+card('Aktivitetstyper',bars(g))+card('Hvile og restitution',list(S.items.filter(x=>x.type==='rest'),'Ingen noter.'))},
Indstillinger(){const c=S.cfg;return card('Sundhed og grænser',`<label><input type="checkbox" id="clear" ${c.cleared?'checked':''}> En sundhedsperson har godkendt, at jeg må træne</label><label>Aktiviteter pr. uge (højst det aftalte)<input type="number" data-c="sessions" min="0" max="7" value="${c.sessions}"></label><label>Minutter pr. gang<input type="number" data-c="minutes" min="0" value="${c.minutes}"></label><small>Føler du dig syg, så slå godkendelsen fra og tal med en voksen eller læge.</small>`)+card('Privatliv','<p><small>Alt gemmes kun i denne browser. Intet sendes til en server af appen. Ingen adgangskoder.</small></p><button id="export">Eksportér data</button> <button id="wipe">Slet alle data</button>')}};
function render(){$('main').innerHTML=`<h1>${tab}</h1>`+views[tab]();$('#tabs').innerHTML=Object.keys(views).map(n=>`<button data-tab="${n}" aria-current="${n===tab}">${n}</button>`).join('')}
async function load(files,kind){for(const f of files){try{const ext=f.name.split('.').pop().toLowerCase();if(f.size>15e6)throw Error('Filen er for stor');
 const fn=kind==='skole'?{ics:parseICS,csv:parseSchoolCSV}[ext]:{gpx:parseTrack,tcx:parseTrack,csv:parseGarminCSV}[ext];if(!fn)throw Error('Filtypen understøttes ikke');
 const got=fn(await f.text());if(!got.length)throw Error('Ingen gyldige poster fundet');
 const src=kind+ext,old=S.items.filter(x=>x.src===src);if(kind==='skole')S.items=S.items.filter(x=>x.src!==src);
 const key=x=>[x.date,x.start,x.title].join('|'),seen=new Set(S.items.map(key));
 for(const x of got)if(!seen.has(key(x)))S.items.push({...x,id:crypto.randomUUID(),src,done:old.find(o=>key(o)===key(x))?.done});
 S.imp[kind]=new Date().toLocaleString('da-DK');save()}catch(e){alert(f.name+': '+e.message)}}render()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab)tab=d.tab;else if(d.view)view=d.view;else if(d.day){cur=d.day;view='Dag'}
 else if(d.del){if(!confirm('Slet posten?'))return;S.items=S.items.filter(x=>x.id!==d.del);save()}
 else if(d.done){const x=S.items.find(x=>x.id===d.done);x.done=!x.done;save()}
 else if(b.id==='gen')draft=plan(S.items,S.cfg,day(new Date));
 else if(b.id==='ok'){const keep=[...document.querySelectorAll('[data-i]:checked')].map(c=>draft[c.dataset.i]);for(const{why,...x}of keep){if(x.end&&x.min){const m=+x.start.slice(0,2)*60+ +x.start.slice(3)+x.min;x.end=String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}S.items.push({...x,id:crypto.randomUUID(),planned:true})}draft=[];save();tab='Kalender'}
 else if(b.id==='copy'){const t=day(new Date);navigator.clipboard.writeText('Foreslå en rolig, realistisk ugeplan uden at øge træning.\n'+sort(visible().filter(x=>x.date>=t&&x.date<=add(t,14))).map(x=>`${x.date} ${x.start||''} ${NAMES[x.type]}: ${x.title}`).join('\n'));return}
 else if(b.id==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='planner-data.json';a.click();return}
 else if(b.id==='wipe'){if(!confirm('Slet alt permanent?'))return;localStorage.removeItem(KEY);location.reload();return}
 else return;render()});
document.addEventListener('change',e=>{const t=e.target;
 if(t.type==='file')return load(t.files,t.dataset.kind);
 if(t.dataset.e){draft[t.dataset.e][t.dataset.f]=t.value;return}
 if(t.id==='cur'&&t.value)cur=t.value;else if(t.id==='clear'){S.cfg.cleared=t.checked;draft=[];save()}else if(t.dataset.c){S.cfg[t.dataset.c]=Math.max(0,+t.value);save()}else return;render()});
document.addEventListener('submit',e=>{e.preventDefault();const x=Object.fromEntries(new FormData(e.target));x.min=+x.min;S.items.push({...x,id:crypto.randomUUID()});save();render()});
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{e.preventDefault();const z=e.target.closest('.drop');if(z)load(e.dataTransfer.files,z.dataset.kind)});
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
