import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useProducts } from "@/hooks/use-products";
import { useT, translations } from "@/i18n/useT";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const ContactSection = () => {
  const { toast } = useToast();
  const { t } = useT();
  const tr = translations.contact;
  const { visibleProducts } = useProducts();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ 
    name: "", 
    company: "",
    phone: "", 
    email: "", 
    product: "",
    message: "",
    website: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Quietly accept the submission from automated form fillers without storing it.
    if (form.website) {
      setForm({ name: "", company: "", phone: "", email: "", product: "", message: "", website: "" });
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      toast({ title: "Configuration requise", description: "Le formulaire est indisponible. Contactez-nous par téléphone ou email.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    let requestError: Error | null = null;
    try {
      const { error } = await supabase.from("quote_requests").insert({
        name: form.name.trim(),
        company: form.company.trim() || null,
        phone: form.phone.trim(),
        email: form.email.trim(),
        product: form.product || null,
        message: form.message.trim(),
      });
      requestError = error;
    } catch (error) {
      requestError = error instanceof Error ? error : new Error("Request failed");
    } finally {
      setSubmitting(false);
    }
    if (requestError) {
      toast({ title: "Envoi impossible", description: "Votre demande n'a pas pu être enregistrée. Réessayez ou contactez-nous directement.", variant: "destructive" });
      return;
    }
    toast({ title: t(tr.form.success), description: t(tr.form.successDesc) });
    setForm({ name: "", company: "", phone: "", email: "", product: "", message: "", website: "" });
  };

  return (
    <section id="contact" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-sm font-semibold text-accent uppercase tracking-wider">
            {t(tr.label)}
          </motion.span>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="font-display text-3xl md:text-4xl font-bold text-foreground mt-3">
            {t(tr.title)}
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="space-y-6">
            <div className="flex items-start gap-4">
              <MapPin className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">{t(tr.address)}</p>
                <p className="text-muted-foreground text-sm">Bir Amich, Cité El Fadhline, Teboulba, Tunisie 5080</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">{t(tr.phone)}</p>
                <p className="text-muted-foreground text-sm">+216 46 990 990</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">{t(tr.email)}</p>
                <p className="text-muted-foreground text-sm">commercial@bmst.tn</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Globe className="w-5 h-5 text-primary mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-foreground">{t(tr.website)}</p>
                <p className="text-muted-foreground text-sm">www.bmst.tn</p>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-border mt-6">
              <iframe
                title="BMST Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d25832.74!2d10.95!3d35.64!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x130275c7e3b9a1bf%3A0x3b!2sTeboulba!5e0!3m2!1sfr!2stn!4v1700000000000"
                className="w-full h-56"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>

          <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-card rounded-xl border border-border p-6 md:p-8 space-y-5">
            <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <Input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.name)}</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t(tr.form.namePlaceholder)} maxLength={160} autoComplete="name" required />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.company)}</label>
                <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder={t(tr.form.companyPlaceholder)} maxLength={200} autoComplete="organization" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.phone)}</label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+216 XX XXX XXX" type="tel" maxLength={40} autoComplete="tel" required />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.email)}</label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="votre@email.com" type="email" maxLength={254} autoComplete="email" required />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.product)}</label>
              <Select value={form.product} onValueChange={(val) => setForm({ ...form, product: val })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t(tr.form.productPlaceholder)} />
                </SelectTrigger>
                <SelectContent>
                  {visibleProducts.map((product) => (
                    <SelectItem key={product.id} value={product.title}>
                      {product.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">{t(tr.form.message)}</label>
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t(tr.form.messagePlaceholder)} rows={4} maxLength={5000} required />
            </div>

            <Button type="submit" disabled={submitting} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-semibold h-11">
              {submitting ? "Envoi..." : t(tr.form.submit)}
            </Button>
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
