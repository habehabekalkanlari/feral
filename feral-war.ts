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
const karar=(beyin:number[],f:number[],x:number,y:number,
  ziyaret:Map<string,number>)=>{
  let enIyiA=0,enIyiS=-1e9;
  const n=f.length;
  for(let a=0;a<4;a++){
    const nx=x+(a===3?1:a===2?-1:0);
    const ny=y+(a===1?1:a===0?-1:0);
    let s=-(ziyaret.get(`${nx},${ny}`)??0)*1.5;
    for(let i=0;i<n;i++)s+=beyin[a*n+i]*f[i];
    if(s>enIyiS){enIyiS=s;enIyiA=a;}
  }
  return enIyiA;
};
const duvarlar=(lab:Labirent,x:number,y:number)=>[
  lab.duvar.has(`${x},${y-1}`)||y===0?1:0,
  lab.duvar.has(`${x},${y+1}`)||y===H-1?1:0,
  lab.duvar.has(`${x-1},${y}`)||x===0?1:0,
  lab.duvar.has(`${x+1},${y}`)||x===W-1?1:0,1];
const hareket=(lab:Labirent,x:number,y:number,a:number):[number,number]=>{
  const nx=x+(a===3?1:a===2?-1:0);
  const ny=y+(a===1?1:a===0?-1:0);
  return nx>=0&&nx<W&&ny>=0&&ny<H&&!lab.duvar.has(`${nx},${ny}`)
    ?[nx,ny]:[x,y];
};
const mac=(av:number[],avci:number[],lab:Labirent)=>{
  let[x,y]=lab.bas;
  let[ax,ay]=lab.avci;
  const zAv=new Map<string,number>();
  const zAvci=new Map<string,number>();
  const yol:[number,number][]=[[x,y]];
  const avciYol:[number,number][]=[[ax,ay]];
  let enYakin=99,enYakinAvci=99;
  for(let adim=0;adim<90;adim++){
    if(x===lab.yemek[0]&&y===lab.yemek[1])
      return{avPuan:1000-adim*5,avciPuan:-200,sonuc:"av",adim,yol,avciYol};
    if(x===ax&&y===ay)
      return{avPuan:-500+adim*2,avciPuan:1000-adim*5,sonuc:"avci",adim,yol,avciYol};
    zAv.set(`${x},${y}`,(zAv.get(`${x},${y}`)??0)+1);
    const fAv=[Math.sign(lab.yemek[0]-x),Math.sign(lab.yemek[1]-y),
      Math.sign(ax-x),Math.sign(ay-y),...duvarlar(lab,x,y)];
    [x,y]=hareket(lab,x,y,karar(av,fAv,x,y,zAv));
    yol.push([x,y]);
    if(adim%2===1){
      zAvci.set(`${ax},${ay}`,(zAvci.get(`${ax},${ay}`)??0)+1);
      const fAvci=[Math.sign(x-ax),Math.sign(y-ay),...duvarlar(lab,ax,ay)];
      [ax,ay]=hareket(lab,ax,ay,karar(avci,fAvci,ax,ay,zAvci));
    }
    avciYol.push([ax,ay]);
    enYakin=Math.min(enYakin,Math.abs(x-lab.yemek[0])+Math.abs(y-lab.yemek[1]));
    enYakinAvci=Math.min(enYakinAvci,Math.abs(ax-x)+Math.abs(ay-y));
  }
  return{avPuan:-enYakin*20,avciPuan:-enYakinAvci*20,sonuc:"berabere",adim:90,yol,avciYol};
};
const rBeyin=(n:number)=>Array.from({length:n},()=>Math.random()*2-1);
let avlar=Array.from({length:200},()=>rBeyin(36));
let avcilar=Array.from({length:200},()=>rBeyin(28));
const uret=(sirali:{beyin:number[]}[])=>{
  const ebeveyn=sirali.slice(0,40).map(s=>s.beyin);
  const yeni=sirali.slice(0,5).map(s=>s.beyin);
  while(yeni.length<200){
    const anne=ebeveyn[Math.floor(Math.random()*40)];
    const baba=ebeveyn[Math.floor(Math.random()*40)];
    yeni.push(anne.map((g,i)=>{
      let v=Math.random()<0.5?g:baba[i];
      if(Math.random()<0.1)v+=(Math.random()*2-1)*0.3;
      return v;
    }));
  }
  return yeni;
};
for(let no=1;no<=200;no++){
  const avPuan=new Array(200).fill(0);
  const avciPuan=new Array(200).fill(0);
  let avKazandi=0,avciKazandi=0,macSayisi=0;
  for(let i=0;i<200;i++){
    for(let k=0;k<5;k++){
      const j=Math.floor(Math.random()*200);
      const s=mac(avlar[i],avcilar[j],labirentYap());
      avPuan[i]+=s.avPuan;
      avciPuan[j]+=s.avciPuan;
      macSayisi++;
      if(s.sonuc==="av")avKazandi++;
      if(s.sonuc==="avci")avciKazandi++;
    }
  }
  if(no%20===0)
    console.log(`Nesil ${no} | Av kazandi: %${Math.round(avKazandi/macSayisi*100)} | Avci kazandi: %${Math.round(avciKazandi/macSayisi*100)}`);
  const avSirali=avlar.map((beyin,i)=>({beyin,puan:avPuan[i]}))
    .sort((a,b)=>b.puan-a.puan);
  const avciSirali=avcilar.map((beyin,i)=>({beyin,puan:avciPuan[i]}))
    .sort((a,b)=>b.puan-a.puan);
  if(no===200){
    writeFileSync("sampiyon-av.json",JSON.stringify(avSirali[0].beyin));
    writeFileSync("sampiyon-avci2.json",JSON.stringify(avciSirali[0].beyin));
    let a=0,b=0;
    for(let i=0;i<20;i++){
      const s=mac(avSirali[0].beyin,avciSirali[0].beyin,labirentYap());
      if(s.sonuc==="av")a++;
      if(s.sonuc==="avci")b++;
    }
    console.log(`\nFINAL MACI: Sampiyon av ${a} - ${b} Sampiyon avci (20 labirent)`);
    console.log("Canli mac izliyoruz...\n");
    await Bun.sleep(1000);
    const lab=labirentYap();
    const s=mac(avSirali[0].beyin,avciSirali[0].beyin,lab);
    const iz=new Set<string>();
    for(let i=0;i<s.yol.length;i++){
      const[x,y]=s.yol[i];
      const[ax,ay]=s.avciYol[Math.min(i,s.avciYol.length-1)];
      iz.add(`${x},${y}`);
      let e="\x1b[2J\x1b[H  FERAL - Sampiyonlar Maci\n\n";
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
    console.log(s.sonuc==="av"?"  AV KAZANDI!":s.sonuc==="avci"?"  AVCI YAKALADI!":"  Berabere");
  }
  avlar=uret(avSirali);
  avcilar=uret(avciSirali);
}
