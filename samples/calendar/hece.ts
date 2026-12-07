// Türkçe heceleme ile yumuşak tire (U+00AD). Takvim ızgarasının dar hücresinde (768 px'te ~70 px)
// uzun kelime ya hücreden taşar ya da kelime ortasından tiresiz kırılır. `hyphens: auto` her
// tarayıcıda Türkçe sözlükle gelmiyor (headless Chromium, bazı Windows kurulumları). Tarayıcı
// yumuşak tirede yalnızca gerekince böler ve "-" çizer; geniş hücrede metin değişmez.
//
// Kural: her hecede bir ünlü vardır. İki ünlü arasında ünsüz yoksa ikinci ünlüden önce, varsa son
// ünsüzden önce bölünür (ka-lem, ar-ka, Türk-çe). Kenarda tek harf bırakılmaz.

const UNLU = /[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/
const KELIME = /\p{L}+/gu
const YUMUSAK_TIRE = '­'
const EN_KISA_KELIME = 6
const EN_KISA_PARCA = 2

function hecele(kelime: string): string {
  const harfler = [...kelime]
  if (harfler.length < EN_KISA_KELIME) return kelime
  const unluler = harfler.flatMap((harf, sira) => (UNLU.test(harf) ? [sira] : []))
  const kesimler = new Set<number>()
  for (let k = 1; k < unluler.length; k++) {
    const sonraki = unluler[k]
    const kesim = sonraki - unluler[k - 1] === 1 ? sonraki : sonraki - 1
    if (kesim >= EN_KISA_PARCA && harfler.length - kesim >= EN_KISA_PARCA) kesimler.add(kesim)
  }
  return harfler.map((harf, sira) => (kesimler.has(sira) ? YUMUSAK_TIRE + harf : harf)).join('')
}

/** Metindeki uzun kelimelere hece sınırlarında yumuşak tire koyar. */
export function yumusakTire(metin: string): string {
  return metin.replace(KELIME, hecele)
}
