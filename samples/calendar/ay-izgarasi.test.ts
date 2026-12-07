import { describe, expect, it } from 'vitest'

import {
  acilisAyi,
  ayAjandasi,
  ayHaftalari,
  ayinSonu,
  haftaBasi,
  komsuAylar,
  olayAylari,
  type TakvimOlayi,
  takvimAylari,
} from './ay-izgarasi'

type Olay = TakvimOlayi & { ad: string }

const olay = (ad: string, ilk: string, son = ilk, saat = '18:00'): Olay => ({
  ad,
  ilk,
  son,
  baslangic: `${ilk}T${saat}:00+03:00`,
})

// Aralık 2026: 1'i Salı, 31'i Perşembe; ızgara 30 Kasım Pazartesi'den 3 Ocak Pazar'a beş hafta.
const ARALIK = [
  olay('git', '2026-12-03'),
  olay('quiz', '2026-12-12', '2026-12-12', '19:00'),
  olay('ogle', '2026-12-16', '2026-12-16', '12:30'),
  olay('nextjs', '2026-12-16'),
  olay('hackathon', '2026-12-18', '2026-12-20'),
  olay('jam', '2026-12-31', '2027-01-02'),
]

describe('gün ve ay yardımcıları', () => {
  it('ayın son günü artık yılı ve yıl sonunu bilir', () => {
    expect(ayinSonu('2028-02')).toBe('2028-02-29')
    expect(ayinSonu('2026-02')).toBe('2026-02-28')
    expect(ayinSonu('2026-12')).toBe('2026-12-31')
  })

  it('hafta Pazartesi başlar', () => {
    expect(haftaBasi('2026-12-01')).toBe('2026-11-30')
    expect(haftaBasi('2026-12-06')).toBe('2026-11-30')
    expect(haftaBasi('2026-12-07')).toBe('2026-12-07')
  })

  it('etkinliğin değdiği aylar yıl sınırını geçer', () => {
    expect(olayAylari({ ilk: '2026-12-31', son: '2027-01-02' })).toEqual(['2026-12', '2027-01'])
    expect(olayAylari({ ilk: '2026-11-04', son: '2026-11-04' })).toEqual(['2026-11'])
  })
})

describe('takvimAylari ve açılış ayı', () => {
  const aylar = takvimAylari([olay('kasim', '2026-11-04'), ...ARALIK, olay('mart', '2027-03-10')])

  it('yalnızca etkinliği olan aylar, sıralı; boş aylar (Şubat) yok', () => {
    expect(aylar).toEqual(['2026-11', '2026-12', '2027-01', '2027-03'])
  })

  it('bu ay etkinlik varsa bu ay', () => {
    expect(acilisAyi(aylar, '2026-12-05')).toBe('2026-12')
  })

  it('bu ay boşsa etkinliği olan sonraki ay', () => {
    expect(acilisAyi(aylar, '2027-02-14')).toBe('2027-03')
  })

  it('sonrası da boşsa son etkinlikli ay; hiç ay yoksa null', () => {
    expect(acilisAyi(aylar, '2027-06-01')).toBe('2027-03')
    expect(acilisAyi([], '2026-12-05')).toBeNull()
  })

  it('komşu aylar boş ayları atlar, uçta null', () => {
    expect(komsuAylar(aylar, '2027-01')).toEqual({ onceki: '2026-12', sonraki: '2027-03' })
    expect(komsuAylar(aylar, '2026-11')).toEqual({ onceki: null, sonraki: '2026-12' })
    expect(komsuAylar(aylar, '2027-03')).toEqual({ onceki: '2027-01', sonraki: null })
  })

  it('görülen ay listede yoksa (süzgeç) komşular yine en yakın aylardır', () => {
    expect(komsuAylar(['2026-11', '2027-01'], '2026-12')).toEqual({
      onceki: '2026-11',
      sonraki: '2027-01',
    })
  })
})

