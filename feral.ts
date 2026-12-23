// FERAL v0.1 - İlk Nesil
const HEDEF = "FERAL SAL GITSIIN";
const HARFLER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ";
const NUFUS = 200;
const MUTASYON = 0.02;

const rastgeleHarf = () => HARFLER[Math.floor(Math.random() * HARFLER.length)];

const rastgeleBirey = () =>
  Array.from({ length: HEDEF.length }, rastgeleHarf).join("");

const puan = (birey: string) =>
  [...birey].filter((h, i) => h === HEDEF[i]).length / HEDEF.length;

const cocukYap = (anne: string, baba: string) =>
  [...anne].map((h, i) => {
    if (Math.random() < MUTASYON) return rastgeleHarf();
    return Math.random() < 0.5 ? h : baba[i];
  }).join("");

let nesil = Array.from({ length: NUFUS }, rastgeleBirey);
let nesilNo = 0;

while (true) {
  nesilNo++;
  nesil.sort((a, b) => puan(b) - puan(a));

  const enIyi = nesil[0];
  console.log(`Nesil ${nesilNo} | En iyi: ${enIyi} | %${Math.round(puan(enIyi) * 100)}`);

  if (enIyi === HEDEF) {
    console.log(`\n🏆 ŞAMPİYON ${nesilNo}. nesilde doğdu: ${enIyi}`);
    break;
  }

  const ebeveynler = nesil.slice(0, 20);
  nesil = Array.from({ length: NUFUS }, () => {
    const anne = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    const baba = ebeveynler[Math.floor(Math.random() * ebeveynler.length)];
    return cocukYap(anne, baba);
  });
}
