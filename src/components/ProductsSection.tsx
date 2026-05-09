import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import ProductImageZoom from "@/components/ProductImageZoom";
import { useProducts } from "@/hooks/use-products";
import { highlightIcons } from "@/lib/product-store";
import { useT, translations } from "@/i18n/useT";

const ProductsSection = () => {
  const { t } = useT();
  const tr = translations.products;
  const { visibleProducts } = useProducts();

  return (
    <section id="produits" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-sm font-semibold text-accent uppercase tracking-wider">
            {t(tr.label)}
          </motion.span>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="font-display text-3xl md:text-4xl font-bold text-foreground mt-3">
            {t(tr.title)}
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            {t(tr.subtitle)}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              className="group"
            >
              <ProductImageZoom
                src={product.image}
                alt={product.title}
                title={product.title}
                description={t(product.desc)}
                highlights={product.highlights.map((highlight) => ({
                  ...highlight,
                  icon: highlightIcons[highlight.icon],
                }))}
                className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <span className="absolute top-3 left-3 text-[11px] font-semibold uppercase tracking-wider bg-primary text-primary-foreground px-3 py-1 rounded-full z-10">
                    {t(tr.categories[product.categoryKey])}
                  </span>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-display text-lg font-bold text-foreground mb-1.5">{product.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{t(product.desc)}</p>

                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {product.highlights.map((highlight) => {
                      const Icon = highlightIcons[highlight.icon];

                      return (
                        <div key={`${product.id}-${highlight.label}`} className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted/60 rounded-lg px-2.5 py-1.5">
                          <Icon className="w-3 h-3 text-primary shrink-0" />
                          <span>{highlight.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {product.colors.map((color) => (
                      <span key={`${product.id}-${color}`} className="w-5 h-5 rounded-full border border-border shadow-sm" style={{ backgroundColor: color }} title={color} />
                    ))}
                  </div>

                  <div className="mt-auto">
                    <Button asChild size="sm" className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold text-xs transition-all">
                      <a href="#contact">{t(tr.cta)}</a>
                    </Button>
                  </div>
                </div>
              </ProductImageZoom>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
