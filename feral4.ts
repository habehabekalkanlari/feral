// FERAL v0.4 - Budama
type Gen = [number, number];

let dna: Gen[] = [
  [0,7],[2,7],[1,4],[5,6],[3,4],[1,6],[0,5],[1,2],
  [6,7],[0,3],[3,6],[4,7],[0,4],[2,3],[4,5],[3,5],
  [2,4],[4,7],[3,4],[5,6],[1,2],[3,4],[0,2],[0,7],
  [4,5],[0,1],[3,4],[2,3],
];

const SINAVLAR = Array.from({ length: 256 }, (_, i) =>
  Array.from({ length: 8 }, (_, j) => (i >> j) & 1)
);

const calisiyorMu = (d: Gen[]) =>
  SINAVLAR.every(sinav => {
    const a = [...sinav];
    for (const [x, y] of d)
      if (a[x] > a[y]) [a[x], a[y]] = [a[y], a[x]];
    return a.every((v, i) => i === 0 || a[i - 1] <= v);
  });

console.log(`Başlangıç: ${dna.length} satır, çalışıyor mu: ${calisiyorMu(dna)}`);

let degisti = true;
while (degisti) {
  degisti = false;
  for (let i = 0; i < dna.length; i++) {
    const deneme = dna.filter((_, j) => j !== i);
    if (calisiyorMu(deneme)) {
      console.log(`💀 Ölü gen çıktı: [${dna[i]}] -> kalan ${deneme.length}`);
      dna = deneme;
      degisti = true;
      break;
    }
  }
}

console.log(`\n✂️ Budama bitti: 28 -> ${dna.length} satır`);
console.log(`Hâlâ 256 sınavın hepsini geçiyor: ${calisiyorMu(dna)}\n`);
for (const [x, y] of dna)
  console.log(`if (a[${x}] > a[${y}]) [a[${x}], a[${y}]] = [a[${y}], a[${x}]];`);
