// Visa lapas satura struktūra. Viss, kas šeit ir, ir rediģējams adminā.

/** Poga vai saite. href var būt: https://..., /edienkarte, #sadala, tel:+371..., mailto:... */
export type Btn = { label: string; href: string; style?: "primary" | "outline" };

export type MenuCategory = { id: string; name: string; description: string; visible: boolean };

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  /** Cena eiro. null = cena nav ievadīta → ēdiens lapā netiek rādīts */
  price: number | null;
  image: string;
  visible: boolean;
  featured: boolean;
  badge: string; // piem. "Populārs", "Jaunums", "Vegān"
};

export type Location = {
  id: string;
  city: string;
  address: string;
  hours: string; // vairākas rindas
  phone: string;
  note: string;
  image: string;
  buttons: Btn[];
};

export type NewsPost = {
  id: string;
  tag: string;
  title: string;
  text: string;
  image: string;
  href: string;
  date: string; // YYYY-MM-DD
  visible: boolean;
};

export type Award = { year: string; title: string; text: string };
export type PressLink = { source: string; title: string; href: string };

export type HomeSectionId = "hero" | "strip" | "awards" | "featured" | "about" | "locations" | "catering" | "news";
export type HomeSection = { id: HomeSectionId; visible: boolean };

export type Content = {
  version: number;
  updatedAt: string;
  brand: { name: string; tagline: string; logo: string; logoHeight: number };
  colors: { bg: string; surface: string; text: string; primary: string; accent: string; dark: string };
  seo: { title: string; description: string };
  homeSections: HomeSection[];
  topbar: { enabled: boolean; text: string; links: Btn[] };
  nav: Btn[];
  headerButtons: Btn[];
  hero: {
    kicker: string;
    title1: string;
    title2: string;
    subtitle: string;
    image: string;
    buttons: Btn[];
    stats: { value: string; label: string }[];
    badgeTitle: string;
    badgeText: string;
  };
  strip: { enabled: boolean; words: string[] };
  featured: { enabled: boolean; kicker: string; title: string; button: Btn };
  menuPage: { kicker: string; title: string; note: string };
  categories: MenuCategory[];
  items: MenuItem[];
  locationsSection: { enabled: boolean; kicker: string; title: string };
  locations: Location[];
  catering: {
    enabled: boolean;
    kicker: string;
    title: string;
    text: string;
    eventTypes: string[];
    steps: string[];
    image: string;
    buttons: Btn[];
  };
  news: { enabled: boolean; kicker: string; title: string; button: Btn; homeCount: number; posts: NewsPost[] };
  awards: {
    enabled: boolean;
    kicker: string;
    title: string;
    text: string;
    image: string;
    items: Award[];
    press: PressLink[];
    button: Btn;
  };
  about: {
    enabled: boolean;
    kicker: string;
    title: string;
    intro: string;
    story: string[];
    image: string;
    timeline: { year: string; text: string }[];
    values: { title: string; text: string }[];
    team: { name: string; role: string; image: string }[];
    button: Btn;
  };
  footer: { text: string; links: Btn[]; socials: Btn[]; contacts: Btn[]; copyright: string };
};
