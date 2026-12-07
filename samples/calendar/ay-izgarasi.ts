// Takvim görünümünün (K1, ADR-0018) saf hesapları: hangi aylar gezilir, açılış ayı, ay ızgarasının
// haftaları ve şeritleri, telefondaki ajanda. Veritabanı, Next ve saat dilimi yok: günler
// İstanbul takvimindeki düz "YYYY-MM-DD" metinleridir (`istanbulGunu`), aylar "YYYY-MM".
// Gün aritmetiği UTC öğlende yapılır; yaz saati ve dilim kayması sonucu değiştirmez.

/** Takvime giren etkinliğin en az bilmesi gerekenler. */
export type TakvimOlayi = {
  /** İlk ve son gün (İstanbul), "YYYY-MM-DD". Tek günlükte ikisi aynı. */
  ilk: string
  son: string
  /** Sıralama için başlangıç anı (ISO 8601). */
  baslangic: string
}

/** Haftanın bir şeridi: etkinliğin o haftaya ve aya düşen parçası. */
type Serit<T extends TakvimOlayi> = {
  olay: T
  /** 1–7, Pazartesi 1. */
  sutun: number
  /** Kaç gün kaplar (1–7). */
  uzunluk: number
  /** 0'dan başlayan kulvar; aynı kulvardaki şeritler çakışmaz. */
  kulvar: number
  /** Etkinlik bu parçada başlıyor / bitiyor (kenar yuvarlanır). */
  basta: boolean
  sonda: boolean
  /** Etkinliğin bu aydaki ilk parçası: odak alan ve ekran okuyucuya okunan parça. */
  ilkParca: boolean
}

type TakvimGunu = { gun: string; ayIcinde: boolean }

export type Hafta<T extends TakvimOlayi> = {
  gunler: TakvimGunu[]
  seritler: Serit<T>[]
  kulvarSayisi: number
}

const GUN_MS = 86_400_000

const tarih = (gun: string) => new Date(`${gun}T12:00:00Z`)
const gunMetni = (an: Date) => an.toISOString().slice(0, 10)

const gunEkle = (gun: string, adim: number) =>
  gunMetni(new Date(tarih(gun).getTime() + adim * GUN_MS))

const gunFarki = (once: string, sonra: string) =>
  Math.round((tarih(sonra).getTime() - tarih(once).getTime()) / GUN_MS)

export const ayi = (gun: string) => gun.slice(0, 7)
const ayinIlki = (ay: string) => `${ay}-01`

export function ayinSonu(ay: string): string {
  const [yil, sira] = ay.split('-').map(Number)
  return gunMetni(new Date(Date.UTC(yil, sira, 0, 12)))
}

/** Günün haftasının Pazartesisi. */
export const haftaBasi = (gun: string) => gunEkle(gun, -((tarih(gun).getUTCDay() + 6) % 7))

const enGec = (a: string, b: string) => (a > b ? a : b)
const enErken = (a: string, b: string) => (a < b ? a : b)

/** Etkinliğin değdiği aylar, eskiden yeniye. */
export function olayAylari({ ilk, son }: Pick<TakvimOlayi, 'ilk' | 'son'>): string[] {
  const aylar: string[] = []
  for (let ay = ayi(ilk); ay <= ayi(son); ay = ayi(gunEkle(ayinSonu(ay), 1))) aylar.push(ay)
  return aylar
}

/** Etkinliği olan aylar, eskiden yeniye. Boş aylar yoktur: ay geçişi onları atlar. */
export function takvimAylari(olaylar: readonly Pick<TakvimOlayi, 'ilk' | 'son'>[]): string[] {
  return [...new Set(olaylar.flatMap(olayAylari))].sort()
}

/**
 * Açılış ayı: bu ay etkinlik varsa bu ay; yoksa etkinliği olan sonraki ay; o da yoksa son
 * etkinlikli ay. Hiç ay yoksa `null`.
 */
