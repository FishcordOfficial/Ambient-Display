(function(){
"use strict";
const $=id=>document.getElementById(id);
const CFG=window.GCLOCK_CONFIG||{};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const def={fmt:"12",sec:false,mode:"photos",units:"C",city:"Trondheim",lat:63.4305,lon:10.3951,w:true,f:true,a:true,s:true,c:true,m:true,apps:[],cal:"",yt:"",hv:false,tv:"auto",dim:true,cr:true,owner:"Michael",by:"Ambient Display",lock:false,dev:false};
let S=Object.assign({},def),W=null;
const rd=(k,f)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):f}catch(e){return f}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/* BOOT */
const steps=["Display","Clock","Google","Weather","Photos","Ready"];
let bi=0;
function bootStep(){
  $("bm").textContent=bi<steps.length-1?"Starting "+steps[bi].toLowerCase():"Welcome, "+S.owner;
  $("pb").style.width=((bi+1)/steps.length*100)+"%";
  bi++;
  if(bi<steps.length)setTimeout(bootStep,330);
  else{$("boot").classList.add("done");setTimeout(()=>{$("boot").classList.add("out");const b=document.querySelector(".bar .t");b&&b.focus({preventScroll:true})},350)}
}
$("boot").onclick=()=>$("boot").classList.add("out");

/* CLOCK */
function tick(){
  const n=new Date();let h=n.getHours();const p=h>=12?"PM":"AM",is12=S.fmt==="12";
  if(is12)h=h%12||12;
  const z=v=>String(v).padStart(2,"0");
  $("clock").innerHTML=z(h)+":"+z(n.getMinutes())+(S.sec?'<s>:'+z(n.getSeconds())+'</s>':"")+(is12?'<s>'+p+'</s>':"");
  $("date").textContent=n.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
  if(n.getSeconds()===0||!$("mid").dataset.d){const o=(n.getMinutes()%5-2)*3;$("mid").style.transform="translate("+o+"px,"+(-o)+"px)";$("mid").dataset.d=1}
  const H=n.getHours();
  if(!$("hello").dataset.lock)$("hello").textContent=(H<5?"Good night":H<12?"Good morning":H<17?"Good afternoon":H<22?"Good evening":"Good night")+", "+S.owner;
  ui();
}

function lockAbout(){
  S.lock=!!CFG.lockAbout;if(S.lock){S.owner=CFG.owner||S.owner;S.by=CFG.madeBy||S.by;S.cr=true}
  wr("amb-s",S);aboutUi();
}
function aboutUi(){
  $("own").value=S.owner;$("by").value=S.by;$("v_cr").checked=S.cr;
  $("own").disabled=$("by").disabled=$("v_cr").disabled=!!S.lock;
  $("lk").style.display=S.lock?"":"none";
}
function ui(){
  const h=new Date().getHours();
  document.body.classList.toggle("night",S.dim&&(h>=23||h<6));
  document.body.classList.toggle("tv",tvMode());
  const c=$("credit");c.style.display=S.cr||S.lock?"":"none";c.textContent="Made by "+S.by+" · Owner: "+S.owner+(S.dev?" · Developer mode":"")+(U&&U.available?" · Update "+U.latest+" available":"");
  $("bc").textContent="Made by "+S.by+" for "+S.owner;
}

