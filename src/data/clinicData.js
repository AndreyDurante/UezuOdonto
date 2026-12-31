export const CLINIC_INFO = {
  name: 'Consultório Odontológico Uezu',
  cro: 'CRO-SP 48.210',
  landline: '(11) 5621-6767',
  whatsapp: '(11) 91348-9330',
  whatsappUrl: 'https://wa.me/5511913489330?text=Ol%C3%A1%21%20Encontrei%20o%20site%20do%20Consult%C3%B3rio%20Odontol%C3%B3gico%20Uezu%20e%20gostaria%20de%20informa%C3%A7%C3%B5es.',
  addresses: [
    'Avenida Yervant Kissajikian 3778 sala 05',
    'Vila Mariana, Rua Vergueiro 3153 sala 101',
  ],
  specialties: ['Implantodontia', 'Periodontia'],
  instagramHandle: '@consultorio_uezu',
  instagramUrl: 'https://instagram.com/consultorio_uezu',
  yearsExperience: '12 anos',
  satisfactionRate: '98%',
}

export const NAV_ITEMS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Procedimentos', href: '#procedimentos' },
  { label: 'Equipe', href: '#equipe' },
  { label: 'Depoimentos', href: '#depoimentos' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Contato', href: '#contato' },
]

export const PROCEDURE_VIDEOS = [
  {
    id: 'clareamento-led',
    category: 'ESTÉTICA',
    duration: '02:45',
    title: 'Clareamento LED em sessão única',
    shortDescription:
      'Acompanhe o preparo gengival, o gel dessensibilizante e o resultado natural: sorriso até 3 tons mais claro já na primeira sessão.',
    result:
      'Redução de até 3 tons na primeira sessão com controle de sensibilidade e proteção gengival.',
    previewLabel: 'Prévia do procedimento gravado em consultório',
  },
  {
    id: 'profilaxia-ultrassom',
    category: 'PREVENÇÃO',
    duration: '01:50',
    title: 'Limpeza e profilaxia com ultrassom',
    shortDescription:
      'Remoção suave de tártaro e biofilme sem sensibilidade.',
    result:
      'Gengiva saudável, hálito renovado e superfícies polidas em aproximadamente 45 minutos.',
    previewLabel: 'Prévia de profilaxia com ultrassom em consultório',
  },
  {
    id: 'escaneamento-3d',
    category: 'DIAGNÓSTICO',
    duration: '02:15',
    title: 'Escaneamento 3D sem moldagem',
    shortDescription:
      'Captura digital rápida para planejamento de tratamentos.',
    result:
      'Modelo 3D preciso em poucos minutos, eliminando massas de moldagem desconfortáveis.',
    previewLabel: 'Prévia do escaneamento digital intraoral',
  },
  {
    id: 'faceta-resina',
    category: 'RESTAURAÇÃO',
    duration: '03:20',
    title: 'Faceta em resina: do preparo ao polimento',
    shortDescription:
      'Acabamento natural respeitando formato e cor dos dentes.',
    result:
      'Harmonização de lascas, cor e formato com camadas ultrafinas e polimento de alto brilho.',
    previewLabel: 'Prévia de estratificação e polimento de faceta',
  },
]

export const TEAM_MEMBERS = [
  {
    id: 'mariana-silva',
    initials: 'MS',
    name: 'Dra. Mariana Silva',
    cro: 'CRO-SP 48.210',
    specialty: 'Ortodontia & Estética',
    description:
      'Mais de 12 anos em alinhadores transparentes, planejamento digital e harmonização natural do sorriso.',
    schedule: 'Agenda própria · Seg a Sáb',
  },
  {
    id: 'rafael-mendes',
    initials: 'RM',
    name: 'Dr. Rafael Mendes',
    cro: 'CRO-SP 51.904',
    specialty: 'Implantodontia & Reabilitação',
    description:
      'Atuação em implantes guiados e próteses fixas, com foco em conforto, segurança e mastigação funcional.',
    schedule: 'Agenda própria · Seg a Sáb',
  },
  {
    id: 'camila-rocha',
    initials: 'CR',
    name: 'Dra. Camila Rocha',
    cro: 'CRO-SP 55.312',
    specialty: 'Clínica Geral & Prevenção',
    description:
      'Cuidado preventivo acolhedor, profilaxia delicada e orientação objetiva para decisões conscientes.',
    schedule: 'Agenda própria · Seg a Sáb',
  },
]

export const TESTIMONIALS = [
  {
    id: 'fernanda-m',
    quote:
      '“Agendei pelo site em menos de um minuto e acompanhei a confirmação pelo WhatsApp. Atendimento muito calmo e pontual.”',
    author: 'Fernanda M.',
    procedure: 'Profilaxia e Prevenção',
  },
  {
    id: 'lucas-t',
    quote:
      '“Gostei muito de assistir aos vídeos antes de ir. Fui para o clareamento sabendo exatamente como seria cada etapa.”',
    author: 'Lucas T.',
    procedure: 'Clareamento Dental',
  },
  {
    id: 'beatriz-s',
    quote:
      '“Ambiente silencioso e equipe muito paciente. Explicaram cada detalhe do meu alinhador sem pressa.”',
    author: 'Beatriz S.',
    procedure: 'Ortodontia Alinhada',
  },
  {
    id: 'ricardo-a',
    quote:
      '“Eu tinha bastante receio de implante, mas o Dr. Rafael me deixou super seguro do início ao fim. Resultado impecável e recuperação tranquila.”',
    author: 'Ricardo A.',
    procedure: 'Reabilitação e Implantes',
  },
  {
    id: 'juliana-p',
    quote:
      '“A localização na Paulista facilita muito e o horário aos sábados salvou minha rotina. As facetas ficaram extremamente naturais.”',
    author: 'Juliana P.',
    procedure: 'Estética e Facetas',
  },
]

