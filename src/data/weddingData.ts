export interface WeddingEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  attire: string;
}

export interface WeddingConfig {
  monogram: string;
  hashtag: string;
  bride: {
    name: string;
    fullName: string;
    parents: string;
  };
  groom: {
    name: string;
    fullName: string;
    parents: string;
  };
  wedding: {
    date: string;
    time: string;
    venue: string;
    address: string;
    city: string;
    mapUrl: string;
  };
  invitationNote: string;
  events: WeddingEvent[];
}

export type SceneStage =
  | 'doors'
  | 'welcome'
  | 'mehendi'
  | 'haldi'
  | 'garba'
  | 'varmala'
  | 'vivah';

export type CeremonyStage = Exclude<SceneStage, 'doors' | 'welcome'>;

export const CEREMONY_ORDER: CeremonyStage[] = [
  'mehendi',
  'haldi',
  'garba',
  'varmala',
  'vivah',
];

export interface SceneChapter {
  id: CeremonyStage;
  number: string;
  shortLabel: string;
  title: string;
  caption: string;
  date: string;
  time: string;
  location: string;
  attire: string;
}

export const weddingData: WeddingConfig = {
  monogram: 'A & M',
  hashtag: '#AaravWedsMeera',
  bride: {
    name: 'Meera',
    fullName: 'Meera Sharma',
    parents: 'Daughter of Smt. Kavita & Shri Rajesh Sharma',
  },
  groom: {
    name: 'Aarav',
    fullName: 'Aarav Malhotra',
    parents: 'Son of Smt. Sunita & Shri Vikram Malhotra',
  },
  wedding: {
    date: '20 December 2026',
    time: '8:00 PM Onwards',
    venue: 'Suryagarh Heritage Courtyard',
    address: 'Jaisalmer Palace Road, Sam Marg',
    city: 'Jaisalmer, Rajasthan 345001',
    mapUrl: 'https://maps.google.com/?q=Suryagarh+Jaisalmer+Rajasthan',
  },
  invitationNote:
    'With the blessings of our elders and joyous hearts, we invite you and your family to celebrate every auspicious ritual—from Mehendi and Haldi to our Saat Phere beneath the twilight skies.',
  events: [
    {
      id: 'mehendi',
      title: 'Mehendi Ceremony',
      date: '18 December 2026',
      time: '3:30 PM',
      location: 'Center Courtyard Stage',
      attire: 'Emerald Green & Festive Florals',
    },
    {
      id: 'haldi',
      title: 'Haldi Celebration',
      date: '19 December 2026',
      time: '10:30 AM',
      location: 'Lotus Chair Pavilion',
      attire: 'Turmeric Yellow & Ivory',
    },
    {
      id: 'sangeet',
      title: 'Sangeet & Garba Night',
      date: '19 December 2026',
      time: '7:30 PM',
      location: 'Rangoli Circular Stage',
      attire: 'Jewel Tones & Dandiya Flair',
    },
    {
      id: 'varmala',
      title: 'Baraat & Varmala',
      date: '20 December 2026',
      time: '6:30 PM',
      location: 'Royal Courtyard Threshold',
      attire: 'Traditional Indian Ethnic',
    },
    {
      id: 'vivah',
      title: 'Vivah & Saat Phere',
      date: '20 December 2026',
      time: '8:00 PM',
      location: 'Grand Carved Mandap',
      attire: 'Royal Wedding Attire',
    },
  ],
};

export const ceremonyChapters: SceneChapter[] = [
  {
    id: 'mehendi',
    number: '01',
    shortLabel: 'Mehendi',
    title: '01. Mehendi Ceremony',
    caption: 'Walking together to the center stage as the bride sits to adorn her henna.',
    date: '18 December 2026',
    time: '3:30 PM',
    location: 'Center Courtyard Stage',
    attire: 'Emerald Green & Festive Florals',
  },
  {
    id: 'haldi',
    number: '02',
    shortLabel: 'Haldi',
    title: '02. Haldi Celebration',
    caption: 'Seated together on the twin lotus chairs amid golden marigold showers.',
    date: '19 December 2026',
    time: '10:30 AM',
    location: 'Lotus Chair Pavilion',
    attire: 'Turmeric Yellow & Ivory',
  },
  {
    id: 'garba',
    number: '03',
    shortLabel: 'Sangeet & Garba',
    title: '03. Sangeet & Garba',
    caption: 'Circular Dandiya swirls and stage lights on the rangoli floor.',
    date: '19 December 2026',
    time: '7:30 PM',
    location: 'Rangoli Circular Stage',
    attire: 'Jewel Tones & Dandiya Flair',
  },
  {
    id: 'varmala',
    number: '04',
    shortLabel: 'Varmala',
    title: '04. Varmala Exchange',
    caption: 'Exchanging fragrant rose and marigold garlands beneath drifting petals.',
    date: '20 December 2026',
    time: '6:30 PM',
    location: 'Royal Courtyard Threshold',
    attire: 'Traditional Indian Ethnic',
  },
  {
    id: 'vivah',
    number: '05',
    shortLabel: 'Vivah & Saat Phere',
    title: '05. Vivah & Saat Phere',
    caption: 'Walking seven sacred steps around the Havan fire under twilight fireworks.',
    date: '20 December 2026',
    time: '8:00 PM',
    location: 'Grand Carved Mandap',
    attire: 'Royal Wedding Attire',
  },
];

export interface RsvpSubmission {
  guestName: string;
  contact: string;
  attendance: 'attending' | 'declined';
  guestCount: number;
  attendingEvents: string[];
  message: string;
  submittedAt: string;
}

const RSVP_STORAGE_KEY = 'royal_twilight_wedding_rsvp_v2';

