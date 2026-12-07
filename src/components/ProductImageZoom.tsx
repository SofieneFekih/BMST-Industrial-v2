import { useState, useEffect, type ComponentType, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

/**
 * ProductImageZoom
 * ─────────────────
 * Simplified version: Click-to-Zoom only.
 * Opens a full-screen side-by-side view (Lightbox) with Image + Meta details.
 */

/* ────────── types ────────── */
interface Spec {
  icon: ComponentType<{ className?: string }>;
  label: string;
}

interface Props {
  src: string;
  alt: string;
  title: string;
  description: string;
  highlights: Spec[];
  children: ReactNode;
  className?: string;
}

const ProductImageZoom = ({ src, alt, title, description, highlights, children, className = "" }: Props) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    // Avoid opening lightbox if clicking a button inside the card
    const target = e.target as HTMLElement;
    if (target.closest("a") || target.closest("button")) return;
    setLightboxOpen(true);
  };

  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [lightboxOpen]);

  return (
    <>
      {/* ─── Main Card (Only Hover Shadow/Scale, no internal zoom) ─── */}
      <div
        className={`product-card-root relative flex h-full w-full flex-col cursor-pointer transition-all duration-300 ${className}`}
        onClick={handleTap}
      >
        <div className="flex min-h-0 w-full flex-1 flex-col">
          {children}
        </div>
      </div>

      {/* ─── FULL LIGHTBOX (On Click) ─── */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="product-lightbox" 
            onClick={() => setLightboxOpen(false)}
          >
            <button className="product-lightbox-close" onClick={() => setLightboxOpen(false)}>
               <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="product-lightbox-content" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-12 h-full overflow-y-auto scrollbar-hide">
                {/* Image Section */}
                <div className="lg:col-span-7 flex items-center justify-center bg-muted rounded-2xl overflow-hidden min-h-[250px] lg:min-h-0">
                  <img src={src} alt={alt} className="max-w-full max-h-[40vh] lg:max-h-[85vh] object-contain p-4 transition-transform duration-500 hover:scale-105" />
                </div>

                {/* Info Section */}
                <div className="lg:col-span-5 flex flex-col justify-center py-2 lg:py-0">
                  <h2 className="font-display text-2xl lg:text-4xl font-bold text-foreground mb-3 lg:mb-4">
                    {title}
                  </h2>
                  <p className="text-base lg:text-lg text-muted-foreground mb-6 lg:mb-8 leading-relaxed">
                    {description}
                  </p>

                  <div className="space-y-3 lg:space-y-4 mb-6 lg:mb-8">
                    <h3 className="text-[10px] lg:text-sm font-bold uppercase tracking-widest text-primary">
                      Caractéristiques Techniques
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
                      {highlights.map((h, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2.5 lg:p-3 bg-muted/60 rounded-xl border border-border/50">
                          <h.icon className="w-4 h-4 lg:w-5 lg:h-5 text-primary shrink-0" />
                          <span className="text-xs lg:text-sm font-medium">{h.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-4 lg:pt-0">
                    <Button asChild size="lg" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold h-12 lg:h-14 rounded-xl shadow-lg">
                      <a href="#contact" onClick={() => setLightboxOpen(false)}>Demander un devis</a>
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductImageZoom;
