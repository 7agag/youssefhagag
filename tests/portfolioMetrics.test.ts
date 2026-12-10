import { describe, expect, it } from 'vitest'
import { getArabicMetrics } from '../src/lib/portfolioMetrics'

describe('Arabic production metrics', () => {
  it('orders and localizes the requested cards without mutating their source data', () => {
    const metrics = [
      { id: 'm_users', value: '100+', labelAr: 'old users', subAr: 'old users subtitle' },
      { id: 'm_apps', value: '2', labelAr: 'old apps', subAr: 'old apps subtitle' },
      { id: 'm_iti', value: '282+', labelAr: 'old training', subAr: 'old training subtitle' },
    ]

    expect(getArabicMetrics(metrics)).toEqual([
      {
        id: 'm_iti',
        value: '+282 ساعة',
        labelAr: 'تدريب مكثف في ITI',
        subAr: '162 ساعة في Flutter و120 ساعة في Full-Stack .NET',
      },
      {
        id: 'm_apps',
        value: '2 تطبيق منشور',
        labelAr: 'متاحان رسميًا على المتاجر',
        subAr: 'جهبذ وكبسولة متاحان على Google Play وApp Store',
      },
      {
        id: 'm_users',
        value: '+100 مستخدم',
        labelAr: 'مستخدم نشط في الإنتاج',
        subAr: 'طلاب نشطون على منصة جهبذ عبر أندرويد وiOS',
      },
    ])
    expect(metrics.map(({ id }) => id)).toEqual(['m_users', 'm_apps', 'm_iti'])
  })

  it('keeps additional cards after the three fixed Arabic production cards', () => {
    const metrics = [
      { id: 'extra', value: '1', labelAr: 'إضافي', subAr: 'تفصيل' },
      { id: 'm_users', value: '100+', labelAr: 'قديم', subAr: 'قديم' },
      { id: 'm_apps', value: '2', labelAr: 'قديم', subAr: 'قديم' },
      { id: 'm_iti', value: '282+', labelAr: 'قديم', subAr: 'قديم' },
    ]

    expect(getArabicMetrics(metrics).map(({ id }) => id)).toEqual([
      'm_iti',
      'm_apps',
      'm_users',
      'extra',
    ])
  })
})
