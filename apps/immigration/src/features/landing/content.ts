export const pathways = [
  {
    title: 'Study abroad',
    symbol: 'study',
    description:
      'Compare programs and plan around an intake that works for you.',
    focus: ['Program shortlist', 'Intake calendar', 'Student budget'],
  },
  {
    title: 'Work abroad',
    symbol: 'work',
    description:
      'Explore how your experience could fit a move and a new job search.',
    focus: ['Career goals', 'Work history', 'Relocation plan'],
  },
  {
    title: 'Move with family',
    symbol: 'family',
    description: 'Think through a move together, from timing to settling in.',
    focus: ['Family timeline', 'School plans', 'Arrival checklist'],
  },
] as const;

export const processSteps = [
  {
    title: 'Tell us what you’re planning',
    description:
      'Start with your goals, where you might go, and when you’d like to move.',
  },
  {
    title: 'Compare a shortlist',
    description:
      'Sort your options by what matters to you, from budget to timing.',
  },
  {
    title: 'Build a preparation plan',
    description: 'Put your questions, documents, and next steps in one place.',
  },
];

export const stories = [
  {
    name: 'Mina',
    pathway: 'Study',
    title: 'Choosing a first campus',
    description:
      'Mina compared two graduate programs with different start dates. She used a single calendar to plan her applications, housing search, and time away from work.',
    takeaway:
      'Put school deadlines and personal commitments on the same calendar.',
  },
  {
    name: 'Arman',
    pathway: 'Work',
    title: 'Planning a career move',
    description:
      'Arman wanted to explore roles in two cities. He compared commute costs and gathered references before deciding which job market to focus on.',
    takeaway:
      'Compare the day-to-day costs of each option before narrowing your search.',
  },
  {
    name: 'Sara',
    pathway: 'Family',
    title: 'Moving on a shared timeline',
    description:
      'Sara and her partner worked backward from their children’s school calendar. They made a shared checklist for housing, travel, and the first week in a new city.',
    takeaway: 'Agree on the dates your household needs to plan around.',
  },
] as const;

export const questions = [
  {
    topic: 'Getting started',
    title: 'Where should I start?',
    answer:
      'Pick a pathway, then write down your destination, timing, and budget.',
  },
  {
    topic: 'Your options',
    title: 'Can I compare pathways?',
    answer:
      'Yes. Compare each option using the same goals, budget, and timeline.',
  },
  {
    topic: 'Preparation',
    title: 'What should I prepare?',
    answer:
      'Bring a rough timeline and a list of questions for a first conversation.',
  },
  {
    topic: 'Eligibility',
    title: 'Can I check eligibility?',
    answer:
      'This demo covers planning. Ask the relevant authority about eligibility.',
  },
] as const;
