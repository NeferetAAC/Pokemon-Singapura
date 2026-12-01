const TILE=32, VIEW_W=24,VIEW_H=17;
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const dialog=document.getElementById("dialog");
const ui={location:document.getElementById("location"),objective:document.getElementById("objective"),party:document.getElementById("party"),badge:document.getElementById("badge"),ferry:document.getElementById("ferry")};
const mapFiles=["ubin-village","route-01","ubin-forest","route-02","granite-quarry","route-03","chek-jawa","route-04","abandoned-kampung","ubin-jetty","player-house","professor-lab","pokemon-center","pokemon-mart","ubin-gym"];
let maps={},encounters={},current=null,keys=new Set(),step=0,grassSteps=0,lastTick=0,camX=0,camY=0,modal=false;
let state={map:"ubin-village",x:14,y:17,gender:"boy",starter:null,team:[],badge:false,pass:false,flags:{}};
const colors={grass:"#80b95f",path:"#e7cc91",water:"#318fbb",forest:"#438849",quarry:"#959595",wetland:"#64a29a",house:"#b48156",wood:"#bc8451",interior:"#d5ba8d",sand:"#ead292"};
function rng(x,y,s=0){let n=Math.imul(x+1947,374761393)+Math.imul(y+671,668265263)+Math.imul(s+15,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function tileAt(m,x,y){if(x<0||y<0||x>=m.width||y>=m.height)return "#";const row=m.grid?.[y];return row?.[x]||"g"}
function tileColor(t){return ({g:"#78b95a",p:"#e5c98f",f:"#3d8247",t:"#4ca051",w:"#278eb0",s:"#e4d0a0",r:"#979b9e",b:"#a77246",i:"#d7bc8a",c:"#8a8d84",q:"#6d8890",h:"#6f5242","#":"#1f5146"})[t]||"#78b95a"}
function pixelRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function drawTile(t,tx,ty,m){const x=tx*TILE-camX,y=ty*TILE-camY;if(x<-TILE||y<-TILE||x>canvas.width||y>canvas.height)return;pixelRect(x,y,32,32,tileColor(t));
if(t==="w"){for(let k=0;k<3;k++){const xx=x+3+Math.floor(rng(tx,ty,k)*24), yy=y+5+k*8;pixelRect(xx,yy,9,2,"#6ac4d7")}}
else if(t==="p"||t==="s"){for(let k=0;k<3;k++){pixelRect(x+Math.floor(rng(tx,ty,k)*26)+2,y+Math.floor(rng(ty,tx,k+9)*26)+2,2,2,t==="p"?"#bcaa80":"#d3bb90")}}
else if(t==="f"||t==="g"||t==="t"){pixelRect(x,y+27,32,5,t==="f"?"#2a6c3a":"#68a955");if(rng(tx,ty,11)>.68){pixelRect(x+7,y+8,4,7,"#4c9b44");pixelRect(x+19,y+15,3,5,"#a5db63")}}
else if(t==="r"){for(let k=0;k<3;k++){pixelRect(x+2+k*11,y+2,1,28,"#7d8187")};pixelRect(x,y+25,32,2,"#b7bbbd")}
else if(t==="b"){pixelRect(x,y+4,32,5,"#9c673b");pixelRect(x,y+16,32,2,"#865735");for(let k=0;k<3;k++)pixelRect(x+4+k*11,y,2,32,"#d59a5f")}
else if(t==="i"){pixelRect(x,y+30,32,2,"#bd9a70");pixelRect(x+30,y,2,32,"#bd9a70")}
else if(t==="c"){pixelRect(x,y+24,32,7,"#676b70");pixelRect(x+2,y+1,28,2,"#b7bbc0")}
}
function drawTree(tx,ty,kind=0){let x=tx*TILE-camX,y=ty*TILE-camY;if(x<-75||y<-96||x>canvas.width+50||y>canvas.height+50)return;
pixelRect(x+11,y+10,12,30,"#684531");pixelRect(x+14,y+12,5,27,"#916644");
for(let [dx,dy,r] of [[-7,6,17],[5,-13,18],[21,4,17],[7,10,20]]){ctx.fillStyle=kind===1?"#33776b":"#276c3d";ctx.beginPath();ctx.arc(x+dx+16,y+dy+7,r,0,7);ctx.fill();ctx.fillStyle=kind===1?"#5cac85":"#62aa50";ctx.beginPath();ctx.arc(x+dx+12,y+dy+1,r*.7,0,7);ctx.fill()}
for(let i=0;i<5;i++){pixelRect(x+Math.floor(rng(tx,ty,i)*30),y-10+Math.floor(rng(ty,tx,i)*20),3,3,kind===1?"#ffc0c9":"#acd46e")}}
function drawBuilding(o){const x=o.x*TILE-camX,y=o.y*TILE-camY,w=o.w*TILE,h=o.h*TILE;if(x+w<0||y+h<0||x>canvas.width||y>canvas.height)return;
const type=o.building||"kampung";if(type==="lab"){pixelRect(x+4,y+9,w-8,h-14,"#bdc4bb");pixelRect(x,y+7,w,h*.25,"#6d808c");pixelRect(x+10,y+24,w-20,4,"#e3e6d9")}
else{pixelRect(x+4,y+15,w-8,h-20,type==="center"?"#d8a978":type==="mart"?"#a89c77":"#9c6c45");pixelRect(x,y+5,w,h*.33,type==="center"?"#ad3f3f":type==="mart"?"#446f8a":type==="gym"?"#7d7551":"#985d3f");pixelRect(x+8,y,w-16,9,type==="center"?"#c95c50":type==="mart"?"#6e9eba":"#cc995d");pixelRect(x+13,y+13,w-26,4,"#6f4837")}
pixelRect(x+w*.18,y+h*.54,14,16,"#4a7187");pixelRect(x+w*.72-8,y+h*.54,14,16,"#4a7187");pixelRect(x+w/2-12,y+h-28,24,28,"#613f2f");pixelRect(x+w/2-8,y+h-23,16,21,"#a67445");pixelRect(x+w/2-5,y+h-16,2,2,"#edca75");
if(type==="center"||type==="mart"){pixelRect(x+w/2-11,y+10,22,17,"#f3e8d0");pixelRect(x+w/2-7,y+16,14,4,type==="center"?"#ce4949":"#478fbd");}
if(type==="gym"){pixelRect(x+w/2-14,y+10,28,17,"#4d9e63");pixelRect(x+w/2-4,y+13,8,12,"#d5e4a5")}}
function drawNpc(o){const x=o.x*TILE-camX+4,y=o.y*TILE-camY+2;pixelRect(x+8,y+5,10,8,"#543d2a");pixelRect(x+9,y+9,8,8,"#ebbf91");pixelRect(x+6,y+17,15,10,o.color||"#de9b57");pixelRect(x+8,y+27,5,4,"#514744");pixelRect(x+17,y+27,5,4,"#514744");pixelRect(x+11,y+14,2,2,"#283338");pixelRect(x+17,y+14,2,2,"#283338")}
function drawPlayer(){const x=state.x*TILE-camX+3,y=state.y*TILE-camY+1;const girl=state.gender==="girl";pixelRect(x+7,y+3,18,14,girl?"#663b37":"#232b31");pixelRect(x+10,y+11,13,10,"#edbe96");pixelRect(x+8,y+20,17,10,girl?"#b64a49":"#f6f2df");pixelRect(x+9,y+29,5,4,girl?"#eee5d9":"#596747");pixelRect(x+19,y+29,5,4,girl?"#eee5d9":"#596747");pixelRect(x+8,y+33,5,1,"#cc5d55");pixelRect(x+19,y+33,5,1,"#cc5d55");pixelRect(x+13,y+16,2,2,"#142a38");pixelRect(x+19,y+16,2,2,"#142a38");pixelRect(x+24,y+21,4,8,"#383739");if(girl){pixelRect(x+25,y+1,5,5,"#ef92bd");pixelRect(x+26,y+2,2,2,"#ffdae9")}else{pixelRect(x+6,y+17,4,5,"#bb6755")}}
function drawOverlay(){pixelRect(0,0,canvas.width,32,"#082b32dd");ctx.font="bold 15px system-ui";ctx.fillStyle="#f8f7db";ctx.fillText(current.name,14,22);ctx.font="12px system-ui";ctx.fillText("SINGAPURA · PULAU UBIN",canvas.width-186,22)}
function draw(){if(!current)return;camX=Math.max(0,Math.min(current.width*TILE-canvas.width,state.x*TILE-canvas.width/2+TILE/2));camY=Math.max(0,Math.min(current.height*TILE-canvas.height,state.y*TILE-canvas.height/2+TILE/2));pixelRect(0,0,canvas.width,canvas.height,"#5c9c66");
const x0=Math.floor(camX/TILE),y0=Math.floor(camY/TILE);
for(let y=y0;y<Math.min(current.height,y0+VIEW_H+2);y++)for(let x=x0;x<Math.min(current.width,x0+VIEW_W+2);x++){let t=tileAt(current,x,y);drawTile(t,x,y,current);const rn=rng(x,y,current.seed);if((t==="f"||t==="g")&&rn>.86&&!nearPath(current,x,y))drawTree(x,y,rn>.96?1:0);else if(t==="t"){pixelRect(x*TILE-camX+4,y*TILE-camY+7,24,22,"#3e8d38");for(let n=0;n<5;n++)pixelRect(x*TILE-camX+5+n*5,y*TILE-camY+4+Math.floor(rng(x,y,n)*10),3,18,"#a7d850")}}
for(const o of current.objects||[]){if(o.kind==="building")drawBuilding(o);else if(o.kind==="npc")drawNpc(o);else if(o.kind==="sign"){let x=o.x*TILE-camX,y=o.y*TILE-camY;pixelRect(x+14,y+10,4,20,"#6e5034");pixelRect(x+4,y+3,24,14,"#e6d6a4");pixelRect(x+7,y+7,18,2,"#687965")}else if(o.kind==="jetty"){let x=o.x*TILE-camX,y=o.y*TILE-camY;pixelRect(x,y,32,32,"#bd8b59");pixelRect(x+5,y,3,32,"#8f643d");pixelRect(x+23,y,3,32,"#8f643d")}}
drawPlayer();drawOverlay();requestAnimationFrame(draw)}
function nearPath(m,x,y){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(tileAt(m,x+dx,y+dy)==="p")return true;return false}
function passable(x,y){let t=tileAt(current,x,y);if(!"gpsribt".includes(t))return false;for(let o of current.objects||[]){if(o.kind==="building"&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h)return false;if(o.kind==="npc"&&o.x===x&&o.y===y)return false}return true}
function uiUpdate(){ui.location.textContent=current?.name||state.map;ui.badge.textContent=state.badge?"Kampung Badge earned":"0 badges";ui.ferry.textContent=state.pass?"Ferry pass: unlocked":"Ferry pass: locked";ui.party.textContent=state.team.map(p=>p.name+" · Lv. "+p.level+" · HP "+p.hp+"/"+p.maxHp).join("\n")||"No Pokémon yet";ui.party.style.whiteSpace="pre-line";ui.objective.textContent=!state.starter?"Find the professor in the research laboratory and choose a starter.":!state.badge?"Explore Pulau Ubin, train your partner, then challenge the Ubin Gym.":"Your Mainland Ferry Pass is ready. Visit the jetty!"}
function save(){localStorage.setItem("singapura-save-v1",JSON.stringify(state));toast("Progress saved locally.")}
function toast(message){document.getElementById("hint").textContent=message;setTimeout(()=>document.getElementById("hint").textContent="Move: WASD / arrows · Talk: E · Run: Shift",2600)}
function show(title,message,buttons=[]){modal=true;dialog.hidden=false;const win=document.createElement("div");win.className="window";const h=document.createElement("h2");h.textContent=title;win.append(h);const p=document.createElement("p");p.textContent=message;win.append(p);const choices=document.createElement("div");choices.className="choices";buttons.forEach(b=>{const btn=document.createElement("button");btn.textContent=b.label;btn.onclick=()=>{close();b.run()};choices.append(btn)});if(!buttons.length){const btn=document.createElement("button");btn.textContent="Continue";btn.onclick=close;choices.append(btn)}win.append(choices);dialog.replaceChildren(win)}
function close(){modal=false;dialog.hidden=true;canvas.focus()}
function chooseStarter(){if(state.starter){show("Professor Liyana","Your "+state.starter+" looks happy! Explore the island, then visit the Bug Gym.");return}show("Professor Liyana","Welcome to Pulau Ubin! Which original Singapura Pokémon will be your first partner?",[{label:"Geckip · Grass",run:()=>starter("Geckip","Grass")},{label:"Embcub · Fire",run:()=>starter("Embcub","Fire")},{label:"Otterip · Water",run:()=>starter("Otterip","Water")}])}
function starter(name,type){state.starter=name;state.team=[{name,type,level:5,maxHp:24,hp:24}];uiUpdate();save();show("A new partner!","You received "+name+"! Your Singapura adventure begins!");addSprite(name)}
function enter(map,x,y){state.map=map;state.x=x;state.y=y;current=maps[map];uiUpdate();toast("Entered "+current.name)}
function interact(){let possibilities=(current.objects||[]).filter(o=>Math.abs(o.x-state.x)+Math.abs(o.y-state.y)<=2);for(let o of possibilities){if(o.kind==="npc"){if(o.action==="professor")chooseStarter();else show(o.name||"Villager",o.text||"Welcome to Pulau Ubin!");return}if(o.kind==="sign"){show("Information",o.text||current.name);return}}
if(current.id==="professor-lab"){chooseStarter();return}
if(current.id==="pokemon-center"){if(state.team.length){state.team.forEach(p=>p.hp=p.maxHp);uiUpdate();show("Kampung Pokémon Clinic","Your Pokémon have been healed!")}else show("Kampung Pokémon Clinic","Come back when you have a Pokémon.");return}
if(current.id==="pokemon-mart"){show("Village Poké Mart","Welcome! This rural shop is being stocked. Inventory and buying will be available in a later build.");return}
if(current.id==="ubin-gym"){if(!state.starter){show("Gym Reception","Please visit the professor and receive a Pokémon before challenging our leader.");return}if(state.badge){show("Gym Leader Maya","You already earned the Kampung Badge. Keep exploring!");return}show("Gym Leader Maya","Our Bug Gym is a preview battle. Ready to challenge my training Pokémon?",[{label:"Battle!",run:()=>battle(true)},{label:"Not yet",run:()=>{}}]);return}
if(current.id==="ubin-jetty"){if(state.pass)show("Ferry Captain","Congratulations! Mainland ferry travel unlocks the next chapter, which is still under construction.");else show("Ferry Captain","Sorry lah, you need the Kampung Badge before I can issue a Mainland Ferry Pass.");return}}
const speciesData={
  Leafling:{type:["Bug","Grass"],sprite:0,evolvesAt:16,next:"Leafraider"},
  Leafraider:{type:["Bug","Grass"],sprite:1,evolvesAt:32,next:"Mantileaf"},
  Mantileaf:{type:["Bug","Grass"],sprite:2},
  Geckip:{type:["Grass"],sprite:0,sheet:"geckip",evolvesAt:16,next:"Geckleaf",dex:1},
  Geckleaf:{type:["Grass"],sprite:1,sheet:"geckip",evolvesAt:36,next:"Canopgecko",dex:2},
  Canopgecko:{type:["Grass","Dragon"],sprite:2,sheet:"geckip",dex:3},
  Embcub:{type:["Fire"],sprite:0,sheet:"embcub",evolvesAt:16,next:"Emblion",dex:4},
  Emblion:{type:["Fire"],sprite:1,sheet:"embcub",evolvesAt:36,next:"Singaflare",dex:5},
  Singaflare:{type:["Fire","Fighting"],sprite:2,sheet:"embcub",dex:6},
  Otterip:{type:["Water"],sprite:0,sheet:"otterip",evolvesAt:16,next:"Otteraf",dex:7},
  Otteraf:{type:["Water"],sprite:1,sheet:"otterip",evolvesAt:36,next:"Otterion",dex:8},
  Otterion:{type:["Water","Psychic"],sprite:2,sheet:"otterip",dex:9},
  Mynip:{type:["Normal","Flying"],sprite:0,sheet:"regional",evolvesAt:18,next:"Mynara",dex:13},
  Mynara:{type:["Normal","Flying"],sprite:1,sheet:"regional",evolvesAt:36,next:"Mynarch",dex:14},
  Mynarch:{type:["Dark","Flying"],sprite:2,sheet:"regional",dex:15},
  Zapupai:{type:["Electric"],sprite:3,sheet:"regional",dex:16},
  Granibble:{type:["Rock"],sprite:0,sheet:"rockshore",evolvesAt:16,next:"Granolith",dex:17},
  Granolith:{type:["Rock","Ground"],sprite:1,sheet:"rockshore",evolvesAt:36,next:"Granititan",dex:18},
  Granititan:{type:["Rock","Ground"],sprite:2,sheet:"rockshore",dex:19},
  Hermip:{type:["Water","Rock"],sprite:3,sheet:"rockshore",evolvesAt:22,next:"Cragermit",dex:20},
  Cragermit:{type:["Water","Rock"],sprite:4,sheet:"rockshore",dex:21},
  Panglet:{type:["Ground"],sprite:5,sheet:"rockshore",evolvesAt:28,next:"Pangarmor",dex:22},
  Pangarmor:{type:["Ground","Steel"],sprite:6,sheet:"rockshore",dex:23},
  Drumlion:{type:["Fairy","Fighting"],sprite:0,sheet:"drumlion",dex:31,forms:["Red","Gold","Jade","Moonlit"]},
  Porcelkuna:{type:["Ghost","Fairy"],sprite:0,sheet:"porcelkuna",dex:75,forms:["Floral","Geometric","Porcelain","Sunburst","Vine"]}
};
function addSprite(name,form="Red"){
  const species=speciesData[name];if(!species)return;
  const win=dialog.querySelector(".window");if(!win)return;
  const div=document.createElement("div");div.className="battle-sprite";div.setAttribute("role","img");
  div.setAttribute("aria-label",name+" battle sprite");
  if(species.sheet==="rockshore"){div.classList.add("rockshore-sprite");div.style.backgroundPosition=(-species.sprite*128)+"px 0px";}else if(species.sheet==="porcelkuna"){div.classList.add("porcelkuna-sprite");const index=Math.max(0,species.forms.indexOf(form));div.style.backgroundPosition=(-index*144)+"px 0px";div.setAttribute("aria-label",name+" "+form+" tile spirit sprite");}else if(species.sheet==="drumlion"){div.classList.add("drumlion-sprite");const index=Math.max(0,species.forms.indexOf(form));div.style.backgroundPosition=(-index*144)+"px 0px";div.setAttribute("aria-label",name+" "+form+" costume sprite");}else if(species.sheet==="regional"){div.classList.add("regional-sprite");div.style.backgroundPosition=(-species.sprite*128)+"px 0px";}else if(["geckip","embcub","otterip"].includes(species.sheet)){div.classList.add(species.sheet==="geckip"?"gecko-sprite":species.sheet==="embcub"?"embcub-sprite":"otterip-sprite");div.style.backgroundPosition=(-species.sprite*144)+"px 0px";}else{div.style.backgroundPosition=(-species.sprite*176)+"px 0px";}
  win.querySelector("h2").after(div);
}
function gainExperience(){
  const p=state.team[0];if(!p)return;
  p.level++;p.maxHp+=2;p.hp=p.maxHp;
  const form=speciesData[p.name];
  let evolved=false,previous=p.name;
  if(form?.evolvesAt&&p.level>=form.evolvesAt){p.name=form.next;p.type=(speciesData[p.name]?.type||form.type).join("/");evolved=true}
  uiUpdate();save();
  show(evolved?"Evolution!":"Victory!",evolved?previous+" evolved into "+p.name+"!":p.name+" grew to level "+p.level+"!");
  if(evolved)addSprite(p.name,p.form);
}
function randomWildEncounter(){
  const options=encounters[state.map]||encounters["default"]||[{species:"Leafling",weight:1,minLevel:3,maxLevel:3}];
  const total=options.reduce((sum,item)=>sum+item.weight,0);
  let roll=Math.random()*total,choice=options[0];
  for(const item of options){roll-=item.weight;if(roll<0){choice=item;break}}
  const level=choice.minLevel+Math.floor(Math.random()*(choice.maxLevel-choice.minLevel+1));
  const maxHp=10+level*2;
  return {name:choice.species,form:choice.form||"Red",hp:maxHp,maxHp,level};
}
function battle(gym=false){
  if(!state.team.length)return;
  const enemy=gym?{name:"Leafraider",hp:23,maxHp:23,level:9}:randomWildEncounter();
  let hp=enemy.hp;
  function turn(){
    const displayName=enemy.name==="Drumlion"?(enemy.form+" "+enemy.name):enemy.name;
    const message=(gym?"Gym Leader Maya sent out ":"A wild ")+displayName+" appeared! Lv. "+enemy.level+
      " · HP "+Math.max(0,hp)+"/"+enemy.maxHp+" | "+state.team[0].name+" HP "+state.team[0].hp+"/"+state.team[0].maxHp;
    const choices=[
      {label:"Tackle",run:()=>{
        hp=Math.max(0,hp-8);
        if(hp===0){
          if(gym){state.badge=true;state.pass=true;uiUpdate();save();show("Kampung Badge earned!","You beat Maya's Leafraider! Received the Kampung Badge and Mainland Ferry Pass.")}
          else gainExperience();
        }else{state.team[0].hp=Math.max(1,state.team[0].hp-3);uiUpdate();turn()}
      }},
      {label:"Run",run:()=>{if(gym)show("Gym Leader Maya","Come back when you're ready!");else toast("Got away safely.")}}
    ];
    if(!gym&&state.team.length<6)choices.splice(1,0,{label:"Throw Poké Ball",run:()=>{
      const chance=Math.min(.88,.45+(1-hp/enemy.maxHp)*.48);
      if(Math.random()<chance){
        state.team.push({name:enemy.name,form:enemy.form||"Red",type:(speciesData[enemy.name]?.type||["Normal"]).join("/"),level:enemy.level,hp:enemy.maxHp,maxHp:enemy.maxHp});
        uiUpdate();save();
        show("Caught!",enemy.name+" joined your party!");
        addSprite(enemy.name,enemy.form);
      }else{state.team[0].hp=Math.max(1,state.team[0].hp-2);uiUpdate();show("Oh no!","The Pokémon broke free!",[{label:"Continue",run:turn}]);addSprite(enemy.name)}
    }});
    show(gym?"Ubin Gym Battle":"Wild Pokémon!",message,choices);
    addSprite(enemy.name,enemy.form);
    if(speciesData[state.team[0]?.name])addSprite(state.team[0].name,state.team[0].form);
  }
  turn();
}
function checkExit(){for(const exit of current.exits||[]){if(state.x>=exit.x&&state.x<exit.x+(exit.w||1)&&state.y>=exit.y&&state.y<exit.y+(exit.h||1)){enter(exit.to,exit.spawn[0],exit.spawn[1]);return true}}return false}
function tick(time){if(modal||!current)return;let delay=keys.has("Shift")?90:145;if(time-lastTick<delay)return;const direction=[["ArrowUp",0,-1],["w",0,-1],["ArrowDown",0,1],["s",0,1],["ArrowLeft",-1,0],["a",-1,0],["ArrowRight",1,0],["d",1,0]].find(([key])=>keys.has(key));if(!direction)return;lastTick=time;let nx=state.x+direction[1],ny=state.y+direction[2];if(passable(nx,ny)){state.x=nx;state.y=ny;step++;if(checkExit())return;const terrain=tileAt(current,nx,ny);const wildTerrain=terrain==="t"||(state.map==="granite-quarry"&&terrain==="r")||(state.map==="chek-jawa"&&terrain==="s");if(wildTerrain&&state.team.length){grassSteps++;if(grassSteps>=3&&Math.random()<0.24){grassSteps=0;battle(false)}}}}
function bind(){document.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();if(modal){if(e.key==="Escape"){close()}return}if(["e","E","Enter"," "].includes(e.key)){interact();return}keys.add(e.key.length===1?e.key.toLowerCase():e.key)});document.addEventListener("keyup",e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));document.getElementById("save").onclick=save;document.getElementById("reset").onclick=()=>show("New adventure?","Delete your saved progress and restart on Pulau Ubin?",[{label:"Restart",run:()=>{localStorage.removeItem("singapura-save-v1");location.reload()}},{label:"Cancel",run:()=>{}}]);window.addEventListener("blur",()=>keys.clear())}
async function init(){try{await Promise.all(mapFiles.map(async id=>{let r=await fetch("maps/pulau-ubin/"+id+".json");if(!r.ok)throw new Error("Missing map "+id);let m=await r.json();maps[m.id]=m}));const response=await fetch("data/encounters.json");if(!response.ok)throw new Error("Missing encounter tables");encounters=await response.json();let saved=localStorage.getItem("singapura-save-v1");if(saved){try{state={...state,...JSON.parse(saved)}}catch{}}current=maps[state.map]||maps["ubin-village"];bind();uiUpdate();requestAnimationFrame(draw);setInterval(()=>tick(performance.now()),30);if(!saved)show("Welcome to Pulau Ubin","Choose your trainer to begin exploring our Singapura region.",[{label:"Male trainer",run:()=>{state.gender="boy";toast("Explore Ubin Village and visit the professor.")}},{label:"Female trainer",run:()=>{state.gender="girl";toast("Explore Ubin Village and visit the professor.")}}]);}catch(e){document.getElementById("hint").textContent="Loading error: "+e.message+" — run through a local web server or GitHub Pages.";console.error(e)}}
init();