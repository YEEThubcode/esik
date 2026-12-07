'use strict';
/* EŞİK — kişisel sağlık RPG'si. Veri: Claude artifact veri tabanı (data/users/<id>/...). */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayKey=(t=Date.now())=>ymd(new Date(t-5*3600e3));
const parseK=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c,12)};
const addDays=(k,n)=>{const d=parseK(k);d.setDate(d.getDate()+n);return ymd(d)};
const diffDays=(a,b)=>Math.round((parseK(b)-parseK(a))/864e5);
const hm=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const toMin=s=>{if(!s)return null;const[h,m]=s.split(':').map(Number);let v=h*60+m;if(h<12)v+=1440;return v};
const trDate=k=>{const d=parseK(k);return pad(d.getDate())+'.'+pad(d.getMonth()+1)};
const DOW=['PAZ','PZT','SAL','ÇAR','PER','CUM','CMT'];
const KOR='#FF4A1C',INK='#F2F0EA',MUT='#8A909A',DIM='#555B65',LN='#2A2E35',COLD='#7FB2C2';
const APP_URL='https://yeethubcode.github.io/esik/';
const VERSION='2.0.4';
const fmt=n=>(Math.round(n*10)/10).toString().replace('.',',');

/* ---------- sabitler ---------- */
const STATS=[['kudret','KUDRET'],['nizam','NİZAM'],['sukun','SÜKÛN'],['akis','AKIŞ'],['muhafaza','MUHAFAZA'],['irade','İRADE']];
const RANKS=[['Kıvılcım',1],['Uyanan',5],['Köz',10],['Demir Ocak',16],['Altın Pota',23],['Yüksek Fırın',31],['Güneş Çekirdeği',41]];
const EVRE=['Kül Beden','Uyanan','Dövülmüş','Demir','Alev Beden'];
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'];
const STAGES=[['02:30','09:30'],['02:00','09:15'],['01:30','09:00'],['01:00','08:45'],['00:30','08:30']];
const SPLITS={itis:['İtiş',['chest','delt_f','triceps']],cekis:['Çekiş',['lats','traps','delt_b','biceps','forearm','lowerback']],omuzbacak:['Omuz–Bacak',['delt_f','delt_b','quads','hamstrings','glutes','calves','shins']],karin:['Karın',['abs','obliques']]};
const TRIG=[['kahve','Kahve'],['dukkan','Dükkân molası'],['yemek','Yemek sonrası'],['render','Render'],['stres','Stres'],['sikilma','Sıkılma'],['diger','Diğer']];
const TRIGC={kahve:KOR,dukkan:INK,yemek:MUT,render:COLD,stres:'#B0533A',sikilma:'#6E7480',diger:'#3A3F48'};
const GROUPS=[['sebze','Sebze'],['meyve','Meyve'],['baklagil','Baklagil'],['tam_tahil','Tam tahıl'],['balik','Balık'],['tavuk','Tavuk'],['kirmizi_et','Kırmızı et'],['yumurta','Yumurta'],['sut_urunu','Yoğurt / ayran'],['zeytinyagi','Zeytinyağı'],['kuruyemis','Kuruyemiş'],['rafine_tahil','Beyaz ekmek / pilav'],['hamur_isi','Hamur işi'],['kizartma','Kızartma'],['islenmis_et','Sucuk / salam'],['tatli','Tatlı'],['sekerli_icecek','Şekerli içecek'],['sekersiz_icecek','Şekersiz içecek']];
const GN=Object.fromEntries(GROUPS);
const ROT=[
 ['M02','İlk Ateşi Geciktir','İlk dal, kahveden 20 dk sonra','irade','kahve'],
 ['M03','İlk Direniş','Bir sigara isteğini 10 dk ertele','irade',''],
 ['M04','Uzayan Boşluk','İki dal arasını 30 dk uzat','irade',''],
 ['M05','Ritüeli Kır','Kahveyi başka bir yerde iç','irade','kahve'],
 ['M06','Dumansız Mola','Dükkân molasını sigarasız geçir','irade','dukkan'],
 ['M07','Dumansız Bölge','Bir mekânı gün boyu sigarasız tut','irade',''],
 ['M08','Dumanın Kaynağı','Bugünkü her dalın tetikleyicisini işaretle','irade',''],
 ['M09','Render Dumansız','Render beklerken sigara yok','irade','render'],
 ['N02','Akdeniz Tabağı','Yarısı sebze olan bir öğün','nizam',''],
 ['N07','Dükkân Kumanyası','Dükkâna meyve ya da kuruyemiş götür','nizam',''],
 ['N08','Akıllı Sipariş','Dışarıdan söylerken ızgara ya da sebze seç','nizam',''],
 ['N10','Sessiz Sofra','Bir öğünü ekransız ye','nizam',''],
 ['N11','Gece Sofrası','Yatmadan 2 saat önce yemeği bitir','sukun',''],
 ['I06','Sessiz Nefes','2 dakika yavaş nefes','irade',''],
 ['I08','Akşamüstü Düşüşü','16:00 düşüşünde su + 5 dk yürüyüş','akis',''],
 ['M14','Saf Yol','Bugün bir bardak fazladan su','muhafaza',''],
 ['M15','Etiketi Oku','Bir ürünün şeker miktarına bak','nizam',''],
 ['K17','Aktif Toparlanma','Dinlenme gününde 15 dk hafif hareket','kudret',''],
 ['I02','Kıvılcımı Koru','Zor günde 2 dakikalık en küçük adım','irade','']];
const ROTM=Object.fromEntries(ROT.map(r=>[r[0],r]));
const SEFER=[['Yolcu','15–20 dk rahat yürüyüş'],['İz Sürücü','25–30 dk yürüyüş'],['Hızlanan','20–30 dk tempolu yürüyüş'],['İlk Koşucu','30 sn koşu + 2 dk yürüyüş ×6'],['Rüzgâr Çırağı','1 dk koşu + 2 dk yürüyüş ×6'],['Yol Muhafızı','2 dk koşu + 2 dk yürüyüş ×5'],['Rüzgâr Fatihi','5–10 dk kesintisiz koşu'],['Dayanıklılık Ustası','15–20 dk kesintisiz koşu']];

/* ---------- durum ---------- */
let CFG={repo:'YEEThubcode/esik-veri'},SHA={},DIRTY={},SYNC='';
let P=null;             // profil
const D={};             // gün belgeleri
let L={satirlar:[],notlar:[],randevu:null}; // tahlil
const PH={};            // foto önbelleği
let C=null;             // hesap sonucu
let prevRank=null,prevLevel=null;
const today=()=>dayKey();
const day=k=>D[k]||(D[k]={tip:'gun',k,gorev:{},dal:[],ogun:[],su:0,icecek:0,rot:[]});