export function loadSavedRsvp(): RsvpSubmission | null {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RsvpSubmission;
  } catch {
    return null;
  }
}

export function saveRsvp(data: RsvpSubmission): void {
  try {
    window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function clearSavedRsvp(): void {
  try {
    window.localStorage.removeItem(RSVP_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface StageUiTheme {
  surfaceClass: string;
  innerRingClass: string;
  dividerClass: string;
  accentTextClass: string;
  subTextClass: string;
  nextButtonClass: string;
  prevButtonClass: string;
}

export const STAGE_UI_THEMES: Record<SceneStage, StageUiTheme> = {
  doors: {
    surfaceClass:
      'border-[#f2b844]/60 bg-gradient-to-br from-[#7b142d] via-[#4e0a1b] to-[#380612] shadow-2xl',
    innerRingClass: 'border-[#ffde94]/30',
    dividerClass: 'border-[#f2b844]/30',
    accentTextClass: 'text-[#ffd470]',
    subTextClass: 'text-[#f3dfc4]',
    nextButtonClass: 'bg-[#f0b43c] text-[#230811] hover:bg-[#f7c55c]',
    prevButtonClass:
      'border-[#f2b844]/40 bg-[#5e1024] text-[#fff7e8] hover:border-[#f2b844]/75 hover:bg-[#73142c]',
  },
  welcome: {
    surfaceClass:
      'border-[#f2b844]/60 bg-gradient-to-br from-[#7e1530] via-[#520b1d] to-[#3b0714] shadow-2xl',
    innerRingClass: 'border-[#ffde94]/30',
    dividerClass: 'border-[#f2b844]/30',
    accentTextClass: 'text-[#ffd573]',
    subTextClass: 'text-[#f5e2c8]',
    nextButtonClass: 'bg-[#f2b844] text-[#240811] hover:bg-[#f8c662]',
    prevButtonClass:
      'border-[#f2b844]/40 bg-[#631026] text-[#fff7e8] hover:border-[#f2b844]/75 hover:bg-[#78142e]',
  },
  mehendi: {
    surfaceClass:
      'border-[#82e0a8]/55 bg-gradient-to-br from-[#16613f] via-[#0e422b] to-[#082c1c] shadow-2xl',
    innerRingClass: 'border-[#e8d282]/35',
    dividerClass: 'border-[#82e0a8]/28',
    accentTextClass: 'text-[#a8f0c0]',
    subTextClass: 'text-[#e1f7e9]',
    nextButtonClass: 'bg-[#ebd060] text-[#0d261a] hover:bg-[#f5dc78]',
    prevButtonClass:
      'border-[#82e0a8]/45 bg-[#175438] text-[#f4fbf6] hover:border-[#82e0a8]/80 hover:bg-[#1e6b48]',
  },
  haldi: {
    surfaceClass:
      'border-[#ffd24d]/60 bg-gradient-to-br from-[#944d0a] via-[#663305] to-[#4a2303] shadow-2xl',
    innerRingClass: 'border-[#ffe89c]/35',
    dividerClass: 'border-[#ffd24d]/30',
    accentTextClass: 'text-[#ffe27a]',
    subTextClass: 'text-[#faebd2]',
    nextButtonClass: 'bg-[#ffd043] text-[#2b1402] hover:bg-[#ffdc69]',
    prevButtonClass:
      'border-[#ffd24d]/45 bg-[#7a3e08] text-[#fff8e6] hover:border-[#ffd24d]/80 hover:bg-[#914b0b]',
  },
  garba: {
    surfaceClass:
      'border-[#ff80c0]/55 bg-gradient-to-br from-[#7e155f] via-[#540d3f] to-[#3a072a] shadow-2xl',
    innerRingClass: 'border-[#f5c45c]/30',
    dividerClass: 'border-[#ff80c0]/28',
    accentTextClass: 'text-[#ff9fd0]',
    subTextClass: 'text-[#f8e2ee]',
    nextButtonClass: 'bg-[#f7ba3b] text-[#24061b] hover:bg-[#ffca5c]',
    prevButtonClass:
      'border-[#ff80c0]/45 bg-[#66114d] text-[#fff5fa] hover:border-[#ff80c0]/80 hover:bg-[#7d155e]',
  },
  varmala: {
    surfaceClass:
      'border-[#ff92ae]/55 bg-gradient-to-br from-[#8c1334] via-[#600b22] to-[#440717] shadow-2xl',
    innerRingClass: 'border-[#f8ce7a]/30',
    dividerClass: 'border-[#ff92ae]/30',
    accentTextClass: 'text-[#ffb8ca]',
    subTextClass: 'text-[#fae1e7]',
    nextButtonClass: 'bg-[#f2ba49] text-[#240710] hover:bg-[#f9ca68]',
    prevButtonClass:
      'border-[#ff92ae]/45 bg-[#73102a] text-[#fff5f7] hover:border-[#ff92ae]/80 hover:bg-[#8a1433]',
  },
  vivah: {
    surfaceClass:
      'border-[#f5c048]/65 bg-gradient-to-br from-[#7e1121] via-[#560915] to-[#3d060e] shadow-2xl',
    innerRingClass: 'border-[#ffe08a]/35',
    dividerClass: 'border-[#f5c048]/32',
    accentTextClass: 'text-[#ffe08a]',
    subTextClass: 'text-[#faead7]',
    nextButtonClass: 'bg-[#f5be49] text-[#21060b] hover:bg-[#fbcd68]',
    prevButtonClass:
      'border-[#f5c048]/45 bg-[#680d1b] text-[#fff8eb] hover:border-[#f5c048]/80 hover:bg-[#7d1122]',
  },
};

