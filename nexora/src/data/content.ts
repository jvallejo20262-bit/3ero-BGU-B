/**
 * Todos los textos del sitio viven aquí, para editarlos sin tocar componentes.
 * No se publican clientes, años, número de empleados, métricas ni premios:
 * NEXORA aún no los ha publicado, así que no se muestran.
 */

export const NAV_LINKS = [
  { id: 'home', label: 'Inicio' },
  { id: 'solutions', label: 'Soluciones' },
  { id: 'products', label: 'Productos' },
  { id: 'about', label: 'Nosotros' },
  { id: 'contact', label: 'Contacto' },
] as const

export const CTA_TALK = 'Hablemos'

export const HERO = {
  eyebrow: 'Software · SaaS · Inteligencia Artificial',
  title: ['Tecnología', 'que impulsa', 'los negocios.'],
  subtitle:
    'Diseñamos soluciones digitales inteligentes que transforman operaciones empresariales, conectan información e impulsan el crecimiento.',
  primary: 'Explora nuestras soluciones',
  secondary: CTA_TALK,
}

export const INTRO = {
  eyebrow: 'Quiénes somos',
  title: ['Más allá de la tecnología.', 'Evolución empresarial.'],
  body: 'En NEXORA creemos que la tecnología debe hacer más que apoyar a las empresas. Debe transformar la forma en que operan, conectar la información y crear oportunidades de crecimiento.',
  pillars: [
    { n: '01', name: 'Innovación', line: 'Nuevas respuestas a problemas reales de operación.' },
    { n: '02', name: 'Inteligencia', line: 'Datos que respaldan cada decisión.' },
    { n: '03', name: 'Evolución', line: 'Sistemas que crecen junto al negocio.' },
    { n: '04', name: 'Precisión', line: 'Ingeniería sin piezas innecesarias.' },
  ],
}

export type SolutionId = 'software' | 'apps' | 'inventory' | 'ai' | 'bi' | 'automation'

export const SOLUTIONS: { id: SolutionId; title: string; short: string; body: string }[] = [
  {
    id: 'software',
    title: 'Desarrollo de Software a Medida',
    short: 'Software a medida',
    body: 'Desarrollamos soluciones de software diseñadas en torno a las operaciones y los objetivos de tu empresa.',
  },
  {
    id: 'apps',
    title: 'Aplicaciones Empresariales',
    short: 'Aplicaciones',
    body: 'Aplicaciones móviles y web que conectan equipos, procesos e información.',
  },
  {
    id: 'inventory',
    title: 'Gestión de Inventarios y Operaciones',
    short: 'Inventarios',
    body: 'Herramientas digitales que mejoran la visibilidad del inventario, la operación de bodegas y el control del negocio.',
  },
  {
    id: 'ai',
    title: 'Inteligencia Artificial',
    short: 'Inteligencia Artificial',
    body: 'Sistemas inteligentes que automatizan procesos y convierten los datos del negocio en información útil para actuar.',
  },
  {
    id: 'bi',
    title: 'Inteligencia de Negocios',
    short: 'Inteligencia de Negocios',
    body: 'Tableros, analítica y reportes avanzados que respaldan mejores decisiones.',
  },
  {
    id: 'automation',
    title: 'Automatización Empresarial',
    short: 'Automatización',
    body: 'Optimiza procesos repetitivos, reduce fricciones operativas y mejora la productividad.',
  },
]

export type ProductId = 'inventory' | 'mobile' | 'intelligence' | 'ai'

export const PRODUCT_STATUS = 'Próximamente'

export const PRODUCTS: { id: ProductId; name: string; body: string; status: string }[] = [
  { id: 'inventory', name: 'NEXORA INVENTORY', body: 'Gestión de inventarios, bodegas y productos.', status: PRODUCT_STATUS },
  { id: 'mobile', name: 'NEXORA MOBILE', body: 'Aplicaciones móviles empresariales y experiencias digitales.', status: PRODUCT_STATUS },
  { id: 'intelligence', name: 'NEXORA INTELLIGENCE', body: 'Analítica, tableros e inteligencia de negocios.', status: PRODUCT_STATUS },
  { id: 'ai', name: 'NEXORA AI', body: 'Inteligencia artificial y automatización empresarial.', status: PRODUCT_STATUS },
]

export const FLOW = [
  {
    id: 'data',
    label: 'Datos del negocio',
    title: 'Todas las fuentes, una sola visión.',
    body: 'Ventas, inventario, compras y operaciones se conectan para que la información deje de vivir en hojas de cálculo y sistemas aislados.',
  },
  {
    id: 'intelligence',
    label: 'Inteligencia',
    title: 'La información se vuelve conocimiento.',
    body: 'La analítica y los modelos de IA identifican patrones, anticipan la demanda y muestran primero lo que merece atención.',
  },
  {
    id: 'automation',
    label: 'Automatización',
    title: 'El conocimiento se vuelve acción.',
    body: 'Las tareas repetitivas — pedidos, aprobaciones, reportes, alertas — se ejecutan solas, y las personas se enfocan en decidir.',
  },
  {
    id: 'growth',
    label: 'Crecimiento',
    title: 'Operaciones que escalan.',
    body: 'Con menos fricción y mejores decisiones, la empresa puede crecer sin que sus procesos la frenen.',
  },
] as const

export const WHY = {
  title: ['Tecnología', 'con propósito.'],
  items: [
    { n: '01', title: 'Soluciones a medida', body: 'Tecnología diseñada en torno a necesidades reales del negocio.' },
    { n: '02', title: 'Sistemas conectados', body: 'Soluciones que conectan información y operaciones.' },
    { n: '03', title: 'Decisiones inteligentes', body: 'Datos convertidos en información útil para actuar.' },
    { n: '04', title: 'Arquitectura escalable', body: 'Tecnología diseñada para evolucionar junto a las empresas.' },
  ],
}

export const ABOUT = {
  title: ['Construyendo', 'lo que viene.'],
  body: [
    'NEXORA es una empresa de tecnología enfocada en crear soluciones digitales inteligentes que ayudan a las empresas a evolucionar.',
    'A través del desarrollo de software, plataformas SaaS, automatización e inteligencia artificial, buscamos redefinir cómo operan y crecen las organizaciones.',
  ],
  traits: [
    { k: 'Visión internacional', v: 'Pensada para empresas de cualquier mercado.' },
    { k: 'Innovación', v: 'Tecnología moderna, aplicada con propósito.' },
    { k: 'Evolución', v: 'Productos diseñados para seguir mejorando.' },
    { k: 'Arquitectura tecnológica', v: 'Modular, conectada y escalable.' },
    { k: 'Pensamiento estratégico', v: 'Primero el negocio, después la tecnología.' },
  ],
  marquee: ['Software', 'SaaS', 'Automatización', 'Inteligencia Artificial', 'Inteligencia de Negocios', 'Aplicaciones'],
}

export const OTHER_INTEREST = 'Otro'
export const PRODUCTS_INTEREST = 'Productos NEXORA (acceso anticipado)'

export const CONTACT = {
  title: ['Construyamos', 'lo que viene.'],
  subtitle: '¿Tienes un desafío en tu empresa? Exploremos cómo la tecnología puede impulsar tu negocio.',
  steps: [
    'Cuéntanos sobre tu operación y el desafío.',
    'Lo revisamos y te respondemos.',
    'Juntos definimos la solución adecuada.',
  ],
  interests: [...SOLUTIONS.map((s) => s.title), PRODUCTS_INTEREST, OTHER_INTEREST],
  cta: 'Iniciar conversación',
}

export const SLOGAN = 'Tecnología que impulsa los negocios.'
