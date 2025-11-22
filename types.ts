
export interface OutlinePoint {
  title: string;
  description: string;
}

export interface PresentationOutline {
  topic: string;
  introduction: string;
  points: string[]; // Strictly 3 points
  conclusion: string;
}

export interface SlideContent {
  id: number;
  title: string;
  content: string; // Short bullet points or paragraph
  visualRecommendation: string; // Description for the image
  note?: string; // Optional layout note or speaker note
  imageUrl?: string; // Generated image URL
  layout: 'default' | 'split' | 'centered' | 'image-focus';
}

export type ThemeId = string;

export type ThemeLayoutType = 'standard' | 'editorial' | 'creative';

export interface PresentationTheme {
  id: ThemeId;
  name: string;
  layoutType: ThemeLayoutType;
  bgGradient: string;
  accentColor: string;
  textColor: string;
  cardBg: string;
  fontClass: string;
  // New visual properties for Canva-like styling
  frameStyle?: 'none' | 'border-simple' | 'border-double' | 'neon' | 'glass' | 'corner-accents' | 'vintage';
  imageStyle?: 'default' | 'rounded' | 'circle' | 'polaroid' | 'shadow-heavy' | 'blob';
}

export enum AppState {
  INPUT = 'INPUT',
  LOADING_OUTLINE = 'LOADING_OUTLINE',
  OUTLINE_VIEW = 'OUTLINE_VIEW',
  THEME_SELECTION = 'THEME_SELECTION',
  LOADING_SLIDES = 'LOADING_SLIDES',
  PRESENTATION_VIEW = 'PRESENTATION_VIEW',
}