/* TV + NAVIGATION */
function tvMode(){
  const ua=/Tizen|SMART-TV|SmartTV|Android TV|GoogleTV|Web0S|CrKey|AFT|BRAVIA/i.test(navigator.userAgent);
  return S.tv==="on"||(S.tv!=="off"&&(ua||(innerWidth>=1280&&!matchMedia("(pointer:fine)").matches)));
}
function cands(){
  const sh=document.querySelector("#aw.on,.sheet.on");
  return [...(sh||document).querySelectorAll('button,a[href],[tabindex="0"],input,select')].filter(e=>e.tabIndex>=0&&e.getClientRects().length&&!e.closest("#boot")&&(sh||!e.closest(".sheet,#aw")));
}
function nav(k){
  const cur=document.activeElement,L=cands();
  if(!L.includes(cur)){const f=L.find(e=>!e.closest("h2"))||L[0];f&&f.focus();return}
  const r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,h=k==="ArrowLeft"||k==="ArrowRight";
  let best=null,bs=1e9;
  L.forEach(e=>{if(e===cur)return;const q=e.getBoundingClientRect(),x=q.left+q.width/2-cx,y=q.top+q.height/2-cy;
    const f=k==="ArrowRight"?x:k==="ArrowLeft"?-x:k==="ArrowDown"?y:-y,sd=h?Math.abs(y):Math.abs(x);
    if(f>2&&f+sd*2<bs){bs=f+sd*2;best=e}});
  if(best)best.focus();
}
document.addEventListener("keydown",e=>{
  const k=e.key,t=e.target,back=k==="Escape"||k==="GoBack"||k==="BrowserBack"||e.keyCode===4||e.keyCode===10009||(k==="Backspace"&&!/INPUT|SELECT/.test(t.tagName));
  if(back){if($("aw").classList.contains("on")){e.preventDefault();closeWin()}else if(document.querySelector(".sheet.on")){e.preventDefault();closeSheets()}return}
  if(t.tagName==="SELECT")return;
  if(k==="Enter"&&t.classList.contains("bk")){t.click();return}
  if(k==="Enter"&&t.classList.contains("row")){
    const c=t.querySelector("input.sw"),s=t.querySelector("select");
    if(c)c.click();else if(s){s.focus();s.showPicker&&s.showPicker()}
    return;
  }
  if(/^Arrow/.test(k)){
    if(t.tagName==="INPUT"&&t.type!=="checkbox"&&(k==="ArrowLeft"||k==="ArrowRight"))return;
    e.preventDefault();nav(k);
  }
});

