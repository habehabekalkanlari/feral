// FERAL v0.6 - Ada Sistemi, 19 Avı
import { writeFileSync } from "fs";
type Gen = [number, number];
type Birey = Gen[];

const GEN_SAYISI = Number(process.argv[2] ?? 19);
const ADA = 10;
const ADA_NUFUS = 300;
const FULL = (1n << 256n) - 1n;

const TELLER = Array.from({ length: 8 }, (_, j) => {
  let m = 0n;
  for (let i = 0; i < 256; i++) if ((i >> j) & 1) m |= 1n << BigInt(i);
  return m;
});

const bitSay = (x: bigint) => { let n = 0; while (x) { x &= x - 1n; n++; } return n; };

const hata = (b: Birey) => {
  const w = [...TELLER];
  for (const [x, y] of b) { const alt = w[x] & w[y]; const ust = w[x] | w[y]; w[x] = alt; w[y] = ust; }
  let t = 0;
  for (let i = 0; i < 7; i++) t += bitSay(w[i] & ~w[i + 1] & FULL);
  return t;
};

const rastgeleGen = (): Gen => {
  const a = Math.floor(Math.random() * 8);
  let b = Math.floor(Math.random() * 8);
  if (a === b) b = (b + 1) % 8;
  return a < b ? [a, b] : [b, a];
};

const rastgeleBirey = (): Birey => Array.from({ length: GEN_SAYISI }, rastgeleGen);

// Her adanın mutasyonu farklı: 0.01 .. 0.10
const mutasyonlar = Array.from({ length: ADA }, (_, i) => 0.01 + i * 0.01);
let adalar: Birey[][] = Array.from({ length: ADA }, () =>
  Array.from({ length: ADA_NUFUS }, rastgeleBirey)
);

console.log(`🎯 Hedef: ${GEN_SAYISI} satır | ${ADA} ada x ${ADA_NUFUS} birey\n`);

for (let nesilNo = 1; nesilNo <= 3000; nesilNo++) {
  let enIyi: { birey: Birey; h: number } | null = null;

  adalar = adalar.map((ada, adaNo) => {
    const sirali = ada.map(birey => ({ birey, h: hata(birey) })).sort((a, b) => a.h - b.h);
    if (!enIyi || sirali[0].h < enIyi.h) enIyi = sirali[0];

    const ebeveynler = sirali.slice(0, 30).map(s => s.birey);
    const yeni = sirali.slice(0, 5).map(s => s.birey);
    while (yeni.length < ADA_NUFUS) {
      const anne = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
      const baba = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
      yeni.push(anne.map((gen, i) =>
        Math.random() < mutasyonlar[adaNo] ? rastgeleGen() : Math.random() < 0.5 ? gen : baba[i]
      ));
    }
    return yeni;
  });

  // Göç: her 50 nesilde her ada en iyisini komşusuna gönderir
  if (nesilNo % 50 === 0) {
    const sampiyonlar = adalar.map(ada =>
      ada.map(b => ({ b, h: hata(b) })).sort((a, b) => a.h - b.h)[0].b
    );
    adalar.forEach((ada, i) => { ada[ada.length - 1] = sampiyonlar[(i + 1) % ADA]; });
  }

  if (nesilNo % 50 === 0 || enIyi!.h === 0)
    console.log(`Nesil ${nesilNo} | En az hata: ${enIyi!.h}`);

  if (enIyi!.h === 0) {
    console.log(`\n🏆🏆 ${GEN_SAYISI} SATIRLIK ŞAMPİYON ${nesilNo}. nesilde doğdu!`);
    writeFileSync(`sampiyon-${GEN_SAYISI}.json`, JSON.stringify(enIyi!.birey));
    console.log(`Kaydedildi: sampiyon-${GEN_SAYISI}.json\n`);
    for (const [x, y] of enIyi!.birey)
      console.log(`if (a[${x}] > a[${y}]) [a[${x}], a[${y}]] = [a[${y}], a[${x}]];`);
    break;
  }

  if (nesilNo === 3000)
    console.log(`\n💀 3000 nesil doldu, en iyi hata: ${enIyi!.h}. Tekrar çalıştır abi.`);
}
