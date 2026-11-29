export const sections = [
  { id: 'overview', label: 'فراز', visualScene: 0 },
  { id: 'services', label: 'خدمات', visualScene: 2 },
  { id: 'disciplines', label: 'رشته‌ها', visualScene: 5 },
  { id: 'about', label: 'درباره فراز', visualScene: 3 },
  { id: 'pathways', label: 'مسیرها', visualScene: 1 },
  { id: 'countries', label: 'کشورها', visualScene: 2 },
  { id: 'opportunities', label: 'فرصت‌ها', visualScene: 5 },
  { id: 'faq', label: 'نقشه راه', visualScene: 4 },
  { id: 'blog', label: 'بانک دانش', visualScene: 5 },
  { id: 'contact', label: 'ارتباط', visualScene: 6 },
] as const;
export const sectionChangeEvent = 'faraz-section-change';
export const faqSphereChangeEvent = 'faraz-faq-sphere-change';
export const sceneTransitionDuration = 1.76;
