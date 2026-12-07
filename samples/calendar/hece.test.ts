import { describe, expect, it } from 'vitest'

import { yumusakTire } from './hece'

const goster = (metin: string) => yumusakTire(metin).replaceAll('­', '-')

describe('yumusakTire', () => {
  it('Türkçe hece kuralıyla böler', () => {
    expect(goster('yazılımcının')).toBe('ya-zı-lım-cı-nın')
    expect(goster('Sektörden')).toBe('Sek-tör-den')
    expect(goster('buluşması')).toBe('bu-luş-ma-sı')
    expect(goster('İstanbul')).toBe('İs-tan-bul')
  })

  it('yan yana ünlüler arasından böler', () => {
    expect(goster('saatleri')).toBe('sa-at-le-ri')
  })

  it('kısa kelimeye, noktalamaya ve kesme işaretli eke dokunmaz; kenarda tek harf bırakmaz', () => {
    expect(goster("Git ve GitHub'a giriş")).toBe("Git ve Git-Hub'a giriş")
    expect(goster('Sektörden: bir yazılımcının ilk yılı')).toBe(
      'Sek-tör-den: bir ya-zı-lım-cı-nın ilk yılı',
    )
    expect(goster('Ankara')).toBe('An-ka-ra')
    expect(goster('ölçeklenebilir')).toBe('öl-çek-le-ne-bi-lir')
    expect(goster('aileler')).toBe('ai-le-ler')
  })

  it('görünen metni değiştirmez', () => {
    const metin = "CTF'e başlangıç: ilk bayrak"
    expect(yumusakTire(metin).replaceAll('­', '')).toBe(metin)
  })
})
