const P=n=>String(n).padStart(2,'0');
const day=d=>`${d.getFullYear()}-${P(d.getMonth()+1)}-${P(d.getDate())}`;
const hm=d=>`${P(d.getHours())}:${P(d.getMinutes())}`;
function icsDate(v){const m=v.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?/);if(!m)return null;
 const a=[+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)];const d=m[7]?new Date(Date.UTC(...a)):new Date(...a);
 return{date:day(d),start:m[4]?hm(d):''}}
function parseICS(t){return t.replace(/\r?\n[ \t]/g,'').split('BEGIN:VEVENT').slice(1).map(b=>{
 const g=k=>(b.match(new RegExp('^'+k+'(?:;[^:\\n]*)?:(.*)$','m'))||[])[1]?.trim()||'';
 const s=icsDate(g('DTSTART'));if(!s||g('STATUS')==='CANCELLED')return null;const e=icsDate(g('DTEND'));
 const title=g('SUMMARY').replace(/\\([,;])/g,'$1')||'Uden titel';
 return{...s,end:e?.start||'',title,type:/aflever|opgave|deadline/i.test(title)?'deadline':/lektie/i.test(title)?'homework':'lesson'}}).filter(Boolean)}
function rows(t){const d=t.split('\n')[0].includes(';')?';':',';let r=[[]],c='',q=false;t=t.replace(/^\uFEFF/,'').replace(/\r/g,'');
 for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'&&t[i+1]=='"'){c+='"';i++}else if(x=='"')q=false;else c+=x}
  else if(x=='"')q=true;else if(x==d){r.at(-1).push(c);c=''}else if(x=='\n'){r.at(-1).push(c);c='';r.push([])}else c+=x}
 r.at(-1).push(c);const h=r.shift().map(s=>s.trim().toLowerCase());
 return r.filter(a=>a.some(Boolean)).map(a=>Object.fromEntries(h.map((k,i)=>[k,(a[i]||'').trim()])))}
const pick=(o,...k)=>k.map(x=>o[x]).find(Boolean)||'';
function isoDate(s){let m=s.match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return m[0];m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);return m?`${m[3]}-${P(m[2])}-${P(m[1])}`:''}
const num=s=>{s=String(s).replace(/\s/g,'');if(s.includes(',')&&s.includes('.'))s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');return parseFloat(s.replace(',','.'))||0};
function parseSchoolCSV(t){return rows(t).map(o=>({title:pick(o,'titel','title'),date:isoDate(pick(o,'dato','date')),start:pick(o,'start'),end:pick(o,'slut','end'),
 type:{lektie:'homework',aflevering:'deadline'}[pick(o,'type').toLowerCase()]||'lesson'})).filter(x=>x.title&&x.date)}
function parseGarminCSV(t){return rows(t).map(o=>{const raw=pick(o,'dato','date'),p=pick(o,'tid','time','varighed').split(':').map(num);
 return{type:'activity',title:pick(o,'aktivitetstype','activity type')||'Aktivitet',date:isoDate(raw),start:raw.split(' ')[1]?.slice(0,5)||'',
 min:Math.round(p.reduce((a,v)=>a*60+v,0)/60),km:num(pick(o,'distance')),hr:num(pick(o,'gennemsnitlig puls','gns. puls','avg hr'))}}).filter(x=>x.date)}
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):0;
const all=(t,re)=>[...t.matchAll(re)].map(m=>+m[1]);
function parseTrack(t){const tcx=t.includes('<TrainingCenterDatabase');
 const times=[...t.matchAll(/<(?:time|Time)>([^<]+)</g)].map(m=>new Date(m[1]));if(!times.length)return[];
 let sec=(times.at(-1)-times[0])/1000,km=0;
 if(tcx){const laps=t.match(/<Lap [\s\S]*?<\/Lap>/g)||[];sec=0;for(const l of laps){const h=l.split('<Track>')[0];sec+=+(h.match(/<TotalTimeSeconds>([\d.]+)/)?.[1]||0);km+=(h.match(/<DistanceMeters>([\d.]+)/)?.[1]||0)/1000}}
 else{const pts=[...t.matchAll(/<trkpt[^>]*>/g)].map(m=>[m[0].match(/lat="([^"]+)/)[1],m[0].match(/lon="([^"]+)/)[1]].map(v=>v*Math.PI/180));
  for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]];km+=12742*Math.asin(Math.sqrt(Math.sin((b[0]-a[0])/2)**2+Math.cos(a[0])*Math.cos(b[0])*Math.sin((b[1]-a[1])/2)**2))}}
 const hr=tcx?all(t,/<HeartRateBpm[^>]*>\s*<Value>(\d+)/g):all(t,/<(?:\w+:)?hr>(\d+)</g);
 return[{type:'activity',title:t.match(/<Activity Sport="([^"]+)/)?.[1]||t.match(/<type>([^<]+)/)?.[1]||'Aktivitet',date:day(times[0]),start:hm(times[0]),min:Math.round(sec/60),km:Math.round(km*100)/100,hr:avg(hr)}]}
const mins=s=>s?+s.slice(0,2)*60+ +s.slice(3,5):0;
const add=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return day(x)};
function plan(items,cfg,today){const mon=add(today,7-(new Date(today+'T12:00').getDay()+6)%7);
 const days=[...Array(7)].map((_,i)=>add(mon,i));const out=[];
 const on=d=>[...items,...out].filter(x=>x.date===d);
 const load=d=>on(d).reduce((s,x)=>s+(x.start&&x.end?Math.max(0,mins(x.end)-mins(x.start)):x.min||45),0);
 const slot=(d,len)=>['16:00','17:30','19:00'].find(s=>on(d).every(x=>!x.start||mins(s)+len<=mins(x.start)||mins(s)>=(x.end?mins(x.end):mins(x.start)+(x.min||60))));
 const put=(cands,type,title,len,why)=>{for(const d of [...cands].sort((a,b)=>load(a)-load(b))){const s=slot(d,len);if(s){const e=mins(s)+len;out.push({type,title,date:d,start:s,end:P(e/60|0)+':'+P(e%60),min:len,why:why(d)});return}}};
 for(const x of items.filter(x=>!x.done&&['deadline','homework'].includes(x.type)&&x.date>=mon&&x.date<=add(mon,9))){
  const before=days.filter(d=>d<x.date);put(before.length?before:[days[0]],'personal','Arbejd på: '+x.title,45,()=>`Frist ${x.date}. Lagt på en af de letteste dage inden.`)}
 const rest=[...days].sort((a,b)=>load(b)-load(a))[0];out.push({type:'rest',title:'Hviledag',date:rest,start:'',why:'Ugens travleste dag holdes fri til restitution.'});
 if(cfg.cleared){const used=new Set([rest]);for(let i=0;i<cfg.sessions;i++){const n=out.length;put(days.filter(d=>!used.has(d)&&!on(d).some(x=>x.type==='activity'||x.type==='rest')),'activity','Rolig aktivitet',cfg.minutes,()=>'Inden for dine egne grænser, på en dag med god plads.');if(out.length>n)used.add(out.at(-1).date)}}
 return out.sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))}
if(typeof module!='undefined')module.exports={parseICS,parseSchoolCSV,parseGarminCSV,parseTrack,plan};
