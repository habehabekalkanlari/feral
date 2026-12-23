import{writeFileSync}from"fs";
const W=24,H=12;
type Labirent={duvar:Set<string>,bas:[number,number],yemek:[number,number]};
const labirentYap=():Labirent=>{
  const duvar=new Set<string>();
  for(const x of[8,16]){
    const bosluk=Math.floor(Math.random()*9);
    for(let y=0;y<H;y++)
      if(!(y>=bosluk&&y<bosluk+3))duvar.add(`${x},${y}`);
  }
  return{duvar,bas:[1,Math.floor(Math.random()*H)],
    yemek:[22,Math.floor(Math.random()*H)]};
};
const oyna=(beyin:number[],lab:Labirent)=>{
  let[x,y]=lab.bas;
  const ziyaret=new Map<string,number>();
  const yol:[number,number][]=[[x,y]];
  let enYakin=99;
  for(let adim=0;adim<90;adim++){
    if(x===lab.yemek[0]&&y===lab.yemek[1])
      return{puan:1000-adim*5,adim,yol};
    ziyaret.set(`${x},${y}`,(ziyaret.get(`${x},${y}`)??0)+1);
    const dx=Math.sign(lab.yemek[0]-x),dy=Math.sign(lab.yemek[1]-y);
    const f=[dx,dy,
      lab.duvar.has(`${x},${y-1}`)||y===0?1:0,
      lab.duvar.has(`${x},${y+1}`)||y===H-1?1:0,
      lab.duvar.has(`${x-1},${y}`)||x===0?1:0,
      lab.duvar.has(`${x+1},${y}`)||x===W-1?1:0,1];
    let enIyiA=0,enIyiS=-1e9;
    for(let a=0;a<4;a++){
      const nx=x+(a===3?1:a===2?-1:0);
      const ny=y+(a===1?1:a===0?-1:0);
      let s=-(ziyaret.get(`${nx},${ny}`)??0)*1.5;
      for(let i=0;i<7;i++)s+=beyin[a*7+i]*f[i];
      if(s>enIyiS){enIyiS=s;enIyiA=a;}
    }
    const nx=x+(enIyiA===3?1:enIyiA===2?-1:0);
    const ny=y+(enIyiA===1?1:enIyiA===0?-1:0);
    if(nx>=0&&nx<W&&ny>=0&&ny<H&&!lab.duvar.has(`${nx},${ny}`)){x=nx;y=ny;}
    yol.push([x,y]);
    enYakin=Math.min(enYakin,Math.abs(x-lab.yemek[0])+Math.abs(y-lab.yemek[1]));
  }
  return{puan:-enYakin*20,adim:-1,yol};
};
let egitim=Array.from({length:12},labirentYap);
const rBeyin=()=>Array.from({length:28},()=>Math.random()*2-1);
let nesil=Array.from({length:300},rBeyin);
let sampiyon:number[]=[];
for(let no=1;no<=300;no++){
  if(no%5===1)egitim=Array.from({length:12},labirentYap);
  const sonuc=nesil.map(beyin=>({beyin,
    puan:egitim.reduce((t,l)=>t+oyna(beyin,l).puan,0)}))
    .sort((a,b)=>b.puan-a.puan);
  sampiyon=sonuc[0].beyin;
  if(no%50===0)console.log(`Nesil ${no} egitimde...`);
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
writeFileSync("sampiyon-beyin.json",JSON.stringify(sampiyon));
console.log("\nBeyin kaydedildi: sampiyon-beyin.json");
console.log("Simdi hic gormedigi labirentte izliyoruz...\n");
await Bun.sleep(1000);
const lab=labirentYap();
const s=oyna(sampiyon,lab);
const iz=new Set<string>();
for(const[x,y]of s.yol){
  iz.add(`${x},${y}`);
  let e="\x1b[2J\x1b[H  FERAL - Hic gormedigi labirent\n\n";
  for(let yy=0;yy<H;yy++){
    e+="  ";
    for(let xx=0;xx<W;xx++){
      if(xx===lab.yemek[0]&&yy===lab.yemek[1])e+="\x1b[33mF \x1b[0m";
      else if(xx===x&&yy===y)e+="\x1b[33m* \x1b[0m";
      else if(lab.duvar.has(`${xx},${yy}`))e+="# ";
      else if(iz.has(`${xx},${yy}`))e+="\x1b[32mo \x1b[0m";
      else e+=". ";
    }
    e+="\n";
  }
  console.log(e);
  await Bun.sleep(180);
}
console.log(s.adim>=0?`  Buldu: ${s.adim} adim`:"  Bulamadi");
