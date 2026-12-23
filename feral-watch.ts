type Gen = [number, number];
const FULL = (1n << 256n) - 1n;
const TELLER = Array.from({length:8},(_,j)=>{
  let m=0n;
  for(let i=0;i<256;i++) if((i>>j)&1) m|=1n<<BigInt(i);
  return m;
});
const bitSay=(x:bigint)=>{let n=0;while(x){x&=x-1n;n++;}return n;};
const hata=(b:Gen[])=>{
  const w=[...TELLER];
  for(const [x,y] of b){const a=w[x]&w[y];const u=w[x]|w[y];w[x]=a;w[y]=u;}
  let t=0;
  for(let i=0;i<7;i++) t+=bitSay(w[i]&~w[i+1]&FULL);
  return t;
};
const rGen=():Gen=>{
  const a=Math.floor(Math.random()*8);
  let b=Math.floor(Math.random()*8);
  if(a===b)b=(b+1)%8;
  return a<b?[a,b]:[b,a];
};
let nesil:Gen[][]=Array.from({length:400},()=>
  Array.from({length:20},rGen));
let olen=0;
for(let no=1;no<=500;no++){
  const hatalar=nesil.map(hata);
  const enIyi=Math.min(...hatalar);
  const enIyiNo=hatalar.indexOf(enIyi);
  let e="\x1b[2J\x1b[H  FERAL - Canli Izleme\n\n";
  for(let i=0;i<400;i++){
    if(i%20===0)e+="  ";
    const h=hatalar[i];
    if(i===enIyiNo)e+="\x1b[33m* \x1b[0m";
    else if(h<=3)e+="\x1b[32mo \x1b[0m";
    else if(h<=10)e+="\x1b[33mo \x1b[0m";
    else e+="\x1b[31mo \x1b[0m";
    if(i%20===19)e+="\n";
  }
  e+=`\n  Nesil: ${no} | En iyi hata: ${enIyi} | Olen: ${olen}\n`;
  console.log(e);
  if(enIyi===0){console.log("  SAMPIYON DOGDU!");break;}
  await Bun.sleep(300);
  const sirali=nesil.map((birey,i)=>({birey,h:hatalar[i]}))
    .sort((a,b)=>a.h-b.h);
  olen+=360;
  const ebeveyn=sirali.slice(0,40).map(s=>s.birey);
  const yeni=sirali.slice(0,5).map(s=>s.birey);
  while(yeni.length<400){
    const anne=ebeveyn[Math.floor(Math.random()*40)];
    const baba=ebeveyn[Math.floor(Math.random()*40)];
    yeni.push(anne.map((g,i)=>
      Math.random()<0.03?rGen():Math.random()<0.5?g:baba[i]));
  }
  nesil=yeni;
}
