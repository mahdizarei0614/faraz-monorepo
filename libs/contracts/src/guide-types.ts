export const roadmapSteps = [
  'discovery',
  'planning',
  'preparation',
  'implementation',
] as const;
export type GuideItem =
  | string
  | { sub: string; panel?: boolean }
  | { image: string }
  | { table: string[][]; layout?: string; images?: string[] }
  | { q: string; a: string }
  | { href: string; label: string };
export type GuideSection = {
  title: string;
  items: GuideItem[];
  course?: number;
  timeline?: boolean;
  columns?: number[];
};
export type Guide = {
  title: string;
  lead: string;
  milestones?: string[];
  eyebrow: string;
  image: string;
  alt?: string;
  action: string;
  seo?: string;
  description?: string;
  sections: GuideSection[];
  sources: string[][];
  notice?: { body: string[]; sources: string[][] };
};
export type RelatedOpening = {
  id: string;
  title: Record<'fa' | 'en', string>;
  organization: Record<'fa' | 'en', string>;
  country: string;
  type: Record<'fa' | 'en', string>;
  deadline: string | null;
};