describe('ayHaftalari', () => {
  const haftalar = ayHaftalari('2026-12', ARALIK)
  const serit = (ad: string, hafta: number) =>
    haftalar[hafta].seritler.find(({ olay: { ad: oAd } }) => oAd === ad)

  it('beş hafta; ay dışı günler işaretli', () => {
    expect(haftalar).toHaveLength(5)
    expect(haftalar[0].gunler[0]).toEqual({ gun: '2026-11-30', ayIcinde: false })
    expect(haftalar[0].gunler[1]).toEqual({ gun: '2026-12-01', ayIcinde: true })
    expect(haftalar[4].gunler.map(({ ayIcinde }) => ayIcinde)).toEqual([
      true,
      true,
      true,
      true,
      false,
      false,
      false,
    ])
  })

  it('tek günlük etkinlik kendi sütununda, tek gün', () => {
    expect(serit('git', 0)).toMatchObject({ sutun: 4, uzunluk: 1, basta: true, sonda: true })
  })

  it('aynı gündeki iki etkinlik saat sırasıyla iki kulvarda', () => {
    expect(serit('ogle', 2)).toMatchObject({ sutun: 3, kulvar: 0 })
    expect(serit('nextjs', 2)).toMatchObject({ sutun: 3, kulvar: 1 })
    expect(haftalar[2].kulvarSayisi).toBe(2)
  })

  it('çok günlü etkinlik tek şerit; boş kulvara yerleşir', () => {
    expect(serit('hackathon', 2)).toMatchObject({
      sutun: 5,
      uzunluk: 3,
      kulvar: 0,
      basta: true,
      sonda: true,
      ilkParca: true,
    })
  })

  it('ay sonunda kesilen şeridin sağı açık', () => {
    expect(serit('jam', 4)).toMatchObject({
      sutun: 4,
      uzunluk: 1,
      basta: true,
      sonda: false,
      ilkParca: true,
    })
  })

  it("önceki aydan süren şerit ayın 1'inde başlar ve odak alan ilk parçadır", () => {
    const [ilkHafta] = ayHaftalari('2027-01', ARALIK)
    expect(ilkHafta.seritler).toHaveLength(1)
    expect(ilkHafta.seritler[0]).toMatchObject({
      sutun: 5,
      uzunluk: 2,
      basta: false,
      sonda: true,
      ilkParca: true,
    })
  })

  it('hafta sınırını geçen şerit ikiye bölünür; yalnızca ilki odak alır', () => {
    const haftalarKamp = ayHaftalari('2026-12', [olay('kamp', '2026-12-26', '2026-12-29')])
    const [ilk] = haftalarKamp[3].seritler
    const [ikinci] = haftalarKamp[4].seritler
    expect(ilk).toMatchObject({ sutun: 6, uzunluk: 2, basta: true, sonda: false, ilkParca: true })
    expect(ikinci).toMatchObject({
      sutun: 1,
      uzunluk: 2,
      basta: false,
      sonda: true,
      ilkParca: false,
    })
  })

  it('ayda etkinlik yoksa şeritsiz haftalar', () => {
    const bos = ayHaftalari('2027-02', ARALIK)
    expect(bos.every(({ seritler }) => seritler.length === 0)).toBe(true)
  })
})

describe('ayAjandasi', () => {
  it('gün gün, saat sırasıyla; çok günlü bir kez', () => {
    const ajanda = ayAjandasi('2026-12', ARALIK)
    expect(ajanda.map(({ gun, olaylar }) => [gun, olaylar.map(({ ad }) => ad)])).toEqual([
      ['2026-12-03', ['git']],
      ['2026-12-12', ['quiz']],
      ['2026-12-16', ['ogle', 'nextjs']],
      ['2026-12-18', ['hackathon']],
      ['2026-12-31', ['jam']],
    ])
  })

  it("önceki aydan süren etkinlik ayın 1'inde", () => {
    expect(ayAjandasi('2027-01', ARALIK)).toEqual([{ gun: '2027-01-01', olaylar: [ARALIK[5]] }])
  })
})