/* APPS */
const APPS=[
 ["YouTube","smart_display","#ff0000","@yt"],
 ["YouTube Music","music_note","#ff4e45","https://music.youtube.com"],
 ["Google Play","shop","#01875f","https://play.google.com/store"],
 ["Gmail","mail","#ea4335","https://mail.google.com"],
 ["Calendar","event","#4285f4","@cal"],
 ["Drive","add_to_drive","#1fa463","https://drive.google.com"],
 ["Photos","photo_library","#f9ab00","https://photos.google.com"],
 ["Maps","map","#34a853","@maps"],
 ["Meet","videocam","#00897b","https://meet.google.com"],
 ["Google Home","home","#e37400","https://home.google.com"],
 ["News","newspaper","#1a73e8","https://news.google.com"],
 ["Search","search","#5f6368","https://www.google.com"]
];
const allApps=()=>APPS.concat((S.apps||[]).map(a=>[a[0],"language","#5f6368",a[1]]));
function renderApps(){
  $("apps").innerHTML=allApps().map((a,n)=>'<button class="tile" onclick="openApp('+n+')"><i style="background:'+a[2]+'"><span class="ms">'+a[1]+'</span></i>'+esc(a[0])+'</button>').join("");
}
let winExt="";
function appWin(a,fn,ext){
  winExt=ext;$("awi").style.background=a[2];$("awi").firstChild.textContent=a[1];$("awt").textContent=a[0];
  $("awb").innerHTML="";fn();closeSheets(true);$("aw").classList.add("on");
  setTimeout(()=>{const f=$("awb").querySelector("input")||$("awx");f.focus()},300);
}
window.awOpen=()=>{window.open(winExt,"_blank")};
window.closeWin=()=>{$("aw").classList.remove("on");setTimeout(()=>{$("awb").innerHTML=""},300);const b=document.querySelector(".bar .t");(lastF&&lastF.focus?lastF:b)&&(lastF&&lastF.focus?lastF:b).focus()};
window.openApp=function(n){
  const a=allApps()[n];if(!a)return;const t=a[3];
  if(t==="@cal")return appWin(a,calBody,"https://calendar.google.com");
  if(t==="@yt")return appWin(a,ytBody,"https://www.youtube.com/tv");
  if(t==="@maps")return appWin(a,mapsBody,"https://maps.google.com");
  const w=window.open(t,"_blank");
  if(w){try{w.opener=null}catch(e){}$("am").textContent=a[0]+" opened in its own window."}
  else $("am").textContent="Your browser blocked the window. Allow pop-ups for this page.";
};
/* YouTube */
function ytId(u){
  try{u=u.trim();const x=new URL(/^https?:\/\//i.test(u)?u:"https://"+u);
    const l=x.searchParams.get("list"),v=x.searchParams.get("v")||(x.hostname==="youtu.be"?x.pathname.slice(1):(x.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{6,})/)||[])[1]);
    return v||l?{v:v,l:l}:null}catch(e){return null}
}
window.ytPlay=function(){
  const r=ytId($("yu").value);if(!r){$("ym").textContent="Paste a YouTube video or playlist link.";return}
  S.yt=$("yu").value.trim();wr("amb-s",S);$("ym").textContent="";
  $("yf").src="https://www.youtube.com/embed/"+(r.v||"videoseries")+"?autoplay=1&rel=0"+(r.l?"&list="+r.l:"");
};
window.ytLofi=()=>{$("yu").value="https://www.youtube.com/watch?v=jfKfPfyJRdk";ytPlay()};
function ytBody(){
  $("awb").innerHTML='<div class="bar2"><input type="text" id="yu" placeholder="Paste a YouTube link"><button class="btn" onclick="ytPlay()">Play</button><button class="btn alt" onclick="ytLofi()">Lofi radio</button></div><div class="sub" id="ym" style="text-align:left">Paste a link or try Lofi radio.</div><iframe id="yf" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  $("yu").onkeydown=e=>{if(e.key==="Enter")ytPlay()};
  if(S.yt){$("yu").value=S.yt;ytPlay()}
}
/* Maps */
window.mapGo=function(){$("mf").src="https://maps.google.com/maps?q="+encodeURIComponent($("mq").value.trim()||S.city)+"&output=embed&z=13"};
function mapsBody(){
  $("awb").innerHTML='<div class="bar2"><input type="text" id="mq" placeholder="Search places"><button class="btn" onclick="mapGo()">Search</button></div><iframe id="mf" allowfullscreen referrerpolicy="no-referrer-when-downgrade"></iframe>';
  $("mq").value=S.city;$("mq").onkeydown=e=>{if(e.key==="Enter")mapGo()};mapGo();
}
window.addApp=function(){
  const n=$("an").value.trim();let u=$("au").value.trim();
  if(!n||!u){$("am").textContent="Enter a name and a web address.";return}
  if(!/^https?:\/\//i.test(u))u="https://"+u;
  try{u=new URL(u).href}catch(e){$("am").textContent="That web address doesn't look right.";return}
  if((S.apps||[]).length>=12){$("am").textContent="You can add up to 12 apps.";return}
  S.apps=(S.apps||[]).concat([[n,u]]);wr("amb-s",S);renderApps();
  $("an").value=$("au").value="";$("am").textContent=n+" added.";
};
window.clearApps=function(){S.apps=[];wr("amb-s",S);renderApps();$("am").textContent="Your apps were removed."};
function calBody(){
  const c=(S.cal||"").trim();
  if(!c){$("awb").innerHTML='<div class="sub" style="text-align:left;padding:12px">Add your Google Calendar address in Services first. Use your Gmail address or the calendar ID from your calendar settings. The calendar must be public, or you must be signed in to Google on this device.</div>';return}
  $("awb").innerHTML='<iframe id="cf" allowfullscreen></iframe>';
  $("cf").src="https://calendar.google.com/calendar/embed?src="+encodeURIComponent(c)+"&mode=AGENDA&ctz="+encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)+"&showTitle=0&showPrint=0&showTabs=0&showCalendars=0";
}