export function acilisAyi(aylar: readonly string[], bugun: string): string | null {
  const buAy = ayi(bugun)
  return aylar.find((ay) => ay >= buAy) ?? aylar.at(-1) ?? null
}

/** Önceki ve sonraki gezilebilir ay; uçta `null`. */
export function komsuAylar(aylar: readonly string[], ay: string) {
  return {
    onceki: aylar.filter((aday) => aday < ay).at(-1) ?? null,
    sonraki: aylar.find((aday) => aday > ay) ?? null,
  }
}

const siraIle = <T extends TakvimOlayi>(olaylar: readonly T[]) =>
  [...olaylar].sort((a, b) => a.baslangic.localeCompare(b.baslangic) || b.son.localeCompare(a.son))

const aydakiler = <T extends TakvimOlayi>(ay: string, olaylar: readonly T[]) => {
  const ilk = ayinIlki(ay)
  const son = ayinSonu(ay)
  return siraIle(olaylar.filter((olay) => olay.son >= ilk && olay.ilk <= son))
}

/**
 * Ay ızgarasının haftaları (Pazartesi başlar). Ay dışı günler `ayIcinde: false`; şeritler ayın
 * sınırında kesilir. Kulvarlar açgözlü yerleşir: başlangıca göre sıralı şerit, bittiği gün
 * sonraki şeridin başından önce olan ilk kulvara girer.
 */
export function ayHaftalari<T extends TakvimOlayi>(ay: string, olaylar: readonly T[]): Hafta<T>[] {
  const ilk = ayinIlki(ay)
  const son = ayinSonu(ay)
  const liste = aydakiler(ay, olaylar)
  const haftalar: Hafta<T>[] = []

  for (let pazartesi = haftaBasi(ilk); pazartesi <= son; pazartesi = gunEkle(pazartesi, 7)) {
    const bas = enGec(pazartesi, ilk)
    const bit = enErken(gunEkle(pazartesi, 6), son)
    const kulvarSonlari: string[] = []
    const seritler = liste
      .filter((olay) => olay.son >= bas && olay.ilk <= bit)
      .map((olay): Serit<T> => {
        const parcaBasi = enGec(olay.ilk, bas)
        const parcaSonu = enErken(olay.son, bit)
        let kulvar = kulvarSonlari.findIndex((kulvarSonu) => kulvarSonu < parcaBasi)
        if (kulvar === -1) kulvar = kulvarSonlari.push(parcaSonu) - 1
        else kulvarSonlari[kulvar] = parcaSonu
        return {
          olay,
          sutun: gunFarki(pazartesi, parcaBasi) + 1,
          uzunluk: gunFarki(parcaBasi, parcaSonu) + 1,
          kulvar,
          basta: parcaBasi === olay.ilk,
          sonda: parcaSonu === olay.son,
          ilkParca: parcaBasi === enGec(olay.ilk, ilk),
        }
      })
    haftalar.push({
      gunler: Array.from({ length: 7 }, (_, sira) => {
        const gun = gunEkle(pazartesi, sira)
        return { gun, ayIcinde: gun >= ilk && gun <= son }
      }),
      seritler,
      kulvarSayisi: kulvarSonlari.length,
    })
  }
  return haftalar
}

/**
 * Telefondaki ajanda: ayın etkinlikleri, gün gün. Çok günlü etkinlik bir kez, ay içindeki ilk
 * gününde yer alır (ay önceden başladıysa ayın 1'inde).
 */
export function ayAjandasi<T extends TakvimOlayi>(ay: string, olaylar: readonly T[]) {
  const ilk = ayinIlki(ay)
  const gunler = new Map<string, T[]>()
  for (const olay of aydakiler(ay, olaylar)) {
    const gun = enGec(olay.ilk, ilk)
    gunler.set(gun, [...(gunler.get(gun) ?? []), olay])
  }
  return [...gunler].map(([gun, gununOlaylari]) => ({ gun, olaylar: gununOlaylari }))
}
