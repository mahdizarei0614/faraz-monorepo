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
        'We review your field, background and goals to identify the paths you can pursue.',
      caption: 'Understand your circumstances and possible paths',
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
      title: 'Personal roadmap',
      description:
        'A roadmap tailored to your case, covering destinations, opportunities, preparation needs and timing.',
      caption: 'A roadmap designed for your path',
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
      title: 'End-to-end application support',
      description:
        'Support with preparing applications and working through the steps of your chosen path.',
      caption: 'Support through the application process',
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
      title: 'Qualification equivalency preparation package',
      description:
        'Academic preparation for qualification equivalency exams in your destination country.',
      caption: 'Prepare for equivalency exams',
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
      title: 'Document registration and exam enrolment',
      description:
        'Register your documents with the relevant authorities at your destination and complete exam enrolment.',
      caption: 'Document registration and exam sign-up',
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
      title: 'Academic gap support package',
      description:
        'Support and mentoring as you prepare a scientific paper that fits your international goals.',
      caption: 'Mentoring and academic development',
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
      title: 'Language classes',
      description:
        'Language preparation tailored to your study plans, career plans or destination country.',
      caption: 'Language preparation for your destination',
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
      title: 'Obtain residency in under 6 months',
      description:
        'Explore entrepreneurship and starting a business in Portugal, beyond obtaining residency.',
      caption: 'Start a business in Portugal',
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
      title: 'Set up a clinical laboratory in Portugal',
      description:
        'Support with planning and taking the steps to establish a clinical laboratory in Portugal.',
      caption: 'Plan and work towards opening a laboratory',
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
    title: 'Faraz specialist services',
    paragraphs: [
      'The international path for professionals in laboratory sciences and the basic life sciences is different from typical immigration routes. Each destination has its own academic and professional requirements, from how qualifications are recognized and what it takes to enter a profession to the skills expected for study, research or work. Even two people with the same qualification may therefore need different paths.',
      'Faraz has worked in education and academic development in laboratory sciences and the basic life sciences since 1374 in the Iranian calendar. Since 1398 in that calendar, the Faraz International Department has applied this specialist knowledge to assessing and advancing academic and professional paths. We review your field, background, skills and goals alongside your destination’s requirements to identify a path you can pursue and where you may need Faraz’s services.',
    ],
    statsLabel: 'Faraz at a glance',
    statsTitle:
      'Faraz has supported professionals in laboratory sciences and the basic life sciences in more than 3,100 cases of international study and employment.',
    stats: [
      {
        id: 'study',
        value: '1,200+',
        label: 'Study cases',
      },
      {
        id: 'work',
        value: '1,900+',
        label: 'Employment cases',
      },
      {
        id: 'since',
        value: '1374',
        label: 'Faraz began its specialist work (Iranian calendar)',
      },
    ],
    experiencesTitle: 'Experiences with Faraz',
    preparationTitle: 'Academic and professional preparation',
    portugalTitle: 'Specialist services in Portugal',
    cardAction: 'Explore this service',
    closingLabel: 'Faraz International Department',
    closingTitle: 'Every case has its own starting point.',
    closingText:
      'We review your academic and professional circumstances to identify which Faraz services fit your path.',
    closingAction: 'Request a specialist consultation',
  },
};

const introductions = {
  fa: 'وقتی رشته تخصصی است، مسیر بین‌المللی آن هم شناخت تخصصی می‌خواهد.',
  en: 'A specialist field calls for specialist knowledge of its international paths.',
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