/* ---------- kayıt: telefonda IndexedDB + özel GitHub deposuna yedek ---------- */
const IDB=(()=>{let dp=null;const open=()=>dp||(dp=new Promise((ok,no)=>{const r=indexedDB.open('esik',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
 const run=async(mode,fn)=>{const d=await open();return new Promise((ok,no)=>{const t=d.transaction('docs',mode),q=fn(t.objectStore('docs'));t.oncomplete=()=>ok(q?q.result:undefined);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})};
 return{get:id=>run('readonly',st=>st.get(id)),set:(id,v)=>run('readwrite',st=>st.put(v,id)),del:id=>run('readwrite',st=>st.delete(id)),
  all:async()=>{const d=await open();return new Promise((ok,no)=>{const out={},c=d.transaction('docs','readonly').objectStore('docs').openCursor();c.onsuccess=()=>{const cur=c.result;if(cur){out[cur.key]=cur.value;cur.continue()}else ok(out)};c.onerror=()=>no(c.error)})}}})();
const b64=str=>{const b=new TextEncoder().encode(str);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(x)};
const unb64=str=>new TextDecoder().decode(Uint8Array.from(atob(str.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const GH=(path,opt={})=>fetch('https://api.github.com/repos/'+CFG.repo+'/contents/'+path,{...opt,cache:'no-store',headers:{'Authorization':'Bearer '+CFG.gh,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}});
function setSync(t){SYNC=t;const e=$('#syncst');if(e)e.textContent=syncText()}
const syncText=()=>!CFG.gh?'Bağlı değil · veri sadece bu telefonda':SYNC==='ok'?'Eşitlendi':SYNC||'Bekliyor';
async function pushFile(path,data,key=path){if(!CFG.gh)return false;const body=JSON.stringify(data);
 for(let a=0;a<3;a++){const r=await GH(path,{method:'PUT',body:JSON.stringify({message:'eşik: '+key,content:b64(body),...(SHA[key]?{sha:SHA[key]}:{})})});
  if(r.ok){SHA[key]=(await r.json()).content.sha;IDB.set('meta:sha',SHA);setSync('ok');return true}
  if(r.status===409||r.status===422){const g=await GH(path);if(g.ok)SHA[key]=(await g.json()).sha;else delete SHA[key];continue}
  if(r.status===401||r.status===403||r.status===404){setSync(r.status===404?'Depo bulunamadı ('+CFG.repo+')':'Anahtar geçersiz ya da yetkisiz');return false}
  setSync('Eşitleme hatası '+r.status);return false}return false}
async function pull(){if(!CFG.gh)return false;let r;try{r=await GH('veri')}catch(e){setSync('Çevrimdışı');return false}
 if(r.status===404){setSync('ok');return false}if(!r.ok){setSync(r.status===401?'Anahtar geçersiz':'Eşitleme hatası '+r.status);return false}
 let changed=false;for(const f of await r.json()){if(!f.name.endsWith('.json'))continue;const id=f.name.slice(0,-5);if(SHA[id]===f.sha||DIRTY[id])continue;
  try{const g=await GH(f.path);if(!g.ok)continue;const v=JSON.parse(unb64((await g.json()).content));SHA[id]=f.sha;await IDB.set(id,v);applyDoc(id,v);changed=true}catch(e){}}
 IDB.set('meta:sha',SHA);setSync('ok');return changed}
function applyDoc(id,v){if(!v)return;if(id==='profil')P=v;else if(id==='tahlil')L=Object.assign({satirlar:[],notlar:[],randevu:null},v);else if(id.startsWith('g-')&&v.k)D[v.k]=Object.assign({gorev:{},dal:[],ogun:[],rot:[],su:0,icecek:0},v)}
async function flush(){for(const id of Object.keys(DIRTY)){const v=await IDB.get(id);if(!v){delete DIRTY[id];continue}if(await pushFile('veri/'+id+'.json',v,id))delete DIRTY[id];else break}IDB.set('meta:dirty',DIRTY)}
const qs={},timers={};
function save(id,data,delay=600){clearTimeout(timers[id]);timers[id]=setTimeout(async()=>{const body=JSON.parse(JSON.stringify(data));try{await IDB.set(id,body)}catch(e){note('Telefona kaydedilemedi: '+(e&&e.message||e));return}
 if(id.startsWith('f-')||!CFG.gh)return;DIRTY[id]=1;IDB.set('meta:dirty',DIRTY);
 qs[id]=(qs[id]||Promise.resolve()).then(()=>pushFile('veri/'+id+'.json',body,id)).then(ok=>{if(ok){delete DIRTY[id];IDB.set('meta:dirty',DIRTY)}}).catch(()=>setSync('Çevrimdışı · sonra gönderilecek'))},delay)}
const saveDay=k=>save('g-'+k,D[k]);
const saveP=()=>save('profil',P,200);
const saveL=()=>save('tahlil',L,200);
function note(t){$('#note').innerHTML=t?`<div class="offl">${esc(t)}</div>`:''}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}

/* ---------- ses ---------- */
// iPhone'un sessiz düğmesi açıkken de ses çıksın: ses oturumunu "oynatma" türüne al (iOS 17+).
// Daha eski iOS'ta sessiz bir medya parçası çalarak aynı oturuma geçilir.
let ac,sessizMedya;
function sesOturumu(){try{if(navigator.audioSession){if(navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';return}}catch(e){}
 try{if(!sessizMedya){sessizMedya=new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA');sessizMedya.loop=true;sessizMedya.setAttribute('playsinline','')}
  if(sessizMedya.paused)sessizMedya.play().catch(()=>{})}catch(e){}}
const A=()=>{sesOturumu();return ac||(ac=new (window.AudioContext||window.webkitAudioContext)())};
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{sesOturumu();try{if(ac&&ac.state!=='running')ac.resume()}catch(e){}},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{sessizMedya&&sessizMedya.pause()}catch(e){}}else sesOturumu()});
function tone(f,t0,dur,{type='sine',vol=.2,to=null}={}){const c=A(),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,c.currentTime+t0);if(to)o.frequency.exponentialRampToValueAtTime(to,c.currentTime+t0+dur);g.gain.setValueAtTime(0,c.currentTime+t0);g.gain.linearRampToValueAtTime(vol,c.currentTime+t0+.01);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t0+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+dur+.05)}
function noise(t0,dur,vol=.15,hp=2000){const c=A(),n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=c.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+t0)}
const SFX={xp(){tone(1318.5,0,.18,{vol:.16});tone(1975.5,.08,.25,{vol:.12})},muhur(){tone(196,0,.35,{type:'triangle',vol:.28});tone(784,0,.5,{vol:.08});noise(0,.08,.12,3000)},rutbe(){[261.6,329.6,392,523.3].forEach((f,i)=>tone(f,i*.12,1.6-i*.1,{type:'triangle',vol:.14}));noise(.55,.25,.22,1500);[1046.5,1568,2093].forEach((f,i)=>tone(f,.7+i*.09,1.4,{vol:.06}))},golge(){tone(140,0,.38,{vol:.3,to:90})},tik(){noise(0,.04,.35,1200);tone(900,0,.05,{type:'square',vol:.03})}};
function play(k){if(P&&P.ses&&P.ses.efekt===false)return;try{if(A().state==='suspended')A().resume();SFX[k]()}catch(e){}}
function say(t){return new Promise(ok=>{try{sesOturumu();if(!window.speechSynthesis)return ok();const u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';u.rate=.95;u.pitch=.9;const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith('tr'));if(v)u.voice=v;u.onend=ok;u.onerror=ok;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){ok()}})}
async function speak(t){if(!P||!P.ses||!P.ses.mihenk)return;await say(t)}

/* ---------- puanlar ---------- */
function scoreMeal(items){const g=new Set(items.map(i=>i.grup));let s=5;const br=[['Başlangıç',5]];const add=(c,v,l)=>{if(c){s+=v;br.push([l,v])}};
 add(g.has('sebze')||g.has('meyve'),1.5,'Sebze ya da meyve');add(g.has('baklagil')||g.has('tam_tahil'),1,'Baklagil ya da tam tahıl');add(g.has('balik'),1,'Balık');
 add(g.has('zeytinyagi')||g.has('kuruyemis'),1,'Zeytinyağı ya da kuruyemiş');add(g.has('yumurta')||g.has('tavuk')||g.has('sut_urunu'),.5,'Az işlenmiş protein');
 add(g.has('sekerli_icecek'),-1.5,'Şekerli içecek');add(g.has('islenmis_et'),-1.5,'İşlenmiş et');add(g.has('kizartma'),-1,'Kızartma');add(g.has('tatli'),-1,'İlave şeker');
 const main=[...g].filter(x=>!['sekerli_icecek','sekersiz_icecek','diger'].includes(x));add(main.length>0&&main.every(x=>x==='rafine_tahil'||x==='hamur_isi'),-1,'Sadece rafine karbonhidrat');
 s=Math.max(0,Math.min(10,Math.round(s*10)/10));return{puan:s,xp:s>=9?25:s>=7?15:s>=5?5:s>=3?0:-5,br}}
function sleepXP(u,stage){if(!u||!u.yatis||!u.kalkis)return null;const bed=toMin(u.yatis);let wake=Number(u.kalkis.split(':')[0])*60+Number(u.kalkis.split(':')[1]);wake+=wake<bed-1440?2880:1440;if(wake<=bed)wake+=1440;
 const dur=Math.min(16*60,wake-bed),late=bed-toMin(STAGES[stage][0]);const sd=dur>=420?18:Math.max(0,18-4*Math.ceil((420-dur)/30));const st=late<=15?12:Math.max(0,12-3*Math.ceil((late-15)/15));return{dur,sd,st,xp:sd+st,late}}
const need=L=>Math.min(1200,200+100*(L-1));
const lvStart=L=>{let s=0;for(let i=1;i<L;i++)s+=need(i);return s};
const levelFor=x=>{let L=1;while(x>=lvStart(L+1))L++;return L};
const rankFor=L=>{let r=0;RANKS.forEach((x,i)=>{if(L>=x[1])r=i});return r};

/* ---------- motor ---------- */
function compute(){
 const T=today(),start=P.baslangic||T,n=Math.max(1,diffDays(start,T)+1);
 const out={days:[],stats:Object.fromEntries(STATS.map(s=>[s[0],0])),statWeek:Object.fromEntries(STATS.map(s=>[s[0],0]))};
 // sigara başlangıç ortalaması (ilk 7 gün)
 let bs=0,bc=0;for(let i=0;i<7&&i<n;i++){const d=D[addDays(start,i)];if(d&&(d.muhur||d.dal.length)){bs+=d.dal.length;bc++}}
 const baseline=bc>=3?bs/bc:(P.dalTahmin||17);out.baseline=baseline;out.baselineFixed=n>7;
 let total=0,level=1,stage=P.asamaBaslangic||0,streak=0,evre=0,target=Math.round(baseline*7*.9),seferStage=0,seferCount=0,bossRun=0,prevApplied=0;
 const weeks=[],trainDays=[];
 for(let i=0;i<n;i++){const k=addDays(start,i),d=D[k]||{gorev:{},dal:[],ogun:[],rot:[]},g=[],l=[];const G=(x,s,src)=>{if(x)g.push([x,s,src])},Lo=(x,src)=>{if(x>0)l.push([x,src])};
  const go=d.gorev||{};
  if(go.safak)G(15,'sukun','Şafak Ritüeli');
  G(Math.min(25,Math.floor((d.su||0)/500)*5),'muhafaza','Pınar');
  if(d.antr&&d.antr.split){G(30,'kudret','Demir Ritüeli');trainDays.push(i)}
  if(d.antr&&d.antr.kardiyo)G(20,'kudret','İkinci Nefes');
  if(d.devriye)G({10:20,20:25,30:30}[d.devriye]||20,'akis','Devriye');
  if(go.mola)G(10,'akis','Mola Ritüeli');
  if((d.adim||0)>=(P.adimHedef||6000))G(25,'akis','Adım hedefi');
  (d.rot||[]).forEach(id=>{const r=ROTM[id];if(r)G(15,r[3],r[1])});
  const kap=['kafein','kurgu','zihin','ekran'].filter(x=>go['k_'+x]).length;if(kap)G(kap*3+(kap===4?10:0),'sukun','Kapanış Ritüeli');
  const sx=sleepXP(d.uyku,stage);if(sx){G(sx.xp,'sukun','Uyku');if(sx.late<=15){streak++;if(streak>=5&&stage<4){stage++;streak=0}}else streak=0}
  (d.ogun||[]).forEach(m=>{if(m.xp>=0)G(m.xp,'nizam','Öğün');else Lo(-m.xp,'Cüruf');G(3,'nizam','Öğün kaydı')});
  if((d.ogun||[]).length>=3)G(10,'nizam','Üç öğün kaydı');
  if(d.icecek)Lo(5*d.icecek,'Tatlı Yankı');
  const cnt=(d.dal||[]).length,past=k<T;const eff=i>=7&&past&&!d.muhur&&!cnt?Math.round(baseline):cnt;
  Lo(Math.min(16,2*eff),'Kül Dumanı');
  if(d.muhur){G(5,'irade','Sigara kaydı');G(5,'irade','Gün Mührü');if(cnt===0)G(30,'irade','Sigarasız gün')}
  if(d.arinma&&prevApplied>0)G(Math.round(prevApplied/2),'irade','Arınma');
  if(d.esikBonus)G(50,'irade','Eşikten Geçiş');
  if(d.hzList&&d.hzList.length)G(15*d.hzList.length,'muhafaza','Mihenk hazırlığı');
  if(d.sefer){G(20,'kudret','Dayanıklılık Seferi');seferCount++;if(seferCount>=3&&seferStage<7){seferStage++;seferCount=0;G(40,'kudret','Sefer aşaması')}}
  (L.satirlar||[]).filter(r=>r.girildi===k).forEach(r=>{G(50,'muhafaza','Tahlil');if(r.bonus)G(r.bonus,'muhafaza',r.bonus>=200?'Referans aralığı':'Arınma Dalgası')});
  (L.notlar||[]).filter(x=>x.t===k).forEach(()=>G(50,'muhafaza','Hekim notu'));
  // haftalık: Demir Üçlü (pazartesi başlangıçlı)
  const dow=(parseK(k).getDay()+6)%7;const wk0=addDays(k,-dow);if(d.antr&&d.antr.split){const c=trainDays.filter(j=>addDays(start,j)>=wk0).length;if(c===3)G(40,'kudret','Demir Üçlü')}
  // haftalık sigara hedefi ve alkolsüz hafta (7 günlük bloklar, gözlemden sonra)
  if(i>=13&&(i-6)%7===0){const w=(i-6)/7;let s=0,alk=true,seal=0;for(let j=i-6;j<=i;j++){const dd=D[addDays(start,j)];const c2=dd?(dd.dal||[]).length:0;s+=j>=7&&!(dd&&(dd.muhur||c2))?Math.round(baseline):c2;if(dd&&dd.muhur){seal++;if(dd.muhur.alkol===false)alk=false}}
   const ok=s<=target;weeks.push({w,start:addDays(start,i-6),end:k,count:s,target,ok});if(ok){G(25,'irade','Haftalık duman hedefi');target=Math.round(target*.9);bossRun++}else bossRun=0;if(alk&&seal>=5)G(20,'muhafaza','Saf Mühür')}
  // beden evresi
  const s28=trainDays.filter(j=>j>i-28).length,s84=trainDays.filter(j=>j>i-84).length;const ev=s84>=36?4:s28>=12?3:s28>=9?2:s28>=4?1:0;if(ev>evre)evre=ev;
  // toplam
  const gain=g.reduce((a,x)=>a+x[0],0),lossRaw=l.reduce((a,x)=>a+x[0],0),loss=Math.min(30,lossRaw),applied=i<7?0:loss;
  total+=gain;level=Math.max(level,levelFor(total));total=Math.max(lvStart(level),total-applied);
  g.forEach(x=>{out.stats[x[1]]+=x[0];if(i>n-8)out.statWeek[x[1]]+=x[0]});
  out.days.push({k,i,g,l,gain,lossRaw,loss,applied,net:gain-applied,sealed:!!d.muhur,cnt,eff});prevApplied=applied}
 const last=out.days[out.days.length-1];
 Object.assign(out,{total,level,need:need(level),inLevel:total-lvStart(level),rank:rankFor(level),stage,streak,evre,weeks,target,seferStage,seferCount,bossRun,trainDays,start,n,today:last,esik:n<=7});
 const lastTrain=trainDays.length?trainDays[trainDays.length-1]:null;out.idle=lastTrain===null?n-1:n-1-lastTrain;
 out.s28=trainDays.filter(j=>j>n-1-28).length;out.evreNext=[4,9,12,36][out.evre]||null;
 out.momentum=out.days.slice(-14).map(x=>x.net>0&&x.sealed?1:x.net>0?.5:0);
 return out}
function recompute(){const pr=C?C.rank:null,pl=C?C.level:null;C=compute();pushAyar();if(pl!==null){if(C.rank>pr){rankUp(pr,C.rank)}else if(C.level>pl){play('rutbe');toast('Seviye '+C.level+' · '+RANKS[C.rank][0])}}}

/* ---------- yardımcı çizimler ---------- */
function therm(){const on=C?Math.round(C.momentum.reduce((a,b)=>a+b,0)):0;$('#therm').innerHTML=Array.from({length:14},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}
function seg(nn,on,half=0){return`<div class="seg">${Array.from({length:nn},(_,i)=>`<i class="${i<on?'on':i<on+half?'h':''}"></i>`).join('')}</div>`}
function stamp(big,sub,rot=-12,id='s'+Math.random().toString(36).slice(2,7)){return`<g transform="rotate(${rot} 100 100)" filter="url(#ink)" fill="none" stroke="#E23A1C"><circle cx="100" cy="100" r="88" stroke-width="5"/><circle cx="100" cy="100" r="74" stroke-width="2"/><path id="${id}" d="M100 100 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" stroke="none"/><text fill="#E23A1C" stroke="none" font-family="Archivo,Arial Narrow,sans-serif" font-stretch="70%" font-weight="800" font-size="17" letter-spacing="4"><textPath href="#${id}">${esc(sub)}</textPath></text><text x="100" y="${big.length>3?114:120}" text-anchor="middle" fill="#E23A1C" stroke="none" font-family="Archivo,Arial Narrow,sans-serif" font-stretch="64%" font-weight="900" font-size="${big.length>3?40:58}">${esc(big)}</text></g>`}
function ruler(val,max,notches){const W=Math.min(444,(document.querySelector('.app')?.clientWidth||390)-36),x=v=>8+Math.max(0,Math.min(max,v))/max*(W-16);let s='';
 for(let i=0;i<=40;i++){const v=max*i/40,maj=i%10===0;s+=`<line x1="${x(v)}" x2="${x(v)}" y1="${maj?28:31}" y2="34" stroke="${maj?MUT:DIM}"/>`;if(maj)s+=`<text x="${x(v)}" y="45" fill="${DIM}" font-family="JetBrains Mono,monospace" font-size="9.5" text-anchor="middle">${Math.round(v)}</text>`}
 s+=`<line x1="${x(0)}" x2="${x(max)}" y1="22" y2="22" stroke="${LN}" stroke-width="5"/><line x1="${x(0)}" x2="${x(val)}" y1="22" y2="22" stroke="${KOR}" stroke-width="5"/>`;
 notches.forEach(nn=>{const cx=x(nn.at);s+=`<path d="M${cx-5} 18.5 L${cx} 27 L${cx+5} 18.5Z" fill="${nn.closed?'none':'#0C0D10'}" stroke="${nn.closed?KOR:'#0C0D10'}" ${nn.closed?'stroke-dasharray="2 2"':''}/><text x="${cx}" y="11" fill="${nn.closed?MUT:KOR}" font-family="JetBrains Mono,monospace" font-size="9.5" text-anchor="middle">${esc(nn.l)}</text>`});
 s+=`<rect x="${x(val)-1}" y="14" width="2" height="16" fill="${INK}"/>`;return`<svg width="${W}" height="48" style="display:block;margin-top:8px">${s}</svg>`}
const ICON=['<path d="M3 15h14M6 15a4 4 0 0 1 8 0M10 5v2M4.6 8.2l1.4 1.2M15.4 8.2 14 9.4"/>','<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/>','<circle cx="10" cy="3.6" r="1.8"/><path d="M10 6.5v6M5.5 8.6 10 7.6l4.5 1M7.8 18l2.2-5.5 2.2 5.5"/>','<path d="M5 17c2-2.5-.5-4.5 1.5-7S6 5 8 3M10.5 17c2-2.5-.5-4.5 1.5-7s-.5-5 1.5-7"/>','<path d="M10 2.2 16.8 6v8L10 17.8 3.2 14V6z"/><circle cx="10" cy="10" r="2.4"/>'];
const TABS=[['bugun','Bugün'],['nizam','Nizam'],['beden','Beden'],['duman','Duman'],['oz','Öz']];
const PARENT={mihenk:'oz',uyku:'bugun',muhur:'bugun',hafta:'oz',sefer:'oz',ayarlar:'oz'};
function tabs(r){const on=PARENT[r]||r;$('#tab').innerHTML=TABS.map((t,i)=>`<button data-go="${t[0]}" class="${t[0]===on?'on':''}"><svg viewBox="0 0 20 20">${ICON[i]}</svg>${t[1]}</button>`).join('')}
const hd=(name,code,back)=>`<div class="hd">${back?`<button class="back" data-go="${back}">‹ GERİ</button>`:`<span class="wm">${esc(name)}</span>`}<span class="code">${code}</span></div>${back?`<div class="wm" style="margin-top:10px">${esc(name)}</div>`:''}`;

/* ---------- Mihenk satırları ---------- */
function recency(){const rec={};const T=today();for(let i=0;i<60;i++){const k=addDays(T,-i),d=D[k];if(d&&d.antr&&d.antr.split){(d.antr.parts||SPLITS[d.antr.split]?.[1]||[]).forEach(m=>{if(rec[m]===undefined)rec[m]=i})}}return rec}
function nextSplit(){const rec=recency();let best='itis',bd=-1;['itis','cekis','omuzbacak'].forEach(s=>{const v=Math.min(...SPLITS[s][1].map(m=>rec[m]??99));if(v>bd){bd=v;best=s}});return[best,bd]}
function mihenkLine(){const t=C.today,d=day(today());
 if(C.esik)return`Eşik Haftası · gün ${C.n}/7. Sadece izliyoruz; Gölgeler bu hafta bir şey almaz.`;
 if(t.loss>=30)return'Bugünün bedeli ödendi. Yarın arınma açık.';
 if(C.idle>=10)return`${C.idle} gündür antrenman yok. Aura söndü; ilk antrenmanda geri gelir.`;
 const[s,dd]=nextSplit();if(!(d.antr&&d.antr.split))return dd>=99?`Bugün ilk Demir Ritüeli için iyi bir gün: ${SPLITS[s][0]}.`:`${SPLITS[s][0]} bölgeleri ${dd} gündür dinlenmede. Sıradaki ritüel: ${SPLITS[s][0]}.`;
 return'Ritüel işlendi. İlerleyiş sürüyor.'}

/* ---------- rotasyon ---------- */
function topTrig(){const c={};Object.values(D).forEach(d=>(d.dal||[]).forEach(x=>{if(x.t)c[x.t]=(c[x.t]||0)+1}));return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||'kahve'}
function rotFor(k,prot){const h=[...k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);if(prot==='koz')return['I02'];const tt=topTrig();
 const smoke=ROT.filter(r=>r[3]==='irade'&&r[0].startsWith('M')),other=ROT.filter(r=>!r[0].startsWith('M')&&r[0]!=='I02'&&r[0]!=='K17');
 const pref=smoke.filter(r=>r[4]===tt);const pool=h%3===0?smoke:pref.length?pref:smoke;const a=pool[h%pool.length][0];
 if(prot==='muhafaza')return[a];const tr=day(k).antr&&day(k).antr.split;if(!tr&&C&&C.idle>=1&&C.idle<5)return[a,'K17'];return(h>>5)%2?[a]:[other[(h>>3)%other.length][0]]}

/* ---------- ekranlar ---------- */
const R={};
R.bugun=()=>{const k=today(),d=day(k),prot=d.protokol||'sefer',go=d.gorev||{},t=C.today;
 const rots=rotFor(k,prot);const mola=new Date().getHours()>=9&&new Date().getHours()<19?['Dükkân Turu','Dükkânda 2 dk yürü']:['Render Molası','Render beklerken 2 dk hareket'];
 const prev=C.days.length>1?C.days[C.days.length-2]:null;const arinma=prev&&prev.applied>0;
 const rows=[];let n=1;const row=(act,done,t1,s1,x,extra='')=>rows.push(`<li tabindex="0" data-act="${act}" class="${done?'done':''} ${extra}"><span class="n">${pad(n++)}</span><div><div class="t">${t1}</div>${s1?`<div class="s">${s1}</div>`:''}</div><span class="x">${x}</span><span class="box"></span></li>`);
 if(prot!=='koz')row('safak',go.safak,'Şafak Ritüeli',d.uyku&&d.uyku.kalkis?`${esc(d.uyku.kalkis)} kalkış · uyku ${d.uyku.yatis?esc(d.uyku.yatis)+'–'+esc(d.uyku.kalkis):'girilmedi'}`:'Kalkış saati + gün ışığı + dünkü uyku','+15');
 rows.push(`<li tabindex="0" data-act="su" class="${d.su>=2500?'done':''}"><span class="n">${pad(n++)}</span><div><div class="t">Pınar <span class="mono cold" style="font-size:12px;font-weight:500">${fmt((d.su||0)/1000)} / 2,5 L</span></div><div class="mini"><i style="width:${Math.min(100,(d.su||0)/25)}%"></i></div></div><span class="x cold">+250 ml</span><span class="box"></span></li>`);
 if(prot!=='koz'){const sp=d.antr&&d.antr.split;row('demir',sp,'Demir Ritüeli'+(sp?' · '+SPLITS[d.antr.split][0]:''),sp?(d.antr.kardiyo?'Kardiyo da yapıldı':'Kardiyo eklemek için Beden'):`Öneri: ${SPLITS[nextSplit()[0]][0]} · Beden'den işaretle`,'+30')}
 row('devriye',!!d.devriye,'Devriye',d.devriye?`${d.devriye} dk yürüyüş`:'10 · 20 · 30 dk ya da yemek sonrası','+20–30');
 if(prot==='sefer')row('mola',go.mola,'Mola · '+mola[0],mola[1],'+10');
 rots.forEach(id=>{const r=ROTM[id];row('rot:'+id,(d.rot||[]).includes(id),`${esc(r[1])} <span class="tag k">ROT</span>`,esc(r[2]),'+15')});
 if(arinma&&!C.esik)row('arinma',d.arinma,'Arınma <span class="tag k">DÜN −'+prev.applied+'</span>','20 dk yürüyüş ya da 3 saat sigarasız · kaybın yarısı döner','+'+Math.round(prev.applied/2),'hl');
 if(prot==='sefer')row('kapanis',['kafein','kurgu','zihin','ekran'].every(x=>go['k_'+x]),'Kapanış Ritüeli',`${['kafein','kurgu','zihin','ekran'].filter(x=>go['k_'+x]).length}/4 adım · yatış ${STAGES[C.stage][0]}`,'+22');
 row('muhur',!!d.muhur,'Gün Mührü',d.muhur?'Mühürlendi · '+esc(d.muhur.zaman):'Günü kapat: sigara, öğün, uyku hedefi','+10');
 const notches=t.l.length?[{at:Math.max(0,C.inLevel-0),l:'−'+t.loss}]:[];
 return hd('EŞİK',`${DOW[parseK(k).getDay()]} ${trDate(k)} · <b>01</b>/BUGÜN`)+
 (C.esik?`<div class="banner"><b>EŞİK HAFTASI · ${C.n}/7</b> — Kayıp yok, sadece izliyoruz. Gölgeler ${t.lossRaw?'bugün <b>−'+t.lossRaw+'</b> alırdı':'henüz bir şey almadı'}.</div>`:'')+
 `<div class="row mt" style="align-items:flex-end"><div><div class="row" style="gap:8px"><img src="img/rutbe-${C.rank+1}.svg" alt="" width="30" height="30"><span class="lbl">${esc(RANKS[C.rank][0])} · Sv ${C.level}</span></div><div class="big" style="margin-top:4px">${C.inLevel}<small>/${C.need} XP</small></div></div><div class="sp"></div><div style="text-align:right"><div class="lbl">Bugün</div><div class="mono kor" style="font-size:20px;font-weight:700">${t.net>=0?'+':''}${t.net}</div></div></div>`+
 ruler(C.inLevel,C.need,notches)+
 `<div class="modes" role="group" aria-label="Gün protokolü">${[['sefer','Sefer'],['muhafaza','Muhafaza'],['koz','Köz']].map(p=>`<button data-act="prot:${p[0]}" class="${prot===p[0]?'on':''}">${p[1]}</button>`).join('')}</div>`+
 `<div class="row" style="margin-bottom:10px"><span class="lbl">Gölge</span><div class="sp">${seg(15,Math.min(15,Math.round(t.loss/2)))}</div><span class="mono" style="font-size:12px">${C.esik?'(':''}−${t.loss}${C.esik?')':''} <span class="mut">/ −30</span></span></div>`+
 `<ol class="rit" id="rit">${rows.join('')}</ol>`+`<p class="mh"><b>MİHENK ›</b>${esc(mihenkLine())}</p>`};

R.nizam=()=>{const k=today(),d=day(k),m=window._meal;
 const list=(d.ogun||[]).map((o,i)=>`<li data-act="ogunsil:${i}"><span class="n">${pad(i+1)}</span><div><div class="t">${esc(o.ad)}</div><div class="s">${esc(o.saat||'')} · ${o.kalem.map(x=>esc(GN[x.grup]||x.grup)).join(', ')}</div></div><span class="x">${o.puan.toFixed(1).replace('.',',')} · ${o.xp>=0?'+':''}${o.xp}</span><span class="mono dim" style="font-size:16px">×</span></li>`).join('');
 const fav=[];Object.values(D).sort((a,b)=>b.k<a.k?-1:1).forEach(dd=>(dd.ogun||[]).forEach(o=>{if(fav.length<6&&!fav.find(f=>f.ad===o.ad))fav.push(o)}));
 let res='';if(m){const sc=scoreMeal(m.kalem);res=`<div class="card k"><div class="row" style="align-items:flex-end"><div class="sp"><div class="h3" style="font-size:18px">${esc(m.ad)}</div><div class="mono mut" style="font-size:11.5px;margin-top:3px">${m.kaynak==='foto'?`Mihenk tanıdı · ${fmt(m.sn||0)} sn · Gemini`:'Hızlı etiket'}</div></div><div style="text-align:right"><div class="lbl">Akdeniz</div><div class="big" style="font-size:58px">${sc.puan.toFixed(1).replace('.',',')}</div></div></div>
 ${scaleSvg(sc.puan)}<div class="kv" style="margin-top:8px;padding-top:10px;border-top:1px solid var(--ln)">${sc.br.map(b=>`<span>${esc(b[0])}</span><span class="${b[1]<0?'kor':b[0]==='Başlangıç'?'':'cold'}">${b[0]==='Başlangıç'?'5,0':(b[1]>0?'+':'')+fmt(b[1])}</span>`).join('')}<span style="font-weight:700">Öğün XP · kayıt</span><span class="kor" style="font-weight:700">${sc.xp>=0?'+':''}${sc.xp} · +3</span></div>
 <div class="lbl mt">İçindekiler (dokun: çıkar)</div><div class="chips" style="margin-top:6px">${m.kalem.map((x,i)=>`<button class="chip on" data-act="kalemsil:${i}">${esc(x.ad||GN[x.grup])} <span class="dim">· ${esc(GN[x.grup]||x.grup)}</span></button>`).join('')}</div>
 ${m.soru?`<p class="mh"><b>SORU ›</b>${esc(m.soru)}</p>`:''}${m.oneri?`<p class="mh"><b>MİHENK ›</b>${esc(m.oneri)}</p><div class="modes"><button data-act="oneri:dener">Denerim</button><button data-act="oneri:uymaz">Uymaz</button><button data-act="oneri:zaten">Zaten</button></div>`:''}
 <div class="row mt"><button class="btn" data-act="mealcancel">Vazgeç</button><button class="btn k sp" data-act="mealsave">Öğünü kaydet</button></div></div>`}
 return hd('NİZAM',`ÖĞÜN ${(d.ogun||[]).length}/3 · <b>02</b>/NİZAM`)+
 (window._busy?`<div class="card"><div class="lbl">Mihenk bakıyor…</div><div class="mono mut mt" id="stream" style="font-size:12px;white-space:pre-wrap"></div></div>`:'')+res+
 (!m&&!window._busy?`<div class="mt"><label class="btn k w" style="display:flex;align-items:center;justify-content:center;cursor:pointer">ÖĞÜN FOTOĞRAFI<input type="file" accept="image/jpeg,image/png,image/heic,image/heif" id="foto" style="display:none"></label></div>
 ${CFG.gemini?'':`<p class="banner">Fotoğraf analizi için Ayarlar'dan ücretsiz <b>Gemini anahtarı</b> ekle. O zamana kadar hızlı etiketle kaydedebilirsin.</p>`}
 <div class="lbl mt">Fotoğrafsız · hızlı etiket</div><div class="chips" style="margin-top:6px" id="qt">${GROUPS.map(g=>`<button class="chip" data-act="qt:${g[0]}">${g[1]}</button>`).join('')}</div>
 <button class="btn w mt" data-act="qtsave">Etiketlerle öğün oluştur</button>
 ${fav.length?`<div class="lbl mt">Yine aynısı</div><div class="chips" style="margin-top:6px">${fav.map((f,i)=>`<button class="chip" data-act="fav:${i}">${esc(f.ad)}</button>`).join('')}</div>`:''}`:'')+
 `<div class="lbl mt2">Bugünün öğünleri</div>${list?`<ol class="rit" style="margin-top:6px">${list}</ol>`:'<p class="mut mt" style="font-size:13px">Henüz kayıt yok.</p>'}
 <div class="row mt"><span class="sp">Şekerli içecek <span class="mut" style="font-size:12px">(kola vb., öğün dışı)</span></span><div class="stepper" style="width:170px;grid-template-columns:48px 1fr 48px"><button data-act="icecek:-1" aria-label="Azalt">−</button><span class="mono" style="font-size:20px">${d.icecek||0}</span><button data-act="icecek:1" aria-label="Arttır">+</button></div></div>
 <p class="mh"><b>MİHENK ›</b>Yapay zekâ sadece tabağı tanır; puanı sabit kurallar verir. Görünmeyen yağ ya da şeker uydurulmaz.</p>`};
function scaleSvg(p){const W=Math.min(420,(document.querySelector('.app')?.clientWidth||390)-62),x=v=>8+v/10*(W-16);let g='';[[0,2.9,'−5'],[3,4.9,'0'],[5,6.9,'+5'],[7,8.9,'+15'],[9,10,'+25']].forEach(([a,b,l])=>{const on=p>=a&&p<=b+.09;g+=`<rect x="${x(a)}" y="10" width="${x(b)-x(a)-2}" height="10" fill="${on?KOR:a===0?'#3A1E17':'#24272D'}"/><text x="${(x(a)+x(b))/2}" y="36" fill="${on?KOR:DIM}" font-family="JetBrains Mono,monospace" font-size="10" text-anchor="middle">${l}</text>`});
 g+=`<path d="M${x(p)} 8 l-5-6h10z" fill="${INK}"/>`;return`<svg width="${W}" height="42" style="display:block;margin-top:6px">${g}</svg>`}

R.beden=()=>{const k=today(),d=day(k),rec=recency(),sp=d.antr&&d.antr.split;
 const col=a=>a===undefined||a>=5?'#2A2E35':a===0?KOR:a<=2?'#A63A1E':'#4E261B';
 const map=(window.KAS_MAP||'').replace(/<path data-m="(\w+)"/g,(m0,m)=>m==='neutral'?`<path fill="#1A1C21"`:`<path fill="${col(rec[m])}"${rec[m]===0?' class="pulse"':''}`);
 const dim=C.idle>=10;const reg=[['Göğüs·kol',['chest','triceps','biceps']],['Bacak',['quads','hamstrings','calves']],['Sırt',['lats','traps']],['Karın',['abs','obliques']]].map(([n,ms])=>{const v=Math.min(...ms.map(m=>rec[m]??99));return`<div><div class="lbl">${n}</div><div class="mono ${v===0?'kor':v>=99?'dim':''}" style="font-size:13px;font-weight:700">${v===0?'bugün':v>=99?'—':v+' gün'}</div></div>`}).join('');
 const nx=C.evreNext;return hd('BEDEN',`TARAMA · <b>04</b>/BEDEN`)+
 `<div class="row mt" style="align-items:flex-end"><div><div class="lbl">Evre</div><div class="h2" style="font-size:38px">${ROMAN[C.evre]} · ${esc(EVRE[C.evre])}</div></div><div class="sp"></div><div style="text-align:right"><div class="lbl">${nx?ROMAN[C.evre+1]+"'e":'Zirve'}</div><div class="mono" style="font-size:18px;font-weight:700">${nx?`${C.evre===3?C.trainDays.filter(j=>j>C.n-85).length:C.s28}<span class="mut">/${nx}</span>`:'—'}</div></div></div>`+
 (nx?`<div class="mt" style="margin-top:8px">${seg(Math.min(12,nx),Math.round(Math.min(1,(C.evre===3?C.trainDays.filter(j=>j>C.n-85).length:C.s28)/nx)*Math.min(12,nx)))}</div><div class="mono mut" style="font-size:11px;margin-top:4px">${C.evre===3?'son 84 gün':'son 28 gün'} · antrenman seansı</div>`:'')+
 (dim?`<div class="banner"><b>AURA SÖNDÜ</b> — ${C.idle} gündür antrenman yok.${C.idle>=14?' Evre çubuğu geri sayıyor.':''} İlk antrenmanda geri gelir.</div>`:'')+
 `<svg viewBox="190 8 1150 1012" width="100%" style="display:block;margin-top:10px;${dim?'filter:saturate(.3) brightness(.7)':''}">${map}<g font-family="JetBrains Mono,monospace" font-size="26" fill="${MUT}" letter-spacing="6" text-anchor="middle"><text x="452" y="1004">ÖN</text><text x="1078" y="1004">ARKA</text></g></svg>`+
 `<div class="row mono" style="font-size:10.5px;color:var(--mut);gap:10px;justify-content:center;margin-top:2px"><span><i style="display:inline-block;width:9px;height:9px;background:${KOR}"></i> bugün</span><span><i style="display:inline-block;width:9px;height:9px;background:#A63A1E"></i> 1–2 gün</span><span><i style="display:inline-block;width:9px;height:9px;background:#4E261B"></i> 3–4 gün</span><span><i style="display:inline-block;width:9px;height:9px;background:#2A2E35"></i> dinlenmiş</span></div>`+
 `<div class="cells mt">${reg}</div>`+
 `<div class="lbl mt">Bugünkü antrenman</div><div class="modes" style="margin-top:6px">${Object.entries(SPLITS).map(([id,v])=>`<button data-act="split:${id}" class="${sp===id?'on':''}">${v[0]}${sp===id?' ✓':''}</button>`).join('')}</div>`+
 `<div class="row"><span class="sp">Kardiyo / koşu da yaptım <span class="mut" style="font-size:12px">+20</span></span><button class="tg ${d.antr&&d.antr.kardiyo?'on':''}" data-act="kardiyo" aria-label="Kardiyo"></button></div>`+
 `<p class="mh"><b>MİHENK ›</b>${esc(mihenkLine())}</p>`};

R.duman=()=>{const k=today(),d=day(k),cnt=d.dal.length,esik=C.esik;const w=C.weeks[C.weeks.length-1];
 const wi=C.n>7?Math.floor((C.n-8)/7):-1;let wc=0;if(wi>=0){for(let j=7+wi*7;j<Math.min(C.n,14+wi*7);j++)wc+=C.days[j]?C.days[j].eff:0}const left=wi>=0?Math.max(0,14+wi*7-C.n):0;
 const tc={};Object.values(D).forEach(dd=>(dd.dal||[]).forEach(x=>{tc[x.t||'diger']=(tc[x.t||'diger']||0)+1}));const tot=Object.values(tc).reduce((a,b)=>a+b,0)||1;
 const map=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([t,v],i)=>`<div class="row" style="font-size:13px;margin:4px 0"><span style="width:110px">${esc(TRIG.find(x=>x[0]===t)?.[1]||t)}</span><div class="sp" style="height:8px;background:#1B1E23"><i style="display:block;height:100%;width:${Math.round(v/tot*100)}%;background:${i?'#3A3F48':KOR}"></i></div><span class="mono" style="width:38px;text-align:right">%${Math.round(v/tot*100)}</span></div>`).join('');
 const sel=window._trig||topTrig();
 return hd('DUMAN',`${esik?'GÖZLEM '+C.n+'/7':'HAFTA '+(wi+1)} · <b>03</b>/DUMAN`)+
 `<div class="row mt" style="align-items:flex-end"><div><div class="lbl">Bugün · dal</div><div class="big" style="font-size:96px">${pad(cnt)}</div></div><div class="sp"></div><div style="text-align:right"><div class="lbl">Kül Dumanı</div><div class="mono kor" style="font-size:20px;font-weight:700">${esik?'(':''}−${Math.min(16,cnt*2)}${esik?')':''}</div><div class="mono mut" style="font-size:11px">pay sınırı −16</div></div></div>`+
 `<button class="btn k w" data-act="dal" style="margin-top:12px;min-height:58px;font-size:17px">+1 DAL</button>`+
 `<div class="chips" style="margin-top:10px">${TRIG.map(t=>`<button class="chip ${sel===t[0]?'on':''}" data-act="trig:${t[0]}">${t[1]}</button>`).join('')}</div>`+
 (cnt?`<button class="back" data-act="dalgeri" style="margin-top:6px">Son dalı geri al</button>`:'')+
 `<div class="lbl mt">Günün zaman çizelgesi · 05:00 → 05:00</div>${tlSvg(d.dal)}`+
 (esik?`<div class="banner"><b>GÖZLEM</b> — Başlangıç ortalaman 7. günün sonunda çıkacak ve bir daha yukarı çekilmeyecek. Şimdilik tahmin: ${fmt(C.baseline)} dal/gün.</div>`:
 `<div class="row mt"><span class="lbl">Haftalık hedef</span><span class="sp"></span><span class="mono" style="font-size:13px">${wc} <span class="mut">/ ${C.target}</span></span></div><div style="margin-top:6px">${seg(20,Math.min(20,Math.round(wc/C.target*20)))}</div><div class="mono mut" style="font-size:11px;margin-top:5px">${left} gün kaldı · başlangıç ortalaman ${fmt(C.baseline)} · tutarsa +25 XP ve hedef %10 iner${C.bossRun?` · Boss: ${C.bossRun}/4 hafta`:''}</div>`)+
 (map?`<div class="lbl mt">Duman haritası</div><div style="margin-top:6px">${map}</div>`:'')+
 `<p class="mh"><b>MİHENK ›</b>${esc(cnt===0?'Bugün henüz duman yok. Her saat sayılır.':`Dumanın en çok ${(TRIG.find(x=>x[0]===topTrig())||['','kahve'])[1].toLowerCase()} ile geliyor. Bugünün rotasyonu ona göre seçildi.`)}</p>`+
 `<p class="mono mut" style="font-size:11px;margin-top:12px">Hazır olduğunda: ALO 171 Sigara Bırakma Danışma Hattı.</p>`};
function tlSvg(dal){const W=Math.min(444,(document.querySelector('.app')?.clientWidth||390)-36),x=h=>6+((h-5+24)%24)/24*(W-12);let g=`<line x1="6" x2="${W-6}" y1="26" y2="26" stroke="${LN}"/>`;
 for(let h=5;h<29;h++){const hh=h%24,maj=hh%6===0;g+=`<line x1="${x(hh)}" x2="${x(hh)}" y1="${maj?18:22}" y2="30" stroke="${maj?MUT:LN}"/>`;if(maj)g+=`<text x="${x(hh)}" y="48" fill="${DIM}" font-family="JetBrains Mono,monospace" font-size="9.5" text-anchor="middle">${pad(hh)}</text>`}
 const now=new Date(),nh=now.getHours()+now.getMinutes()/60;g+=`<rect x="${x(nh)}" y="8" width="1.5" height="30" fill="${INK}"/>`;
 (dal||[]).forEach(s=>{const[h,m]=s.s.split(':').map(Number);g+=`<rect x="${x(h+m/60)-3}" y="20" width="6" height="12" fill="${TRIGC[s.t]||MUT}"/>`});return`<svg width="${W}" height="54" style="display:block;margin-top:6px">${g}</svg>`}

R.oz=()=>{const ev=C.evre,dim=C.idle>=10;const sw=C.statWeek;
 const stats=STATS.map(([id,n])=>{const v=Math.min(20,Math.floor(C.stats[id]/150)+1),dd=Math.min(v,Math.floor(sw[id]/150))||(sw[id]>0?1:0);return`<div class="row" style="margin:6px 0"><span class="mono" style="width:80px;font-size:11.5px;color:var(--mut)">${n}</span><div class="sp" style="display:flex;gap:2px">${Array.from({length:20},(_,i)=>`<i style="flex:1;height:10px;background:${i<v?(i>=v-dd?KOR:'#E8E3D8'):'#1B1E23'}"></i>`).join('')}</div><span class="mono" style="width:52px;text-align:right;font-size:12px">${v} <span class="kor">+${Math.round(sw[id])}</span></span></div>`}).join('');
 const ap=L.randevu?diffDays(today(),L.randevu):null;
 return hd('ÖZ',`PROFİL · <b>05</b>/ÖZ`)+
 `<div style="display:grid;grid-template-columns:138px minmax(0,1fr);gap:14px;margin-top:14px"><div style="position:relative;height:250px;background:#000;overflow:hidden"><img src="img/evre-${ev+1}.jpg" alt="${ROMAN[ev]}. evredeki karakter" style="width:100%;height:100%;object-fit:cover;transform:scale(1.5);${dim?'filter:grayscale(.85) brightness(.7)':''}"><svg viewBox="0 0 138 250" style="position:absolute;inset:0" fill="none" stroke="${KOR}" stroke-width="1.5"><path d="M2 16V2h14M122 2h14v14M2 234v14h14M122 248h14v-14"/></svg><span class="mono" style="position:absolute;left:6px;bottom:6px;font-size:10px;background:rgba(0,0,0,.6);padding:1px 4px">EVRE ${ROMAN[ev]}</span></div>
 <div><div class="row" style="gap:8px"><img src="img/rutbe-${C.rank+1}.svg" alt="" width="46" height="46"><div><div class="lbl">Rütbe ${ROMAN[C.rank]}</div><div class="h2" style="font-size:28px">${esc(RANKS[C.rank][0])}</div></div></div>
 <div class="mono mut" style="font-size:11.5px;margin-top:4px">Sv ${C.level}${C.rank<6?` · ${esc(RANKS[C.rank+1][0])}'a ${RANKS[C.rank+1][1]-C.level} seviye`:''}</div>
 <div class="lbl" style="margin-top:12px">Momentum · 14 gün</div><div class="seg" style="margin-top:6px">${Array.from({length:14},(_,i)=>{const v=C.momentum[i-(14-C.momentum.length)];return`<i style="background:${v===1?KOR:v?'#7A2A16':'#1B1E23'}"></i>`}).join('')}</div>
 <div class="lbl" style="margin-top:12px">Alkolsüz</div><div class="big" style="font-size:44px">${(P.alkolsuzHafta||0)+Math.floor((C.n-1)/7)}<small>hafta</small></div></div></div>`+
 `<div class="mt">${stats}</div>`+
 `<div class="lbl mt">Beden evreleri</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:6px">${[0,1,2,3,4].map(i=>`<div style="text-align:center;${i===ev?'':'opacity:.38'}"><div style="height:74px;overflow:hidden;background:#000;border:1px solid ${i===ev?KOR:LN}"><img src="img/evre-${i+1}.jpg" alt="" style="width:100%;height:100%;object-fit:cover;transform:scale(1.55)"></div><div class="mono" style="font-size:9.5px;margin-top:3px;color:${i===ev?KOR:MUT}">${ROMAN[i]}</div></div>`).join('')}</div>`+
 `<ul class="set mt">${[['mihenk','Büyük Mihenk · tahlil',ap!==null&&ap>=0?(ap===0?'BUGÜN':ap===1?'YARIN':ap+' gün'):'→'],['uyku','Sükûn · uyku ve kapanış','→'],['hafta','Haftalık Mühürler','→'],['sefer','Sefer ve Boss','→'],['ayarlar','Ayarlar','→']].map(x=>`<li data-go="${x[0]}" style="cursor:pointer"><span style="font-weight:600">${x[1]}</span><span class="mono ${x[2]!=='→'?'kor':''}">${x[2]}</span></li>`).join('')}</ul>`};

R.mihenk=()=>{const rows=[...(L.satirlar||[])].sort((a,b)=>a.t<b.t?-1:1),last=rows[rows.length-1],prev=rows[rows.length-2];const ap=L.randevu?diffDays(today(),L.randevu):null;
 const ch=a=>a&&prev&&prev[a.k]?Math.round((last[a.k]-prev[a.k])/prev[a.k]*100):null;
 return hd('BÜYÜK MİHENK','TAHLİL · <b>06</b>/ÖZ','oz')+
 (L.randevu?`<div class="row mt" style="align-items:flex-end"><div><div class="lbl">Randevu · ${trDate(L.randevu)}</div><div class="big" style="font-size:64px">${ap===0?'BUGÜN':ap===1?'YARIN':ap<0?'GEÇTİ':ap+' GÜN'}</div></div></div>`:'')+
 `<div class="lbl mt">ALT / AST · U/L · ${rows.length} ölçüm</div>${rows.length?labSvg(rows):'<p class="mut mt">Henüz değer yok.</p>'}<div class="row mono" style="font-size:10.5px;gap:12px;color:var(--mut)"><span><i style="display:inline-block;width:14px;height:2px;background:${KOR};vertical-align:3px"></i> ALT</span><span><i style="display:inline-block;width:14px;height:2px;background:${INK};vertical-align:3px"></i> AST</span><span>- - - üst sınır 41 / 40</span></div>`+
 (last?`<div class="cells mt">${[['ALT','alt',41],['AST','ast',40]].map(([n,k2,r])=>{const c=ch({k:k2});return`<div><div class="lbl">${n} · ${trDate(last.t)}</div><div class="big" style="font-size:44px">${last[k2]!=null?fmt(last[k2]):'—'}</div><div class="mono ${c!==null&&c<0?'kor':'mut'}" style="font-size:12px">${last[k2]!=null&&last[k2]<=r?'referans içinde':c!==null?(c>0?'+':'')+'%'+c+' · önceki':''}</div></div>`}).join('')}</div>`:'')+
 `<div class="lbl mt2">Yeni sonuç gir</div><div style="display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr;gap:6px;margin-top:6px"><input type="date" id="lt" value="${today()}" aria-label="Tarih"><input inputmode="decimal" id="la" placeholder="ALT" aria-label="ALT"><input inputmode="decimal" id="ls" placeholder="AST" aria-label="AST"><input inputmode="decimal" id="lg" placeholder="GGT" aria-label="GGT"></div><button class="btn k w" data-act="labadd" style="margin-top:8px">Sonucu kaydet · +50</button>`+
 `<div class="lbl mt2">Hekim notu</div><textarea id="ln" placeholder="Doktorun söyledikleri…" style="margin-top:6px"></textarea><button class="btn w" data-act="notadd" style="margin-top:8px">Notu kaydet · +50</button>`+
 ((L.notlar||[]).length?`<ul class="set mt">${[...L.notlar].reverse().map(n2=>`<li><span>${esc(n2.metin)}</span><span class="mono mut">${trDate(n2.t)}</span></li>`).join('')}</ul>`:'')+
 `<div class="lbl mt2">Sonraki randevu</div><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-top:6px"><input type="date" id="lr" value="${L.randevu||''}"><button class="btn" data-act="randevu">Kaydet</button></div>`+
 `<div class="kv mt" style="font-size:13px"><span>Tahlil sonucunu gir</span><span>+50</span><span>Hekim notunu kaydet</span><span>+50</span><span>ALT ya da AST %10+ düştü</span><span class="kor">+100</span><span>İkisi de referansa girdi</span><span class="kor">+200</span><span>Değer yükseldi</span><span>0 · kayıp yok</span></div>`+
 `<p class="mh"><b>MİHENK ›</b>Yorum ve tedavi hekimindir. Bu ekran sadece kaydeder.</p>`};
function labSvg(rows){const W=Math.min(444,(document.querySelector('.app')?.clientWidth||390)-36),H=190,t=d=>parseK(d).getTime(),t0=t(rows[0].t)-20*864e5,t1=Math.max(t(rows[rows.length-1].t),Date.now())+20*864e5,mx=Math.max(120,...rows.map(r=>Math.max(r.alt||0,r.ast||0)))*1.08,x=d=>30+(t(d)-t0)/(t1-t0)*(W-40),y=v=>H-22-v/mx*(H-34);let g='';
 [0,50,100,150,200,250].filter(v=>v<mx).forEach(v=>{g+=`<line x1="30" x2="${W-6}" y1="${y(v)}" y2="${y(v)}" stroke="#1B1E23"/><text x="24" y="${y(v)+3}" fill="${DIM}" font-family="JetBrains Mono,monospace" font-size="9" text-anchor="end">${v}</text>`});
 g+=`<line x1="30" x2="${W-6}" y1="${y(41)}" y2="${y(41)}" stroke="${MUT}" stroke-dasharray="4 4"/>`;
 const line=(k,c)=>{const pts=rows.filter(r=>r[k]!=null);return`<polyline points="${pts.map(r=>`${x(r.t)},${y(r[k])}`).join(' ')}" fill="none" stroke="${c}" stroke-width="2"/>`+pts.map(r=>`<rect x="${x(r.t)-2.5}" y="${y(r[k])-2.5}" width="5" height="5" fill="${c}"/>`).join('')};
 g+=line('ast',INK)+line('alt',KOR);const y0=new Date(t0).getFullYear(),y1=new Date(t1).getFullYear();for(let yy=y0;yy<=y1;yy++)[0,6].forEach(mo=>{const d=new Date(yy,mo,1).getTime();if(d>t0&&d<t1)g+=`<text x="${30+(d-t0)/(t1-t0)*(W-40)}" y="${H-4}" fill="${DIM}" font-family="JetBrains Mono,monospace" font-size="9">${mo?'TEM':'OCA'} ${String(yy).slice(2)}</text>`});
 if(L.randevu){const rx=x(L.randevu);if(rx<W)g+=`<line x1="${rx}" x2="${rx}" y1="12" y2="${H-22}" stroke="${KOR}" stroke-dasharray="2 3"/>`}
 return`<svg width="${W}" height="${H}" style="display:block;margin-top:6px">${g}</svg>`}

R.uyku=()=>{const k=today(),d=day(k),go=d.gorev||{},u=d.uyku||{},sx=sleepXP(u,C.stage);const st=STAGES[C.stage];
 const nights=[];for(let i=6;i>=0;i--){const kk=addDays(k,-i),dd=D[kk];nights.push([DOW[parseK(kk).getDay()],dd&&dd.uyku])}
 return hd('SÜKÛN','GECE · <b>07</b>/BUGÜN','bugun')+
 `<div class="row mt" style="align-items:flex-end"><div><div class="lbl">Dün gece</div><div class="big">${sx?Math.floor(sx.dur/60)+':'+pad(sx.dur%60):'—'}<small>sa</small></div></div><div class="sp"></div><div style="text-align:right"><div class="lbl">Uyku XP</div><div class="mono" style="font-size:20px;font-weight:700">${sx?sx.xp:0}<span class="mut">/30</span></div><div class="mono mut" style="font-size:11px">${sx?`süre ${sx.sd} · saat ${sx.st}`:'girilmedi'}</div></div></div>`+
 `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" class="mt"><label><span class="lbl">Yattım</span><input type="time" id="uy" value="${esc(u.yatis||'')}" style="margin-top:4px"></label><label><span class="lbl">Kalktım</span><input type="time" id="uk" value="${esc(u.kalkis||'')}" style="margin-top:4px"></label></div><button class="btn k w" data-act="uykukaydet" style="margin-top:8px">Uykuyu kaydet</button>`+
 `<div class="lbl mt2">Bugünkü adım <span class="dim">(Sağlık uygulamasındaki sayı · ${P.adimHedef||6000}+ → +25)</span></div><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-top:6px"><input inputmode="numeric" id="ad" value="${d.adim||''}" placeholder="ör. 7420"><button class="btn" data-act="adim">Kaydet</button></div>`+
 `<div class="lbl mt2">Son 7 gece · 22:00 → 12:00</div>${sleepSvg(nights,st)}`+
 `<div class="lbl mt">Geceyi geri kazanma · aşama ${C.stage?ROMAN[C.stage-1]:'Başlangıç'} (${C.streak}/5 gün)</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2px;margin-top:6px">${STAGES.map((s,i)=>`<div style="border:1px solid ${i===C.stage?KOR:LN};padding:6px 2px;text-align:center;background:${i<C.stage?'#1B1E23':'none'}"><div class="mono" style="font-size:10px;color:${i===C.stage?KOR:MUT}">${i?ROMAN[i-1]:'BAŞ.'}</div><div class="mono" style="font-size:12px;font-weight:700;color:${i<=C.stage?INK:DIM}">${s[0]}</div></div>`).join('')}</div>`+
 `<div class="lbl mt2">Kapanış ritüeli · yatış ${st[0]}</div><ol class="rit" style="margin-top:4px">${[['kafein','Kafein kesildi','Yatıştan 6 saat önce'],['kurgu','Kurgu kapanışı','Son dosyayı kaydet'],['zihin','Zihin boşaltma · loşluk','Yarının işini not et, ışığı kıs'],['ekran','Ekran mührü','Telefonu yatağın dışına koy']].map((x,i)=>`<li tabindex="0" data-act="kap:${x[0]}" class="${go['k_'+x[0]]?'done':''}"><span class="n">${pad(i+1)}</span><div><div class="t">${x[1]}</div><div class="s">${x[2]}</div></div><span class="x">+3${i===3?' · zincir +10':''}</span><span class="box"></span></li>`).join('')}</ol>`};
function sleepSvg(nights,st){const W=Math.min(444,(document.querySelector('.app')?.clientWidth||390)-36),x=h=>{let v=h<12?h+24:h;return 34+(v-22)/14*(W-40)};const hh=s=>{const[a,b]=s.split(':').map(Number);return a+b/60};let g='';
 g+=`<rect x="${x(hh(st[0]))}" y="0" width="${x(hh(st[1]))-x(hh(st[0]))}" height="128" fill="${COLD}" opacity=".07"/><text x="${x(hh(st[0]))+3}" y="140" fill="${COLD}" font-family="JetBrains Mono,monospace" font-size="9">HEDEF ${st[0]}–${st[1]}</text>`;
 [22,0,2,4,6,8,10,12].forEach(h=>{g+=`<line x1="${x(h)}" x2="${x(h)}" y1="0" y2="128" stroke="#1B1E23"/><text x="${x(h)}" y="152" fill="${DIM}" font-family="JetBrains Mono,monospace" font-size="9" text-anchor="middle">${pad(h)}</text>`});
 nights.forEach(([d,u],i)=>{const yy=4+i*17.5;g+=`<text x="0" y="${yy+11}" fill="${MUT}" font-family="JetBrains Mono,monospace" font-size="9.5">${d}</text>`;if(u&&u.yatis&&u.kalkis){const a=hh(u.yatis),b=hh(u.kalkis),ok=toMin(u.yatis)<=toMin(st[0])+15;g+=`<rect x="${x(a)}" y="${yy}" width="${Math.max(2,x(b)-x(a))}" height="13" fill="${ok?COLD:'#2E4A52'}"/><rect x="${x(a)}" y="${yy}" width="2" height="13" fill="${ok?INK:KOR}"/>`}});
 return`<svg width="${W}" height="156" style="display:block;margin-top:6px">${g}</svg>`}

R.muhur=()=>{const k=today(),d=day(k),t=C.today,sealed=!!d.muhur;const m=window._mh||(window._mh={dal:d.dal.length,alkol:true});
 return hd('GÜN MÜHRÜ',`${DOW[parseK(k).getDay()]} ${trDate(k)} · <b>08</b>/BUGÜN`,'bugun')+
 `<div class="cells mt"><div><div class="lbl">Kazanç</div><div class="big" style="font-size:40px">+${t.gain}</div></div><div><div class="lbl">Gölge</div><div class="big kor" style="font-size:40px">−${t.loss}</div></div><div><div class="lbl">Net</div><div class="big" style="font-size:40px">${C.esik?'+'+t.gain:(t.net>=0?'+':'')+t.net}</div></div></div>`+
 (C.esik?`<p class="banner"><b>EŞİK HAFTASI</b> — Gölge sadece gösteriliyor, düşülmüyor.</p>`:'')+
 `<div class="lbl mt">Onayla</div><div class="kv" style="margin-top:8px;gap:12px"><span>Sigara · bugün</span><span><div class="stepper" style="width:150px;grid-template-columns:44px 1fr 44px"><button data-act="mdal:-1" ${sealed?'disabled':''}>−</button><span class="mono" style="font-size:18px">${pad(sealed?d.dal.length:m.dal)}</span><button data-act="mdal:1" ${sealed?'disabled':''}>+</button></div></span>
 <span>Öğünler kaydedildi ${(d.ogun||[]).length>=3?'<span class="tag k">+10</span>':''}</span><span>${(d.ogun||[]).length}/3</span><span>Şekerli içecek</span><span>${(d.icecek||0)+(d.ogun||[]).filter(o=>o.kalem.some(x=>x.grup==='sekerli_icecek')).length}</span>
 <span>Alkolsüz</span><span><button class="tg ${(sealed?d.muhur.alkol!==false:m.alkol)?'on':''}" data-act="malk" ${sealed?'disabled':''} aria-label="Alkolsüz"></button></span><span>Yarın yatış hedefi</span><span>${STAGES[C.stage][0]}</span></div>`+
 `<p class="mono mut" style="font-size:11.5px;margin-top:12px;line-height:1.5">Kayıt girmek her zaman kazandırır: sigara kaydı +5. Kaydı girilmeyen gün başlangıç ortalaman kadar içilmiş sayılır.</p>`+
 `<div style="display:grid;place-items:center;margin-top:8px"><svg width="180" height="180" viewBox="0 0 200 200" id="bstamp" style="opacity:${sealed?.92:.1}">${stamp(trDate(k),'EŞİK · GÜN MÜHRÜ · NET '+(t.net>=0?'+':'')+t.net+' · ')}</svg></div>`+
 (sealed?`<p class="mono mut" style="text-align:center;font-size:12px">${esc(d.muhur.zaman)}'de mühürlendi · iyi geceler</p><button class="back" data-act="muhurac" style="display:block;margin:8px auto">Mührü aç (düzelt)</button>`:`<button class="btn k w" data-act="muhurla" style="min-height:56px;font-size:16px">MÜHÜRLE</button>`)};

R.hafta=()=>{const days=C.days.slice(-7),sum=days.reduce((a,x)=>a+x.gain,0),los=days.reduce((a,x)=>a+x.applied,0);const ks=days.map(x=>x.k);
 const dd=ks.map(k=>D[k]).filter(Boolean);const sl=dd.map(x=>sleepXP(x.uyku,C.stage)).filter(Boolean);const avgS=sl.length?sl.reduce((a,x)=>a+x.dur,0)/sl.length:0;
 const beds=dd.filter(x=>x.uyku&&x.uyku.yatis).map(x=>toMin(x.uyku.yatis));const avgB=beds.length?Math.round(beds.reduce((a,b)=>a+b,0)/beds.length)%1440:null;
 const smoke=days.reduce((a,x)=>a+x.eff,0),meals=dd.flatMap(x=>x.ogun||[]),avgM=meals.length?meals.reduce((a,o)=>a+o.puan,0)/meals.length:null,tr=dd.filter(x=>x.antr&&x.antr.split).length;
 const w=C.weeks[C.weeks.length-1];const verdict=[tr>=3?'Demir Üçlü tamam.':tr?`Bu hafta ${tr} antrenman.`:'Bu hafta antrenman yok.',avgS?`Uyku ortalaması ${Math.floor(avgS/60)} saat ${avgS%60|0} dakika.`:'Uyku kaydı az.',C.esik?'Eşik Haftası sürüyor; duman sadece ölçülüyor.':w?(w.ok?'Duman hedefi tuttu; hedef %10 indi.':`Duman hedefi ${w.count-w.target} dalla kaçtı; ceza yok, hedef aynı.`):'Duman hedefi ilk haftadan sonra başlar.'];
 return hd('HAFTALIK MÜHÜR',`SON 7 GÜN · <b>09</b>/ÖZ`,'oz')+
 `<div class="row mt" style="align-items:flex-end"><div><div class="lbl">${trDate(ks[0])}–${trDate(ks[ks.length-1])}</div><div class="big" style="font-size:84px">+${sum}</div><div class="mono" style="font-size:12px"><span class="kor">−${los} gölge</span> <span class="mut">· ${esc(RANKS[C.rank][0])} · Sv ${C.level}</span></div></div><div class="sp"></div><svg width="104" height="104" viewBox="0 0 200 200">${stamp(String(Math.ceil(C.n/7)),'EŞİK · HAFTALIK MÜHÜR · ',8)}</svg></div>`+
 `<div class="kv mt" style="padding-top:12px;border-top:1px solid var(--ln)"><span>Ort. uyku</span><span>${avgS?Math.floor(avgS/60)+':'+pad(Math.round(avgS%60)):'—'} · aşama ${C.stage?ROMAN[C.stage-1]:'BAŞ.'}</span><span>Ort. yatış</span><span>${avgB!==null?pad(Math.floor(avgB/60)%24)+':'+pad(avgB%60):'—'}</span><span>Sigara</span><span>${smoke}${w&&!C.esik?' / '+w.target:''}</span><span>Akdeniz ort.</span><span>${avgM!==null?fmt(avgM):'—'}</span><span>Antrenman</span><span>${tr} / 3</span><span>Alkolsüz</span><span>${dd.some(x=>x.muhur&&x.muhur.alkol===false)?'✗':'✓'}</span></div>`+
 `<div class="lbl mt">Günlük net XP</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:90px;margin-top:6px">${days.map(x=>`<div style="display:flex;flex-direction:column;justify-content:flex-end;height:100%;gap:2px"><i style="height:${Math.min(64,x.gain/3)}px;background:#E8E3D8"></i><i style="height:${Math.min(20,x.applied/1.5)+1}px;background:${KOR}"></i><span class="mono" style="font-size:9.5px;color:var(--mut);text-align:center">${DOW[parseK(x.k).getDay()][0]}</span></div>`).join('')}</div>`+
 `<p class="mh"><b>MİHENK ›</b>${esc(verdict.join(' '))}</p><button class="btn w mt" data-act="hukum">▶ Hükmü dinle</button>`+
 `<p class="mono mut" style="font-size:11.5px;margin-top:12px">Her pazar 21:00'de bu özet Notion'daki ayrı "Sağlık" sayfasına yazılır. Tahlil sayıları gönderilmez.</p>`};

R.sefer=()=>{const k=today(),d=day(k);const T=today(),dow=(parseK(T).getDay()+6)%7,wk=addDays(T,-dow),wkDays=[];for(let i=0;i<=dow;i++)wkDays.push(D[addDays(wk,i)]);
 const tr=wkDays.filter(x=>x&&x.antr&&x.antr.split).length,kola=wkDays.filter(x=>x&&!(x.icecek||(x.ogun||[]).some(o=>o.kalem.some(y=>y.grup==='sekerli_icecek')))).length;
 const ap=L.randevu?diffDays(T,L.randevu):null;
 const goals=[['Demir Üçlü',`${tr} / 3`,tr/3],['Kolasız günler',`${kola} / 7`,kola/7],['Duman hedefi',C.esik?'gözlem':`${C.bossRun} hafta seri`,C.esik?0:Math.min(1,C.bossRun/4)]];
 return hd('SEFER','HAFTA · <b>10</b>/ÖZ','oz')+
 `<div class="card k"><div class="row"><span class="tag k">BOSS</span><span class="sp"></span><span class="mono mut" style="font-size:11px">4 hafta</span></div><div class="h2" style="margin-top:8px">Dumanın Ötesi</div><div class="mono mut" style="font-size:12px;margin-top:3px">4 hafta üst üste duman hedefini tut · +150</div><div style="margin-top:10px">${seg(4,Math.min(4,C.bossRun))}</div></div>`+
 `<div class="lbl mt">Bu hafta</div>${goals.map(([n,v,p])=>`<div style="display:grid;grid-template-columns:120px minmax(0,1fr) 84px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--ln)"><span style="font-size:14px;font-weight:600">${n}</span><div style="height:6px;background:#1B1E23"><i style="display:block;height:100%;width:${Math.round(Math.min(1,p)*100)}%;background:${KOR}"></i></div><span class="mono" style="font-size:12px;text-align:right">${v}</span></div>`).join('')}`+
 `<div class="lbl mt2">Dayanıklılık Seferi · 8 aşama</div><div style="display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-top:8px">${SEFER.map((s,i)=>`<div style="text-align:center"><div style="height:30px;border:1px solid ${i===C.seferStage?KOR:LN};background:${i<C.seferStage?KOR:i===C.seferStage?'rgba(255,74,28,.15)':'none'};display:grid;place-items:center;font:700 11px var(--M);color:${i<C.seferStage?'#0C0D10':i===C.seferStage?KOR:DIM}">${ROMAN[i]}</div><div class="mono" style="font-size:8.5px;color:${DIM};margin-top:3px">${i===3?'KOŞU':i<3?'YÜRÜ':''}</div></div>`).join('')}</div>`+
 `<div class="mono" style="font-size:12.5px;margin-top:8px">${ROMAN[C.seferStage]} · ${esc(SEFER[C.seferStage][0])} <span class="mut">— ${esc(SEFER[C.seferStage][1])} · ${C.seferCount}/3</span></div>`+
 `<button class="btn ${d.sefer?'':'k'} w" data-act="sefer" style="margin-top:8px">${d.sefer?'Bugünkü sefer işlendi ✓':'Bugünkü seferi tamamladım · +20'}</button>`+
 (ap!==null&&ap>=0&&ap<=7?`<div class="lbl mt2">Mihenk Hazırlığı · ${ap===0?'bugün':ap+' gün'}</div><ol class="rit" style="margin-top:4px">${[['m16','Sorularını yaz','05 Tahlil Arşivi'],['m17','Antrenman arası','Hekimin söylediği kadar ağır antrenman yok'],['m18','Açlık talimatı','Hekimin söylediği kadar']].map((x,i)=>`<li tabindex="0" data-act="hz:${x[0]}" class="${(P.hazirlik||{})[L.randevu+x[0]]?'done':''}"><span class="n">${x[0].toUpperCase()}</span><div><div class="t">${x[1]}</div><div class="s">${x[2]}</div></div><span class="x">+15</span><span class="box"></span></li>`).join('')}</ol>`:'')+
 `<p class="mh"><b>MİHENK ›</b>Koşu IV. aşamada başlar. Acele yok; doktorunun önerisi yürüyüşle başlamaktı.</p>`};

R.ayarlar=()=>{const s=P.ses||{};const pushOn=P.bildirim&&P.bildirim.acik;const kap=kapanisSaati();const st=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 return hd('AYARLAR','SİSTEM · <b>13</b>/ÖZ','oz')+
 (st?'':`<div class="banner"><b>ANA EKRANA EKLE</b> — Safari'de Paylaş → Ana Ekrana Ekle. Bildirimler sadece Ana Ekrandan açılınca çalışır.</div>`)+
 `<div class="lbl mt">Bağlantılar</div><ul class="set">
 <li><span>Veri yedeği · GitHub<span class="s" id="syncst">${esc(syncText())}</span></span><button class="btn" data-act="sync">Eşitle</button></li></ul>
 <label class="mt" style="display:block"><span class="lbl">Veri deposu</span><input id="c_repo" value="${esc(CFG.repo||'')}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:4px"></label>
 <label class="mt" style="display:block"><span class="lbl">GitHub erişim anahtarı ${CFG.gh?'<span class="kor">· kayıtlı</span>':''}</span><input id="c_gh" type="password" placeholder="${CFG.gh?'değiştirmek için yenisini yapıştır':'github_pat_…'}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:4px"></label>
 <label class="mt" style="display:block"><span class="lbl">Gemini anahtarı (öğün analizi) ${CFG.gemini?'<span class="kor">· kayıtlı</span>':''}</span><input id="c_gm" type="password" placeholder="${CFG.gemini?'değiştirmek için yenisini yapıştır':'AIza…'}" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:4px"></label>
 <button class="btn k w" data-act="cfgkaydet" style="margin-top:8px">Bağlantıları kaydet</button>
 <p class="mono mut" style="font-size:11px;margin-top:6px;line-height:1.5">Anahtarlar sadece bu telefonda saklanır, hiçbir yere gönderilmez (GitHub anahtarı sadece GitHub'a, Gemini anahtarı sadece Google'a gider).</p>`+
 `<div class="lbl mt2">Bildirimler</div><ul class="set"><li><span>${pushOn?'Açık':'Kapalı'}<span class="s">09:45 Şafak · 18:00 Pınar ve öğün · ${kap} Kapanış</span></span><button class="btn ${pushOn?'':'k'}" data-act="push">${pushOn?'Yenile':'Aç'}</button></li>${pushOn?`<li data-act="pushtest" style="cursor:pointer"><span>Deneme bildirimi</span><span class="kor">→</span></li>`:''}</ul>`+
 `<div class="lbl mt2">Ritim</div><ul class="set"><li><span>Gün dönümü<span class="s">Gece yarısından sonrası önceki güne yazılır</span></span><span class="mono">05:00</span></li><li><span>Yatış · kalkış hedefi<span class="s">Aşama ${C.stage?ROMAN[C.stage-1]:'Başlangıç'} · ${C.streak}/5 gün</span></span><span class="mono">${STAGES[C.stage][0]} · ${STAGES[C.stage][1]}</span></li><li><span>Başlangıç tarihi</span><span class="mono">${trDate(P.baslangic)}</span></li></ul>`+
 `<div class="lbl mt2">Ses</div><ul class="set"><li><span>Ses efektleri</span><button class="tg ${s.efekt!==false?'on':''}" data-act="ses:efekt" aria-label="Ses efektleri"></button></li><li><span>Mihenk'in sesi<span class="s">Rütbe, haftalık hüküm ve tahlil anlarında · telefonun Türkçe sesi</span></span><button class="tg ${s.mihenk?'on':''}" data-act="ses:mihenk" aria-label="Mihenk'in sesi"></button></li><li data-act="sestest" style="cursor:pointer"><span>Sesi dene<span class="s">Sessiz modda da çalmalı</span></span><span class="kor">→</span></li></ul>`+
 `<div class="lbl mt2">Veri</div><ul class="set"><li><span>Öğün fotoğrafları<span class="s">Sadece bu telefonda · 90 günden eskisi silinir</span></span><span class="mono">90 gün</span></li><li><span>Notion özeti<span class="s">Ayrı "Sağlık" sayfası · tahlil sayıları gitmez</span></span><span class="mono">PAZ AKŞAM</span></li><li data-act="export" style="cursor:pointer"><span>Verini kopyala (JSON)</span><span class="kor">→</span></li><li data-act="onboard" style="cursor:pointer"><span>İlk açılışı yeniden gör</span><span class="kor">→</span></li></ul>`+
 `<p class="mono mut" style="font-size:11px;margin-top:14px">EŞİK ${VERSION} · bir tıbbi takip aracı değildir. Yorum ve tedavi hekimindir.</p>`};
function kapanisSaati(){const m=toMin(STAGES[C?C.stage:0][0])-45;return pad(Math.floor(m/60)%24)+':'+pad(m%60)}
const u8=b=>{const p='='.repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function enablePush(){const st=window.navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!window.Notification){toast(st?'Bu cihaz bildirim desteklemiyor':'Önce Ana Ekrana ekle, oradan aç');return}
 if(!CFG.gh){toast('Önce GitHub bağlantısını kaydet');return}
 const perm=await Notification.requestPermission();if(perm!=='granted'){toast('Bildirim izni verilmedi');return}
 const reg=await navigator.serviceWorker.ready;
 // Bildirim anahtarı bu telefonda üretilir; sadece senin özel deponda saklanır.
 if(!CFG.vapid){const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);const raw=new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey));const jwk=await crypto.subtle.exportKey('jwk',kp.privateKey);
  CFG.vapid={public:btoa(String.fromCharCode(...raw)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),private:jwk.d};await IDB.set('cfg',CFG)}
 let sub=await reg.pushManager.getSubscription();if(sub){const k=sub.options&&sub.options.applicationServerKey;const kb=k?btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):'';if(kb!==CFG.vapid.public){await sub.unsubscribe();sub=null}}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(CFG.vapid.public)});
 const ok=await pushFile('push/abonelik.json',{abonelik:sub.toJSON(),vapid:CFG.vapid},'push-abonelik');if(!ok){toast('Abonelik kaydedilemedi: '+syncText());return}
 P.bildirim={acik:true,zaman:hm()};saveP();await pushAyar(true);toast('Bildirimler açık');render()}
async function pushAyar(force){if(!CFG.gh||!P||!P.bildirim||!P.bildirim.acik)return;const a={sabah:'09:45',aksam:'18:00',kapanis:kapanisSaati(),url:APP_URL};const key=JSON.stringify(a);if(!force&&P.bildirimAyar===key)return;if(await pushFile('push/ayar.json',a,'push-ayar')){P.bildirimAyar=key;saveP()}}

/* ---------- ilk açılış ---------- */
let OB=null;
function obRender(){const s=OB.s;const steps=7;const head=`<div class="seg" style="margin-top:14px">${Array.from({length:steps},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div><div class="code" style="margin:12px 2px 0"><b>${pad(s+1)}</b> / 07</div>`;
 const nav=(lbl='DEVAM',skip=true)=>`<div style="margin-top:28px"><button class="btn k w" data-act="ob:next" style="min-height:56px;font-size:16px">${lbl}</button>${skip?'<button class="back" data-act="ob:skip" style="display:block;margin:10px auto">ATLA · SONRA AYARLAR\'DAN</button>':''}</div>`;
 let b='';
 if(s===0)b=`<div style="height:300px;margin:16px -18px 0;background:#000;overflow:hidden"><img src="img/evre-1.jpg" alt="Başlangıç evresindeki karakter" style="width:100%;height:100%;object-fit:cover;object-position:50% 38%"></div><div class="big" style="font-size:58px;margin-top:16px">Eşiğe geliş</div><p class="mh" style="font-size:13.5px"><b>MİHENK ›</b>Öz'ün sönük ama sönmemiş. Eşikten geçmeye hazır mısın?</p><ul class="set mt"><li><span>Seviye ve rütbe asla düşmez</span><span class="kor">I</span></li><li><span>Günlük kayıp en fazla −30</span><span class="kor">II</span></li><li><span>Dürüst kayıt her zaman kazandırır</span><span class="kor">III</span></li></ul>`+nav('BAŞLA',false);
 if(s===1)b=`<div class="big" style="font-size:52px;margin-top:20px">Bağlantılar</div><p class="mut mt">İki ücretsiz anahtar: biri verini özel GitHub deponda yedekler (telefon değişse de kaybolmaz, tahlil geçmişin de oradan gelir), diğeri öğün fotoğrafını tanır. İkisini de sonra Ayarlar'dan ekleyebilirsin.</p><label class="mt" style="display:block"><span class="lbl">GitHub erişim anahtarı</span><input id="o_gh" type="password" placeholder="github_pat_…" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:4px"></label><label class="mt" style="display:block"><span class="lbl">Gemini anahtarı</span><input id="o_gm" type="password" placeholder="AIza…" autocapitalize="off" autocorrect="off" spellcheck="false" style="margin-top:4px"></label><p class="mono mut mt" style="font-size:11.5px" id="obst">${esc(OB.st||'Anahtarlar sadece bu telefonda saklanır.')}</p>`+nav('KAYDET VE DEVAM');
 if(s===2)b=`<div class="big" style="font-size:52px;margin-top:20px">Ritmin</div><p class="mut mt">Uyku planı bugünkü yatış saatine göre başlar ve 5 günde bir yarım saat öne çekilir.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" class="mt"><label><span class="lbl">Genelde yatış</span><input type="time" id="o_y" value="${esc(OB.yatis||'02:30')}"></label><label><span class="lbl">Genelde kalkış</span><input type="time" id="o_k" value="${esc(OB.kalkis||'09:30')}"></label></div><div class="lbl mt">Antrenman günlerin</div><div class="chips" style="margin-top:6px">${['PZT','SAL','ÇAR','PER','CUM','CMT','PAZ'].map(g=>`<button class="chip ${(OB.gunler||['PZT','ÇAR','CUM']).includes(g)?'on':''}" data-act="ob:gun:${g}">${g}</button>`).join('')}</div>`+nav();
 if(s===3)b=`<div class="big" style="font-size:52px;margin-top:20px">Bedenin ve sınırların</div><ul class="set mt"><li><span>Alkol yok · hekim kararı<span class="s">Uygulama alkolü pazarlık konusu yapmaz</span></span><span class="kor">✓</span></li><li><span>Takviye yok</span><span class="kor">✓</span></li><li><span>Karaciğer takibi var · ALT/AST</span><span class="kor">✓</span></li></ul><label class="mt" style="display:block"><span class="lbl">Kaç haftadır alkolsüzsün?</span><input inputmode="numeric" id="o_a" value="${esc(OB.alkol??13)}" style="margin-top:4px"></label><p class="mono mut mt" style="font-size:12px">${(L.satirlar||[]).length?`Tahlil geçmişin yüklendi: ${L.satirlar.length} ölçüm (kimlik bilgisi yok).`:'Tahlil geçmişin GitHub bağlantısı kurulunca gelir.'}</p>`+nav();
 if(s===4)b=`<div class="big" style="font-size:52px;margin-top:20px">Dumanın çözülüşü</div><p class="mut mt" style="font-size:15.5px">Yedi gün sadece izliyoruz. Kayıp yok. Bu haftanın ortalaması başlangıç çizgin olur ve <span style="color:var(--ink)">asla yukarı çekilmez.</span></p><div class="lbl mt2">Bugün şu ana kadar kaç dal?</div><div class="stepper" style="margin-top:8px"><button data-act="ob:dal:-1">−</button><span class="big" style="font-size:52px">${pad(OB.dal||0)}</span><button data-act="ob:dal:1">+</button></div><div class="lbl mt">Genelde günde kaç dal?</div><input inputmode="numeric" id="o_t" value="${esc(OB.tahmin??17)}" style="margin-top:6px"><div class="lbl mt">En sık üç tetikleyicin</div><div class="chips" style="margin-top:8px">${TRIG.map(t=>`<button class="chip ${(OB.tetik||[]).includes(t[0])?'on':''}" data-act="ob:tet:${t[0]}">${t[1]}</button>`).join('')}</div>`+nav('GÖZLEMİ BAŞLAT');
 if(s===5)b=`<div class="big" style="font-size:52px;margin-top:20px">İlk öğün</div><p class="mut mt">Öğün fotoğrafını Mihenk tanır, puanı sabit kurallar verir. Fotoğrafsız da olur: hızlı etiket ya da "yine aynısı". İlk öğününü Nizam ekranından ekleyebilirsin.</p><div class="lbl mt">Dükkânda sık yediğin 3 yemek</div><input id="o_f" placeholder="tavuk döner, mercimek çorbası, simit" value="${esc(OB.fav||'')}" style="margin-top:6px">`+nav();
 if(s===6)b=`<div style="height:340px;margin:16px -18px 0;background:#000;overflow:hidden;position:relative"><img src="img/evre-1.jpg" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 38%"><svg width="120" height="120" viewBox="0 0 200 200" style="position:absolute;right:12px;top:12px">${stamp('I','RÜTBE · KIVILCIM · EŞİK · ',-8)}</svg></div><div class="lbl mt" style="color:var(--kor2)">Rütbe I</div><div class="big" style="font-size:72px">KIVILCIM</div><p class="mono mt" style="font-size:12.5px">İlk mühür: <span class="kor">+50 Eşikten Geçiş</span> · Eşik Haftası başladı</p>`+nav('İLK GÜNÜ AÇ',false);
 $('#view').innerHTML=head+b;tabs('');$('#tab').style.display='none'}
async function obFinish(){const T=today();P=Object.assign(P||{},{tip:'profil',baslangic:P&&P.baslangic||T,kurulum:true,ses:P&&P.ses||{efekt:true,mihenk:false},alkolsuzHafta:Number(OB.alkol??13)||0,dalTahmin:Number(OB.tahmin)||17,tetik:OB.tetik||[],gunler:OB.gunler||['PZT','ÇAR','CUM'],favori:(OB.fav||'').split(',').map(s=>s.trim()).filter(Boolean),ritim:{yatis:OB.yatis||'02:30',kalkis:OB.kalkis||'09:30'}});
 const y=toMin(P.ritim.yatis);let st=0;STAGES.forEach((s,i)=>{if(y<=toMin(s[0])+15)st=i});P.asamaBaslangic=st;
 const d=day(T);if(OB.dal&&!d.dal.length){for(let i=0;i<OB.dal;i++)d.dal.push({s:hm(),t:(OB.tetik||[])[0]||'diger'})}d.gorev=d.gorev||{};d.esikBonus=true;saveDay(T);saveP();
 $('#tab').style.display='';OB=null;recompute();play('rutbe');go('bugun')}

/* ---------- rütbe anı ---------- */
function rankUp(from,to){play('rutbe');speak(`Mühür kırıldı. Yeni rütbe: ${RANKS[to][0]}.`);const ev=C.evre;const o=document.createElement('div');o.className='ov';
 o.innerHTML=`<img src="img/evre-${Math.max(1,ev)}.jpg" alt="" id="rkA" style="position:absolute;left:50%;top:-40px;height:900px;transform:translateX(-50%);transition:opacity .5s"><img src="img/evre-${ev+1}.jpg" alt="" id="rkB" style="position:absolute;left:50%;top:-40px;height:900px;transform:translateX(-50%);opacity:0;transition:opacity .6s"><div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.85) 0,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 55%,#000 82%)"></div><svg viewBox="0 0 390 844" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M230 -10 L205 120 L238 190 L190 300 L226 380 L180 520 L214 600 L196 860" fill="none" stroke="#FF8A5C" stroke-width="3" stroke-dasharray="1200" stroke-dashoffset="1200" id="crk" style="transition:stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)"/></svg><div id="fl" style="position:absolute;inset:0;background:#FF8A5C;opacity:0;mix-blend-mode:screen;pointer-events:none"></div>
 <div style="position:absolute;left:22px;right:22px;bottom:calc(110px + env(safe-area-inset-bottom));max-width:440px"><img src="img/rutbe-${to+1}.svg" alt="" width="64" height="64"><div class="lbl" style="color:var(--kor2)">${esc(RANKS[from][0])} →</div><div class="big" id="rkT" style="font-size:96px;white-space:nowrap;overflow:hidden">${esc(RANKS[to][0].toLocaleUpperCase('tr'))}</div><div class="mono" style="font-size:12px;margin-top:8px">Rütbe ${ROMAN[to]} / VII · Seviye ${C.level}</div></div>
 <svg width="120" height="120" viewBox="0 0 200 200" id="rS" style="position:absolute;right:18px;top:calc(90px + env(safe-area-inset-top));opacity:0">${stamp(ROMAN[to],'RÜTBE · '+RANKS[to][0].toLocaleUpperCase('tr')+' · EŞİK · ',-6)}</svg>
 <button class="btn" data-close style="position:absolute;left:22px;right:22px;bottom:calc(36px + env(safe-area-inset-bottom));background:rgba(12,13,16,.8)">DEVAM</button>`;
 document.body.appendChild(o);const t=o.querySelector('#rkT');let f=96;while(t.scrollWidth>t.clientWidth&&f>40){f-=4;t.style.fontSize=f+'px'}
 requestAnimationFrame(()=>{o.querySelector('#crk').style.strokeDashoffset=0});setTimeout(()=>{o.querySelector('#fl').animate([{opacity:0},{opacity:.85},{opacity:0}],{duration:520});o.querySelector('#rkA').style.opacity=0;o.querySelector('#rkB').style.opacity=1},720);
 setTimeout(()=>o.querySelector('#rS').animate([{transform:'scale(2)',opacity:0},{transform:'scale(.95)',opacity:1,offset:.7},{transform:'scale(1)',opacity:.95}],{duration:300,fill:'forwards'}),1250);
 o.querySelector('[data-close]').onclick=()=>o.remove()}

/* ---------- yönlendirme ---------- */
let route='bugun';
function go(r){if(location.hash!=='#'+r)history.replaceState(null,'','#'+r);route=r;render();window.scrollTo(0,0)}
function render(){if(OB){obRender();return}if(!P||!C)return;const f=R[route]||R.bugun;$('#view').innerHTML=f();tabs(route);therm()}
window.addEventListener('hashchange',()=>{const r=location.hash.slice(1);if(R[r]&&r!==route){route=r;render()}});

/* ---------- eylemler ---------- */
function stampRow(li){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 200 200');s.setAttribute('class','stp');s.innerHTML=stamp('✓','MÜHÜRLENDİ · EŞİK · ',-14);li.appendChild(s);s.animate([{transform:'scale(1.8)',opacity:0},{transform:'scale(.92)',opacity:1,offset:.7},{transform:'scale(1)',opacity:.85}],{duration:260});setTimeout(()=>s.animate([{opacity:.85},{opacity:0}],{duration:400,fill:'forwards'}),900)}
function commit(k,sound){saveDay(k);recompute();if(sound)play(sound);render()}
async function act(a,el){const k=today(),d=day(k);d.gorev=d.gorev||{};const[c,x,y]=a.split(':');
 const toggle=(key,snd='muhur')=>{d.gorev[key]=!d.gorev[key];if(d.gorev[key]&&el)stampRow(el);setTimeout(()=>commit(k,d.gorev[key]?snd:null),d.gorev[key]?250:0)};
 switch(c){
 case'safak':if(!d.uyku||!d.uyku.kalkis){d.uyku=Object.assign(d.uyku||{},{kalkis:hm()})}toggle('safak');break;
 case'su':d.su=(d.su||0)+250;if(d.su>4000)d.su=0;commit(k,'xp');break;
 case'demir':go('beden');break;
 case'devriye':d.devriye=d.devriye===10?20:d.devriye===20?30:d.devriye===30?0:10;if(d.devriye&&el)stampRow(el);setTimeout(()=>commit(k,d.devriye?'muhur':null),200);break;
 case'mola':toggle('mola');break;
 case'rot':{d.rot=d.rot||[];const i=d.rot.indexOf(x);if(i>=0)d.rot.splice(i,1);else{d.rot.push(x);if(el)stampRow(el)}setTimeout(()=>commit(k,i<0?'muhur':null),200)}break;
 case'arinma':d.arinma=!d.arinma;if(d.arinma&&el)stampRow(el);setTimeout(()=>commit(k,d.arinma?'muhur':null),200);break;
 case'kapanis':go('uyku');break;
 case'kap':toggle('k_'+x);break;
 case'muhur':go('muhur');break;
 case'prot':d.protokol=x;commit(k,'tik');break;
 case'split':d.antr=d.antr||{};d.antr.split=d.antr.split===x?null:x;if(d.antr.split)d.antr.parts=SPLITS[x][1];commit(k,d.antr.split?'muhur':null);break;
 case'kardiyo':d.antr=d.antr||{};d.antr.kardiyo=!d.antr.kardiyo;commit(k,d.antr.kardiyo?'xp':null);break;
 case'trig':window._trig=x;render();break;
 case'dal':d.dal.push({s:hm(),t:window._trig||topTrig()});commit(k,C.esik||d.dal.length>8?'tik':'golge');break;
 case'dalgeri':d.dal.pop();commit(k);break;
 case'icecek':d.icecek=Math.max(0,(d.icecek||0)+Number(x));commit(k,Number(x)>0?'golge':null);break;
 case'qt':el.classList.toggle('on');break;
 case'qtsave':{const g=[...document.querySelectorAll('#qt .chip.on')].map(b=>b.dataset.act.split(':')[1]);if(!g.length){toast('Önce etiket seç');break}window._meal={ad:g.map(x2=>GN[x2]).join(' · '),kalem:g.map(x2=>({ad:GN[x2],grup:x2,guven:'yuksek'})),kaynak:'etiket'};render()}break;
 case'fav':{const fav=[];Object.values(D).sort((a2,b2)=>b2.k<a2.k?-1:1).forEach(dd=>(dd.ogun||[]).forEach(o=>{if(fav.length<6&&!fav.find(f=>f.ad===o.ad))fav.push(o)}));const f=fav[Number(x)];if(f){window._meal={ad:f.ad,kalem:f.kalem,kaynak:'tekrar'};render()}}break;
 case'kalemsil':window._meal.kalem.splice(Number(x),1);render();break;
 case'oneri':P.oneri=P.oneri||{};P.oneri[x]=(P.oneri[x]||0)+1;saveP();el.parentElement.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));break;
 case'mealcancel':window._meal=null;render();break;
 case'mealsave':{const m=window._meal;const sc=scoreMeal(m.kalem);d.ogun.push({ad:m.ad,kalem:m.kalem,puan:sc.puan,xp:sc.xp,saat:hm(),kaynak:m.kaynak,foto:m.foto||null});window._meal=null;commit(k,sc.xp<0?'golge':'muhur')}break;
 case'ogunsil':if(confirmInline(el,'Öğünü sil?')){d.ogun.splice(Number(x),1);commit(k)}break;
 case'uykukaydet':{const yv=$('#uy').value,kv=$('#uk').value;if(!yv||!kv){toast('İki saati de gir');break}d.uyku={yatis:yv,kalkis:kv};commit(k,'xp');toast('Uyku kaydedildi')}break;
 case'adim':{const n=parseInt(($('#ad').value||'').replace(/\D/g,''),10);if(isNaN(n)){toast('Sayı gir');break}d.adim=n;commit(k,'xp');toast('Adım kaydedildi')}break;
 case'mdal':window._mh.dal=Math.max(0,window._mh.dal+Number(x));render();break;
 case'malk':window._mh.alkol=!window._mh.alkol;render();break;
 case'muhurla':{const m=window._mh;while(d.dal.length<m.dal)d.dal.push({s:hm(),t:'diger',sonradan:true});while(d.dal.length>m.dal)d.dal.pop();d.muhur={zaman:hm(),alkol:m.alkol};window._mh=null;saveDay(k);recompute();play('muhur');render();const s=$('#bstamp');if(s)s.animate([{transform:'scale(2.2) rotate(8deg)',opacity:0},{transform:'scale(.94)',opacity:1,offset:.7},{transform:'scale(1)',opacity:.92}],{duration:300,fill:'forwards'})}break;
 case'muhurac':d.muhur=null;window._mh=null;commit(k);break;
 case'hukum':{const t=$('.mh')?.textContent.replace('MİHENK ›','').trim();await say(t)}break;
 case'cfgkaydet':{const r=($('#c_repo').value||'').trim(),g=($('#c_gh').value||'').trim(),m=($('#c_gm').value||'').trim();if(r)CFG.repo=r;if(g)CFG.gh=g;if(m)CFG.gemini=m;await IDB.set('cfg',CFG);toast('Kaydedildi');if(CFG.gh){const ch=await pull();await flush();if(ch)recompute()}render()}break;
 case'sync':{setSync('Eşitleniyor…');const ch=await pull();await flush();if(ch)recompute();render()}break;
 case'push':await enablePush();break;
 case'sestest':{play('muhur');setTimeout(()=>say('Mihenk burada. Ses sessiz modda da çalışıyor.'),900)}break;
 case'pushtest':{try{const reg=await navigator.serviceWorker.ready;await reg.showNotification('EŞİK',{body:'Deneme: bildirimler çalışıyor.',icon:'img/uygulama-ikonu-192.png'})}catch(e){toast('Gösterilemedi')}}break;
 case'sefer':d.sefer=!d.sefer;commit(k,d.sefer?'muhur':null);break;
 case'hz':{P.hazirlik=P.hazirlik||{};const hk=L.randevu+x;P.hazirlik[hk]=!P.hazirlik[hk];d.hzList=d.hzList||[];const i=d.hzList.indexOf(hk);if(P.hazirlik[hk]&&i<0)d.hzList.push(hk);if(!P.hazirlik[hk]&&i>=0)d.hzList.splice(i,1);saveP();commit(k,P.hazirlik[hk]?'muhur':null)}break;
 case'labadd':{const t=$('#lt').value,a2=parseFloat(($('#la').value||'').replace(',','.')),s2=parseFloat(($('#ls').value||'').replace(',','.')),g2=parseFloat(($('#lg').value||'').replace(',','.'));if(!t||(isNaN(a2)&&isNaN(s2))){toast('Tarih ve en az ALT ya da AST');break}
  const rows=[...L.satirlar].sort((p,q)=>p.t<q.t?-1:1).filter(r=>r.t<t),pv=rows[rows.length-1];const row={t,alt:isNaN(a2)?null:a2,ast:isNaN(s2)?null:s2,ggt:isNaN(g2)?null:g2,girildi:k};
  if(row.alt!=null&&row.ast!=null&&row.alt<=41&&row.ast<=40)row.bonus=200;else if(pv&&((row.alt!=null&&pv.alt&&row.alt<=pv.alt*.9)||(row.ast!=null&&pv.ast&&row.ast<=pv.ast*.9)))row.bonus=100;
  L.satirlar.push(row);saveL();recompute();play('muhur');render();if(row.bonus){toast(row.bonus>=200?'Referans aralığı · +200':'Arınma Dalgası · +100');speak(row.bonus>=200?'İki değer de referans aralığında. Öz Çekirdeği kalıcı olarak değişti.':'Arınma dalgası. Değerlerin önceki ölçüme göre düştü.')}else{speak('Yeni bulgu kaydedildi. Hekiminle paylaş.')}}break;
 case'notadd':{const v=$('#ln').value.trim();if(!v)break;L.notlar=L.notlar||[];L.notlar.push({t:k,metin:v.slice(0,2000)});saveL();recompute();play('muhur');render()}break;
 case'randevu':L.randevu=$('#lr').value||null;saveL();render();break;
 case'ses':P.ses=P.ses||{};P.ses[x]=x==='efekt'?P.ses.efekt===false:!P.ses[x];saveP();render();if(x==='mihenk'&&P.ses.mihenk)say('Mihenk dinliyor.');break;
 case'export':{const data=JSON.stringify({profil:P,gunler:D,tahlil:L},null,1);try{await navigator.clipboard.writeText(data);toast('Veri panoya kopyalandı')}catch(e){toast('Kopyalanamadı')}}break;
 case'copyurl':try{await navigator.clipboard.writeText(APP_URL);toast('Adres kopyalandı')}catch(e){toast(APP_URL)}break;
 case'onboard':OB={s:0};render();break;
 case'ob':obAct(x,y);break;
 }}
function confirmInline(el,msg){if(el.dataset.sure)return true;el.dataset.sure='1';const s=el.querySelector('.x');if(s)s.textContent=msg;setTimeout(()=>{delete el.dataset.sure;render()},2500);return false}
async function obConnect(gh,gm){gh=(gh||'').trim();gm=(gm||'').trim();if(gh)CFG.gh=gh;if(gm)CFG.gemini=gm;await IDB.set('cfg',CFG);
 if(CFG.gh){OB.st='GitHub kontrol ediliyor…';obRender();const ch=await pull();OB.st=syncText();if(P&&P.kurulum){$('#tab').style.display='';OB=null;recompute();go('bugun');toast('Kayıtların geri geldi');return}}
 OB.s=2;play('tik');obRender();window.scrollTo(0,0)}
function obAct(x,y){const v=id=>{const e=$(id);return e?e.value:undefined};
 if(OB.s===2){OB.yatis=v('#o_y');OB.kalkis=v('#o_k')}if(OB.s===3)OB.alkol=v('#o_a');if(OB.s===4)OB.tahmin=v('#o_t');if(OB.s===5)OB.fav=v('#o_f');
 if(OB.s===1&&x==='next'){obConnect(v('#o_gh'),v('#o_gm'));return}
 if(x==='gun'){OB.gunler=OB.gunler||['PZT','ÇAR','CUM'];const i=OB.gunler.indexOf(y);i>=0?OB.gunler.splice(i,1):OB.gunler.push(y);obRender();return}
 if(x==='dal'){OB.dal=Math.max(0,(OB.dal||0)+Number(y));obRender();return}
 if(x==='tet'){OB.tetik=OB.tetik||[];const i=OB.tetik.indexOf(y);i>=0?OB.tetik.splice(i,1):OB.tetik.length<3&&OB.tetik.push(y);obRender();return}
 if(x==='next'||x==='skip'){if(OB.s>=6){obFinish();return}OB.s++;play('tik');obRender();window.scrollTo(0,0)}}

document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go);return}const a=e.target.closest('[data-act]');if(a&&!a.disabled){e.preventDefault();act(a.dataset.act,a)}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('li[data-act]')){e.preventDefault();act(e.target.dataset.act,e.target)}});

