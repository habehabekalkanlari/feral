// FERAL v0.2 - Algoritma Evrimi
type Gen = [number, number];
type Birey = Gen[];

const N = 8;          // 8 sayı sıralanacak
const GEN_SAYISI = 28;
const NUFUS = 400;

const rastgeleGen = (): Gen => {
  const a = Math.floor(Math.random() * N);
  let b = Math.floor(Math.random() * N);
  if (a === b) b = (b + 1) % N;
  return a < b ? [a, b] : [b, a];
};

const rastgeleBirey = (): Birey =>
  Array.from({ length: GEN_SAYISI }, rastgeleGen);

// 50 tane sınav sorusu
const SINAVLAR = Array.from({ length: 50 }, () =>
  Array.from({ length: N }, () => Math.floor(Math.random() * 100))
);

const calistir = (birey: Birey, sayilar: number[]) => {
  const a = [...sayilar];
  for (const [x, y] of birey) {
    if (a[x] > a[y]) [a[x], a[y]] = [a[y], a[x]];
  }
  return a;
};

const puan = (birey: Birey) => {
  let toplam = 0;
  for (const sinav of SINAVLAR) {
    const sonuc = calistir(birey, sinav);
    const dogru = sonuc.filter((v, i) => i === 0 || sonuc[i - 1] <= v).length - 1;
    toplam += dogru / (N - 1);
    if (dogru === N - 1) toplam += 2; // tam sıraladıysa bonus
  }
  return toplam / SINAVLAR.length; // en fazla 3
};

const cocukYap = (anne: Birey, baba: Birey): Birey =>
  anne.map((gen, i) => {
    if (Math.random() < 0.03) return rastgeleGen();
    return Math.random() < 0.5 ? gen : baba[i];
  });

let nesil = Array.from({ length: NUFUS }, rastgeleBirey);

for (let nesilNo = 1; nesilNo <= 200; nesilNo++) {
  nesil.sort((a, b) => puan(b) - puan(a));
  const sampiyon = nesil[0];
  const p = puan(sampiyon);
  console.log(`Nesil ${nesilNo} | Puan: ${p.toFixed(3)} / 3.000`);

  if (p >= 2.999) {
    console.log(`\n🏆 ŞAMPİYON ${nesilNo}. nesilde doğdu!`);
    console.log(`Test: [42,7,99,3,58,21,80,15] -> [${calistir(sampiyon, [42,7,99,3,58,21,80,15])}]`);
    console.log(`\n// FERAL'in yazdığı kod:`);
    for (const [x, y] of sampiyon)
      console.log(`if (a[${x}] > a[${y}]) [a[${x}], a[${y}]] = [a[${y}], a[${x}]];`);
    break;
  }

  const ebeveynler = nesil.slice(0, 40);
  const yeni = nesil.slice(0, 5); // en iyi 5 ölümsüz
  while (yeni.length < NUFUS) {
    const anne = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    const baba = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    yeni.push(cocukYap(anne, baba));
  }
  nesil = yeni;
}
