(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/* ---------- clock ---------- */
function tick(){
  var d=new Date(),h=d.getHours(),m=d.getMinutes();
  $("hm").textContent=((h%12)||12)+":"+(m<10?"0":"")+m;
  $("ampm").textContent=h<12?"AM":"PM";
  $("day").textContent=DAYS[d.getDay()];
  $("date").textContent=MON[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear();
  setTimeout(tick,1000-d.getMilliseconds()+5);
}
tick();

/* ---------- weather icons ---------- */
var C="#00f0ff",M="#ff2bd6",Y="#ffd86b";
function cloud(x,y,s,c){return '<path transform="translate('+x+' '+y+') scale('+s+')" d="M18 44h30a12 12 0 0 0 0-24 16 16 0 0 0-30-4A12 12 0 0 0 18 44z" fill="rgba(10,20,40,.55)" stroke="'+(c||C)+'" stroke-width="3" stroke-linejoin="round"/>';}
function sun(x,y,r){var s='<g transform="translate('+x+' '+y+')" stroke="'+Y+'" stroke-width="3" stroke-linecap="round"><circle r="'+r+'" fill="rgba(255,216,107,.15)"/>';
  for(var i=0;i<8;i++){var a=i*Math.PI/4;s+='<line x1="'+(Math.cos(a)*(r+5)).toFixed(1)+'" y1="'+(Math.sin(a)*(r+5)).toFixed(1)+'" x2="'+(Math.cos(a)*(r+11)).toFixed(1)+'" y2="'+(Math.sin(a)*(r+11)).toFixed(1)+'"/>';}
  return s+'</g>';}
function moon(x,y){return '<path transform="translate('+x+' '+y+')" d="M8-14a16 16 0 1 0 12 22A13 13 0 0 1 8-14z" fill="rgba(138,92,255,.18)" stroke="'+M+'" stroke-width="3" stroke-linejoin="round"/>';}
function drops(n){var s='<g stroke="'+C+'" stroke-width="3" stroke-linecap="round">';for(var i=0;i<n;i++){var x=22+i*10;s+='<line x1="'+x+'" y1="50" x2="'+(x-4)+'" y2="60"/>';}return s+'</g>';}
function icon(code,day){
  var b='<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">',e='</svg>',cel=day?sun(32,30,12):moon(30,30);
  if(code===0)return b+(day?sun(32,32,13):moon(30,32))+e;
  if(code<=2)return b+(day?sun(22,22,9):moon(24,20))+cloud(4,10,.95)+e;
  if(code===3)return b+cloud(0,4,1.05)+e;
  if(code===45||code===48)return b+cloud(0,-2,1)+'<g stroke="'+M+'" stroke-width="3" stroke-linecap="round"><line x1="10" y1="50" x2="54" y2="50"/><line x1="16" y1="58" x2="48" y2="58"/></g>'+e;
  if((code>=51&&code<=67)||(code>=80&&code<=82))return b+cloud(0,-4,1)+drops(code>=63||code>=81?4:3)+e;
  if((code>=71&&code<=77)||code===85||code===86)return b+cloud(0,-4,1)+'<g fill="#fff"><circle cx="22" cy="54" r="2.5"/><circle cx="32" cy="58" r="2.5"/><circle cx="42" cy="54" r="2.5"/></g>'+e;
  if(code>=95)return b+cloud(0,-4,1,M)+'<path d="M34 42 26 54h8l-4 9 12-14h-8l4-7z" fill="'+Y+'"/>'+e;
  return b+cloud(0,4,1)+e;
}
function label(c){
  if(c===0)return "Clear";if(c===1)return "Mostly Clear";if(c===2)return "Partly Cloudy";if(c===3)return "Overcast";
  if(c===45||c===48)return "Fog";if(c>=51&&c<=57)return "Drizzle";if(c>=61&&c<=67)return "Rain";
  if(c>=71&&c<=77)return "Snow";if(c>=80&&c<=82)return "Showers";if(c===85||c===86)return "Snow Showers";
  if(c>=95)return "Thunderstorm";return "—";
}

/* ---------- weather fetch (Open-Meteo, no key) ---------- */
var WX="https://api.open-meteo.com/v1/forecast?latitude=33.1959&longitude=-117.3795"+
  "&current=temperature_2m,weather_code,is_day,wind_speed_10m,relative_humidity_2m"+
  "&daily=weather_code,temperature_2m_max,temperature_2m_min"+
  "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&forecast_days=4";
function render(j){
  var c=j.current,d=j.daily;
  $("wxTemp").textContent=Math.round(c.temperature_2m);
  $("wxCond").textContent=label(c.weather_code);
  $("wxIcon").innerHTML=icon(c.weather_code,c.is_day===1);
  $("wxHi").textContent=Math.round(d.temperature_2m_max[0]);
  $("wxLo").textContent=Math.round(d.temperature_2m_min[0]);
  $("wxExtra").textContent="  ·  "+Math.round(c.wind_speed_10m)+" mph  ·  "+Math.round(c.relative_humidity_2m)+"%";
  var h="";
  for(var i=1;i<4&&i<d.time.length;i++){
    var p=d.time[i].split("-"),dt=new Date(+p[0],+p[1]-1,+p[2]);
    h+='<div class="wxd"><div class="wxd-ico">'+icon(d.weather_code[i],true)+'</div><div><div class="wxd-n">'+
      DAYS[dt.getDay()].slice(0,3).toUpperCase()+'</div><div class="wxd-t">'+Math.round(d.temperature_2m_max[i])+
      '° <i>/ '+Math.round(d.temperature_2m_min[i])+'°</i></div></div></div>';
  }
  $("wxDays").innerHTML=h;
  var n=new Date(),hh=n.getHours();
  $("upd").textContent="WX SYNC "+((hh%12)||12)+":"+(n.getMinutes()<10?"0":"")+n.getMinutes()+(hh<12?" AM":" PM");
}
function loadWx(){
  var x=new XMLHttpRequest();
  x.open("GET",WX,true);x.timeout=15000;
  x.onload=function(){var ok=false;if(x.status===200){try{var j=JSON.parse(x.responseText);
      if(j&&j.current&&j.daily){render(j);ok=true;try{localStorage.setItem("wx",x.responseText)}catch(e){}}}catch(e){}}
    if(!ok)loadNws();};
  x.onerror=x.ontimeout=loadNws;
  x.send();
}
/* fallback: US National Weather Service (also free, no key) */
function get(u,cb){var x=new XMLHttpRequest();x.open("GET",u,true);x.timeout=15000;
  x.onload=function(){if(x.status===200){try{cb(JSON.parse(x.responseText));}catch(e){}}};x.send();}
function nwsCode(t){t=(t||"").toLowerCase();
  if(/thunder/.test(t))return 95;if(/snow|flurr|sleet/.test(t))return 73;if(/shower/.test(t))return 80;
  if(/rain/.test(t))return 63;if(/drizzle/.test(t))return 53;if(/fog|haze|smoke/.test(t))return 45;
  if(/overcast|^cloudy|mostly cloudy/.test(t))return 3;if(/partly/.test(t))return 2;if(/mostly (sunny|clear)/.test(t))return 1;return 0;}
function loadNws(){
  var base="https://api.weather.gov/gridpoints/SGX/52,36/forecast";
  get(base+"/hourly",function(h){get(base,function(f){
    var c=h.properties.periods[0],P=f.properties.periods,days={},order=[];
    P.forEach(function(p){var k=p.startTime.slice(0,10);if(!days[k]){days[k]={};order.push(k);}
      if(p.isDaytime){days[k].hi=p.temperature;days[k].code=nwsCode(p.shortForecast);}else{days[k].lo=p.temperature;
        if(days[k].code==null)days[k].code=nwsCode(p.shortForecast);}});
    var j={current:{temperature_2m:c.temperature,weather_code:nwsCode(c.shortForecast),is_day:c.isDaytime?1:0,
      wind_speed_10m:parseInt(c.windSpeed,10)||0,relative_humidity_2m:(c.relativeHumidity&&c.relativeHumidity.value)||0},
      daily:{time:[],weather_code:[],temperature_2m_max:[],temperature_2m_min:[]}};
    order.slice(0,4).forEach(function(k){var d=days[k];j.daily.time.push(k);j.daily.weather_code.push(d.code);
      j.daily.temperature_2m_max.push(d.hi!=null?d.hi:c.temperature);j.daily.temperature_2m_min.push(d.lo!=null?d.lo:c.temperature);});
    render(j);$("wxCond").textContent=c.shortForecast.length<22?c.shortForecast:label(j.current.weather_code);
  });});
}
try{var cached=localStorage.getItem("wx");if(cached)render(JSON.parse(cached));}catch(e){}
loadWx();
setInterval(loadWx,15*60*1000);

/* ---------- D-pad spatial navigation ---------- */
var tiles=[].slice.call(document.querySelectorAll("[data-nav]"));
function ctr(el){var r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r};}
function move(dir){
  var cur=document.activeElement;if(tiles.indexOf(cur)<0){tiles[0].focus();return;}
  var a=ctr(cur),best=null,bs=1e9;
  tiles.forEach(function(t){
    if(t===cur)return;var b=ctr(t),dx=b.x-a.x,dy=b.y-a.y,main,cross;
    if(dir==="L"){if(dx>=-1)return;main=-dx;cross=Math.abs(dy);}
    else if(dir==="R"){if(dx<=1)return;main=dx;cross=Math.abs(dy);}
    else if(dir==="U"){if(dy>=-1)return;main=-dy;cross=Math.abs(dx);}
    else{if(dy<=1)return;main=dy;cross=Math.abs(dx);}
    var s=main+cross*2.2;if(s<bs){bs=s;best=t;}
  });
  if(best)best.focus();
}
var KEYS={37:"L",38:"U",39:"R",40:"D",21:"L",19:"U",22:"R",20:"D"};
document.addEventListener("keydown",function(e){
  var k=e.keyCode||e.which,dir=KEYS[k]||({ArrowLeft:"L",ArrowUp:"U",ArrowRight:"R",ArrowDown:"D"})[e.key];
  if(dir){e.preventDefault();move(dir);return;}
  if(k===13||k===23||e.key==="Enter"){var a=document.activeElement;
    if(a&&a.href){e.preventDefault();window.location.href=a.href;}}
});
/* mouse/pointer (TV "air mouse" remotes) */
tiles.forEach(function(t){t.addEventListener("mouseenter",function(){t.focus();});});
function first(){tiles[0].focus();}
first();window.addEventListener("load",first);
document.addEventListener("visibilitychange",function(){if(!document.hidden){loadWx();if(tiles.indexOf(document.activeElement)<0)first();}});

/* ---------- lightweight rain (canvas, ~24fps, paused when hidden) ---------- */
var cv=$("rain");
if(cv&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
  var ctx=cv.getContext("2d"),W,H,drop=[],N=110,last=0;
  function size(){var s=Math.min(1,1280/innerWidth);W=cv.width=Math.round(innerWidth*s);H=cv.height=Math.round(innerHeight*s);}
  size();addEventListener("resize",size);
  for(var i=0;i<N;i++)drop.push({x:Math.random()*W,y:Math.random()*H,l:8+Math.random()*18,v:7+Math.random()*9,a:.15+Math.random()*.35});
  function frame(t){
    requestAnimationFrame(frame);
    if(document.hidden||t-last<42)return;last=t;
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1;ctx.strokeStyle="rgba(170,225,255,.5)";ctx.beginPath();
    for(var i=0;i<N;i++){var d=drop[i];ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-d.l*.18,d.y+d.l);
      d.y+=d.v;d.x-=d.v*.18;if(d.y>H){d.y=-20;d.x=Math.random()*W*1.1;}}
    ctx.stroke();
  }
  requestAnimationFrame(frame);
}
})();