/* UPDATE LOG + UPDATER (the update is the newest files published on GitHub Pages) */
const VERSION="1.0.3";
const TAGS={new:"New",improved:"Improved",fixed:"Fixed"};
const LOG=[
 {v:"1.0.3",d:"Dec 2026",t:"Updated app attribution",i:[["fixed","Replaced Claude/Anthropic attribution with Ambient Display"],["improved","Locked About-screen creator credit now uses the updated config"]]},
 {v:"1.0.1",d:"Dec 2026",t:"Material-style update experience",i:[["improved","Google-inspired Material design for the software update screen"],["improved","Clearer update status, release notes and restart actions"]] },
 {v:"1.0.0",d:"Nov 2026",t:"First release",i:[["new","Google-style clock with live weather, forecast and air quality"],["new","Android TV layout with remote and D-pad control"],["new","Apps launcher with YouTube, Maps and Calendar windows"],["new","Update screen with verified settings backups"],["new","Hosted on GitHub Pages as plain HTML, CSS and JavaScript"]]}
];
let U=null,upMode="check";
const lis=a=>(a||[]).map(n=>'<li><span class="tag '+n[0]+'">'+(TAGS[n[0]]||"New")+'</span>'+esc(n[1])+'</li>').join("");
const errMsg=e=>(e&&e.message)||"Something went wrong. Try again.";
const siteRoot=()=>location.pathname.replace(/index\.html$/,"").replace(/beta\/$/,"");
const inBeta=()=>/\/beta\/(index\.html)?$/.test(location.pathname);
const base=beta=>siteRoot()+(beta?"beta/":"");
function parseVer(v){const m=String(v).match(/^(\d+)\.(\d+)\.(\d+)(?:-[a-z]+\.?(\d+))?/i);return m?[+m[1],+m[2],+m[3],m[4]===undefined?Infinity:+m[4]]:[0,0,0,Infinity]}
function newer(a,b){const x=parseVer(a),y=parseVer(b);for(let i=0;i<4;i++)if(x[i]!==y[i])return x[i]>y[i];return false}
function devInfo(){
  const d=$("dv");d.style.display=S.dev?"":"none";
  if(S.dev)d.innerHTML="Developer mode · Channel: <b>beta</b><br>Installed: "+esc(VERSION)+(inBeta()?" (beta build)":"")+"<br>Source: "+esc(location.host+base(true));
}
function renderLog(){
  $("log").innerHTML=LOG.map((r,i)=>'<div class="rel" tabindex="0"><h3>Version '+r.v+(i===0?'<em>Latest</em>':'')+(r.v===VERSION?'<em>Installed</em>':'')+'</h3><p>'+r.d+(r.t?' · '+r.t:'')+'</p><ul>'+lis(r.i)+'</ul></div>').join("");
  $("ver").textContent="Version "+VERSION+(inBeta()?" (beta)":"");
}
function setU(cls,ic,t,s,notes,btn,busy){
  $("ucard").className="upd "+cls;$("uic").textContent=ic;$("ut").textContent=t;$("us").textContent=s||"";
  $("un").innerHTML=lis(notes);$("ub").textContent=btn||"";$("ub").style.display=btn?"":"none";$("up").classList.toggle("on",!!busy);
}
window.updAction=function(){
  if(upMode==="apply")return applyUpd();
  if(upMode==="reload"){location.reload();return}
  if(upMode==="go"){location.href=base(true);return}
  checkUpd(true);
};
function checkUpd(manual){
  if(manual)setU("ok","sync","Checking for updates…","","","",true);
  const beta=!!S.dev;
  fetch(base(beta)+"version.json?cb="+Date.now(),{cache:"no-store"}).then(r=>{
    if(!r.ok)throw new Error(beta?"No beta build found yet (HTTP "+r.status+").":"Couldn't read version.json (HTTP "+r.status+").");
    return r.json();
  }).then(m=>{
    const avail=newer(m.version,VERSION);
    U={latest:m.version,title:m.title||"",notes:m.notes||[],beta:beta,jump:beta&&!inBeta(),available:avail};
    $("updBtn").classList.toggle("badge",avail);ui();devInfo();
    const t=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    if(avail){upMode="apply";setU("new","system_update","Version "+m.version+" is ready",(m.title?m.title+" · ":"")+"You have "+VERSION,m.notes,U.jump?"Open beta build":"Restart and update")}
    else{upMode="check";setU("ok","check_circle","Your display is up to date","Version "+VERSION+" · Checked "+t,"","Check for updates")}
  }).catch(e=>{if(manual||upMode!=="apply"){upMode="check";setU("err","error","Couldn't check for updates",errMsg(e),"","Try again")}});
}
async function applyUpd(){
  const beta=U.beta,jump=U.jump,b=base(beta),ver=U.latest,L=["Download update","Back up your settings","Install update"],d=["","",""];
  let i=0;
  const draw=err=>{$("un").innerHTML=L.map((t,n)=>'<li class="stp '+(n<i?"done":n===i?(err?"err":"run"):"")+'"><span class="ms">'+(n<i?"check_circle":n===i?(err?"error":"progress_activity"):"radio_button_unchecked")+'</span><div>'+t+(d[n]?'<small>'+esc(d[n])+'</small>':"")+'</div></li>').join("")};
  $("upd").scrollTop=0;
  setU("new","downloading","Installing version "+ver,"Keep this screen on. Your settings are backed up first.","","",true);draw();
  try{
    const files=["","style.css","app.js","config.js","version.json"];let appText="";
    for(const f of files){
      const r=await fetch(b+f,{cache:"reload"});
      if(!r.ok)throw new Error("Couldn't download "+(f||"index.html")+" (HTTP "+r.status+").");
      const txt=await r.text();if(f==="app.js")appText=txt;
    }
    if(appText.indexOf('const VERSION="'+ver+'"')<0)throw new Error("The downloaded files aren't version "+ver+" yet. GitHub can take a minute to publish, so try again shortly.");
    d[0]=files.length+" files downloaded and checked";i=1;draw();
    const bk=await buildBackup("backup");d[1]=bk.name;i=2;draw();loadBackups();
    d[2]=jump?"Ready to open the beta build":"Ready to restart with the new files";i=3;draw();
    $("updBtn").classList.remove("badge");U=null;ui();
    const keep=$("un").innerHTML;
    upMode=jump?"go":"reload";
    setU("ok","task_alt","Updated to "+ver,"A verified backup was saved to your Downloads folder.","",jump?"Open beta build":"Restart now");
    $("un").innerHTML=keep;
  }catch(e){
    upMode="apply";setU("err","error","The update didn't finish",errMsg(e),"","Try again");draw(true);
  }
}

