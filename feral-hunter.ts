import{writeFileSync}from"fs";
const W=24,H=12;
type Labirent={duvar:Set<string>,bas:[number,number],yemek:[number,number],avci:[number,number]};
const labirentYap=():Labirent=>{
  const duvar=new Set<string>();
  for(const x of[8,16]){
    const bosluk=Math.floor(Math.random()*9);
    for(let y=0;y<H;y++)
      if(!(y>=bosluk&&y<bosluk+3))duvar.add(`${x},${y}`);
  }
  return{duvar,bas:[1,Math.floor(Math.random()*H)],
    yemek:[22,Math.floor(Math.random()*H)],
    avci:[12,Math.floor(Math.random()*H)]};
};
const oyna=(beyin:number[],lab:Labirent)=>{
  let[x,y]=lab.bas;
  let[ax,ay]=lab.avci;
  const ziyaret=new Map<string,number>();
  const yol:[number,number][]=[[x,y]];
  const avciYol:[number,number][]=[[ax,ay]];
  let enYakin=99;
  for(let adim=0;adim<90;adim++){
    if(x===lab.yemek[0]&&y===lab.yemek[1])
      return{puan:1000-adim*5,adim,yol,avciYol,yakalandi:false};
    if(x===ax&&y===ay)
      return{puan:-500+adim*2,adim:-1,yol,avciYol,yakalandi:true};
    ziyaret.set(`${x},${y}`,(ziyaret.get(`${x},${y}`)??0)+1);
    const f=[Math.sign(lab.yemek[0]-x),Math.sign(lab.yemek[1]-y),
      Math.sign(ax-x),Math.sign(ay-y),
      lab.duvar.has(`${x},${y-1}`)||y===0?1:0,
      lab.duvar.has(`${x},${y+1}`)||y===H-1?1:0,
      lab.duvar.has(`${x-1},${y}`)||x===0?1:0,
      lab.duvar.has(`${x+1},${y}`)||x===W-1?1:0,1];
    let enIyiA=0,enIyiS=-1e9;
    for(let a=0;a<4;a++){
      const nx=x+(a===3?1:a===2?-1:0);
      const ny=y+(a===1?1:a===0?-1:0);
      let s=-(ziyaret.get(`${nx},${ny}`)??0)*1.5;
      for(let i=0;i<9;i++)s+=beyin[a*9+i]*f[i];
      if(s>enIyiS){enIyiS=s;enIyiA=a;}
    }
    const nx=x+(enIyiA===3?1:enIyiA===2?-1:0);
    const ny=y+(enIyiA===1?1:enIyiA===0?-1:0);
    if(nx>=0&&nx<W&&ny>=0&&ny<H&&!lab.duvar.has(`${nx},${ny}`)){x=nx;y=ny;}
    yol.push([x,y]);
    // Avci her 2 adimda bir kovalar
    if(adim%2===1){
      let enIyi:[number,number]=[ax,ay],enIyiU=1e9;
      for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[0,0]]){
        const hx=ax+dx,hy=ay+dy;
        if(hx<0||hx>=W||hy<0||hy>=H||lab.duvar.has(`${hx},${hy}`))continue;
        const u=Math.abs(hx-x)+Math.abs(hy-y);
        if(u<enIyiU){enIyiU=u;enIyi=[hx,hy];}
      }
      [ax,ay]=enIyi;
    }
    avciYol.push([ax,ay]);
    enYakin=Math.min(enYakin,Math.abs(x-lab.yemek[0])+Math.abs(y-lab.yemek[1]));
  }
  return{puan:-enYakin*20,adim:-1,yol,avciYol,yakalandi:false};
};
let egitim=Array.from({length:12},labirentYap);
const rBeyin=()=>Array.from({length:36},()=>Math.random()*2-1);
let nesil=Array.from({length:300},rBeyin);
let sampiyon:number[]=[];
for(let no=1;no<=300;no++){
  if(no%5===1)egitim=Array.from({length:12},labirentYap);
  const sonuc=nesil.map(beyin=>({beyin,
    puan:egitim.reduce((t,l)=>t+oyna(beyin,l).puan,0)}))
    .sort((a,b)=>b.puan-a.puan);
  sampiyon=sonuc[0].beyin;
  if(no%50===0){
    const kazanan=egitim.filter(l=>oyna(sampiyon,l).adim>=0).length;
    console.log(`Nesil ${no} | Avcidan kacip bulan: ${kazanan}/12`);
  }
  const ebeveyn=sonuc.slice(0,40).map(s=>s.beyin);
  const yeni=sonuc.slice(0,5).map(s=>s.beyin);
  while(yeni.length<300){
    const anne=ebeveyn[Math.floor(Math.random()*40)];
    const baba=ebeveyn[Math.floor(Math.random()*40)];
    yeni.push(anne.map((g,i)=>{
      let v=Math.random()<0.5?g:baba[i];
      if(Math.random()<0.1)v+=(Math.random()*2-1)*0.3;
      return v;
    }));
  }
  nesil=yeni;
}
writeFileSync("sampiyon-avci-beyin.json",JSON.stringify(sampiyon));
let kazandi=0,yakalandi=0;
for(let i=0;i<20;i++){
  const s=oyna(sampiyon,labirentYap());
  if(s.adim>=0)kazandi++;
  if(s.yakalandi)yakalandi++;
}
console.log(`\nFINAL: ${kazandi}/20 buldu, ${yakalandi} kez yakalandi`);
console.log("Simdi canli izliyoruz...\n");
await Bun.sleep(1000);
const lab=labirentYap();
const s=oyna(sampiyon,lab);
const iz=new Set<string>();
for(let i=0;i<s.yol.length;i++){
  const[x,y]=s.yol[i];
  const[ax,ay]=s.avciYol[Math.min(i,s.avciYol.length-1)];
  iz.add(`${x},${y}`);
  let e="\x1b[2J\x1b[H  FERAL - Avcidan Kacis\n\n";
  for(let yy=0;yy<H;yy++){
    e+="  ";
    for(let xx=0;xx<W;xx++){
      if(xx===ax&&yy===ay)e+="\x1b[31mX \x1b[0m";
      else if(xx===lab.yemek[0]&&yy===lab.yemek[1])e+="\x1b[33mF \x1b[0m";
      else if(xx===x&&yy===y)e+="\x1b[33m* \x1b[0m";
      else if(lab.duvar.has(`${xx},${yy}`))e+="# ";
      else if(iz.has(`${xx},${yy}`))e+="\x1b[32mo \x1b[0m";
      else e+=". ";
    }
    e+="\n";
  }
  console.log(e);
  await Bun.sleep(200);
}
console.log(s.adim>=0?`  Kacti ve buldu: ${s.adim} adim`
  :s.yakalandi?"  YAKALANDI!":"  Bulamadi");
