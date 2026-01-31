
import React, { useState, useEffect } from 'react';
import { SlideContent, PresentationTheme } from '../types';
import { RefreshCw, Sparkles } from 'lucide-react';
import { generateSlideImage } from '../services/geminiService';

interface SlideViewProps {
  slide: SlideContent;
  index: number;
  total: number;
  theme: PresentationTheme;
  onImageUpdate: (id: number, url: string) => void;
}

const SlideView: React.FC<SlideViewProps> = ({ slide, index, total, theme, onImageUpdate }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(slide.imageUrl || null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  useEffect(() => {
    if (!imageUrl && !isGeneratingImage) {
      handleGenerateImage();
    } else if (imageUrl && !slide.imageUrl) {
        onImageUpdate(slide.id, imageUrl);
    }
  }, []); 

  const handleGenerateImage = async () => {
    setIsGeneratingImage(true);
    try {
      const url = await generateSlideImage(slide.visualRecommendation);
      setImageUrl(url);
      onImageUpdate(slide.id, url);
    } catch (error) {
      console.error("Auto gen failed", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // --- SMART TYPOGRAPHY ENGINE ---
  // Calculates the best font size based on text length and layout type
  const getResponsiveTextSize = (text: string, layoutType: string) => {
      const len = text.length;
      
      if (layoutType === 'creative') {
          // Creative usually has less space due to big titles
          if (len > 800) return 'text-[0.65rem] leading-tight';
          if (len > 600) return 'text-xs leading-snug';
          if (len > 400) return 'text-sm leading-snug';
          return 'text-base leading-relaxed';
      } else if (layoutType === 'editorial') {
          // Editorial has narrow columns
          if (len > 700) return 'text-[0.7rem] leading-tight';
          if (len > 500) return 'text-xs leading-relaxed';
          if (len > 300) return 'text-sm leading-loose';
          return 'text-base leading-loose';
      } else {
          // Standard has more room
          if (len > 900) return 'text-xs leading-tight';
          if (len > 600) return 'text-sm leading-relaxed';
          if (len > 300) return 'text-base leading-relaxed';
          return 'text-lg leading-loose';
      }
  };

  // --- IMAGE STYLING LOGIC ---
  const getImageClasses = () => {
    const base = "w-full h-full object-cover transition-transform duration-1000 hover:scale-105";
    switch(theme.imageStyle) {
        case 'rounded': return `${base} rounded-2xl`;
        case 'circle': return `${base} rounded-full aspect-square`;
        case 'shadow-heavy': return `${base} shadow-[10px_10px_0px_0px_rgba(0,0,0,0.2)]`;
        case 'polaroid': return `${base} p-2 bg-white shadow-lg rotate-1`;
        default: return base;
    }
  };

  const renderImageSection = (aspectRatioClass = "h-full") => (
    <div className={`relative overflow-hidden ${aspectRatioClass} bg-black/5 group/image ${theme.imageStyle === 'circle' ? 'rounded-full aspect-square mx-auto' : 'rounded-lg'} w-full h-full`}>
      {imageUrl ? (
        <>
          <img 
            src={imageUrl} 
            alt={slide.title} 
            className={getImageClasses()}
            crossOrigin="anonymous"
          />
          <button 
            onClick={handleGenerateImage}
            className="absolute bottom-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-sm opacity-0 group-hover/image:opacity-100 transition-opacity no-print z-10"
            title="Tasvirni yangilash"
          >
            <RefreshCw size={16} className={isGeneratingImage ? "animate-spin" : ""} />
          </button>
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center space-y-4 p-6 text-center animate-pulse">
          <Sparkles className={`w-8 h-8 opacity-60`} />
          <p className="text-xs opacity-50 font-medium">Tasvir yuklanmoqda...</p>
        </div>
      )}
    </div>
  );

  // --- FRAME RENDERING LOGIC ---
  const renderFrame = () => {
      switch(theme.frameStyle) {
          case 'border-double':
              return <div className="absolute inset-4 border-4 border-double border-current opacity-30 pointer-events-none z-20"></div>;
          case 'border-simple':
              return <div className="absolute inset-6 border border-current opacity-20 pointer-events-none z-20"></div>;
          case 'corner-accents':
              return (
                  <>
                    <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-current opacity-50 z-20"></div>
                    <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-current opacity-50 z-20"></div>
                  </>
              );
          case 'neon':
              return <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(255,255,255,0.2)] border-2 border-white/10 pointer-events-none z-20"></div>;
          case 'vintage':
              return (
                <div className="absolute inset-2 border-2 border-[#D4AF37] opacity-60 pointer-events-none z-20 rounded-sm">
                    <div className="absolute inset-1 border border-[#D4AF37] opacity-40 rounded-sm"></div>
                </div>
              );
          default: return null;
      }
  };

  // --- CONTENT RENDERING HELPER ---
  const renderContent = () => {
      // SPECIAL RENDERER FOR SLIDE 1 (OUTLINE)
      if (index === 0) {
          // Regex to capture "1. text", "2. text", "3. text"
          const listItems = slide.content.match(/\d+\.\s*[^\n\d]+/g) || slide.content.split('\n').filter(l => l.trim().length > 0);
          
          const cleanItems = listItems.slice(0, 3).map(item => item.replace(/^\d+\.\s*/, '').trim());

          return (
              <div className="flex flex-col justify-center h-full w-full">
                  <h3 className="text-sm md:text-base font-bold opacity-60 uppercase tracking-[0.2em] border-b border-current inline-block pb-2 mb-4 w-max">
                      REJA
                  </h3>
                  <div className="space-y-4">
                      {cleanItems.map((item, i) => (
                          <div key={i} className="flex gap-4 items-start group">
                              <span className={`
                                  flex-shrink-0 w-8 h-8 rounded-full border border-current 
                                  flex items-center justify-center text-sm font-bold 
                                  group-hover:bg-current group-hover:text-white transition-colors duration-300
                              `}>
                                  {i + 1}
                              </span>
                              <p className="text-lg md:text-xl font-semibold leading-tight pt-1">{item}</p>
                          </div>
                      ))}
                  </div>
              </div>
          );
      }

      // STANDARD TEXT RENDERER with Dynamic Sizing
      const fontSizeClass = getResponsiveTextSize(slide.content, theme.layoutType);
      
      return (
          <div className={`
             prose max-w-none ${fontSizeClass} ${theme.textColor} opacity-90 font-light text-justify 
             h-full overflow-hidden
             line-clamp-[12] md:line-clamp-[14] lg:line-clamp-[16]
          `}>
             {slide.content}
          </div>
      );
  };

  // --- LAYOUT 1: MODERN EDITORIAL (Structured, Strict Grid) ---
  if (theme.layoutType === 'editorial') {
    return (
      <div 
        id={`slide-${slide.id}`}
        className={`w-full aspect-[16/9] overflow-hidden relative shadow-2xl transition-all duration-300 ${theme.bgGradient} ${theme.textColor} print:shadow-none print:border-0 print:h-screen flex`}
        style={{ fontFamily: 'Playfair Display, serif' }}
      >
         {renderFrame()}
         <div className="absolute top-8 right-8 text-xs tracking-widest uppercase opacity-60 border-b border-current pb-1 z-20">
            {index + 1} / {total}
         </div>

         {/* Editorial Grid: Strict 50/50 split */}
         <div className="flex w-full h-full p-8 md:p-12 gap-8 items-center z-10 box-border">
            {/* Left Content Column */}
            <div className="w-1/2 flex flex-col h-full relative z-10 overflow-hidden">
               <div className="flex-shrink-0 mb-6 border-l-4 border-current pl-4 md:pl-6 py-1">
                 <h2 className={`text-3xl md:text-4xl lg:text-5xl font-bold leading-[1.1] ${theme.accentColor} break-words line-clamp-3`}>
                   {slide.title}
                 </h2>
               </div>
               
               {/* STRICT CONTENT BOX */}
               <div className="flex-grow overflow-hidden relative max-h-[60%]">
                   {renderContent()}
               </div>
            </div>

            {/* Right Image Column */}
            <div className={`w-1/2 h-full relative ${theme.imageStyle === 'polaroid' ? 'p-4' : ''} flex items-center justify-center`}>
               <div className="w-full h-full max-h-[85%]">
                   {renderImageSection("h-full")}
               </div>
            </div>
         </div>
      </div>
    );
  }

  // --- LAYOUT 2: CREATIVE BOLD (Dynamic, Overlay Safe) ---
  if (theme.layoutType === 'creative') {
    return (
      <div 
        id={`slide-${slide.id}`}
        className={`w-full aspect-[16/9] overflow-hidden relative shadow-2xl transition-all duration-300 ${theme.bgGradient} ${theme.textColor} print:shadow-none print:h-screen`}
        style={{ fontFamily: 'Montserrat, sans-serif' }}
      >
         {renderFrame()}
         
         {/* Background Decoration */}
         <div className="absolute top-0 right-0 w-3/5 h-full bg-white/5 skew-x-12 translate-x-20 z-0"></div>
         
         <div className="relative z-10 w-full h-full flex flex-col px-8 py-8 md:px-12 md:py-10 box-border">
            <div className="flex justify-between items-center mb-2 border-b border-white/20 pb-2 flex-shrink-0">
               <span className="font-bold text-xs tracking-widest opacity-70 uppercase">SLIDE {index + 1}</span>
            </div>

            <div className="flex gap-8 h-full items-center overflow-hidden">
               {/* Left Image */}
               <div className="w-5/12 h-[85%] relative shadow-2xl flex-shrink-0">
                  {renderImageSection("h-full")}
                  {/* Decorative Box */}
                  <div className={`absolute -bottom-3 -right-3 w-full h-full border-2 border-current opacity-30 -z-10 rounded-xl`}></div>
               </div>

               {/* Right Content */}
               <div className="w-7/12 flex flex-col justify-center pl-4 relative h-full overflow-hidden">
                  <h2 className={`
                      font-black uppercase mb-4 leading-[0.95] tracking-tight ${theme.accentColor} break-words line-clamp-2
                      ${index === 0 ? 'text-4xl md:text-5xl' : 'text-5xl md:text-6xl'}
                      flex-shrink-0
                  `}>
                    {slide.title}
                  </h2>
                  
                  {/* STRICT CONTENT BOX */}
                  <div className="relative flex-grow overflow-hidden max-h-[60%]">
                     {renderContent()}
                  </div>
               </div>
            </div>
         </div>
      </div>
    );
  }

  // --- LAYOUT 3: STANDARD / MODERN (Safe, Balanced) ---
  return (
    <div 
      id={`slide-${slide.id}`}
      className={`w-full aspect-[16/9] overflow-hidden relative shadow-2xl transition-all duration-300 ${theme.bgGradient} ${theme.textColor} print:shadow-none print:border-0 print:h-screen`}
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      {renderFrame()}
      
      <div className="absolute top-6 right-6 text-sm font-mono opacity-60 z-20 px-3 py-1 rounded bg-black/10 backdrop-blur-sm print:bg-transparent">
        {index + 1} // {total}
      </div>

      <div className="flex w-full h-full p-8 md:p-10 gap-8 items-start z-10 relative box-border">
        {/* Left Content */}
        <div className="w-7/12 flex flex-col h-full justify-center overflow-hidden">
            <div className="flex-shrink-0">
                <h2 className={`text-3xl md:text-4xl font-extrabold mb-4 leading-tight ${theme.accentColor} break-words line-clamp-3`}>
                    {slide.title}
                </h2>
                <div className="h-1 w-16 bg-current opacity-30 mb-6"></div>
            </div>
            
            {/* STRICT CONTENT BOX */}
            <div className="flex-grow overflow-hidden relative max-h-[70%]">
                {renderContent()}
            </div>
        </div>
        
        {/* Right Image */}
        <div className="w-5/12 h-full py-8 flex items-center justify-center">
            <div className="w-full h-full max-h-[90%] relative">
                {renderImageSection("h-full")}
            </div>
        </div>
      </div>
    </div>
  );
};

export default SlideView;