/* BACKUPS: your settings as a verified file (works offline, no accounts) */
async function sha(text){
  const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
function stamp(){const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"_"+p(d.getHours())+"-"+p(d.getMinutes())+"-"+p(d.getSeconds())}
async function buildBackup(kind){
  const hash=await sha(JSON.stringify(S));
  const doc={app:"gclock",kind:kind,version:VERSION,created:new Date().toISOString(),sha256:hash,settings:S};
  const text=JSON.stringify(doc,null,2);
  if(await sha(JSON.stringify(JSON.parse(text).settings))!==hash)throw new Error("The backup failed verification, so it wasn't saved.");
  const name="gclock-"+kind+"_"+stamp()+"_v"+VERSION+"_working-verified.json";
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  wr("amb-backup",doc);
  return {name:name};
}
window.loadBackups=function(){
  const doc=rd("amb-backup",null);
  $("bks").innerHTML=doc&&doc.settings?'<div class="bk" tabindex="0" onclick="restoreAsk(this)"><span class="ms">verified</span><div><b>Version '+esc(doc.version)+'</b><small>'+esc(new Date(doc.created).toLocaleString())+' · working and verified · kept in this browser</small></div><em>Restore</em></div>':'<div class="sub">No backup yet.</div>';
};
window.makeBackup=function(){
  $("bkb").disabled=true;$("bkm").textContent="Backing up…";
  buildBackup("backup").then(r=>{$("bkm").textContent="Saved "+r.name+" to your Downloads folder.";loadBackups()}).catch(e=>{$("bkm").textContent=errMsg(e)}).finally(()=>{$("bkb").disabled=false});
};
async function restoreSettings(doc){
  try{
    if(!doc||doc.app!=="gclock"||!doc.settings)throw new Error("That isn't a gclock backup.");
    if(await sha(JSON.stringify(doc.settings))!==doc.sha256)throw new Error("That backup failed verification, so it wasn't used.");
    Object.assign(S,doc.settings);lockAbout();wr("amb-s",S);ctl();save();
    $("bkm").textContent="Restored the backup from "+new Date(doc.created).toLocaleString()+".";
  }catch(e){$("bkm").textContent=errMsg(e)}
}
window.restoreAsk=function(el){
  const em=el.querySelector("em");
  if(!el.dataset.arm){el.dataset.arm=1;em.textContent="Press again to restore";setTimeout(()=>{delete el.dataset.arm;em.textContent="Restore"},5000);return}
  restoreSettings(rd("amb-backup",null));
};
window.restoreFile=async function(inp){
  const f=inp.files[0];inp.value="";if(!f)return;
  try{await restoreSettings(JSON.parse(await f.text()))}catch(e){$("bkm").textContent="That file couldn't be read."}
};

/* WEATHER SERVICE (Open-Meteo, no key) */
const wm=c=>c===0?["clear","Clear"]:c<3?["partly","Partly cloudy"]:c===3?["cloud","Overcast"]:c<50?["fog","Fog"]:c<70?["rain","Rain"]:c<80?["snow","Snow"]:c<90?["rain","Showers"]:["storm","Thunderstorm"];
const ic={clear:["sunny","bedtime"],partly:["partly_cloudy_day","partly_cloudy_night"],cloud:["cloud","cloud"],fog:["foggy","foggy"],rain:["rainy","rainy"],snow:["weather_snowy","weather_snowy"],storm:["thunderstorm","thunderstorm"]};
const T=c=>S.units==="F"?Math.round(c*9/5+32):Math.round(c);
const hm=s=>s.slice(11,16);
async function loadWeather(){
  if(!S.w){render();return}
  $("st_w").textContent="Updating…";
  try{
    const q="latitude="+S.lat+"&longitude="+S.lon;
    const [a,aq]=await Promise.all([
      fetch("https://api.open-meteo.com/v1/forecast?"+q+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&hourly=temperature_2m,weather_code&forecast_hours=7&timezone=auto&forecast_days=5").then(r=>{if(!r.ok)throw 0;return r.json()}),
      S.a?fetch("https://air-quality-api.open-meteo.com/v1/air-quality?"+q+"&current=european_aqi").then(r=>r.json()).then(j=>j.current?j.current.european_aqi:null).catch(()=>null):null
    ]);
    W={a:a,aq:aq,t:Date.now()};wr("amb-w",W);
    $("st_w").textContent="Live · "+S.city+" · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  }catch(e){
    W=rd("amb-w",null);$("st_w").textContent=W?"Offline · showing last update":"Can't reach the weather service. Check your connection.";
  }
  render();
}
function render(){
  const on=S.w&&W&&W.a;
  $("now").style.display=S.w?"":"none";
  $("fc").style.display=on&&S.f?"":"none";
  if(!on){$("chips").innerHTML="";if(S.w)$("wd").textContent="Loading weather";return}
  const c=W.a.current,d=W.a.daily,day=c.is_day===1,[k,label]=wm(c.weather_code);
  $("wi").textContent=ic[k][day?0:1];
  $("wt").textContent=T(c.temperature_2m)+"°"+S.units;
  $("wd").textContent=label+" · "+S.city;
  const aqi=W.aq,al=aqi==null?"":aqi<=20?"Good":aqi<=40?"Fair":aqi<=60?"Moderate":aqi<=80?"Poor":"Very poor";
  const ch=[["thermostat","Feels "+T(c.apparent_temperature)+"°"],["humidity_percent",Math.round(c.relative_humidity_2m)+"%"],["air",Math.round(c.wind_speed_10m)+" km/h"]];
  if(S.s)ch.push(["wb_twilight",hm(d.sunrise[0])+" · "+hm(d.sunset[0])]);
  if(S.a&&aqi!=null)ch.push(["eco","AQI "+Math.round(aqi)+" "+al]);
  $("chips").innerHTML=ch.map(x=>'<span><i class="ms">'+x[0]+'</i>'+x[1]+'</span>').join("");
  const daily=d.time.map((t,i)=>'<div><span>'+(i?new Date(t+"T12:00").toLocaleDateString(undefined,{weekday:"short"}):"Today")+'</span><span class="ms">'+ic[wm(d.weather_code[i])[0]][0]+'</span><b>'+T(d.temperature_2m_max[i])+'°</b><em>'+T(d.temperature_2m_min[i])+'°</em></div>').join("");
  const HR=W.a.hourly,hourly=HR&&HR.time?HR.time.slice(0,6).map((t,i)=>{const h=+t.slice(11,13);return '<div><span>'+(i?String(h).padStart(2,"0"):"Now")+'</span><span class="ms">'+ic[wm(HR.weather_code[i])[0]][h>=6&&h<21?0:1]+'</span><b>'+T(HR.temperature_2m[i])+'°</b></div>'}).join(""):"";
  $("fc").innerHTML=S.hv&&hourly?hourly:daily;
}
window.findCity=function(){
  const q=$("cityIn").value.trim();if(!q)return;
  $("locMsg").textContent="Searching…";
  fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&name="+encodeURIComponent(q)).then(r=>r.json()).then(r=>{
    if(!r.results)throw 0;const p=r.results[0];S.city=p.name;S.lat=p.latitude;S.lon=p.longitude;
    $("locMsg").textContent=p.name+(p.country?", "+p.country:"");wr("amb-s",S);loadWeather();
  }).catch(()=>{$("locMsg").textContent="No match. Try another city name."});
};

