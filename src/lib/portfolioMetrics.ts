type MetricCopy = {
  id: string;
  value: string;
  labelAr: string;
  subAr: string;
};

const arabicMetricOverrides: Record<string, Pick<MetricCopy, 'value' | 'labelAr' | 'subAr'>> = {
  m_iti: {
    value: '+282 ساعة',
    labelAr: 'تدريب مكثف في ITI',
    subAr: '162 ساعة في Flutter و120 ساعة في Full-Stack .NET',
  },
  m_apps: {
    value: '2 تطبيق منشور',
    labelAr: 'متاحان رسميًا على المتاجر',
    subAr: 'جهبذ وكبسولة متاحان على Google Play وApp Store',
  },
  m_users: {
    value: '+100 مستخدم',
    labelAr: 'مستخدم نشط في الإنتاج',
    subAr: 'طلاب نشطون على منصة جهبذ عبر أندرويد وiOS',
  },
};

const arabicMetricOrder = ['m_iti', 'm_apps', 'm_users'];

export function getArabicMetrics<T extends MetricCopy>(metrics: T[]): T[] {
  const localizedMetrics = [...metrics];
  localizedMetrics.forEach((metric, index) => {
    const copy = arabicMetricOverrides[metric.id];
    if (copy) {
      localizedMetrics[index] = Object.assign({}, metric, copy);
    }
  });

  return localizedMetrics.sort((left, right) => {
    const leftIndex = arabicMetricOrder.indexOf(left.id);
    const rightIndex = arabicMetricOrder.indexOf(right.id);
    return (leftIndex < 0 ? arabicMetricOrder.length : leftIndex)
      - (rightIndex < 0 ? arabicMetricOrder.length : rightIndex);
  });
}
