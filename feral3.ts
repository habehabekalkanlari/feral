// FERAL v0.3 - Acımasız Sınav
type Gen = [number, number];
type Birey = Gen[];

const N = 8;
const GEN_SAYISI = 28;
const NUFUS = 400;

// 0-1 kuralı: 256 ihtimalin hepsi
const SINAVLAR = Array.from({ length: 256 }, (_, i) =>
  Array.from({ length: N }, (_, j) => (i >> j) & 1)
);

const rastgeleGen = (): Gen => {
  const a = Math.floor(Math.random() * N);
  let b = Math.floor(Math.random() * N);
  if (a === b) b = (b + 1) % N;
  return a < b ? [a, b] : [b, a];
};

const puan = (birey: Birey) => {
  let toplam = 0;
  for (const sinav of SINAVLAR) {
    const a = [...sinav];
    for (const [x, y] of birey)
      if (a[x] > a[y]) [a[x], a[y]] = [a[y], a[x]];
    const dogru = a.filter((v, i) => i === 0 || a[i - 1] <= v).length - 1;
    toplam += dogru / (N - 1) + (dogru === N - 1 ? 2 : 0);
  }
  return toplam / SINAVLAR.length;
};

const cocukYap = (anne: Birey, baba: Birey): Birey =>
  anne.map((gen, i) =>
    Math.random() < 0.03 ? rastgeleGen() : Math.random() < 0.5 ? gen : baba[i]
  );

let nesil: Birey[] = Array.from({ length: NUFUS }, () =>
  Array.from({ length: GEN_SAYISI }, rastgeleGen)
);

for (let nesilNo = 1; nesilNo <= 300; nesilNo++) {
  const sirali = nesil
    .map(birey => ({ birey, p: puan(birey) }))
    .sort((a, b) => b.p - a.p);

  console.log(`Nesil ${nesilNo} | Puan: ${sirali[0].p.toFixed(3)} / 3.000`);

  if (sirali[0].p >= 2.999) {
    console.log(`\n🏆 GERÇEK ŞAMPİYON ${nesilNo}. nesilde doğdu!`);
    console.log(`256 sınavın 256'sını da geçti. Bu kod her sayıyı sıralar.`);
    for (const [x, y] of sirali[0].birey)
      console.log(`if (a[${x}] > a[${y}]) [a[${x}], a[${y}]] = [a[${y}], a[${x}]];`);
    break;
  }

  const ebeveynler = sirali.slice(0, 40).map(s => s.birey);
  const yeni = sirali.slice(0, 5).map(s => s.birey);
  while (yeni.length < NUFUS) {
    const anne = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    const baba = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    yeni.push(cocukYap(anne, baba));
  }
  nesil = yeni;
}
