
import React, { useState } from 'react';
import { AppState, PresentationOutline, SlideContent, PresentationTheme, ThemeId } from './types';
import { generateOutline, generateSlides } from './services/geminiService';
import LoadingScreen from './components/LoadingScreen';
import SlideView from './components/SlideView';
import { Send, Layout, FileText, CheckCircle, Download, ArrowLeft, Palette, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
// @ts-ignore
import PptxGenJS from 'pptxgenjs';
// @ts-ignore
import jsPDF from 'jspdf';
// @ts-ignore
import html2canvas from 'html2canvas';

// --- MEGA THEME COLLECTION (30+ Themes) ---
const THEMES: PresentationTheme[] = [
  // --- MODERN / EDITORIAL ---
  {
    id: 'modern-beige',
    name: 'Modern Beige',
    layoutType: 'editorial',
    bgGradient: 'bg-[#FDFBF7]',
    accentColor: 'text-[#D97706]',
    textColor: 'text-[#4A3728]',
    cardBg: 'bg-[#F3EFE9]',
    fontClass: 'font-serif',
    frameStyle: 'border-double',
    imageStyle: 'rounded'
  },
  {
    id: 'luxury-gold',
    name: 'Luxury Black',
    layoutType: 'editorial',
    bgGradient: 'bg-[#121212]',
    accentColor: 'text-[#D4AF37]', // Gold
    textColor: 'text-[#E0E0E0]',
    cardBg: 'bg-[#1E1E1E]',
    fontClass: 'font-serif',
    frameStyle: 'vintage',
    imageStyle: 'shadow-heavy'
  },
  {
    id: 'editorial-sage',
    name: 'Sage Green',
    layoutType: 'editorial',
    bgGradient: 'bg-[#EFF3F0]',
    accentColor: 'text-[#3A5A40]',
    textColor: 'text-[#2C3E30]',
    cardBg: 'bg-[#DAD7CD]',
    fontClass: 'font-serif',
    frameStyle: 'border-simple',
    imageStyle: 'default'
  },
  {
    id: 'clean-slate',
    name: 'Clean Slate',
    layoutType: 'editorial',
    bgGradient: 'bg-white',
    accentColor: 'text-black',
    textColor: 'text-gray-800',
    cardBg: 'bg-gray-100',
    fontClass: 'font-serif',
    frameStyle: 'corner-accents',
    imageStyle: 'default'
  },

  // --- CREATIVE / VIBRANT ---
  {
    id: 'creative-purple',
    name: 'Neon Purple',
    layoutType: 'creative',
    bgGradient: 'bg-gradient-to-br from-[#240046] to-[#10002B]',
    accentColor: 'text-[#E0AAFF]',
    textColor: 'text-white',
    cardBg: 'bg-[#3C096C]',
    fontClass: 'font-sans',
    frameStyle: 'neon',
    imageStyle: 'rounded'
  },
  {
    id: 'vibrant-orange',
    name: 'Bold Orange',
    layoutType: 'creative',
    bgGradient: 'bg-[#FF4800]',
    accentColor: 'text-white',
    textColor: 'text-white',
    cardBg: 'bg-[#CC3A00]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'shadow-heavy'
  },
  {
    id: 'retro-pop',
    name: 'Retro Pop',
    layoutType: 'creative',
    bgGradient: 'bg-[#F9DBBD]',
    accentColor: 'text-[#D62828]',
    textColor: 'text-[#003049]',
    cardBg: 'bg-[#FCBF49]',
    fontClass: 'font-sans',
    frameStyle: 'border-simple',
    imageStyle: 'circle'
  },
  {
    id: 'cyber-tech',
    name: 'Cyber Tech',
    layoutType: 'creative',
    bgGradient: 'bg-[#000000]',
    accentColor: 'text-[#00FF41]', // Matrix Green
    textColor: 'text-[#E0E0E0]',
    cardBg: 'bg-[#111111]',
    fontClass: 'font-mono',
    frameStyle: 'neon',
    imageStyle: 'default'
  },

  // --- CORPORATE / PROFESSIONAL ---
  {
    id: 'corp-blue',
    name: 'Corporate Blue',
    layoutType: 'standard',
    bgGradient: 'bg-[#0F172A]',
    accentColor: 'text-[#38BDF8]',
    textColor: 'text-[#F1F5F9]',
    cardBg: 'bg-[#1E293B]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'rounded'
  },
  {
    id: 'swiss-red',
    name: 'Swiss Red',
    layoutType: 'standard',
    bgGradient: 'bg-[#F8F9FA]',
    accentColor: 'text-[#D90429]',
    textColor: 'text-[#212529]',
    cardBg: 'bg-[#E9ECEF]',
    fontClass: 'font-sans',
    frameStyle: 'border-simple',
    imageStyle: 'default'
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    layoutType: 'standard',
    bgGradient: 'bg-gradient-to-b from-[#003049] to-[#021824]',
    accentColor: 'text-[#669BBC]',
    textColor: 'text-[#FDF0D5]',
    cardBg: 'bg-[#002538]',
    fontClass: 'font-sans',
    frameStyle: 'glass',
    imageStyle: 'rounded'
  },
  {
    id: 'graphite',
    name: 'Graphite',
    layoutType: 'standard',
    bgGradient: 'bg-[#343A40]',
    accentColor: 'text-[#CED4DA]',
    textColor: 'text-white',
    cardBg: 'bg-[#212529]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'shadow-heavy'
  },

  // --- NATURE / SOFT ---
  {
    id: 'nature-forest',
    name: 'Forest Mist',
    layoutType: 'editorial',
    bgGradient: 'bg-[#2F3E46]',
    accentColor: 'text-[#CAD2C5]',
    textColor: 'text-[#F0F3F5]',
    cardBg: 'bg-[#354F52]',
    fontClass: 'font-serif',
    frameStyle: 'border-simple',
    imageStyle: 'rounded'
  },
  {
    id: 'earth-tones',
    name: 'Earth Tones',
    layoutType: 'editorial',
    bgGradient: 'bg-[#DDBEA9]',
    accentColor: 'text-[#6B705C]',
    textColor: 'text-[#583101]',
    cardBg: 'bg-[#FFE8D6]',
    fontClass: 'font-serif',
    frameStyle: 'corner-accents',
    imageStyle: 'polaroid'
  },
  {
    id: 'soft-lavender',
    name: 'Soft Lavender',
    layoutType: 'standard',
    bgGradient: 'bg-[#F3E7E9]',
    accentColor: 'text-[#9A8C98]',
    textColor: 'text-[#4A4E69]',
    cardBg: 'bg-white',
    fontClass: 'font-sans',
    frameStyle: 'border-double',
    imageStyle: 'circle'
  },
  {
    id: 'mint-fresh',
    name: 'Mint Fresh',
    layoutType: 'standard',
    bgGradient: 'bg-[#E0F7FA]',
    accentColor: 'text-[#006064]',
    textColor: 'text-[#004D40]',
    cardBg: 'bg-[#B2EBF2]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'rounded'
  },

  // --- ELEGANT / MINIMAL ---
  {
    id: 'minimal-bw',
    name: 'Minimal B&W',
    layoutType: 'editorial',
    bgGradient: 'bg-white',
    accentColor: 'text-black',
    textColor: 'text-black',
    cardBg: 'bg-gray-50',
    fontClass: 'font-sans',
    frameStyle: 'border-simple',
    imageStyle: 'default'
  },
  {
    id: 'dark-elegance',
    name: 'Dark Elegance',
    layoutType: 'editorial',
    bgGradient: 'bg-[#000000]',
    accentColor: 'text-gray-400',
    textColor: 'text-white',
    cardBg: 'bg-[#1A1A1A]',
    fontClass: 'font-serif',
    frameStyle: 'none',
    imageStyle: 'shadow-heavy'
  },
  {
    id: 'champagne',
    name: 'Champagne',
    layoutType: 'editorial',
    bgGradient: 'bg-[#F4F1EA]',
    accentColor: 'text-[#C5A059]',
    textColor: 'text-[#44403C]',
    cardBg: 'bg-[#EBE5CE]',
    fontClass: 'font-serif',
    frameStyle: 'vintage',
    imageStyle: 'rounded'
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    layoutType: 'creative',
    bgGradient: 'bg-[#FFF0F5]',
    accentColor: 'text-[#DB7093]',
    textColor: 'text-[#4A0404]',
    cardBg: 'bg-[#FFE4E1]',
    fontClass: 'font-serif',
    frameStyle: 'border-double',
    imageStyle: 'circle'
  },

  // --- PLAYFUL / COLORFUL ---
  {
    id: 'candy-pop',
    name: 'Candy Pop',
    layoutType: 'creative',
    bgGradient: 'bg-[#FFC8DD]',
    accentColor: 'text-[#FFAFCC]',
    textColor: 'text-[#590D22]',
    cardBg: 'bg-[#BDE0FE]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'rounded'
  },
  {
    id: 'sunny-day',
    name: 'Sunny Day',
    layoutType: 'standard',
    bgGradient: 'bg-[#FFF3B0]',
    accentColor: 'text-[#E09F3E]',
    textColor: 'text-[#335C67]',
    cardBg: 'bg-[#9E2A2B]',
    fontClass: 'font-sans',
    frameStyle: 'border-simple',
    imageStyle: 'rounded'
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    layoutType: 'standard',
    bgGradient: 'bg-[#1C2541]',
    accentColor: 'text-[#6FFFE9]',
    textColor: 'text-[#FFFFFF]',
    cardBg: 'bg-[#0B132B]',
    fontClass: 'font-mono',
    frameStyle: 'border-simple',
    imageStyle: 'default'
  },
  {
    id: 'sunset-gradient',
    name: 'Sunset',
    layoutType: 'creative',
    bgGradient: 'bg-gradient-to-r from-[#8338ec] to-[#fb5607]',
    accentColor: 'text-[#ffbe0b]',
    textColor: 'text-white',
    cardBg: 'bg-black/20',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'shadow-heavy'
  },
  {
    id: 'berry-smoothie',
    name: 'Berry Smoothie',
    layoutType: 'standard',
    bgGradient: 'bg-gradient-to-tr from-[#7400b8] via-[#6930c3] to-[#5390d9]',
    accentColor: 'text-[#80ffdb]',
    textColor: 'text-white',
    cardBg: 'bg-white/10',
    fontClass: 'font-sans',
    frameStyle: 'glass',
    imageStyle: 'rounded'
  },
  {
    id: 'royal-navy',
    name: 'Royal Navy',
    layoutType: 'editorial',
    bgGradient: 'bg-[#001219]',
    accentColor: 'text-[#E9D8A6]',
    textColor: 'text-[#94D2BD]',
    cardBg: 'bg-[#0A9396]',
    fontClass: 'font-serif',
    frameStyle: 'border-double',
    imageStyle: 'default'
  },
  {
    id: 'coffee-house',
    name: 'Coffee House',
    layoutType: 'editorial',
    bgGradient: 'bg-[#3E2723]',
    accentColor: 'text-[#D7CCC8]',
    textColor: 'text-[#EFEBE9]',
    cardBg: 'bg-[#4E342E]',
    fontClass: 'font-serif',
    frameStyle: 'corner-accents',
    imageStyle: 'rounded'
  },
  {
    id: 'teal-orange',
    name: 'Teal & Orange',
    layoutType: 'creative',
    bgGradient: 'bg-[#264653]',
    accentColor: 'text-[#E76F51]',
    textColor: 'text-[#F4A261]',
    cardBg: 'bg-[#2A9D8F]',
    fontClass: 'font-sans',
    frameStyle: 'none',
    imageStyle: 'shadow-heavy'
  },
  {
    id: 'grayscale-bold',
    name: 'Grayscale Bold',
    layoutType: 'creative',
    bgGradient: 'bg-[#212529]',
    accentColor: 'text-[#F8F9FA]',
    textColor: 'text-[#ADB5BD]',
    cardBg: 'bg-[#343A40]',
    fontClass: 'font-sans',
    frameStyle: 'border-simple',
    imageStyle: 'default'
  },
  {
    id: 'aurora',
    name: 'Aurora',
    layoutType: 'creative',
    bgGradient: 'bg-gradient-to-r from-green-400 to-blue-500',
    accentColor: 'text-white',
    textColor: 'text-gray-100',
    cardBg: 'bg-white/20',
    fontClass: 'font-sans',
    frameStyle: 'glass',
    imageStyle: 'rounded'
  }
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.INPUT);
  const [topic, setTopic] = useState('');
  const [outline, setOutline] = useState<PresentationOutline | null>(null);
  const [slides, setSlides] = useState<SlideContent[]>([]);
  const [selectedCount, setSelectedCount] = useState<number>(10);
  const [selectedTheme, setSelectedTheme] = useState<PresentationTheme>(THEMES[0]);
  const [isExporting, setIsExporting] = useState(false);

  const updateSlideImage = (id: number, url: string) => {
    setSlides(prev => prev.map(slide => slide.id === id ? { ...slide, imageUrl: url } : slide));
  };

  const handleTopicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setState(AppState.LOADING_OUTLINE);
    try {
      const result = await generateOutline(topic);
      setOutline(result);
      setState(AppState.OUTLINE_VIEW);
    } catch (error) {
      console.error(error);
      alert("Xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
      setState(AppState.INPUT);
    }
  };

  const handleProceedToThemes = (count: number) => {
    setSelectedCount(count);
    setState(AppState.THEME_SELECTION);
  };

  const handleGenerateSlides = async () => {
    if (!outline) return;
    
    setState(AppState.LOADING_SLIDES);
    try {
      const result = await generateSlides(topic, selectedCount, outline);
      setSlides(result);
      setState(AppState.PRESENTATION_VIEW);
    } catch (error) {
      console.error(error);
      alert("Slaydlarni yaratishda xatolik. Qayta urinib ko'ring.");
      setState(AppState.THEME_SELECTION);
    }
  };

  const resetApp = () => {
      setState(AppState.INPUT);
      setTopic('');
      setOutline(null);
      setSlides([]);
      setSelectedCount(10);
  }

  // --- EXPORT LOGIC ---
  const getThemeColors = (theme: PresentationTheme): {bg: string, fg: string, accent: string} => {
      const hexMap: Record<string, string> = {
          'bg-[#FDFBF7]': '#FDFBF7', 'text-[#4A3728]': '#4A3728', 'text-[#D97706]': '#D97706',
          'bg-[#121212]': '#121212', 'text-[#E0E0E0]': '#E0E0E0', 'text-[#D4AF37]': '#D4AF37',
          'bg-[#EFF3F0]': '#EFF3F0', 'text-[#2C3E30]': '#2C3E30', 'text-[#3A5A40]': '#3A5A40',
          'bg-white': '#FFFFFF', 'text-gray-800': '#1F2937', 'text-black': '#000000',
          'bg-gradient-to-br from-[#240046] to-[#10002B]': '#240046', 'text-white': '#FFFFFF', 'text-[#E0AAFF]': '#E0AAFF',
          'bg-[#FF4800]': '#FF4800',
          'bg-[#0F172A]': '#0F172A', 'text-[#F1F5F9]': '#F1F5F9', 'text-[#38BDF8]': '#38BDF8',
          // Generic fallbacks
          'white': '#FFFFFF', 'black': '#000000', 'red': '#FF0000'
      };
      
      const extractHex = (str: string) => {
          const match = str.match(/\[#(.*?)\]/);
          if (match) return match[1];
          if (str.includes('white')) return 'FFFFFF';
          if (str.includes('black')) return '000000';
          if (str.includes('slate-900')) return '0F172A';
          return '333333';
      }

      return { 
          bg: hexMap[theme.bgGradient] || extractHex(theme.bgGradient), 
          fg: hexMap[theme.textColor] || extractHex(theme.textColor), 
          accent: hexMap[theme.accentColor] || extractHex(theme.accentColor) 
      };
  };

  const handleExportPPTX = async () => {
    setIsExporting(true);
    try {
      const pres = new PptxGenJS();
      const colors = getThemeColors(selectedTheme);
      
      pres.author = 'Pepe Presentation';
      pres.title = topic;
      
      const titleFont = selectedTheme.layoutType === 'editorial' ? 'Times New Roman' : 
                        selectedTheme.layoutType === 'creative' ? 'Arial Black' : 'Arial';
      const bodyFont = selectedTheme.layoutType === 'editorial' ? 'Arial' : 'Arial';

      slides.forEach((slide, index) => {
        const pptSlide = pres.addSlide();
        pptSlide.background = { color: colors.bg };

        let cleanText = slide.content.replace(/\*\*/g, '').replace(/#/g, '');
        const isFirstSlide = index === 0;

        if (isFirstSlide) {
             const listItems = cleanText.match(/\d+\.\s*[^\n\d]+/g) || cleanText.split('\n').filter(l => l.trim().length > 0);
             cleanText = listItems.slice(0, 3).map(item => item.trim()).join('\n');
             if(!cleanText) cleanText = slide.content; // Fallback
        }

        const len = cleanText.length;
        
        // --- SMART FONT SCALING FOR EXPORT ---
        // Stricter logic for PPTX to avoid overflow
        let titleSize = 28;
        let bodySize = 14;
        
        if (len > 800) { bodySize = 8; titleSize = 20; }
        else if (len > 600) { bodySize = 9; titleSize = 22; }
        else if (len > 400) { bodySize = 10; titleSize = 24; }
        else if (len > 250) { bodySize = 12; }

        // Slide 1 needs bigger text usually
        if(isFirstSlide) {
            bodySize = 20;
        }
        
        // --- PPTX LAYOUT ENGINE ---
        if (selectedTheme.layoutType === 'editorial') {
            // Title
            pptSlide.addText(slide.title, {
                x: 0.5, y: 0.5, w: 4.5, h: 1.5,
                fontSize: titleSize, fontFace: titleFont, color: colors.accent, bold: true,
                align: 'left', valign: 'top'
            });
            // Decorative Line
            pptSlide.addShape(pres.ShapeType.line, {
                x: 0.5, y: 2.0, w: 1.0, h: 0.0,
                line: { color: colors.accent, width: 3 }
            });
            
            // Content
            if (isFirstSlide) {
                // List Format for Slide 1 - Manual positioning per item
                const items = cleanText.split('\n');
                items.forEach((item, idx) => {
                    pptSlide.addText(item, {
                        x: 0.5, y: 2.2 + (idx * 0.8), w: 4.5, h: 0.8,
                        fontSize: 16, fontFace: bodyFont, color: colors.fg,
                        align: 'left', valign: 'top'
                    });
                });
            } else {
                // Paragraph Format
                pptSlide.addText(cleanText, {
                    x: 0.5, y: 2.2, w: 4.5, h: 3.2,
                    fontSize: bodySize, fontFace: bodyFont, color: colors.fg,
                    align: 'justify', valign: 'top', paraSpaceAfter: 6
                });
            }

            // Image
            if (slide.imageUrl) {
                pptSlide.addImage({
                    path: slide.imageUrl,
                    x: 5.5, y: 0.5, w: 4.0, h: 4.625
                });
            }
            // Page Number
            pptSlide.addText(`${index + 1}`, { x: 9.0, y: 0.2, fontSize: 10, color: colors.fg });

        } else if (selectedTheme.layoutType === 'creative') {
            // Background Shape
            pptSlide.addShape(pres.ShapeType.rect, {
                x: 0, y: 0, w: 10, h: 5.625,
                fill: { color: colors.bg }
            });

            if (slide.imageUrl) {
                 pptSlide.addImage({
                    path: slide.imageUrl,
                    x: 0.5, y: 0.8, w: 4.0, h: 4.0,
                    rounding: true 
                });
            }

            // Adjust Title position for Slide 1 to prevent overlap
            pptSlide.addText(slide.title.toUpperCase(), {
                x: 4.8, y: 0.6, w: 5.0, h: isFirstSlide ? 1.0 : 1.2,
                fontSize: isFirstSlide ? 24 : titleSize, fontFace: titleFont, color: colors.accent, bold: true
            });

            if (isFirstSlide) {
                 const items = cleanText.split('\n');
                 items.forEach((item, idx) => {
                    pptSlide.addText(item, {
                        x: 4.8, y: 1.8 + (idx * 0.8), w: 4.8, h: 0.8,
                        fontSize: 16, fontFace: bodyFont, color: colors.fg, align: 'left'
                    });
                 });
            } else {
                pptSlide.addText(cleanText, {
                    x: 4.8, y: 2.0, w: 4.8, h: 3.2,
                    fontSize: bodySize, fontFace: bodyFont, color: colors.fg, align: 'justify'
                });
            }

        } else {
             // STANDARD LAYOUT
             pptSlide.addText(slide.title, {
                x: 0.5, y: 0.3, w: 9.0, h: 0.8,
                fontSize: titleSize, fontFace: titleFont, color: colors.accent, bold: true
            });

            if (slide.imageUrl) {
                if (isFirstSlide) {
                     const items = cleanText.split('\n');
                     items.forEach((item, idx) => {
                        pptSlide.addText(item, {
                             x: 0.5, y: 1.2 + (idx * 0.8), w: 5.0, h: 0.8,
                             fontSize: 18, fontFace: bodyFont, color: colors.fg, align: 'left'
                        });
                     });
                } else {
                    pptSlide.addText(cleanText, {
                        x: 0.5, y: 1.2, w: 5.0, h: 4.0,
                        fontSize: bodySize, fontFace: bodyFont, color: colors.fg, align: 'left', valign: 'top'
                    });
                }
                pptSlide.addImage({
                    path: slide.imageUrl,
                    x: 5.8, y: 1.2, w: 3.8, h: 3.0
                });
            } else {
                if (isFirstSlide) {
                    const items = cleanText.split('\n');
                     items.forEach((item, idx) => {
                        pptSlide.addText(item, {
                             x: 0.5, y: 1.2 + (idx * 0.8), w: 9.0, h: 0.8,
                             fontSize: 20, fontFace: bodyFont, color: colors.fg, align: 'center'
                        });
                     });
                } else {
                     pptSlide.addText(cleanText, {
                        x: 0.5, y: 1.2, w: 9.0, h: 4.0,
                        fontSize: bodySize, fontFace: bodyFont, color: colors.fg, align: 'left'
                    });
                }
            }
        }
      });

      await pres.writeFile({ fileName: `Pepe-${topic.substring(0, 10)}.pptx` });
    } catch (error) {
      console.error(error);
      alert("PPTX saqlashda xatolik.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    await new Promise(resolve => setTimeout(resolve, 100));

    try {
      const doc = new jsPDF('l', 'px', '1920'); 
      const slideElements = document.querySelectorAll('.slide-container > div');
      
      if (slideElements.length === 0) throw new Error("No slides found");

      const pdfWidth = doc.internal.pageSize.getWidth();
      const pdfHeight = doc.internal.pageSize.getHeight();

      for (let i = 0; i < slideElements.length; i++) {
        const el = slideElements[i] as HTMLElement;
        const canvas = await html2canvas(el, {
          scale: 1.5, 
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: null,
          windowWidth: 1920, 
          windowHeight: 1080,
          ignoreElements: (element) => element.classList.contains('no-print')
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.9);
        if (i > 0) doc.addPage();
        doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      }

      doc.save(`Pepe-${topic.substring(0, 10)}.pdf`);
    } catch (error) {
      console.error(error);
      alert("PDF saqlashda xatolik.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f111a] text-white overflow-x-hidden selection:bg-purple-500 selection:text-white font-inter print-container">
      
      {/* Header */}
      <header className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0f111a]/80 backdrop-blur-md no-print">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/20">
              <span className="font-bold text-lg text-white">P</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Pepe Presentation</h1>
          </div>
          {state === AppState.PRESENTATION_VIEW && (
             <div className="flex gap-2">
                <button 
                   onClick={handleExportPPTX} 
                   disabled={isExporting}
                   className="px-4 py-2 bg-orange-600/80 hover:bg-orange-600 rounded-lg text-xs md:text-sm text-white flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                   {isExporting ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />} 
                   PPTX
                </button>
                <button 
                   onClick={handleExportPDF} 
                   disabled={isExporting}
                   className="px-4 py-2 bg-red-600/80 hover:bg-red-600 rounded-lg text-xs md:text-sm text-white flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                   {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} 
                   PDF
                </button>
             </div>
          )}
        </div>
      </header>

      <main className="pt-28 pb-12 px-4 min-h-screen flex flex-col items-center print-container">
        
        {/* 1. Input State */}
        {state === AppState.INPUT && (
          <div className="w-full max-w-2xl mt-12 text-center space-y-10 animate-fade-in">
             <div className="space-y-6">
               <h2 className="text-5xl md:text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 pb-2 leading-tight">
                 G'oyadan Slaydga.
               </h2>
               <p className="text-xl text-gray-400 max-w-lg mx-auto leading-relaxed">
                 Mavzuni yozing, sun'iy intellekt sizga professional, chiroyli ramkali va dizaynli prezentatsiya tayyorlab beradi.
               </p>
             </div>

             <form onSubmit={handleTopicSubmit} className="relative w-full max-w-lg mx-auto group">
               <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
               <input
                 type="text"
                 value={topic}
                 onChange={(e) => setTopic(e.target.value)}
                 placeholder="Mavzuni kiriting..."
                 className="relative w-full px-8 py-5 text-lg bg-gray-900 border border-gray-700 rounded-full focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-white placeholder:text-gray-600 shadow-xl"
                 autoFocus
               />
               <button 
                 type="submit"
                 className="absolute right-2 top-2 bottom-2 px-4 bg-purple-600 hover:bg-purple-500 text-white rounded-full transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                 disabled={!topic.trim()}
               >
                 <Send size={20} />
               </button>
             </form>
          </div>
        )}

        {/* 2. Loading Outline */}
        {state === AppState.LOADING_OUTLINE && (
          <LoadingScreen message="Reja tuzilmoqda..." />
        )}

        {/* 3. Outline View */}
        {state === AppState.OUTLINE_VIEW && outline && (
          <div className="w-full max-w-5xl space-y-8 animate-slide-up">
             <div className="text-center space-y-2">
               <h2 className="text-3xl font-bold">Tuzilish</h2>
               <p className="text-gray-400">Quyidagi reja asosida slaydlar yaratiladi</p>
             </div>

             <div className="grid gap-6 md:grid-cols-3">
                <div className="glass-panel p-6 rounded-2xl border-l-4 border-blue-500 bg-gray-800/30">
                  <div className="flex items-center gap-2 text-blue-400 font-semibold mb-2">
                     <Layout size={20} /> Kirish
                  </div>
                  <p className="text-gray-300 text-sm">{outline.introduction}</p>
                </div>
                
                <div className="glass-panel p-6 rounded-2xl border-l-4 border-purple-500 md:col-span-2 bg-gray-800/30">
                   <div className="flex items-center gap-2 text-purple-400 font-semibold mb-2">
                     <FileText size={20} /> Asosiy Rejalar
                   </div>
                   <ul className="space-y-2">
                     {outline.points.map((point, idx) => (
                       <li key={idx} className="flex gap-3 items-center text-gray-300">
                         <span className="w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-xs font-bold">{idx+1}</span>
                         {point}
                       </li>
                     ))}
                   </ul>
                </div>

                <div className="glass-panel p-6 rounded-2xl border-l-4 border-pink-500 md:col-span-3 bg-gray-800/30">
                  <div className="flex items-center gap-2 text-pink-400 font-semibold mb-2">
                     <CheckCircle size={20} /> Xulosa
                  </div>
                  <p className="text-gray-300">{outline.conclusion}</p>
                </div>
             </div>

             <div className="flex flex-col items-center gap-6 pt-6">
                 <p className="text-sm text-gray-500 uppercase font-bold">Slaydlar soni</p>
                 <div className="grid grid-cols-4 md:grid-cols-7 gap-2 md:gap-4">
                   {[10, 20, 30, 40, 50, 60, 70].map((count) => (
                     <button
                       key={count}
                       onClick={() => handleProceedToThemes(count)}
                       className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl hover:border-purple-500 hover:text-purple-400 transition-all"
                     >
                       <span className="text-xl font-bold block">{count}</span>
                     </button>
                   ))}
                 </div>
             </div>
          </div>
        )}

        {/* 4. Theme Selection */}
        {state === AppState.THEME_SELECTION && (
          <div className="w-full max-w-7xl space-y-10 animate-slide-up">
            <div className="flex items-center justify-between">
              <button onClick={() => setState(AppState.OUTLINE_VIEW)} className="text-gray-400 hover:text-white flex items-center gap-2"><ArrowLeft size={16} /> Ortga</button>
              <h2 className="text-2xl font-bold">Dizaynni Tanlang (30+ Shablon)</h2>
              <div className="w-10"></div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-20">
               {THEMES.map((theme) => (
                 <div 
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`
                      cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-300 relative h-40 group shadow-lg
                      ${selectedTheme.id === theme.id ? 'border-purple-500 ring-2 ring-purple-500/50 scale-105 z-10' : 'border-transparent opacity-90 hover:opacity-100 hover:scale-[1.02]'}
                    `}
                 >
                    <div className={`absolute inset-0 ${theme.bgGradient} p-4 flex flex-col justify-between`}>
                       <div className="flex justify-between items-start">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold w-max ${theme.cardBg} ${theme.textColor} opacity-80 uppercase tracking-wider`}>
                             {theme.layoutType}
                          </span>
                       </div>
                       <div>
                         <h3 className={`text-lg font-bold ${theme.textColor} leading-tight`}>{theme.name}</h3>
                         {selectedTheme.id === theme.id && <CheckCircle className="absolute bottom-4 right-4 text-purple-600 bg-white rounded-full w-6 h-6" />}
                       </div>
                    </div>
                 </div>
               ))}
            </div>

            <div className="fixed bottom-0 left-0 w-full bg-[#0f111a]/90 backdrop-blur-md p-6 border-t border-white/5 flex justify-center z-40">
              <button 
                onClick={handleGenerateSlides}
                className="flex items-center gap-3 px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xl font-bold rounded-full shadow-2xl shadow-purple-900/50 transition-all transform hover:scale-105"
              >
                <Sparkles className="w-6 h-6" />
                Slaydlarni Yaratish ({selectedCount} ta)
              </button>
            </div>
          </div>
        )}

        {/* 5. Loading Slides */}
        {state === AppState.LOADING_SLIDES && (
          <LoadingScreen message={`Generatsiya qilinmoqda (${selectedCount} slayd)...`} />
        )}

        {/* 6. Presentation View */}
        {state === AppState.PRESENTATION_VIEW && slides.length > 0 && (
          <div className="w-full max-w-7xl space-y-12 pb-20 animate-fade-in print-container">
            {/* Slides Rendering */}
            <div className="space-y-24 print-container">
              {slides.map((slide, index) => (
                <div key={slide.id} className="slide-container">
                  <SlideView 
                    slide={slide} 
                    index={index} 
                    total={slides.length}
                    theme={selectedTheme}
                    onImageUpdate={updateSlideImage}
                  />
                </div>
              ))}
            </div>
            
            <div className="flex justify-center no-print pt-10">
                <button onClick={resetApp} className="text-gray-500 hover:text-white underline">Boshiga qaytish</button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default App;
