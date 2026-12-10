/**
 * All site copy lives here so it can be edited (or translated) without touching
 * components. Nothing in this file states clients, years, headcount, metrics or
 * awards — NEXORA has not published any, so none are shown.
 */

export const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'products', label: 'Products' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export const HERO = {
  eyebrow: 'Software · SaaS · Artificial Intelligence',
  title: ['Technology', 'that moves', 'business forward.'],
  subtitle:
    'We design intelligent digital solutions that transform business operations, connect information and accelerate growth.',
  primary: 'Explore Our Solutions',
  secondary: 'Let’s Talk',
}

export const INTRO = {
  eyebrow: 'Who we are',
  title: 'Beyond Technology. Business Evolution.',
  body: 'At NEXORA, we believe technology should do more than support businesses. It should transform the way they operate, connect information and create opportunities for growth.',
  pillars: [
    { n: '01', name: 'Innovation', line: 'New answers to real operational problems.' },
    { n: '02', name: 'Intelligence', line: 'Data that informs every decision.' },
    { n: '03', name: 'Evolution', line: 'Systems that grow with the business.' },
    { n: '04', name: 'Precision', line: 'Engineering without unnecessary pieces.' },
  ],
}

export type SolutionId = 'software' | 'apps' | 'inventory' | 'ai' | 'bi' | 'automation'

export const SOLUTIONS: { id: SolutionId; title: string; body: string }[] = [
  {
    id: 'software',
    title: 'Custom Software Development',
    body: 'We develop tailored software solutions designed around your business operations and objectives.',
  },
  {
    id: 'apps',
    title: 'Business Applications',
    body: 'Powerful mobile and web applications that connect teams, processes and information.',
  },
  {
    id: 'inventory',
    title: 'Inventory & Operations Management',
    body: 'Digital tools that improve inventory visibility, warehouse operations and business control.',
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    body: 'Intelligent systems that automate processes and transform business data into actionable insights.',
  },
  {
    id: 'bi',
    title: 'Business Intelligence',
    body: 'Advanced dashboards, analytics and reporting systems that support better business decisions.',
  },
  {
    id: 'automation',
    title: 'Business Automation',
    body: 'Optimize repetitive processes, reduce operational friction and improve productivity.',
  },
]

export type ProductId = 'inventory' | 'mobile' | 'intelligence' | 'ai'

export const PRODUCTS: {
  id: ProductId
  name: string
  short: string
  body: string
  status: string
}[] = [
  {
    id: 'inventory',
    name: 'NEXORA INVENTORY',
    short: 'Inventory',
    body: 'Inventory, warehouse and product management.',
    status: 'Coming Soon',
  },
  {
    id: 'mobile',
    name: 'NEXORA MOBILE',
    short: 'Mobile',
    body: 'Business mobile applications and digital experiences.',
    status: 'Coming Soon',
  },
  {
    id: 'intelligence',
    name: 'NEXORA INTELLIGENCE',
    short: 'Intelligence',
    body: 'Analytics, dashboards and business intelligence.',
    status: 'Coming Soon',
  },
  {
    id: 'ai',
    name: 'NEXORA AI',
    short: 'AI',
    body: 'Artificial intelligence and business automation.',
    status: 'Coming Soon',
  },
]

export const FLOW = [
  {
    id: 'data',
    label: 'Business Data',
    title: 'Every source, one picture.',
    body: 'Sales, inventory, purchasing and operations are connected so information stops living in isolated spreadsheets and systems.',
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    title: 'Information becomes insight.',
    body: 'Analytics and AI models identify patterns, anticipate demand and surface what deserves attention first.',
  },
  {
    id: 'automation',
    label: 'Automation',
    title: 'Insight becomes action.',
    body: 'Repetitive tasks — reorders, approvals, reports, alerts — run on their own, with people focused on decisions.',
  },
  {
    id: 'growth',
    label: 'Growth',
    title: 'Operations that scale.',
    body: 'With less friction and better decisions, the business can grow without its processes holding it back.',
  },
] as const

export const WHY = {
  title: 'Technology with a Purpose.',
  items: [
    { n: '01', title: 'Tailored Solutions', body: 'Technology designed around real business needs.' },
    { n: '02', title: 'Connected Systems', body: 'Solutions that connect information and operations.' },
    { n: '03', title: 'Intelligent Decisions', body: 'Data transformed into actionable insights.' },
    { n: '04', title: 'Scalable Architecture', body: 'Technology designed to evolve alongside businesses.' },
  ],
}

export const ABOUT = {
  title: 'Building What Comes Next.',
  body: [
    'NEXORA is a technology company focused on creating intelligent digital solutions that help businesses evolve.',
    'Through software development, SaaS platforms, automation and artificial intelligence, we aim to redefine how organizations operate and grow.',
  ],
  traits: [
    { k: 'International vision', v: 'Built for businesses in any market.' },
    { k: 'Innovation', v: 'Modern technology, applied with purpose.' },
    { k: 'Evolution', v: 'Products designed to keep improving.' },
    { k: 'Technology architecture', v: 'Modular, connected and scalable.' },
    { k: 'Strategic thinking', v: 'Business first, technology second.' },
  ],
}

export const CONTACT = {
  title: 'Let’s Build What’s Next.',
  subtitle: 'Have a business challenge? Let’s explore how technology can move your business forward.',
  interests: [
    'Custom Software Development',
    'Business Applications',
    'Inventory & Operations Management',
    'Artificial Intelligence',
    'Business Intelligence',
    'Business Automation',
    'NEXORA Products (early access)',
    'Other',
  ],
  cta: 'Start a Conversation',
}

export const SLOGAN = 'Technology that moves business forward.'