/* ---------- fotoğraf ---------- */
const loadScript=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=()=>no(new Error('yüklenemedi'));document.head.appendChild(sc);setTimeout(()=>no(new Error('zaman aşımı')),20000)});
async function decode(f){try{return await createImageBitmap(f)}catch(e){}try{const u=URL.createObjectURL(f);const im=new Image();im.src=u;await im.decode();return im}catch(e){}
 try{const m=await import('https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/csp/heic-to.min.js');const fn=m.heicTo||(m.default&&m.default.heicTo)||m.default;const j=await fn({blob:f,type:'image/jpeg',quality:.9});return await createImageBitmap(j)}catch(e){}
 try{if(!window.HeicTo)await loadScript('https://cdn.jsdelivr.net/npm/heic-to@1.6.7/dist/iife/heic-to.js');const H=window.HeicTo,fn=typeof H==='function'?H:H.heicTo;return await createImageBitmap(await fn({blob:f,type:'image/jpeg',quality:.9}))}catch(e){}
 throw new Error('Bu fotoğraf açılamadı')}
async function resize(bmp,max,type,q){const w=bmp.width||bmp.naturalWidth,h=bmp.height||bmp.naturalHeight,k=Math.min(1,max/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,type,q))}
const PROMPT=`Sen EŞİK uygulamasının sesi MİHENK'sin: kısa, ağırbaşlı, yargılamayan. Fotoğraftaki öğünü tanı. SADECE şu JSON'u döndür:
{"ogun_adi":"kısa Türkçe ad","kalemler":[{"ad":"","grup":"sebze|meyve|baklagil|tam_tahil|rafine_tahil|balik|kirmizi_et|tavuk|islenmis_et|yumurta|sut_urunu|zeytinyagi|kuruyemis|hamur_isi|kizartma|tatli|sekerli_icecek|sekersiz_icecek|diger","guven":"yuksek|orta|dusuk"}],"soru":"en fazla bir netleştirme sorusu ya da boş","oneri":"bir sonraki benzer öğün için, bu yemeğe bağlı tek cümlelik küçük öneri; dayatma yok"}
Görünmeyen yağ, şeker ya da içeriği uydurma. Kola gibi içeceklerin şekerli mi şekersiz mi olduğu belli değilse soru alanında sor. Yemek yoksa kalemler boş olsun. Türkçe yaz.`;
const blob64=bl=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(bl)});
async function gemini(blob){const body={contents:[{parts:[{text:PROMPT},{inline_data:{mime_type:'image/jpeg',data:await blob64(blob)}}]}],generationConfig:{responseMimeType:'application/json',temperature:.2}};
 const bekle=ms=>new Promise(r=>setTimeout(r,ms));const durum=new Set();const H={'Content-Type':'application/json','x-goog-api-key':CFG.gemini};
 const dene=async m=>{for(let deneme=0;deneme<2;deneme++){let r;
   try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:H,body:JSON.stringify(body)})}catch(e){throw new Error('İnternet yok; hızlı etiketle kaydet')}
   if(r.status===404){durum.add('yok');return null}
   if(r.status===429){durum.add('kota');return null}
   if(r.status>=500){durum.add('yogun');if(deneme===0){await bekle(1800);continue}return null}
   if(!r.ok){const t=await r.text();throw new Error(/API key|API_KEY|PERMISSION/i.test(t)?"Gemini anahtarı geçersiz; Ayarlar'dan kontrol et":'Gemini hatası '+r.status)}
   const jj=await r.json();const txt=(jj.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('');
   try{const out=JSON.parse(txt.replace(/^[^{]*/,'').replace(/[^}]*$/,''));if(CFG.model!==m){CFG.model=m;IDB.set('cfg',CFG)}return out}catch(e){throw new Error('Mihenk yanıtı okunamadı; tekrar dene')}}return null};
 const denendi=new Set();
 for(const m of [CFG.model,'gemini-flash-latest','gemini-flash-lite-latest','gemini-2.5-flash','gemini-2.5-flash-lite'].filter(Boolean)){if(denendi.has(m))continue;denendi.add(m);const o=await dene(m);if(o)return o}
 // Model adları değişmiş olabilir: anahtarın erişebildiği modelleri Google'dan sor, en yeni "flash"ı seç.
 try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':CFG.gemini}});
  if(r.ok){const j=await r.json();const ad=(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>String(x.name||'').replace(/^models\//,''))
    .filter(n=>/flash/i.test(n)&&!/(image|tts|audio|live|embed|thinking|preview-tts)/i.test(n)&&!denendi.has(n));
   const puan=n=>{const v=n.match(/gemini-(\d+(?:\.\d+)?)/);return (v?parseFloat(v[1]):0)*10-(/lite/.test(n)?1:0)-(/preview|exp/.test(n)?.5:0)};
   ad.sort((x,y)=>puan(y)-puan(x));
   for(const m of ad.slice(0,4)){denendi.add(m);const o=await dene(m);if(o)return o}}}catch(e){}
 if(durum.has('yogun'))throw new Error('Gemini şu an yoğun; birkaç dakika sonra dene ya da hızlı etiketle kaydet');
 if(durum.has('kota'))throw new Error('Ücretsiz kota doldu; biraz sonra dene ya da hızlı etiketle kaydet');
 throw new Error('Gemini anahtarın uygun bir modele ulaşamadı; Ayarlar → Gemini anahtarını yeniden yapıştır')}
