import {
  opportunityInputSchema,
  type OpportunityInput,
} from '@faraz/contracts';

// Explicitly enabled only for local Compose previews; never seeds a production service by default.
export function demoOpportunities(
  now = new Date(),
): { id: string; input: OpportunityInput }[] {
  const records = [
    [
      'academic',
      'پژوهش دکتری در ژنتیک مولکولی',
      'Molecular genetics PhD research',
      'germany',
      'برلین',
      'Berlin',
      'active',
    ],
    [
      'academic',
      'کارشناسی ارشد زیست‌فناوری',
      'Biotechnology master’s programme',
      'canada',
      'تورنتو',
      'Toronto',
      'active',
    ],
    [
      'academic',
      'دوره پژوهشی زیست‌شناسی سلولی',
      'Cell biology research placement',
      'sweden',
      'استکهلم',
      'Stockholm',
      'inactive',
    ],
    [
      'work',
      'کارشناس آزمایشگاه تشخیص طبی',
      'Medical laboratory scientist',
      'australia',
      'ملبورن',
      'Melbourne',
      'active',
    ],
    [
      'work',
      'پژوهشگر میکروب‌شناسی',
      'Microbiology research associate',
      'united-kingdom',
      'لندن',
      'London',
      'active',
    ],
    [
      'work',
      'کارشناس کنترل کیفیت آزمایشگاه',
      'Laboratory quality specialist',
      'portugal',
      'پورتو',
      'Porto',
      'inactive',
    ],
    [
      'academic',
      'طرح پژوهشی ایمنی‌شناسی',
      'Immunology research project',
      'germany',
      'مونیخ',
      'Munich',
      'hidden',
    ],
    [
      'work',
      'کارشناس زیست‌فناوری',
      'Biotechnology specialist',
      'canada',
      'ونکوور',
      'Vancouver',
      'hidden',
    ],
  ] as const;
  return records.map(
    ([kind, title, titleEn, country, location, locationEn, status], index) => ({
      id: `d34f0000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
      input: opportunityInputSchema.parse({
        kind,
        title,
        country,
        location,
        active: status === 'active',
        hidden: status === 'hidden',
        demo: true,
        organization: 'مرکز علوم زیستی نمایشی',
        discipline: 'علوم آزمایشگاهی و زیست‌علوم پایه',
        positionType:
          kind === 'academic'
            ? 'پژوهش و تحصیلات تکمیلی'
            : 'همکاری تخصصی تمام‌وقت',
        funding: kind === 'academic' ? 'کمک‌هزینه پژوهشی نمونه' : '',
        requirements: 'مدرک مرتبط، رزومه علمی و توانایی همکاری در تیم',
        description:
          'این فرصت نمایشی برای بررسی امکانات وب‌سایت و مدیریت فرصت‌ها ساخته شده است و یک فراخوان واقعی نیست.',
        deadline: new Date(now.getTime() + (index + 2) * 30 * 86400000)
          .toISOString()
          .slice(0, 10),
        english: {
          title: titleEn,
          organization: 'Demonstration Life Sciences Centre',
          location: locationEn,
          discipline: 'Laboratory and basic life sciences',
          positionType:
            kind === 'academic'
              ? 'Postgraduate research'
              : 'Full-time specialist role',
          funding: kind === 'academic' ? 'Example research stipend' : '',
          requirements:
            'A relevant degree, academic CV and collaborative skills',
          description:
            'This demonstration listing lets you explore the website and opportunity management. It is not a real vacancy.',
        },
      }),
    }),
  );
}