/* PHOTOS (your own from config.js or photos/photos.json, else built-in Unsplash photos) */
const ph=["photo-1470770841072-f978cf4d019e","photo-1500530855697-b586d89ba3ee","photo-1470252649378-9c29740c9fa8","photo-1441974231531-c6227db76b6e","photo-1501785888041-af3ef285b470","photo-1464822759023-fed622ff2c3b"];
let pi=-1,own=[],tp=0;
const setBg=u=>{const im=new Image();im.onload=()=>{const a=$(tp?"p1":"p2"),b=$(tp?"p2":"p1");a.style.backgroundImage='url("'+u+'")';a.style.animation="none";void a.offsetWidth;a.style.animation="";a.classList.add("on");b.classList.remove("on");tp=1-tp};im.src=u};
window.nextPhoto=function(){
  const list=own.length?own:ph.map(x=>"https://images.unsplash.com/"+x+"?auto=format&fit=crop&w=2000&q=80");
  pi=(pi+1)%list.length;setBg(list[pi]);
};

/* SETTINGS */
function ctl(){$("fmt").value=S.fmt;$("sec").checked=S.sec;$("mode").value=S.mode;$("units").value=S.units;$("v_w").checked=S.w;$("v_f").checked=S.f;$("v_a").checked=S.a;$("v_s").checked=S.s;$("tvm").value=S.tv;$("v_dev").checked=S.dev;$("v_dim").checked=S.dim;$("v_cr").checked=S.cr;$("own").value=S.owner;$("by").value=S.by;$("calIn").value=S.cal;$("cityIn").value=S.city;aboutUi()}
window.save=function(){
  const a=S.a,d0=S.dev;
  Object.assign(S,{fmt:$("fmt").value,sec:$("sec").checked,mode:$("mode").value,units:$("units").value,w:$("v_w").checked,f:$("v_f").checked,a:$("v_a").checked,s:$("v_s").checked,dev:$("v_dev").checked,tv:$("tvm").value,dim:$("v_dim").checked,cr:$("v_cr").checked,owner:$("own").value.trim()||"Michael",by:$("by").value.trim()||"Ambient Display",cal:$("calIn").value.trim()});
  wr("amb-s",S);document.body.classList.toggle("oled",S.mode==="oled");
  tick();loadWeather();if(S.dev!==d0)checkUpd(false);
};
window.reset=function(){S=Object.assign({},def);wr("amb-s",S);ctl();save();loadWeather()};

