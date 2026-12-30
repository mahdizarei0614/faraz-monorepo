import type { Opportunity } from '@faraz/contracts';

// English display names for the December audit. Keep translations server-side.
// Values explicitly supplied by an editor or a newer CSV always take precedence.
const english: Record<string, string> = {
  'کارشناس آزمایشگاه بالینی': 'Clinical laboratory scientist',
  'کارشناس علوم آزمایشگاهی بالینی - شیمی تخصصی LC-MS':
    'Clinical laboratory scientist · Specialist chemistry (LC–MS)',
  'کارشناس علوم آزمایشگاهی بالینی - سم‌شناسی بالینی':
    'Clinical laboratory scientist · Clinical toxicology',
  'متخصص کنترل کیفیت میکروبیولوژی': 'Microbiology quality control specialist',
  'کارشناس کنترل کیفیت': 'Quality control analyst',
  'کارشناس کنترل کیفیت ویروس‌شناسی': 'Virology quality control analyst',
  'تکنسین پژوهشی آزمایشگاه بیماری‌های خودایمنی':
    'Research technician · Autoimmune disease laboratory',
  'تکنسین پژوهشی بیولوژی و ژنتیک مولکولی':
    'Research technician · Molecular biology and genetics',
  'تکنسین پژوهشی آزمایشگاه هولمز در میکروبیولوژی و ایمنی‌شناسی':
    'Research technician · Holmes Laboratory of Microbiology and Immunology',
  'پژوهشگر آزمایشگاه عوامل بیماری‌زای یوکاریوتی':
    'Researcher · Eukaryotic pathogens laboratory',
  'دکتری علوم زیست‌پزشکی انتقالی': 'PhD in translational biomedical sciences',
  'دکتری علوم زیستی': 'PhD in life sciences',
  'پژوهشگر پسادکتری میکروبیولوژی و ژنتیک مولکولی':
    'Postdoctoral researcher in microbiology and molecular genetics',
  'پژوهشگر پسادکتری برهم‌کنش ویروس آنفلوانزا و آنتی‌بادی‌ها':
    'Postdoctoral researcher in influenza virus–antibody interactions',
  'پژوهشگر پسادکتری میکروبیولوژی مولکولی و ایمنی‌شناسی':
    'Postdoctoral researcher in molecular microbiology and immunology',
  'کارشناس علوم آزمایشگاهی پزشکی': 'Medical laboratory scientist',
  'کارشناس آزمایشگاه پزشکی عمومی': 'General medical laboratory scientist',
  'کارشناس ارشد کنترل کیفیت میکروبیولوژی':
    'Senior microbiology quality control analyst',
  'کارشناس آزمایشگاه ایمنی‌شیمی': 'Immunochemistry laboratory scientist',
  'کارشناس ایمنی‌شناسی': 'Immunology specialist',
  'ارشد پژوهشی میکروبیولوژی و ایمنی‌شناسی':
    'Research master’s in microbiology and immunology',
  'ارشد پژوهشی زیست‌شناسی سلولی و تکوینی':
    'Research master’s in cell and developmental biology',
  'ارشد پژوهشی زیست‌شناسی': 'Research master’s in biology',
  'دکتری زیست‌شناسی سلولی و تکوینی': 'PhD in cell and developmental biology',
  'دکتری میکروبیولوژی و ایمنی‌شناسی': 'PhD in microbiology and immunology',
  'دکتری پژوهشی زیست‌شناسی': 'Research doctorate in biology',
  'پژوهشگر پسادکتری میکروبیولوژی محیطی و پایش عوامل بیماری‌زای آب':
    'Postdoctoral researcher in environmental microbiology and waterborne pathogen surveillance',
  'پژوهشگر پسادکتری تنظیم RNA در لوسمی':
    'Postdoctoral researcher in RNA regulation in leukaemia',
  'پژوهشگر پسادکتری ایمنی‌شناسی، آسیب DNA و آپوپتوز':
    'Postdoctoral researcher in immunology, DNA damage and apoptosis',
  'کارشناس ارشد علوم آزمایشگاهی - برش نمونه‌های بافتی':
    'Senior laboratory scientist · Histology sectioning',
  'کارشناس علوم آزمایشگاهی پزشکی (بیرمنگام)':
    'Biomedical scientist · Birmingham',
  'کارشناس علوم آزمایشگاهی پزشکی (منچستر)': 'Biomedical scientist · Manchester',
  'متخصص تضمین کیفیت': 'Quality assurance specialist',
  'کارشناس کنترل کیفیت سطح دو': 'Quality control analyst II',
  'کارشناس کنترل کیفیت میکروبیولوژی': 'Microbiology quality control analyst',
  'ارشد پژوهشی علوم زیست‌پزشکی - بورسیه سنت لئونارد ویژه گسترش مشارکت جهانی':
    'Research master’s in biomedical sciences · St Leonard’s global access scholarship',
  'دکتری تخریب هدفمند پروتئین‌های بیماری‌زا - شبکه پروف‌ریدینگ':
    'PhD in targeted degradation of disease-causing proteins · Proofreading network',
  'فلوشیپ پژوهشی ابتدای مسیر در میکروب‌شناسی مولکولی و بیماری':
    'Early-career research fellowship in molecular microbiology and disease',
  'کارشناس آزمایشگاه بالینی بانک خون و ایمنوهماتولوژی':
    'Clinical laboratory scientist · Blood banking and immunohaematology',
  'کارشناس آزمایشگاه پزشکی': 'Medical laboratory technologist',
  'کارشناس فناوری آزمایشگاه بالینی': 'Clinical laboratory technologist',
  'دانشمند آنالیز زیستی و میکروبیولوژی':
    'Bioanalysis and microbiology scientist',
  'کارشناس علمی کنترل کیفیت میکروبیولوژی':
    'Microbiology quality control specialist',
  'کارشناس کنترل کیفیت دارویی': 'Pharmaceutical quality control analyst',
  'دستیار پژوهشی آزمایشگاه ایمنی‌شناسی':
    'Research assistant · Immunology laboratory',
  'دکتری پزشکی مولکولی': 'PhD in molecular medicine',
  'دکتری علوم بازسازی بافت': 'PhD in tissue regeneration sciences',
  'دکتری زیست‌شناسی عفونت': 'PhD in infection biology',
  'پژوهشگر پسادکتری بیوشیمی ساختارهای سطحی باکتری':
    'Postdoctoral researcher in bacterial surface biochemistry',
  'پژوهشگر پسادکتری مهندسی فاژ': 'Postdoctoral researcher in phage engineering',
  'پژوهشگر پسادکتری نمایش آنتی‌بادی‌ها':
    'Postdoctoral researcher in antibody display',
  'کارشناس علوم آزمایشگاهی در بخش خون‌شناسی':
    'Laboratory scientist · Haematology',
  'کارشناس علوم آزمایشگاهی آزمایشگاه مرکزی و بانک خون':
    'Laboratory scientist · Core laboratory and blood bank',
  'کارشناس علوم آزمایشگاهی پاتولوژی و تشخیص مولکولی':
    'Laboratory scientist · Pathology and molecular diagnostics',
  'مهندس ارشد پروتئین در ویرایش اپی‌ژنتیک':
    'Senior protein engineer · Epigenetic editing',
  'دانشمند علوم داده، ویرایش اپی‌ژنتیک و یادگیری ماشین':
    'Data scientist · Epigenetic editing and machine learning',
  'کارشناس کنترل کیفیت میکروبی و بیوشیمیایی':
    'Microbial and biochemical quality control analyst',
  'پژوهشگر ساختار زیستی با میکروسکوپی الکترونی کرایو':
    'Structural biology researcher · Cryo-electron microscopy',
  'دکترای توسعه سامانه پروتاک مبتنی بر آر‌ان‌اف۲۱۳ برای تخریب‌کننده‌های ضدباکتریایی':
    'PhD in RNF213-based PROTACs for antibacterial degraders',
  'پژوهشگر پسادکتری علوم میکروبیوم انسان و حیوان':
    'Postdoctoral researcher in human and animal microbiomes',
  'پژوهشگر پسادکتری مدل‌سازی اجتماعات میکروبی':
    'Postdoctoral researcher in microbial community modelling',
  'دستیار پژوهشگر آزمایشگاهی زیست‌شناسی مولکولی و آر‌تی‌کیو‌پی‌سی‌آر':
    'Laboratory research assistant · Molecular biology and RT-qPCR',
  'متخصص تعیین ویژگی و کنترل کیفیت داروهای زیستی':
    'Biologics characterisation and quality control specialist',
  'ارشد بین‌المللی خدمات بوم‌سازگان خاک و تغییرات جهانی':
    'International master’s in soil ecosystem services and global change',
  'فلوشیپ دکتری پژوهش‌های بنیادی زیستی و پزشکی DARA':
    'DARA doctoral fellowship in basic bioscience and medical research',
  'پژوهشگر و استادیار زیست‌شناسی محاسباتی':
    'Researcher and assistant professor in computational biology',
  'پژوهشگر و استادیار شیمی دارویی':
    'Researcher and assistant professor in medicinal chemistry',
  'کارشناس آزمایشگاه پزشکی یا زیست‌شناس پزشکی (قرارداد تابستانی)':
    'Medical laboratory scientist or biomedical analyst · Summer contract',
  'کارشناس علوم آزمایشگاهی پزشکی (قرارداد تابستانی)':
    'Medical laboratory scientist · Summer contract',
  'تحلیلگر کنترل کیفیت آزمایشگاه': 'Laboratory quality control analyst',
  'پژوهشگر توسعه فرایندهای زیست‌دارویی':
    'Biopharmaceutical process development researcher',
  'مهندس علوم داده در تحلیل داده‌های زیستی و پزشکی':
    'Data engineer · Biomedical data analysis',
  'دکترای زیست‌شناسی مولکولی با تمرکز بر ترمیم دی‌ان‌ای انسان':
    'PhD in molecular biology and human DNA repair',
  'پژوهشگر پسادکتری بیوانفورماتیک زیست‌شناسی آر‌ان‌ای و بیماری‌های متابولیک':
    'Postdoctoral researcher in RNA bioinformatics and metabolic disorders',
  'پژوهشگر توسعه کاربرد زیست‌حسگرهای فاژی':
    'Researcher in phage biosensor applications',
  'پژوهشگر پسادکتری سمیت RNAهای دارای توالی‌های تکراری':
    'Postdoctoral researcher in repeat RNA toxicity',
  'کارشناس آزمایشگاه ایمنی‌شناسی و پزشکی انتقال خون':
    'Laboratory scientist · Immunology and transfusion medicine',
  'کارشناس آزمایشگاه بیوشیمی پزشکی':
    'Medical biochemistry laboratory scientist',
  'کارشناس آزمایشگاه و نمونه‌گیری در مراکز درمانی':
    'Laboratory and phlebotomy technician · Healthcare centres',
  'دانشمند ارشد توسعه تحلیلی مواد حاجب پزشکی':
    'Senior analytical development scientist · Medical contrast agents',
  'سرپرست تیم تخصصی توسعه روش‌های تحلیلی دارویی':
    'Team lead · Pharmaceutical analytical method development',
  'مدیر توسعه کسب‌وکار تحلیل آزمایشگاهی صنایع غذایی':
    'Business development manager · Food laboratory testing',
  'کارشناس آزمایشگاه بیوشیمی بالینی و آنالیز تخصصی':
    'Laboratory scientist · Clinical biochemistry and specialist analysis',
  'کارشناس آزمایشگاه تشخیص طبی در تسوایزیمن':
    'Medical laboratory scientist · Zweisimmen',
  'کارشناس ارشد آزمایشگاه تشخیص طبی چندبخشی و تخصصی':
    'Senior medical laboratory scientist · Multidisciplinary and specialist diagnostics',
  'دانشمند کنترل کیفیت میکروبیولوژی': 'Microbiology quality control scientist',
  'کارشناس کنترل کیفیت میکروبیولوژی سطح دو':
    'Microbiology quality control analyst II',
  'کارشناس علمی‌فنی پژوهش مقاومت ارقام میوه':
    'Research technician · Resistance in fruit cultivars',
  'تکنسین پژوهشی کشت سلول پستانداران و مهندسی ایمنی':
    'Research technician · Mammalian cell culture and immunoengineering',
  'دانشمند فنی ارشد توسعه فرایند ناقل AAV':
    'Senior technical scientist · AAV process development',
  'پژوهشگر متخصص پروتئومیک با LC-MS': 'Proteomics researcher · LC–MS',
  'دکتری زیست‌شناسی سلولی و ترمیم بافت استخوان':
    'PhD in cell biology and bone repair',
  'دکتری ژنومیک جمعیت فضایی و تکامل انسان':
    'PhD in spatial population genomics and human evolution',
  'پژوهشگر پسادکتری زیست‌شناسی مولکولی و بیوفیزیک میکروتوبول‌ها':
    'Postdoctoral researcher in microtubule molecular biology and biophysics',
  'پژوهشگر پسادکتری ژنومیک جانوری و زیست‌شناسی محاسباتی':
    'Postdoctoral researcher in animal genomics and computational biology',
  'پژوهشگر پسادکتری سازوکارهای میتوکندریایی اضطراب':
    'Postdoctoral researcher in mitochondrial mechanisms of anxiety',
  'کارشناس نمونه‌گیری و آزمایشگاه پیش‌تحلیلی':
    'Phlebotomy and preanalytical laboratory technician',
  'کارشناس آزمایشگاه پزشکی و نمونه‌گیری':
    'Medical laboratory and phlebotomy technician',
  'کارشناس آزمایشگاه پزشکی هماتولوژی و میکروبیولوژی':
    'Medical laboratory scientist · Haematology and microbiology',
  'کارشناس آزمایشگاه و دستیار پروژه‌های کیفیت':
    'Laboratory technician and quality project assistant',
  'کارشناس آزمایشگاه آنالیز میکروبیولوژی مواد غذایی':
    'Food microbiology testing technician',
  'کارشناس آزمایشگاه میکروبیولوژی': 'Microbiology laboratory scientist',
  'دستیار پژوهشی آزمایشگاه تحقیقات پیش‌بالینی':
    'Research assistant · Preclinical research laboratory',
  'تکنسین پژوهشی باکتریوفاژها و زیست‌بانک':
    'Research technician · Bacteriophages and biobanking',
  'بورسیه کارشناسی ارشد زیست‌شناسی غشا؛ مم‌بیومد':
    'MemBioMed master’s scholarship in membrane biology',
  'کارشناس پژوهشی زیست‌شناسی شیمیایی سرطان':
    'Research scientist in cancer chemical biology',
  'کارشناس پژوهشی فناوری تک‌سلولی و میکروفلوئیدیک':
    'Research scientist in single-cell technologies and microfluidics',
  'دکتری هویت و سرنوشت سلولی با تمرکز بیماری‌های مغز':
    'PhD in cell identity and fate in brain disease',
  'بورسیه پژوهشی پسادکتری سلامت و تغییرات پایدار':
    'Postdoctoral fellowship in health and sustainable change',
  'پژوهشگر پسادکتری رقابت دودمانی سلول‌های بنیادی':
    'Postdoctoral researcher in stem cell lineage competition',
  'بورسیه پسادکتری بین‌المللی ماری اسکلودوفسکا کوری':
    'Marie Skłodowska-Curie international postdoctoral fellowship',
  'کارشناس تکنولوژی آزمایشگاه بیوشیمی بالینی':
    'Clinical biochemistry laboratory technologist',
  'کارشناس تکنولوژی آزمایشگاه بیوشیمی تحلیلی':
    'Analytical biochemistry laboratory technologist',
  'کارشناس تکنولوژی آزمایشگاه پزشکی': 'Medical laboratory technologist',
  'کارشناس باتجربه کنترل کیفیت آزمایشگاهی':
    'Experienced laboratory quality control analyst',
  'کارشناس کنترل کیفیت زیست‌دارویی':
    'Biopharmaceutical quality control analyst',
  'تکنسین پژوهشی آزمایشگاه ایمنی‌شناسی و تصویربرداری سلول زنده':
    'Research technician · Immunology and live-cell imaging',
  'تکنسین پژوهشی آزمایشگاه هولستیخه':
    'Research technician · Holstege laboratory',
  'تکنسین پژوهشی فلوسایتومتری': 'Flow cytometry research technician',
  'بورسیه دکتری پژوهشگران علوم زیستی و سلامت':
    'Doctoral scholarship in life and health sciences',
  'بورسیه دکتری پژوهش بنیادی': 'Doctoral fellowship in fundamental research',
  'بورسیه دکتری پژوهش راهبردی بنیادی':
    'Doctoral fellowship in strategic basic research',
  'پژوهشگر پسادکتری تغییرپذیری سلول‌های سرطان و ژنومیک عملکردی':
    'Postdoctoral researcher in cancer cell plasticity and functional genomics',
  'پژوهشگر پسادکتری زیست‌شناسی سرطان و متاستاز':
    'Postdoctoral researcher in cancer biology and metastasis',
  'پژوهشگر پسادکتری ژنومیک تنظیمی گیاهان':
    'Postdoctoral researcher in plant regulatory genomics',
  'متخصص آنالیزهای آزمایشگاهی بالینی':
    'Clinical laboratory analysis specialist',
  'متخصص ایمنی‌شناسی آزمایشگاهی': 'Laboratory immunology specialist',
  'کارشناس آزمایشگاه آنالیزهای بالینی در آلکوبنداس':
    'Clinical laboratory analyst · Alcobendas',
  'هماهنگ‌کننده میکروبیولوژی دارویی': 'Pharmaceutical microbiology coordinator',
  'تحلیلگر آزمایشگاه میکروبیولوژی داروسازی':
    'Pharmaceutical microbiology laboratory analyst',
  'کارشناس تخصصی میکروبیولوژی کنترل کیفیت محصولات صنعتی':
    'Industrial quality control microbiology specialist',
  'دکتری کشف لیگازهای E3 برای تخریب هدفمند پروتئین‌ها':
    'PhD in E3 ligase discovery for targeted protein degradation',
  'دکتری هدف‌گیری انتخابی پروتئین‌های درگیر در سیلیوپاتی‌ها':
    'PhD in selective targeting of proteins involved in ciliopathies',
  'دکتری بازبرنامه‌ریزی ایمنی‌متابولیک وابسته به سالمونلا':
    'PhD in Salmonella-associated immunometabolic reprogramming',
  'پژوهشگر پسادکتری سازوکارهای ایمنی بازسازی سیستم عصبی':
    'Postdoctoral researcher in immune mechanisms of nervous system regeneration',
  'کارشناس آزمایشگاه زیست‌پزشکی در میلان':
    'Biomedical laboratory scientist · Milan',
  'کارشناس آزمایشگاه زیست‌پزشکی – کومو':
    'Biomedical laboratory scientist · Como',
  'کارشناس آزمایشگاه زیست‌پزشکی بیمارستان سن پلگرینو':
    'Biomedical laboratory scientist · San Pellegrino Hospital',
  'رهبر فنی ارشد توسعه داروهای زیستی پروتئینی':
    'Senior technical lead · Protein biologics development',
  'کارشناس تصویربرداری درون‌تنی سامانه‌های پیش‌بالینی':
    'Preclinical in vivo imaging specialist',
  'کارشناس کنترل کیفیت دارویی با قرارداد مدت‌دار':
    'Pharmaceutical quality control analyst · Fixed-term contract',
  'کارشناس پژوهشی زیست‌شناسی سلولی و مدل‌های سه‌بعدی تومور':
    'Research scientist in cell biology and 3D tumour models',
  'دکترای شبکه پژوهشی ProofReading در تنظیم یوبیکوئیتین و تخریب هدفمند پروتئین':
    'ProofReading network PhD in ubiquitin regulation and targeted protein degradation',
  'پژوهشگر پسادکتری انکولوژی تجربی و ترجمانی':
    'Postdoctoral researcher in experimental and translational oncology',
  'پژوهشگر پسادکتری تحلیل ژنومی و چنداُمیک متابولیسم سرطان':
    'Postdoctoral researcher in genomic and multi-omic analysis of cancer metabolism',
  'پژوهشگر پسادکتری زیست‌شناسی سرطان و ایمنی‌شناسی تومور':
    'Postdoctoral researcher in cancer biology and tumour immunology',
  'کارشناس آزمایش بالینی مراکز نمونه‌گیری لیسبون':
    'Clinical laboratory scientist · Lisbon specimen collection centres',
  'کارشناس آزمایشگاه بالینی و نمونه‌گیری بیمارستان دا لوز، لیسبون':
    'Clinical laboratory scientist and phlebotomist · Hospital da Luz, Lisbon',
  'کارشناس آزمایشگاه بالینی و نمونه‌گیری مورا':
    'Clinical laboratory scientist and phlebotomist · Moura',
  'سرپرست آزمایشگاه میکروبیولوژی صنعتی و مواد غذایی':
    'Industrial and food microbiology laboratory supervisor',
  'تحلیلگر کنترل کیفیت در کارخانه داروسازی':
    'Pharmaceutical manufacturing quality control analyst',
  'تحلیلگر کنترل کیفیت و اعتبارسنجی روش‌های تحلیلی':
    'Quality control and analytical method validation analyst',
  'پژوهشگر ارتباط هسته و اسکلت سلولی در سلول‌های عضلانی':
    'Researcher in nuclear–cytoskeletal interactions in muscle cells',
  'مدیر پژوهشی آزمایشگاه زیست‌شناسی تعامل میزبان و پاتوژن':
    'Research manager · Host–pathogen interaction biology laboratory',
  'بورسیه دکتری INPhINIT Retaining در علوم زیستی و پزشکی':
    'INPhINIT Retaining doctoral fellowship in life sciences and medicine',
  'پژوهشگر پسادکتری سازوکارهای ژنتیکی و تنظیمی تکامل اندام':
    'Postdoctoral researcher in genetic and regulatory mechanisms of organ development',
  'کارشناس آزمایشگاه بیوشیمی بالینی در ملبورن':
    'Clinical biochemistry laboratory scientist · Melbourne',
  'کارشناس آزمایشگاه بیوشیمی و خون‌شناسی در داروین':
    'Biochemistry and haematology laboratory scientist · Darwin',
  'کارشناس چندبخشی آزمایشگاه تشخیص طبی در بریزبن':
    'Multidisciplinary medical laboratory scientist · Brisbane',
  'دانشمند کنترل کیفیت و سرپرست شیفت درمان‌های سلولی':
    'Quality control scientist and shift supervisor · Cell therapies',
  'تحلیلگر آزمایشگاه میکروبیولوژی پروبیوتیک‌ها':
    'Probiotics microbiology laboratory analyst',
  'تحلیلگر کنترل کیفیت میکروبیولوژی تولید دارو':
    'Pharmaceutical manufacturing microbiology quality control analyst',
  'کارشناسی ارشد پژوهشی پزشکی و سلامت با بورسیه RTP، ورودی ۲۰۲۸':
    'Research master’s in medicine and health · RTP scholarship, 2028 entry',
  'کارشناسی ارشد پژوهشی علوم زیست‌پزشکی با بورسیه RTP و شهریه':
    'Research master’s in biomedical sciences · RTP scholarship and tuition support',
  'کارشناسی ارشد پژوهشی میکروبیولوژی و ایمنی‌شناسی با بورسیه RTP':
    'Research master’s in microbiology and immunology · RTP scholarship',
  'دکترای پژوهشی بیماری‌های عفونی با بورسیه RTP و شهریه':
    'Research doctorate in infectious diseases · RTP scholarship and tuition support',
  'دکترای طراحی محاسباتی پروتئین‌های سوئیچ‌پذیر و آنزیم‌های نوین':
    'PhD in computational design of switchable proteins and novel enzymes',
  'دکترای پژوهشی در بیماری‌زایی باکتری کمپیلوباکتر':
    'Research doctorate in Campylobacter pathogenesis',
  'پژوهشگر تحلیل داده‌های فضایی ژنومی سرطان در پروژه آسترا':
    'Spatial cancer genomics data researcher · ASTRA project',
  'پژوهشگر پسادکتری زیست‌شناسی مولکولی بیماری ژنتیکی قلب':
    'Postdoctoral researcher in the molecular biology of inherited heart disease',
  'کارشناس آزمایشگاه پزشکی فرآوری فرآورده‌های خونی و سلول‌درمانی':
    'Medical laboratory scientist · Blood product processing and cell therapy',
  'کارشناس آزمایشگاه استخراج و آماده‌سازی نمونه':
    'Laboratory technician · Sample extraction and preparation',
  'کارشناس میکروبیولوژی آزمایشگاه کنترل کیفیت مواد غذایی (دائمی)':
    'Food quality control microbiologist · Permanent',
  'کارشناس آزمایشگاه میکروبیولوژی مواد غذایی (قرارداد شش‌ماهه)':
    'Food microbiology laboratory scientist · Six-month contract',
  'بورسیه دکتری پژوهشی دانش‌آموختگان دانشگاه مسی':
    'Massey University graduate doctoral research scholarship',
  'بورسیه دکتری پژوهشی در علوم زیستی و پزشکی':
    'Doctoral research scholarship in life sciences and medicine',
  'بورسیه دکتری پژوهشی علوم و سلامت':
    'Doctoral research scholarship in science and health',
  'کارشناس میکروب‌شناسی بالینی': 'Clinical microbiologist',
  'کارشناس آزمایشگاه آسیب‌شناسی بافتی سطح یک':
    'Histopathology laboratory scientist I',
  'کارشناس آزمایشگاه تشخیص طبی در بیوشیمی، خون‌شناسی و ایمنی‌شناسی':
    'Medical laboratory scientist · Biochemistry, haematology and immunology',
  'میکروبیولوژیست کنترل کیفیت تولید':
    'Manufacturing quality control microbiologist',
  'دکتری علوم زیست‌پزشکی با بورسیه کامل':
    'Fully funded PhD in biomedical sciences',
  'دکتری علوم زیستی و مهندسی زیستی با دستیار پژوهشی':
    'PhD in biosciences and bioengineering with research assistantship',
  'تکنسین آزمایشگاه تشخیص طبی': 'Medical laboratory technician',
  'مدیر آزمایشگاه و کنترل کیفیت صنایع غذایی و نوشیدنی':
    'Food and beverage laboratory and quality control manager',
  'کارشناس آزمایشگاه پزشکی در بیوشیمی بالینی و خون‌شناسی':
    'Medical laboratory scientist · Clinical biochemistry and haematology',
  'کارشناس آزمایشگاه پزشکی فرآورده‌های زیستی و سلولی ارتوپدی':
    'Medical laboratory scientist · Orthopaedic biologics and cell products',
  'کارشناس تضمین و کنترل کیفیت آزمایشگاه':
    'Laboratory quality assurance and control analyst',
  'میکروبیولوژیست آزمایشگاه صنایع غذایی':
    'Food industry laboratory microbiologist',
  'کارشناس آزمایشگاه مواد غذایی و آب': 'Food and water laboratory analyst',
  'کارشناسی ارشد سلامت عمومی': 'Master of Public Health',
  'کارشناسی ارشد علوم دارویی': 'Master’s in pharmaceutical sciences',
  'کارشناسی ارشد علوم زیست‌پزشکی': 'Master’s in biomedical sciences',
  'دستیار پژوهشی زیست‌شناسی دریایی و آبزی‌پروری':
    'Research assistant in marine biology and aquaculture',
  'دکتری علوم زیستی و محیطی': 'PhD in biological and environmental sciences',
  'دکتری علوم سلامت': 'PhD in health sciences',
  'پژوهشگر زیست‌فناوری جلبک': 'Algal biotechnology researcher',
  'پژوهشگر علوم پزشکی ورزشی': 'Sports medicine researcher',
  'کارشناس فناوری آزمایشگاه پزشکی': 'Medical laboratory technologist',
  'میکروب‌شناس ارشد کنترل و تضمین کیفیت':
    'Senior quality control and assurance microbiologist',
  'متخصص کاربردهای تشخیصی میکروبیولوژی':
    'Microbiology diagnostic applications specialist',
  'میکروب‌شناس کنترل و تضمین کیفیت':
    'Quality control and assurance microbiologist',
  'کارشناسی ارشد پژوهش‌محور علوم دارویی':
    'Research master’s in pharmaceutical sciences',
  'کارشناسی ارشد پژوهش‌محور علوم گرایش زیست‌فناوری':
    'Research MSc in biotechnology',
  'کارشناسی ارشد پژوهشی علوم زیست‌پزشکی':
    'Research master’s in biomedical sciences',
  'دکترای پژوهشی اثر تنش اقلیمی بر مقاومت آنتی‌میکروبی ای‌کولای':
    'Research doctorate in climate stress and antimicrobial resistance in E. coli',
  'دکترای پژوهشی غذاهای درمانی نسل آینده و امنیت تغذیه':
    'Research doctorate in next-generation therapeutic foods and nutrition security',
  'دکترای علوم پژوهشی': 'Research doctorate in science',
  'پژوهشگر پسادکتری علوم سلامت': 'Postdoctoral researcher in health sciences',
  'پژوهشگر پسادکتری توسعه پلتفرم ترشحی سلول‌های چربی انسانی برای درمان ترمیمی زخم':
    'Postdoctoral researcher in adipocyte secretome platforms for wound repair',
  'کارشناس آزمایشگاه و بانک خون': 'Laboratory and blood bank technologist',
  'تحلیلگر میکروبیولوژی': 'Microbiology analyst',
  'کارشناس آزمایشگاه پزشکی، آسیب‌شناسی بافتی':
    'Medical laboratory scientist · Histopathology',
  'کارشناس آزمایشگاه شیمی تخصصی و ایمنی‌شناسی':
    'Specialist chemistry and immunology laboratory scientist',
  'پژوهشگر کنترل کیفیت میکروبیولوژی': 'Microbiology quality control researcher',
  'میکروب‌شناس سطح دو': 'Microbiologist II',
  'دستیار پژوهشی در میکروبیولوژی و ژنتیک آبزیان':
    'Research assistant in aquatic microbiology and genetics',
  'دستیار پژوهشی در میکروبیولوژی و زیست‌شناسی مولکولی، درمان با فاژ':
    'Research assistant in microbiology and molecular biology · Phage therapy',
  'دستیار پژوهشی در ویروس‌شناسی و زیست‌شناسی سلولی':
    'Research assistant in virology and cell biology',
  'همکار پژوهشی در بیوانفورماتیک و ژنومیک سرطان':
    'Research associate in bioinformatics and cancer genomics',
  'همکار پژوهشی در نانوذرات لیپیدی و زیست‌شناسی سلولی':
    'Research associate in lipid nanoparticles and cell biology',
  'دکتری پژوهش در زیست‌شناسی RNA و سرطان':
    'PhD in RNA biology and cancer research',
  'فلوشیپ پسادکتری لی کوان یو': 'Lee Kuan Yew postdoctoral fellowship',
  'فلوشیپ پسادکتری پژوهش سرطان': 'Postdoctoral fellowship in cancer research',
  'پژوهشگر پسادکتری میکروبیولوژی و ایمنی‌شناسی':
    'Postdoctoral researcher in microbiology and immunology',
  'کارشناس آزمایشگاه تشخیص پزشکی': 'Medical diagnostic laboratory scientist',
  'کارشناس آزمایشگاه تشخیص پزشکی و آزمایش‌های عملکردی':
    'Medical diagnostic laboratory scientist · Functional testing',
  'کارشناس علوم آزمایشگاهی و دریافت نمونه':
    'Laboratory scientist · Specimen reception',
  'پژوهشگر توسعه افزودنی‌های خوراک دام و تحلیل میکروبی':
    'Researcher in animal feed additives and microbial analysis',
  'متخصص آزمون‌های میکروبیولوژی دارویی':
    'Pharmaceutical microbiological testing specialist',
  'مدیر تیم کنترل کیفیت میکروبیولوژی در مرکز تولید تحت استاندارد جی‌ام‌پی':
    'Microbiology quality control team manager · GMP facility',
  'دستیار پژوهش ژنوم پزشکی دقیق':
    'Research assistant in precision medicine genomics',
  'ارشد پویایی سلولی و تصویربرداری مولکولی':
    'Master’s in cell dynamics and molecular imaging',
  'پژوهش ارشد نانومواد زیستی و پزشکی بازساختی':
    'Master’s research in biomaterials and regenerative medicine',
  'دستیار پژوهش مهندسی آنزیم با هوش مصنوعی و بهینه‌سازی فرایندهای زیستی':
    'Research assistant in AI-based enzyme engineering and bioprocess optimisation',
  'دستیار پژوهش و آموزش علوم اعصاب':
    'Research and teaching assistant in neuroscience',
  'دکتری بازسازی عضلات اسکلتی با مهندسی سلول‌های بنیادی':
    'PhD in skeletal muscle regeneration and stem cell engineering',
  'پژوهشگر پسادکتری نانوزیست‌فناوری و تشخیص دقیق پزشکی':
    'Postdoctoral researcher in nanobiotechnology and precision diagnostics',
  'پژوهشگر پسادکتری زیست‌فناوری محیطی: مهندسی میکروارگانیسم‌ها':
    'Postdoctoral researcher in environmental biotechnology and microbial engineering',
  'پژوهشگر پسادکتری ژنتیک انسانی و پزشکی دقیق':
    'Postdoctoral researcher in human genetics and precision medicine',
  'کارشناس آزمایشگاه مرکزی و بانک خون':
    'Core laboratory and blood bank scientist',
  'کارشناس آزمایشگاه بافت‌شناسی سطح ۲': 'Histology laboratory scientist II',
  'کارشناس آزمایشگاه پزشکی سطح ۲ (ایمنی‌شناسی و بیوشیمی)':
    'Medical laboratory scientist II · Immunology and biochemistry',
  'پژوهشگر کنترل کیفیت پروتئین': 'Protein quality control researcher',
  'کارشناس ارشد تجهیزات و سامانه اطلاعات آزمایشگاه کنترل کیفیت':
    'Senior quality control laboratory equipment and information systems specialist',
  'کارشناس ارشد کنترل کیفیت تولید انسولین':
    'Senior quality control analyst · Insulin production',
  'بورسیه کامل ارشد ایمنی‌شناسی': 'Full master’s scholarship in immunology',
  'بورسیه کامل ارشد مهندسی زیستی و زیست‌فناوری':
    'Full master’s scholarship in bioengineering and biotechnology',
  'بورسیه کامل ارشد میکروب‌شناسی آکادمی علوم چین':
    'Chinese Academy of Sciences master’s scholarship in microbiology',
  'بورسیه دکتری زیست‌شناسی مولکولی و ژنتیک CAS-ANSO':
    'CAS-ANSO PhD scholarship in molecular biology and genetics',
  'بورسیه دکتری علوم زیستی و زیست‌فناوری':
    'PhD scholarship in life sciences and biotechnology',
  'بورسیه کامل دکتری میکروب‌شناسی': 'Full PhD scholarship in microbiology',
  'پژوهشگر پسادکتری زیست‌شناسی مولکولی و سلولی دستگاه عصبی':
    'Postdoctoral researcher in molecular and cellular neuroscience',
  'پژوهشگر پسادکتری متابولیسم میکروبی و زیست‌شناسی سنتزی':
    'Postdoctoral researcher in microbial metabolism and synthetic biology',
  'پژوهشگر پسادکتری ژنتیک و زیست‌شناسی تکوینی':
    'Postdoctoral researcher in genetics and developmental biology',
  'مایو کلینیک، مانکیتو': 'Mayo Clinic, Mankato',
  'کوئست دایگنوستیکس': 'Quest Diagnostics',
  'بیم تراپیوتیکس': 'Beam Therapeutics',
  'رجنرون فارماسوتیکالز': 'Regeneron Pharmaceuticals',
  'دانشگاه ورمانت': 'University of Vermont',
  'دانشگاه وسلیان': 'Wesleyan University',
  'دانشگاه بوفالو': 'University at Buffalo',
  'دانشگاه ییل': 'Yale University',
  'دانشگاه ایالتی جورجیا': 'Georgia State University',
  'دانشگاه مسیحی تگزاس': 'Texas Christian University',
  'دانشگاه کالیفرنیا در ارواین': 'University of California, Irvine',
  'دانشگاه مینه‌سوتا': 'University of Minnesota',
  'دانشگاه سینسیناتی': 'University of Cincinnati',
  'سازمان بهداشت اینتریر هلث بریتیش کلمبیا':
    'Interior Health, British Columbia',
  'مرکز سلامت کیندرسلی، سازمان سلامت ساسکاچوان':
    'Kindersley Health Centre, Saskatchewan Health Authority',
  'مرکز سلامت منطقه‌ای نیوفاندلند مرکزی':
    'Central Newfoundland Regional Health Centre',
  'شرکت رزیلینس': 'Resilience',
  'چارلز ریور لبوراتوریز - مونترال': 'Charles River Laboratories, Montréal',
  'چارلز ریور لبوراتوریز - فلوریمون': 'Charles River Laboratories, Fleurimont',
  'دانشگاه بریتیش کلمبیا': 'University of British Columbia',
  'دانشگاه کویینز': 'Queen’s University',
  'دانشگاه گوئلف': 'University of Guelph',
  'آزمایشگاه تری فاکس، مرکز سرطان بریتیش کلمبیا':
    'Terry Fox Laboratory, BC Cancer',
  'دانشگاه کلگری': 'University of Calgary',
  'آزمایشگاه تشخیص دیجیتال دیاگنکسیا، آکسفورد':
    'Diagnexia Digital Diagnostics, Oxford',
  'مرکز سلامت نکو هلث': 'Neko Health',
  'لونزا بیولوژیکس': 'Lonza Biologics',
  'اوتک بریتانیا': 'Evotec UK',
  'مدرنا بیوتک بریتانیا': 'Moderna Biotech UK',
  'دانشگاه سنت‌اندروز': 'University of St Andrews',
  'مرکز دیسکاوری آسترازنکا در کمبریج':
    'AstraZeneca Discovery Centre, Cambridge',
  'دانشگاه شفیلد': 'University of Sheffield',
  'مؤسسه پزشکی انتقال خون و سلول‌درمانی هایدلبرگ':
    'Institute for Transfusion Medicine and Cell Therapy, Heidelberg',
  'بیمارستان دانشگاهی مونستر': 'University Hospital Münster',
  'بیمارستان هلیوس امیل فون بهرینگ برلین':
    'Helios Hospital Emil von Behring, Berlin',
  'شرکت خدمات نیروی متخصص کلئو': 'Cleo specialist staffing services',
  'شرکت آکسولبز، گروه ال‌جی‌سی': 'Axolabs, LGC Group',
  'شرکت سیم‌ترا بایوفارما': 'Simtra BioPharma',
  'انستیتوی پزشکی مولکولی و ایمنی‌شناسی تجربی دانشگاه بن':
    'Institute of Molecular Medicine and Experimental Immunology, University of Bonn',
  'دانشکده پژوهش زیست‌پزشکی هانوفر': 'Hannover Biomedical Research School',
  'انستیتو پزشکی انتقالی و فارماکولوژی فراونهوفر':
    'Fraunhofer Institute for Translational Medicine and Pharmacology',
  'شبکه آزمایشگاه‌های پزشکی ایرلابور، وین': 'Ihr Labor, Vienna',
  'بیمارستان کاردینال شوارتسنبرگ': 'Kardinal Schwarzenberg Hospital',
  'شرکت اپیتوم تراپیوتیکس': 'EpiTome Therapeutics',
  'شرکت لوبا بیوتک': 'LOBA biotech',
  'مؤسسه مکس پروتس، آزمایشگاه کوئرکس': 'Max Perutz Labs, Querques Lab',
  'مؤسسه پژوهشی آسیب‌شناسی مولکولی، وین':
    'Research Institute of Molecular Pathology, Vienna',
  'دانشگاه وین، مرکز میکروب‌شناسی و علوم سامانه‌های محیطی':
    'Centre for Microbiology and Environmental Systems Science, University of Vienna',
  'دانشگاه وین، خوشه پژوهشی میکروپلنت':
    'MicroPlant research cluster, University of Vienna',
  'شرکت مارکر دیاگنوستیکس، کپنهاگ': 'Marker Diagnostics, Copenhagen',
  'شرکت اسندیس فارما، هلروپ': 'Ascendis Pharma, Hellerup',
  'دانشگاه آرهوس و دانشگاه گنت، دوره مشترک اراسموس موندوس':
    'Aarhus University and Ghent University, joint Erasmus Mundus programme',
  'آکادمی پژوهش پیشرفته دانمارک (DARA)':
    'Danish Advanced Research Academy (DARA)',
  'دانشگاه جنوب دانمارک، مؤسسه مطالعات پیشرفته':
    'Danish Institute for Advanced Study, University of Southern Denmark',
  'مرکز تشخیص پزشکی منطقه اوسترگوتلاند، نورشوپینگ':
    'Region Östergötland Medical Diagnostics, Norrköping',
  'شبکه آزمایشگاه‌های پزشکی منطقه نوربوتن، لولئو':
    'Region Norrbotten Laboratories, Luleå',
  'آزمایشگاه‌های پزشکی منطقه اوربرو': 'Region Örebro County Laboratories',
  'شرکت جانسون اند جانسون مد‌تک': 'Johnson & Johnson MedTech',
  'شرکت آگاپ۲، اوپسالا': 'agap2, Uppsala',
  'دانشگاه اومئو': 'Umeå University',
  'مؤسسه کارولینسکا، گروه پزشکی آزمایشگاهی':
    'Department of Laboratory Medicine, Karolinska Institutet',
  'شبکه آزمایشگاه‌های منطقه‌ای ایس‌لب': 'ISLAB regional laboratory network',
  'شرکت ای‌کیو بایوتک، تورکو': 'AQ Biotech, Turku',
  'دانشگاه هلسینکی، انستیتوی زیست‌فناوری':
    'Institute of Biotechnology, University of Helsinki',
  'ددیکر نروژ': 'Dedicare Norway',
  'جی‌ای هلث‌کر': 'GE HealthCare',
  'گروه آزمایشگاه ای‌ال‌اس نروژ': 'ALS Norway',
  'مدیکس لابور برن': 'Medics Labor, Bern',
  'سونیک سوئیس لبز': 'Sonic Suisse Laboratories',
  پکو: 'PeKo',
  لونزا: 'Lonza',
  تاکدا: 'Takeda',
  'مرکز ملی پژوهش کشاورزی آگروسکوپ سوئیس':
    'Agroscope, Swiss Centre of Excellence for Agricultural Research',
  'دانشگاه پلی‌تکنیک فدرال لوزان': 'EPFL, Lausanne',
  'مؤسسه پژوهش مولکولی و بالینی چشم بازل':
    'Institute of Molecular and Clinical Ophthalmology Basel',
  'دانشگاه بازل ـ مرکز زیست‌شناسی': 'Biozentrum, University of Basel',
  'دانشگاه برن': 'University of Bern',
  'دانشگاه ژنو': 'University of Geneva',
  'دانشگاه صنعتی فدرال زوریخ': 'ETH Zurich',
  'دانشگاه پلی‌تکنیک فدرال زوریخ': 'ETH Zurich',
  'یونی‌لبز فرانسه': 'Unilabs France',
  'ساین‌لب پرووانس': 'SYNLAB Provence',
  'یوروفینز بیوسانته': 'Eurofins BioSanté',
  'یوروفینز خدمات علوم کشاورزی': 'Eurofins Agroscience Services',
  'یوروفینز آنالیز مواد غذایی فرانسه': 'Eurofins Food Testing France',
  'یوروفینز ـ واحد آنلاین': 'Eurofins, Online Services',
  'انستیتو کوری ـ اورسه': 'Institut Curie, Orsay',
  'انستیتو پاستور': 'Institut Pasteur',
  'دانشگاه کوت دازور': 'Université Côte d’Azur',
  'انستیتو کوری ـ پاریس': 'Institut Curie, Paris',
  'انستیتو کوری': 'Institut Curie',
  'شبکه پژوهشی سل‌آی‌دی فرانسه': 'Cell-ID research network, France',
  'دانشگاه تولوز': 'University of Toulouse',
  'شبکه پژوهشی برتانی': 'Brittany research network',
  'بیمارستان دانشگاهی لوون': 'University Hospitals Leuven',
  'بیمارستان دانشگاهی سن لوک': 'Cliniques universitaires Saint-Luc',
  نووارتیس: 'Novartis',
  'لب‌کورپ ـ مخلن': 'Labcorp, Mechelen',
  'پروتیا بایوسلوشنز': 'Prothya Biosolutions',
  'مؤسسه زیست‌فناوری فلاندر و دانشگاه خنت': 'VIB and Ghent University',
  'مؤسسه زیست‌فناوری فلاندر': 'VIB, Flanders Institute for Biotechnology',
  'مؤسسه زیست‌فناوری فلاندر، مرکز فلوسایتومتری لوون':
    'VIB Flow Cytometry Core, Leuven',
  'بنیاد ملی تحقیقات علمی بلژیک':
    'Belgian National Fund for Scientific Research',
  'بنیاد تحقیقات فلاندر': 'Research Foundation – Flanders',
  'مؤسسه زیست‌فناوری فلاندر و دانشگاه لوون': 'VIB and KU Leuven',
  'دانشگاه آزاد بروکسل': 'Free University of Brussels',
  'مرکز زیست‌شناسی سامانه‌ای گیاهان مؤسسه زیست‌فناوری فلاندر و دانشگاه خنت':
    'VIB–Ghent University Center for Plant Systems Biology',
  'بیمارستان HCB بنیدورم': 'HCB Benidorm Hospital',
  'آزمایشگاه اچوارنه': 'Laboratorio Echevarne',
  'کلینیک پزشکی اورامد': 'Auramed Clínicas Médicas',
  'شرکت یونولب منیوفکچرینگ': 'Unolab Manufacturing',
  'آزمایشگاه‌های داروسازی رووی': 'Laboratorios Farmacéuticos Rovi',
  'شرکت لوکتا': 'Lucta',
  'مرکز تحقیقات زیست‌علوم سی‌آی‌سی بیوگونه': 'CIC bioGUNE',
  'دانشگاه کوردوبا': 'University of Córdoba',
  'دانشگاه بارسلونا': 'University of Barcelona',
  'سربا هلث‌کر ایتالیا': 'Cerba HealthCare Italia',
  'مدهانتر – مرکز درمانی کومو': 'Medhunter, Como medical centre',
  'بیمارستان سن پلگرینو – کاستیلیونه دله استیویره':
    'San Pellegrino Hospital, Castiglione delle Stiviere',
  'شرکت کیه‌زی': 'Chiesi',
  'شرکت کوجنتک وابسته به IFOM': 'Cogentech, IFOM',
  'شرکت رکورداتی': 'Recordati',
  'دانشگاه هومانیتاس میلان': 'Humanitas University, Milan',
  'دانشگاه میلان و مؤسسه انکولوژی مولکولی IFOM':
    'University of Milan and IFOM Institute of Molecular Oncology',
  'مؤسسه ملی تومور رجینا النا، رم':
    'Regina Elena National Cancer Institute, Rome',
  'مؤسسه انکولوژی مولکولی IFOM، آزمایشگاه ورنیری':
    'IFOM Institute of Molecular Oncology, Vernieri Lab',
  'مؤسسه انکولوژی مولکولی IFOM، آزمایشگاه لئوتزی':
    'IFOM Institute of Molecular Oncology, Leuzzi Lab',
  'مجموعه سلامت ژواکیم چاوش': 'Joaquim Chaves Saúde',
  'سین‌لب – بیمارستان دا لوز': 'SYNLAB, Hospital da Luz',
  'سین‌لب – مرکز مورا': 'SYNLAB, Moura centre',
  'شرکت سومول کامپال': 'Sumol Compal',
  'حکما فارماسوتیکالز': 'Hikma Pharmaceuticals',
  'لاباتک فارما': 'Labatec Pharma',
  'مؤسسه پزشکی مولکولی گلبنکیان، آزمایشگاه ادگار گومش':
    'Gulbenkian Institute for Molecular Medicine, Edgar Gomes Lab',
  'مؤسسه پزشکی مولکولی گلبنکیان، آزمایشگاه موریتز تریک':
    'Gulbenkian Institute for Molecular Medicine, Moritz Treeck Lab',
  'بنیاد لا کایشا و دانشگاه‌های پرتغال':
    '“la Caixa” Foundation and Portuguese universities',
  'مؤسسه پزشکی مولکولی گلبنکیان، آزمایشگاه مویزس مالو':
    'Gulbenkian Institute for Molecular Medicine, Moisés Mallo Lab',
  'آزمایشگاه دورویچ پاتولوژی': 'Dorevitch Pathology',
  'وسترن دایگنوستیک پاتولوژی': 'Western Diagnostic Pathology',
  'آزمایشگاه QML، بیمارستان وسلی': 'QML Pathology, Wesley Hospital',
  'شرکت سل تراپیز': 'Cell Therapies',
  'شرکت اسپشیالتی پروبیوتیکس استرالیا': 'Specialty Probiotics Australia',
  'آژانس استخدام من‌پاور استرالیا برای تولیدکننده دارو':
    'Manpower Australia, pharmaceutical manufacturing client',
  'دانشگاه سیدنی': 'University of Sydney',
  'دانشگاه موناش': 'Monash University',
  'دانشگاه نیو ساوت ولز': 'University of New South Wales',
  'دانشگاه موناش، گروه بیماری‌های عفونی':
    'Department of Infectious Diseases, Monash University',
  'دانشگاه آدلاید': 'University of Adelaide',
  'دانشگاه آر‌ام‌آی‌تی': 'RMIT University',
  'مؤسسه تحقیقات پزشکی گاروان': 'Garvan Institute of Medical Research',
  'مؤسسه پژوهش قلب ویکتور چانگ، آزمایشگاه مک‌نامارا':
    'Victor Chang Cardiac Research Institute, McNamara Lab',
  'سازمان خون و اعضای نیوزیلند': 'New Zealand Blood and Organ Service',
  'شرکت اشورکوالیتی': 'AsureQuality',
  'دانشگاه مسی': 'Massey University',
  'دانشگاه اوتاگو': 'University of Otago',
  'دانشگاه ویکتوریا ولینگتون': 'Victoria University of Wellington',
  'مدسول دیاگنوستیکس': 'Medsol Diagnostics',
  'بیمارستان مدیکلینیک سیتی دبی': 'Mediclinic City Hospital, Dubai',
  'آزمایشگاه اینتل لب دبی': 'Intel Lab, Dubai',
  'شرکت سیف‌کر تکنولوژی': 'Safecare Technology',
  'دانشگاه پزشکی و علوم سلامت محمد بن راشد':
    'Mohammed Bin Rashid University of Medicine and Health Sciences',
  'دانشگاه آمریکایی شارجه': 'American University of Sharjah',
  'بیمارستان لایف‌لاین صلاله': 'Lifeline Hospital, Salalah',
  'پلی‌کلینیک الرفاع الخوض، گروه آستر':
    'Al Raffah Polyclinic, Al Khoud, Aster Group',
  'شرکت صنایع غذایی و نوشیدنی صحار': 'Sohar Food and Beverage Industries',
  'بیمارستان اسپتار': 'Aspetar Hospital',
  'آزمایشگاه‌های آکیوراک': 'Accurac Labs',
  'دانشگاه قطر': 'Qatar University',
  'بیمارستان کلمبیا آسیا، تبراو': 'Columbia Asia Hospital, Tebrau',
  'گروه سلامت بی‌پی': 'BP Healthcare Group',
  'مرکز درمانی سرپایی تاپ گلاو': 'Top Glove Ambulatory Care Centre',
  'صنایع غذایی سان سون سنگ': 'Sun Soon Seng Food Industries',
  'شرکت ساینس مدیکا (ساینز مدیکا)': 'Scienzmedic',
  'شرکت تولید محصولات آرایشی کیو اند زد': 'Q & Z Cosmetics Manufacturing',
  'دانشگاه موناش مالزی': 'Monash University Malaysia',
  'دانشگاه سایبرجایا': 'University of Cyberjaya',
  'دانشگاه علوم مالزی': 'Universiti Sains Malaysia',
  'شرکت آزمایشگاهی بیو مدیکا ماندیری جایا':
    'Bio Medika Mandiri Jaya Laboratory',
  'بیمارستان پوندوک ایندا': 'Pondok Indah Hospital',
  'گروه بیمارستانی ماندایا': 'Mandaya Hospital Group',
  'شرکت مادوساری ماس': 'Madusari Mas',
  'شرکت جوانگ جایا عبدی عالم': 'Juang Jaya Abdi Alam',
  'شرکت درماووس': 'Dharmawos',
  'بیمارستان عمومی شرقی': 'Eastern General Hospital',
  'بیمارستان عمومی سنگاپور': 'Singapore General Hospital',
  لب‌کورپ: 'Labcorp',
  'ووشی ایکس‌دی‌سی': 'WuXi XDC',
  'ترمو فیشر ساینتیفیک': 'Thermo Fisher Scientific',
  سانوفی: 'Sanofi',
  'آزمایشگاه علوم زیستی تماسک': 'Temasek Life Sciences Laboratory',
  'دانشگاه فناوری نانیانگ': 'Nanyang Technological University',
  'دانشگاه ملی سنگاپور': 'National University of Singapore',
  'مؤسسه علوم سرطان دانشگاه ملی سنگاپور':
    'Cancer Science Institute of Singapore, NUS',
  'بیمارستان اچ‌جی مگنولیا': 'HJ Magnolia Hospital',
  'بیمارستان بومین بوسان': 'Bumin Hospital Busan',
  'بیمارستان دائجاین': 'Daejain Hospital',
  'شرکت اونجین بیو': 'Eunjin Bio',
  'شرکت فارما ریسرچ': 'PharmaResearch',
  'شرکت مدی‌پست': 'MEDIPOST',
  'دانشگاه یونسه، دانشکده پزشکی': 'Yonsei University College of Medicine',
  'مؤسسه علم و فناوری دائه‌گو گیونگ‌بوک (دی‌جیست)':
    'Daegu Gyeongbuk Institute of Science and Technology (DGIST)',
  'دانشگاه کره، آزمایشگاه نانوزیست‌مهندسی پویا':
    'Dynamic Nano-Bioengineering Lab, Korea University',
  'پردیس جهانی دانشگاه خنت': 'Ghent University Global Campus',
  'پردیس جهانی دانشگاه خنت در کره جنوبی':
    'Ghent University Global Campus, South Korea',
  'دانشگاه سونچون‌هیانگ': 'Soonchunhyang University',
  'مؤسسه ملی علم و فناوری اولسان':
    'Ulsan National Institute of Science and Technology',
  'دانشگاه ملی چانام': 'Chonnam National University',
  'بیمارستان طب چینی هنگ‌کنگ': 'Chinese Medicine Hospital of Hong Kong',
  'لب‌کورپ، شانگهای': 'Labcorp, Shanghai',
  'بوهرینگر اینگلهایم، شانگهای': 'Boehringer Ingelheim, Shanghai',
  'بیون‌تک، نانتونگ': 'BioNTech, Nantong',
  'سانوفی، پکن': 'Sanofi, Beijing',
  'دانشگاه جیائوتونگ شی‌آن': 'Xi’an Jiaotong University',
  'دانشگاه فناوری شیمیایی پکن': 'Beijing University of Chemical Technology',
  'مؤسسه میکروب‌شناسی آکادمی علوم چین و دانشگاه آکادمی علوم چین':
    'Institute of Microbiology, Chinese Academy of Sciences and University of Chinese Academy of Sciences',
  'دانشگاه آکادمی علوم چین': 'University of Chinese Academy of Sciences',
  'دانشگاه جیائوتونگ شانگهای': 'Shanghai Jiao Tong University',
  'مرکز علوم مغز و فناوری هوش آکادمی علوم چین، شانگهای':
    'CAS Center for Excellence in Brain Science and Intelligence Technology, Shanghai',
  'آزمایشگاه چن، مؤسسه میکروب‌شناسی آکادمی علوم چین':
    'Chen Lab, Institute of Microbiology, Chinese Academy of Sciences',
  'مؤسسه ژنتیک و زیست‌شناسی تکوینی آکادمی علوم چین':
    'Institute of Genetics and Developmental Biology, Chinese Academy of Sciences',
};
export function localizeImport(entry: Opportunity): Opportunity {
  if (!entry.imported) return entry;
  const { title, organization } = entry;
  const lookup = (s: string) =>
    Object.hasOwn(english, s) ? english[s] : undefined;
  return {
    ...entry,
    english: {
      ...entry.english,
      title: entry.english.title || lookup(title),
      organization: entry.english.organization || lookup(organization),
    },
  };
}