document.addEventListener('change',async e=>{if(e.target.id!=='foto')return;const f=e.target.files&&e.target.files[0];if(!f)return;
 window._busy=true;render();const t0=performance.now();
 try{const bmp=await decode(f);const big=await resize(bmp,1024,'image/jpeg',.78),small=await resize(bmp,400,'image/webp',.6);
  if(!CFG.gemini)throw new Error('Önce Ayarlar\'dan Gemini anahtarı ekle');
  const j=await gemini(big);
  if(!j||!Array.isArray(j.kalemler))throw new Error('Mihenk yanıtı okunamadı');
  const valid=new Set(GROUPS.map(g=>g[0]).concat('diger'));const kalem=j.kalemler.filter(x=>x&&valid.has(x.grup)).slice(0,12).map(x=>({ad:String(x.ad||'').slice(0,40),grup:x.grup,guven:x.guven}));
  const fid='f-'+Date.now();const rd=new FileReader();const b64=await new Promise(r=>{rd.onload=()=>r(rd.result);rd.readAsDataURL(small)});if(b64.length<200000)save(fid,{tip:'foto',k:today(),data:b64},0);
  window._meal={ad:String(j.ogun_adi||'Öğün').slice(0,60),kalem,soru:String(j.soru||'').slice(0,160),oneri:String(j.oneri||'').slice(0,200),kaynak:'foto',sn:(performance.now()-t0)/1000,foto:fid};
 }catch(err){toast((err&&err.message)||'Analiz yapılamadı')}
 window._busy=false;render()});

