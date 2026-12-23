const W=24,H=12,START=[1,6],FOOD=[22,6];
const duvar=new Set<string>();
for(let y=0;y<9;y++)duvar.add(`8,${y}`);
for(let y=3;y<12;y++)duvar.add(`16,${y}`);
const sim=(dna:number[])=>{
  let[x,y]=START,adim=-1,enYakin=999;
  const yol:[[number,number]]=[[x,y]];
  for(let i=0;i<dna.length;i++){
    const m=dna[i];
    const nx=x+(m===3?1:m===2?-1:0);
    const ny=y+(m===1?1:m===0?-1:0);
    if(nx>=0&&nx<W&&ny>=0&&ny<H&&!duvar.has(`${nx},${ny}`)){x=nx;y=ny;}
    yol.push([x,y]);
    enYakin=Math.min(enYakin,Math.abs(x-FOOD[0])+Math.abs(y-FOOD[1]));
    if(x===FOOD[0]&&y===FOOD[1]){adim=i+1;break;}
  }
  const uzak=Math.abs(x-FOOD[0])+Math.abs(y-FOOD[1]);
  return{puan:-uzak*10-enYakin*2+(adim>0?1000-adim*5:0),x,y,adim,yol};
};
const ciz=(noktalar:Set<string>,baslik:string)=>{
  let e=`\x1b[2J\x1b[H  ${baslik}\n\n`;
  for(let y=0;y<H;y++){
    e+="  ";
    for(let x=0;x<W;x++){
      if(x===FOOD[0]&&y===FOOD[1])e+="\x1b[33mF \x1b[0m";
      else if(x===START[0]&&y===START[1])e+="S ";
      else if(duvar.has(`${x},${y}`))e+="# ";
      else if(noktalar.has(`${x},${y}`))e+="\x1b[32mo \x1b[0m";
      else e+=". ";
    }
    e+="\n";
  }
  return e;
};
const rDNA=()=>Array.from({length:70},()=>Math.floor(Math.random()*4));
let nesil=Array.from({length:400},rDNA);
let sampiyon:any=null;
for(let no=1;no<=300;no++){
  const sonuc=nesil.map(dna=>({dna,...sim(dna)}))
    .sort((a,b)=>b.puan-a.puan);
  const enIyi=sonuc[0];
  if(enIyi.adim>0&&(!sampiyon||enIyi.adim<sampiyon.adim))
    sampiyon=enIyi;
  const ulasan=sonuc.filter(s=>s.adim>0).length;
  const nokta=new Set(sonuc.map(s=>`${s.x},${s.y}`));
  console.log(ciz(nokta,"FERAL - Yemek Avi")+
    `\n  Nesil: ${no} | Bulan: ${ulasan}/400 | En hizli: ${sampiyon?sampiyon.adim:"-"} adim (hedef 35)\n`);
  await Bun.sleep(80);
  const ebeveyn=sonuc.slice(0,40).map(s=>s.dna);
  const yeni=sonuc.slice(0,5).map(s=>s.dna);
  while(yeni.length<400){
    const anne=ebeveyn[Math.floor(Math.random()*40)];
    const baba=ebeveyn[Math.floor(Math.random()*40)];
    yeni.push(anne.map((g,i)=>
      Math.random()<0.02?Math.floor(Math.random()*4)
      :Math.random()<0.5?g:baba[i]));
  }
  nesil=yeni;
}
console.log(`\n  SAMPIYONUN YOLU (${sampiyon.adim} adim):\n`);
const iz=new Set<string>();
for(const[x,y]of sampiyon.yol){
  iz.add(`${x},${y}`);
  console.log(ciz(iz,"Sampiyon gidiyor..."));
  await Bun.sleep(200);
}
console.log(`  Bitti: ${sampiyon.adim} adimda yemegi buldu.`);
