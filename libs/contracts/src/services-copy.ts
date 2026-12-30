// خدمات.docx: titles and summaries come from the tables, captions from the card illustrations.
const services = [
  {
    slug: 'consultation',
    fa: {
      title: 'مشاوره تخصصی',
      description:
        'بررسی رشته، سوابق و هدف شما برای شناخت مسیرهای قابل پیگیری.',
      caption: 'شناخت شرایط و مسیرهای قابل پیگیری',
    },
    en: {
      title: 'Specialist consultation',
      description:
        'Discuss study and work options with a specialist in your field.',
      caption: 'A 45-minute review of your options',
    },
  },
  {
    slug: 'roadmap',
    fa: {
      title: 'مسیرساز',
      description:
        'طراحی نقشه اختصاصی مقصد، فرصت‌ها، نیازهای آمادگی و زمان‌بندی متناسب با پرونده شما.',
      caption: 'طراحی نقشه اختصاصی مسیر شما',
    },
    en: {
      title: 'Personal application plan',
      description:
        'Compare destinations and follow a timetable tailored to your goals.',
      caption: 'Your goals, options and timetable',
    },
  },
  {
    slug: 'full-process',
    fa: {
      title: 'اجرای صفر تا صد پروسه',
      description:
        'همراهی در آماده‌سازی درخواست‌ها و پیشبرد مراحل اقدام در مسیر انتخاب‌شده.',
      caption: 'همراهی در مراحل اقدام',
    },
    en: {
      title: 'End-to-end support',
      description:
        'Get help from your first application through to settling in.',
      caption: 'From your first application to arrival',
    },
  },
  {
    slug: 'qualification-preparation',
    fa: {
      title: 'پکیج معادل‌سازی مدرک',
      description: 'آمادگی علمی برای آزمون‌های معادل‌سازی مدرک در کشور مقصد.',
      caption: 'آمادگی برای آزمون‌های معادل‌سازی',
    },
    en: {
      title: 'Recognition exam preparation',
      description:
        'Prepare for your professional exam with guided study and practice tests.',
      caption: 'A course built around your exam',
    },
  },
  {
    slug: 'registration',
    fa: {
      title: 'رجیستری مدارک و ثبت‌نام آزمون',
      description:
        'ثبت مدارک در نهادهای رسمی مقصد و انجام مراحل ثبت‌نام آزمون.',
      caption: 'ثبت مدارک و نام‌نویسی آزمون',
    },
    en: {
      title: 'Credentials and exam booking',
      description:
        'Submit your qualifications for review and register for exams.',
      caption: 'Registration and recognition',
    },
  },
  {
    slug: 'scientific-preparation',
    fa: {
      title: 'پکیج رفع نواقص علمی',
      description:
        'همراهی و منتورینگ در تهیه مقاله علمی متناسب با هدف بین‌المللی شما.',
      caption: 'منتورینگ و تقویت علمی',
    },
    en: {
      title: 'Research mentoring',
      description:
        'Work with a mentor on a research project and prepare a paper.',
      caption: 'From a research question to submission',
    },
  },
  {
    slug: 'language',
    fa: {
      title: 'کلاس‌های زبان',
      description: 'آمادگی زبان متناسب با برنامه تحصیلی، حرفه‌ای یا کشور هدف.',
      caption: 'آمادگی زبان برای مقصد',
    },
    en: {
      title: 'Language courses',
      description:
        'Prepare for IELTS, TOEFL or daily life at work and university.',
      caption: 'Private lessons and exam preparation',
    },
  },
  {
    slug: 'portugal-residency',
    fa: {
      title: 'اخذ اقامت در کمتر از ۶ ماه',
      description:
        'بررسی مسیر کارآفرینی و راه‌اندازی کسب‌وکار در پرتغال، فراتر از دریافت اقامت.',
      caption: 'راه‌اندازی کسب‌وکار در پرتغال',
    },
    en: {
      title: 'Residence in Portugal',
      description:
        'Explore the D2 residence route for entrepreneurs and their families.',
      caption: 'The D2 entrepreneur route',
    },
  },
  {
    slug: 'portugal-laboratory',
    fa: {
      title: 'تأسیس آزمایشگاه بالینی در پرتغال',
      description:
        'همراهی در طراحی و پیشبرد مسیر راه‌اندازی آزمایشگاه بالینی در پرتغال.',
      caption: 'طراحی و پیشبرد مسیر راه‌اندازی آزمایشگاه',
    },
    en: {
      title: 'Open a laboratory in Portugal',
      description:
        'Plan your investment, licensing and launch with a specialist team.',
      caption: 'Feasibility, approvals and operations',
    },
  },
];