/* SHEETS */
let lastF=null;
window.openSheet=id=>{if(!document.querySelector(".sheet.on"))lastF=document.activeElement;closeSheets(true);$(id).classList.add("on");if(id==="upd")loadBackups();$("scrim").classList.add("on");document.body.classList.remove("idle");
  setTimeout(()=>{const L=cands(),f=L.find(e=>!e.closest("h2"))||L[0];f&&f.focus()},80)};
window.closeSheets=keep=>{const had=document.querySelector(".sheet.on");document.querySelectorAll(".sheet.on").forEach(s=>s.classList.remove("on"));$("scrim").classList.remove("on");if(had&&keep!==true&&lastF&&lastF.focus)lastF.focus()};

window.fs=()=>{try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch(e){}};

/* IDLE */
let it;const idle=()=>{document.body.classList.remove("idle");clearTimeout(it);it=setTimeout(()=>{if(!document.querySelector(".sheet.on"))document.body.classList.add("idle")},5000)};
["mousemove","mousedown","touchstart","keydown"].forEach(e=>document.addEventListener(e,idle));

/* TIMER */
let rem=1500,ti=null,run=false;
const dur=()=>$("tm").value==="c"?Math.max(1,+$("cm").value||1)*60:+$("tm").value*60;
const showT=()=>$("td").textContent=String(Math.floor(rem/60)).padStart(2,"0")+":"+String(rem%60).padStart(2,"0");
window.resetTimer=function(){clearInterval(ti);run=false;$("tb").textContent="Start";$("cf").style.display=$("tm").value==="c"?"block":"none";rem=dur();$("ts").textContent="Ready";showT()};
window.toggleTimer=function(){
  if(run){clearInterval(ti);run=false;$("tb").textContent="Resume";return}
  if(rem<=0)resetTimer();run=true;$("tb").textContent="Pause";$("ts").textContent="Running";
  ti=setInterval(()=>{rem--;showT();if(rem<=0){clearInterval(ti);run=false;$("tb").textContent="Start";$("ts").textContent="Time's up";notify("Timer finished")}},1000)};