/* ---------- açılış ---------- */
async function boot(){
 if('serviceWorker' in navigator){
  // Yeni sürüm yayınlanınca uygulama her açılışta bunu fark eder ve kendini bir kez yeniler.
  const hadCtrl=!!navigator.serviceWorker.controller;let yenilendi=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl&&!yenilendi){yenilendi=true;location.reload()}});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{reg.update().catch(()=>{});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})}).catch(()=>{})}
 try{const c=await IDB.get('cfg');if(c)CFG=Object.assign(CFG,c);SHA=await IDB.get('meta:sha')||{};DIRTY=await IDB.get('meta:dirty')||{};
  const all=await IDB.all();for(const[id,v]of Object.entries(all)){if(id.startsWith('meta:')||id==='cfg')continue;if(id.startsWith('f-')){if(v&&v.k<addDays(today(),-90))IDB.del(id);continue}applyDoc(id,v)}}
 catch(e){note('Telefon hafızası açılamadı: '+(e&&e.message||e))}
 if((!P||!P.kurulum)&&CFG.gh){note('Kayıtların getiriliyor…');await pull();note('')}
 if(!P||!P.kurulum){P=P||{};OB={s:0};render();return}
 C=compute();const r=location.hash.slice(1);route=R[r]?r:'bugun';render();
 if(CFG.gh){pull().then(async ch=>{await flush();if(ch){recompute();render()}pushAyar()}).catch(()=>{})}}
window.addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(render,200)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(C&&C.today.k!==today()){recompute();render()}if(CFG.gh&&C)pull().then(async ch=>{await flush();if(ch){recompute();render()}}).catch(()=>{})});
window.addEventListener('online',()=>{if(CFG.gh)flush()});
boot();
}
