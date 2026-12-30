import { z } from 'zod';
import { siteContent } from './catalog';
import { opportunityFields } from './site';
import { readCsv } from './csv';
export const positionTypes = [
  'فول‌فاند ارشد',
  'فول‌فاند دکتری',
  'فول‌فاند پست‌داک',
  'بالینی تمام‌وقت',
  'صنعتی تمام‌وقت',
];
export const positionLabels = [
  'Fully funded master’s',
  'Fully funded PhD',
  'Fully funded postdoc',
  'Full-time clinical',
  'Full-time industry',
];
const currencies: Record<string, string> = {
  یورو: 'EUR',
  'دلار آمریکا': 'USD',
  'دلار کانادا': 'CAD',
  'فرانک سوئیس': 'CHF',
  'دلار سنگاپور': 'SGD',
  'وون کره جنوبی': 'KRW',
  'دلار استرالیا': 'AUD',
  'رینگیت مالزی': 'MYR',
  'یوان چین': 'CNY',
  'ریال قطر': 'QAR',
  'پوند بریتانیا': 'GBP',
  'کرون سوئد': 'SEK',
  'دلار نیوزیلند': 'NZD',
  'کرون نروژ': 'NOK',
  'درهم امارات': 'AED',
  'روپیه اندونزی': 'IDR',
  'کرون دانمارک': 'DKK',
  'ریال عمان': 'OMR',
  'دلار هنگ‌کنگ': 'HKD',
};
const normal = (s = '') =>
  s
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\s\u200c-]+/g, '')
    .toLowerCase();
export function parseOpportunities(filename: string, source: string) {
  const date = /^FARAZ_Website_Source_Audit_(\d{4}-\d{2}-\d{2})\.csv$/i.exec(
    filename,
  )?.[1];
  if (!date || !z.iso.date().safeParse(date).success)
    throw new Error('Expected FARAZ_Website_Source_Audit_YYYY-MM-DD.csv');
  const rows = readCsv(source);
  const audit = Object.hasOwn(rows[0]!, 'MonthlyAmount');
  const columns = [
    'PositionTitle',
    'InstitutionName',
    'PositionType',
    'Country',
    'IsFeatured',
    ...(audit
      ? ['MonthlyAmount', 'Currency', 'DeadlineGregorian']
      : ['RequiredDegree', 'Amount', 'Deadline']),
  ];
  const missing = columns.filter((key) => !Object.hasOwn(rows[0]!, key));
  if (missing.length) throw new Error('Missing columns: ' + missing.join(', '));
  const allowed = new Set([
    ...columns,
    'PositionTitleEN',
    'InstitutionNameEN',
    'RequiredDegreeEN',
    'AmountEN',
    ...(audit
      ? [
          'ExcelRow',
          'RequiredDegree',
          'PositionSource',
          'SalarySource',
          'VerificationEvidence',
        ]
      : []),
  ]);
  if (Object.keys(rows[0]!).some((key) => !allowed.has(key)))
    throw new Error('Unrecognised column name.');
  return rows.map((r, i) => {
    const error = (field: string) =>
      new Error('Row ' + (i + 2) + ' · ' + field);
    const k = positionTypes.findIndex(
      (label) => normal(label) === normal(r.PositionType),
    );
    if (k < 0) throw error('PositionType');
    const country = siteContent.countries.find((c) =>
      [c.slug, c.title, c.code].some((v) => normal(v) === normal(r.Country)),
    );
    if (!country) throw error('Country');
    if (!/^[01۰۱]$/.test(r.IsFeatured ?? '')) throw error('IsFeatured');
    if (
      audit &&
      (!/^\d+(?:\.\d+)?$/.test(r.MonthlyAmount ?? '') || !r.Currency)
    )
      throw error('MonthlyAmount / Currency');
    const funding = audit ? r.MonthlyAmount + ' ' + r.Currency : r.Amount;
    const title = r.PositionTitle!,
      organization = r.InstitutionName!;
    const parsed = opportunityFields.safeParse({
      kind: k < 3 ? 'academic' : 'work',
      title,
      organization,
      positionType: positionTypes[k],
      country: country.slug,
      requirements: r.RequiredDegree ?? '',
      funding,
      deadline: (audit ? r.DeadlineGregorian : r.Deadline) || null,
      featured: /^[1۱]$/.test(r.IsFeatured!),
      active: true,
      imported: true,
      english: {
        title: r.PositionTitleEN || undefined,
        organization: r.InstitutionNameEN || undefined,
        positionType: positionLabels[k],
        requirements: r.RequiredDegreeEN,
        funding:
          r.AmountEN ||
          (audit
            ? r.MonthlyAmount + ' ' + (currencies[r.Currency!] ?? r.Currency)
            : undefined),
      },
    });
    if (!parsed.success)
      throw error(parsed.error.issues[0]?.path.join('.') ?? 'Invalid data');
    return parsed.data;
  });
}