/* ALARM */
let at=null,ai=null;
window.setAlarm=function(){
  const v=$("at").value;if(!v){$("as").textContent="Pick a time first";return}
  const [h,m]=v.split(":").map(Number);at=new Date();at.setHours(h,m,0,0);if(at<=new Date())at.setDate(at.getDate()+1);
  clearInterval(ai);$("as").textContent="Alarm set for "+v;
  ai=setInterval(()=>{if(Date.now()>=at){clearInterval(ai);at=null;$("as").textContent="Alarm ringing";notify("Alarm")}},1000)};
window.cancelAlarm=()=>{clearInterval(ai);at=null;$("as").textContent="No active alarm"};
function notify(m){
  const h=$("hello");h.textContent=m;h.dataset.lock=1;setTimeout(()=>{delete h.dataset.lock},60000);
  try{const A=window.AudioContext||window.webkitAudioContext,x=new A(),o=x.createOscillator(),g=x.createGain();o.frequency.value=880;g.gain.value=.12;o.connect(g);g.connect(x.destination);o.start();o.stop(x.currentTime+.6);o.onended=()=>x.close()}catch(e){}
}

/* INIT */
S=Object.assign(S,rd("amb-s",{}));W=rd("amb-w",null);lockAbout();
ctl();document.body.classList.toggle("oled",S.mode==="oled");
nextPhoto();
(CFG.photos&&CFG.photos.length?Promise.resolve(CFG.photos):fetch("photos/photos.json").then(r=>r.ok?r.json():[]).catch(()=>[])).then(l=>{if(l&&l.length){own=l.map(x=>/^https?:/i.test(x)?x:"photos/"+x);pi=-1;nextPhoto()}});
tick();resetTimer();render();idle();bootStep();
$("fc").tabIndex=0;
document.querySelectorAll(".row").forEach(r=>{r.tabIndex=0;r.querySelectorAll("input,select").forEach(x=>x.tabIndex=-1)});
renderLog();devInfo();renderApps();setTimeout(()=>checkUpd(false),5000);setInterval(()=>checkUpd(false),216e5);
$("fc").onclick=()=>{S.hv=!S.hv;wr("amb-s",S);render()};$("fc").onkeydown=e=>{if(e.key==="Enter")$("fc").click()};
setInterval(tick,1000);
setInterval(()=>{if(S.mode==="photos")nextPhoto()},30000);
loadWeather();setInterval(loadWeather,900000);
})();
