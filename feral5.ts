// FERAL v0.5 - Rekor Avı
type Gen = [number, number];
type Birey = Gen[];

const GEN_SAYISI = Number(process.argv[2] ?? 20);
const NUFUS = 1500;
const FULL = (1n << 256n) - 1n;

// Her telin 256 sınavdaki hali tek sayıda
const TELLER = Array.from({ length: 8 }, (_, j) => {
  let maske = 0n;
  for (let i = 0; i < 256; i++) if ((i >> j) & 1) maske |= 1n << BigInt(i);
  return maske;
});

const bitSay = (x: bigint) => {
  let n = 0;
  while (x) { x &= x - 1n; n++; }
  return n;
};

// 0 hata = kusursuz sıralıyor
const hata = (birey: Birey) => {
  const w = [...TELLER];
  for (const [x, y] of birey) {
    const alt = w[x] & w[y];
    const ust = w[x] | w[y];
    w[x] = alt; w[y] = ust;
  }
  let toplam = 0;
  for (let i = 0; i < 7; i++) toplam += bitSay(w[i] & ~w[i + 1] & FULL);
  return toplam;
};

const rastgeleGen = (): Gen => {
  const a = Math.floor(Math.random() * 8);
  let b = Math.floor(Math.random() * 8);
  if (a === b) b = (b + 1) % 8;
  return a < b ? [a, b] : [b, a];
};

let nesil: Birey[] = Array.from({ length: NUFUS }, () =>
  Array.from({ length: GEN_SAYISI }, rastgeleGen)
);

console.log(`🎯 Hedef: ${GEN_SAYISI} satırla kusursuz sıralama\n`);

for (let nesilNo = 1; nesilNo <= 800; nesilNo++) {
  const sirali = nesil
    .map(birey => ({ birey, h: hata(birey) }))
    .sort((a, b) => a.h - b.h);

  if (nesilNo % 10 === 0 || sirali[0].h === 0)
    console.log(`Nesil ${nesilNo} | En az hata: ${sirali[0].h}`);

  if (sirali[0].h === 0) {
    console.log(`\n🏆 ${GEN_SAYISI} SATIRLIK ŞAMPİYON ${nesilNo}. nesilde doğdu!`);
    for (const [x, y] of sirali[0].birey)
      console.log(`if (a[${x}] > a[${y}]) [a[${x}], a[${y}]] = [a[${y}], a[${x}]];`);
    break;
  }

  if (nesilNo === 800) {
    console.log(`\n💀 Bu soy tükendi. En iyi hata: ${sirali[0].h}. Tekrar çalıştır, yeni evrim başlasın.`);
    break;
  }

  const ebeveynler = sirali.slice(0, 100).map(s => s.birey);
  const yeni = sirali.slice(0, 20).map(s => s.birey);
  while (yeni.length < NUFUS) {
    const anne = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    const baba = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    yeni.push(anne.map((gen, i) =>
      Math.random() < 0.03 ? rastgeleGen() : Math.random() < 0.5 ? gen : baba[i]
    ));
  }
  nesil = yeni;
}
