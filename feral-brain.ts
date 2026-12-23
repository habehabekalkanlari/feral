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
for(let no=1;no<=300;no++){if(no%5===1)egitim=Array.from({length:12},labirentYap);
  const sonuc=nesil.map(beyin=>({beyin,
    puan:egitim.reduce((t,l)=>t+oyna(beyin,l).puan,0)}))
    .sort((a,b)=>b.puan-a.puan);
  sampiyon=sonuc[0].beyin;
  if(no%10===0){
    const kazanan=egitim.filter(l=>oyna(sampiyon,l).adim>=0).length;
    console.log(`Nesil ${no} | Egitim labirentleri: ${kazanan}/8`);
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
console.log("\n  FINAL SINAVI: hic gormedigi 20 labirent\n");
let kazandi=0;
for(let i=0;i<20;i++){
  const lab=labirentYap();
  const s=oyna(sampiyon,lab);
  if(s.adim>=0)kazandi++;
  console.log(`  Labirent ${i+1}: ${s.adim>=0?s.adim+" adimda buldu":"BULAMADI"}`);
}
console.log(`\n  SONUC: ${kazandi}/20`);