const page = {
  fa: {
    title: 'خدمات تخصصی فراز',
    paragraphs: [
      'مسیر بین‌المللی فعالان علوم آزمایشگاهی و زیست‌علوم پایه به مسیرهای معمول مهاجرت شباهت ندارد. هر مقصد مختصات علمی و حرفه‌ای خودش را دارد؛ از شیوه شناسایی مدرک و شرایط ورود به حرفه گرفته تا مهارت‌هایی که برای تحصیل، پژوهش یا کار انتظار می‌رود. به همین دلیل، حتی دو نفر با مدرکی یکسان ممکن است به دو مسیر متفاوت نیاز داشته باشند.',
      'فراز از سال ۱۳۷۴ در آموزش و توسعه علمی علوم آزمایشگاهی و زیست‌علوم پایه فعالیت داشته است. دپارتمان بین‌المللی فراز نیز از سال ۱۳۹۸ این شناخت تخصصی را در بررسی و پیشبرد مسیرهای تحصیلی و حرفه‌ای به کار می‌گیرد. ما رشته، سوابق، مهارت‌ها و هدف شما را در کنار الزامات مقصد بررسی می‌کنیم تا مشخص شود چه مسیری برایتان قابل پیگیری است و در کدام بخش از آن به خدمات فراز نیاز دارید.',
    ],
    statsLabel: 'فراز در یک نگاه',
    statsTitle:
      'فراز در بیش از ۳۱۰۰ مورد تحصیل و اشتغال بین‌المللی، همراه فعالان علوم آزمایشگاهی و زیست‌علوم پایه بوده است.',
    stats: [
      {
        id: 'study',
        value: '۱٬۲۰۰+',
        label: 'موارد تحصیلی',
      },
      {
        id: 'work',
        value: '۱٬۹۰۰+',
        label: 'موارد اشتغال',
      },
      {
        id: 'since',
        value: '۱۳۷۴',
        label: 'آغاز فعالیت تخصصی فراز',
      },
    ],
    experiencesTitle: 'تجربه همراهان فراز',
    preparationTitle: 'آمادگی علمی و حرفه‌ای',
    portugalTitle: 'خدمات تخصصی پرتغال',
    cardAction: 'آشنایی با خدمت',
    closingLabel: 'دپارتمان بین‌المللی فراز',
    closingTitle: 'هر پرونده، نقطه شروع خودش را دارد.',
    closingText:
      'شرایط علمی و حرفه‌ای شما را بررسی می‌کنیم تا روشن شود کدام‌یک از خدمات فراز با مسیرتان تناسب دارد.',
    closingAction: 'درخواست مشاوره تخصصی',
  },
  en: {
    title: 'How Faraz can help',
    paragraphs: [
      'Two graduates with the same degree can face different requirements abroad. A university may look closely at a research proposal, while a clinical employer may need evidence of professional registration. Your destination and the work you want to do determine what to prepare.',
      'Faraz has taught laboratory and life sciences since 1995. When our International Department opened in 2019, we brought that experience to the practical work of applying abroad. We review your field, qualifications and goals against the requirements of each destination and help you choose the support you need.',
    ],
    statsLabel: 'Faraz at a glance',
    statsTitle:
      'More than 3,100 study and employment cases in laboratory and life sciences.',
    stats: [
      {
        id: 'study',
        value: '1,200+',
        label: 'Study applications',
      },
      {
        id: 'work',
        value: '1,900+',
        label: 'Employment applications',
      },
      {
        id: 'since',
        value: '1995',
        label: 'Year Faraz was founded (1374 in Iran)',
      },
    ],
    experiencesTitle: 'Experiences with Faraz',
    preparationTitle: 'Academic and professional preparation',
    portugalTitle: 'Specialist services in Portugal',
    cardAction: 'View details',
    closingLabel: 'Faraz International Department',
    closingTitle: 'Which service fits your plans?',
    closingText:
      'Tell us about your qualifications, experience and goals. We’ll help you decide where to begin.',
    closingAction: 'Request a specialist consultation',
  },
};

const introductions = {
  fa: 'وقتی رشته تخصصی است، مسیر بین‌المللی آن هم شناخت تخصصی می‌خواهد.',
  en: 'Choose the support you need for the next step in your studies or career.',
};

export function servicesCopy(locale: 'fa' | 'en') {
  return {
    servicesIntro: introductions[locale],
    servicesPage: {
      ...page[locale],
      experiences: ['first', 'second', 'third'].map((id) => ({
        id,
        quote: '',
        author: '',
      })),
    },
    services: services.map((item) => ({
      slug: item.slug,
      ...item[locale],
      imageTitle: item[locale].title,
    })),
  };
}