export const PROCEDURES_CATALOG = [
  {
    id: 'profilaxia',
    code: '01',
    name: 'Profilaxia e Prevenção',
    subtitle: 'Limpeza completa e check-up de rotina',
    description:
      'Remove tártaro, manchas leves e placa bacteriana para evitar cáries e manter a gengiva saudável.',
    idealFor: 'revisão a cada 6 meses',
    durationMin: 45,
    badgeLabel: '45 min',
    icon: 'sparkle',
    featured: true,
  },
  {
    id: 'clareamento',
    code: '02',
    name: 'Clareamento Dental',
    subtitle: 'Dentes mais brancos com segurança',
    description:
      'Reduz o amarelado causado por café, chá ou tempo, em consultório ou com moldeira guiada.',
    idealFor: 'clarear o tom do sorriso',
    durationMin: 60,
    badgeLabel: '60 min',
    icon: 'sun',
    featured: true,
  },
  {
    id: 'estetica-facetas',
    code: '03',
    name: 'Estética e Facetas',
    subtitle: 'Ajuste de formato, lascas e cor',
    description:
      'Camadas finas de resina ou porcelana para corrigir dentes desgastados, manchados ou com espaços.',
    idealFor: 'harmonizar o sorriso',
    durationMin: 60,
    badgeLabel: 'Avaliação',
    icon: 'tooth',
    featured: true,
  },
  {
    id: 'ortodontia',
    code: '04',
    name: 'Ortodontia Alinhada',
    subtitle: 'Aparelho transparente e discreto',
    description:
      'Placas removíveis feitas sob medida que alinham os dentes aos poucos, sem fios metálicos.',
    idealFor: 'dentes tortos ou mordida',
    durationMin: 45,
    badgeLabel: 'Avaliação',
    icon: 'smile',
    featured: true,
  },
  {
    id: 'reabilitacao-implantes',
    code: '05',
    name: 'Reabilitação e Implantes',
    subtitle: 'Reposição fixa de dentes perdidos',
    description:
      'Devolve firmeza para mastigar e sorrir com conforto usando dentes fixos planejados com segurança.',
    idealFor: 'recuperar um ou mais dentes',
    durationMin: 60,
    badgeLabel: 'Avaliação',
    icon: 'shield',
    featured: true,
  },
  {
    id: 'avaliacao-geral',
    code: '06',
    name: 'Avaliação Inicial',
    subtitle: 'Conversa e diagnóstico completo',
    description:
      'Primeira consulta para ouvir seus objetivos, examinar sua saúde bucal e montar um plano claro.',
    idealFor: 'quem ainda não sabe o tratamento',
    durationMin: 30,
    badgeLabel: '30 min',
    icon: 'shield',
    featured: false,
  },
  {
    id: 'restauracao-estetica',
    code: '07',
    name: 'Restauração em Resina',
    subtitle: 'Reparo discreto de cáries ou fraturas',
    description:
      'Reconstrói a estrutura do dente com resina da cor natural, preservando ao máximo o tecido sadio.',
    idealFor: 'cáries, infiltrações ou pequenas lascas',
    durationMin: 60,
    badgeLabel: '60 min',
    icon: 'tooth',
    featured: false,
  },
  {
    id: 'periodontia',
    code: '08',
    name: 'Cuidado Gengival (Periodontia)',
    subtitle: 'Tratamento de sangramento e sensibilidade',
    description:
      'Acompanhamento focado na saúde da gengiva e dos tecidos que sustentam os dentes.',
    idealFor: 'sangramento ao escovar ou retração',
    durationMin: 60,
    badgeLabel: '60 min',
    icon: 'sparkle',
    featured: false,
  },
  {
    id: 'endodontia',
    code: '09',
    name: 'Tratamento de Canal',
    subtitle: 'Alívio da dor preservando o dente natural',
    description:
      'Procedimento preciso com anestesia confortável para eliminar infecções internas e salvar o dente.',
    idealFor: 'dor persistente ou inflamação',
    durationMin: 90,
    badgeLabel: '90 min',
    icon: 'shield',
    featured: false,
  },
  {
    id: 'placa-bruxismo',
    code: '10',
    name: 'Placa para Bruxismo',
    subtitle: 'Proteção contra ranger e apertamento',
    description:
      'Placa acrílica feita sob medida com escaneamento 3D para aliviar tensão muscular e desgaste dentário.',
    idealFor: 'dor na mandíbula ou desgaste noturno',
    durationMin: 45,
    badgeLabel: '45 min',
    icon: 'smile',
    featured: false,
  },
]

export const FEATURED_PROCEDURES = PROCEDURES_CATALOG.filter((p) => p.featured)

/**
 * Generates 30-minute interval start times between 08:00 and 18:00
 * ensuring the full procedure duration fits inside business hours.
 */
export function generateTimeSlots(durationMin = 30) {
  const openMinutes = 8 * 60
  const closeMinutes = 18 * 60
  const slots = []

  for (let start = openMinutes; start + durationMin <= closeMinutes; start += 30) {
    const h = String(Math.floor(start / 60)).padStart(2, '0')
    const m = String(start % 60).padStart(2, '0')
    slots.push(`${h}:${m}`)
  }

  return slots
}

/**
 * Returns tomorrow's date in YYYY-MM-DD (or Monday if tomorrow is Sunday).
 */
export function getMinSchedulableDate() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date()).map(({ type, value }) => [type, value]),
  )
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + 1))
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate() + 1)
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
