import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Download, Eye, EyeOff, FileUp, ImagePlus, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useProducts } from "@/hooks/use-products";
import {
  defaultProducts,
  highlightIcons,
  productCategories,
  type HighlightIcon,
  type Product,
  type ProductCategory,
  type ProductDraft,
} from "@/lib/product-store";
import { isSupabaseConfigured, PRODUCT_IMAGE_BUCKET, supabase } from "@/lib/supabase";

const emptyDraft: ProductDraft = {
  title: "",
  categoryKey: "stockage",
  desc: { fr: "", en: "", ar: "" },
  image: "",
  highlights: [{ icon: "package", label: "" }],
  colors: ["#0B3D91"],
  visible: true,
};

const cloneProduct = (product: ProductDraft): ProductDraft => JSON.parse(JSON.stringify(product));

const OwnerPanel = () => {
  const { products, setProducts, upsertProduct, removeProduct, toggleProductVisibility, restoreDefaults, isLoading, error } = useProducts();
  const [authenticated, setAuthenticated] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(() => cloneProduct(emptyDraft));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedId),
    [products, selectedId],
  );

  const productStats = useMemo(() => {
    const visible = products.filter((product) => product.visible).length;
    return { total: products.length, visible, hidden: products.length - visible };
  }, [products]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setAuthenticated(Boolean(data.session));
      setAuthLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(Boolean(session));
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();

    if (!supabase) {
      toast.error("Supabase n'est pas configure.");
      return;
    }

    setAuthLoading(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    setAuthLoading(false);

    if (loginError) {
      toast.error("Connexion impossible. Verifiez l'email et le mot de passe.");
      return;
    }

    setPassword("");
  };

  const handleLogout = async () => {
    await supabase?.auth.signOut();
  };

  const selectProduct = (product: Product) => {
    setSelectedId(product.id);
    setDraft(cloneProduct(product));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startNewProduct = () => {
    setSelectedId(null);
    setDraft(cloneProduct(emptyDraft));
  };

  const updateDraft = (patch: Partial<ProductDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const updateDescription = (lang: "fr" | "en" | "ar", value: string) => {
    setDraft((current) => ({
      ...current,
      desc: { ...current.desc, [lang]: value },
    }));
  };

  const updateHighlight = (index: number, patch: Partial<Product["highlights"][number]>) => {
    setDraft((current) => ({
      ...current,
      highlights: current.highlights.map((highlight, highlightIndex) =>
        highlightIndex === index ? { ...highlight, ...patch } : highlight,
      ),
    }));
  };

  const removeHighlight = (index: number) => {
    setDraft((current) => ({
      ...current,
      highlights: current.highlights.filter((_, highlightIndex) => highlightIndex !== index),
    }));
  };

  const addHighlight = () => {
    setDraft((current) => ({
      ...current,
      highlights: [...current.highlights, { icon: "package", label: "" }],
    }));
  };

  const updateColor = (index: number, value: string) => {
    setDraft((current) => ({
      ...current,
      colors: current.colors.map((color, colorIndex) => (colorIndex === index ? value : color)),
    }));
  };

  const addColor = () => {
    setDraft((current) => ({ ...current, colors: [...current.colors, "#0B3D91"] }));
  };

  const removeColor = (index: number) => {
    setDraft((current) => ({
      ...current,
      colors: current.colors.filter((_, colorIndex) => colorIndex !== index),
    }));
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (supabase) {
      const extension = file.name.split(".").pop() || "jpg";
      const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from(PRODUCT_IMAGE_BUCKET)
        .upload(filePath, file, { cacheControl: "31536000", upsert: false });

      if (uploadError) {
        toast.error("Upload image impossible. Verifiez le bucket Supabase.");
        return;
      }

      const { data } = supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(filePath);
      updateDraft({ image: data.publicUrl });
      toast.success("Image envoyee dans le stockage.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateDraft({ image: String(reader.result) });
      toast.success("Image ajoutee au produit.");
    };
    reader.readAsDataURL(file);
  };

  const saveProduct = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);

    const cleanDraft: ProductDraft = {
      ...draft,
      title: draft.title.trim(),
      image: draft.image.trim(),
      desc: {
        fr: draft.desc.fr.trim(),
        en: draft.desc.en.trim() || draft.desc.fr.trim(),
        ar: draft.desc.ar.trim() || draft.desc.fr.trim(),
      },
      highlights: draft.highlights.filter((highlight) => highlight.label.trim()),
      colors: draft.colors.filter(Boolean),
    };

    if (!cleanDraft.title || !cleanDraft.desc.fr || !cleanDraft.image) {
      toast.error("Ajoutez au minimum un nom, une description FR et une image.");
      setSaving(false);
      return;
    }

    try {
      const saved = await upsertProduct(cleanDraft);
      setSelectedId(saved.id);
      setDraft(cloneProduct(saved));
      toast.success(selectedProduct ? "Produit mis a jour." : "Produit ajoute.");
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Sauvegarde impossible.");
    } finally {
      setSaving(false);
    }
  };

  const exportProducts = () => {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bmst-products.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importProducts = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Product[];
        if (!Array.isArray(parsed)) {
          throw new Error("Invalid file");
        }

        setProducts(parsed);
        startNewProduct();
        toast.success("Catalogue importe.");
      } catch {
        toast.error("Fichier catalogue invalide.");
      }
    };
    reader.readAsText(file);
  };

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
        <div className="w-full max-w-lg bg-card border border-border rounded-lg p-6 shadow-sm space-y-5">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="w-4 h-4" />
            Retour au site
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Configuration requise</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Pour un panneau production, configurez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Le fichier SQL dans `supabase/schema.sql` cree la table, les politiques de securite et le bucket images.
          </p>
        </div>
      </main>
    );
  }

  if (authLoading) {
    return <main className="min-h-screen bg-muted/30" />;
  }

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-card border border-border rounded-lg p-6 shadow-sm space-y-5">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6">
              <ArrowLeft className="w-4 h-4" />
              Retour au site
            </Link>
            <h1 className="font-display text-2xl font-bold text-foreground">Panneau proprietaire</h1>
            <p className="text-sm text-muted-foreground mt-2">Connectez-vous avec le compte proprietaire Supabase.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input id="password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </div>
          <Button className="w-full bg-primary hover:bg-primary/90" type="submit" disabled={authLoading}>
            Se connecter
          </Button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/30">
      <header className="bg-card border-b border-border sticky top-0 z-30">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="sm">
              <Link to="/">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Site
              </Link>
            </Button>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">Catalogue produits</h1>
              <p className="text-xs text-muted-foreground">{productStats.visible} visibles / {productStats.total} produits</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Deconnexion
            </Button>
            <Button variant="outline" size="sm" onClick={exportProducts}>
              <Download className="w-4 h-4 mr-2" />
              Exporter
            </Button>
            <Button variant="outline" size="sm" asChild>
              <label className="cursor-pointer">
                <FileUp className="w-4 h-4 mr-2" />
                Importer
                <input className="sr-only" type="file" accept="application/json" onChange={importProducts} />
              </label>
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6">
        <section className="bg-card border border-border rounded-lg p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">{selectedProduct ? "Modifier un produit" : "Ajouter un produit"}</h2>
              <p className="text-sm text-muted-foreground">Les modifications s'affichent directement sur le site dans ce navigateur.</p>
            </div>
            <Button variant="outline" onClick={startNewProduct}>
              <Plus className="w-4 h-4 mr-2" />
              Nouveau
            </Button>
          </div>

          <form onSubmit={saveProduct} className="space-y-6">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Nom du produit</Label>
                <Input id="title" value={draft.title} onChange={(event) => updateDraft({ title: event.target.value })} placeholder="Ex: Caisse plastique 30L" />
              </div>
              <div className="space-y-2">
                <Label>Categorie</Label>
                <Select value={draft.categoryKey} onValueChange={(value: ProductCategory) => updateDraft({ categoryKey: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {productCategories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-4">
              <div className="space-y-3">
                <div className="aspect-[4/3] rounded-lg border border-border bg-muted overflow-hidden">
                  {draft.image ? (
                    <img src={draft.image} alt={draft.title || "Produit"} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-muted-foreground">Image produit</div>
                  )}
                </div>
                <Button variant="outline" asChild className="w-full">
                  <label className="cursor-pointer">
                    <ImagePlus className="w-4 h-4 mr-2" />
                    Charger image
                    <input className="sr-only" type="file" accept="image/*" onChange={handleImageUpload} />
                  </label>
                </Button>
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">URL de l'image</Label>
                <Input id="image" value={draft.image} onChange={(event) => updateDraft({ image: event.target.value })} placeholder="https://... ou image chargee" />
                <p className="text-xs text-muted-foreground">Pour un deploiement durable, utilisez une URL publique ou exportez le catalogue apres upload.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="desc-fr">Description FR</Label>
                <Textarea id="desc-fr" value={draft.desc.fr} onChange={(event) => updateDescription("fr", event.target.value)} rows={5} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc-en">Description EN</Label>
                <Textarea id="desc-en" value={draft.desc.en} onChange={(event) => updateDescription("en", event.target.value)} rows={5} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc-ar">Description AR</Label>
                <Textarea id="desc-ar" value={draft.desc.ar} onChange={(event) => updateDescription("ar", event.target.value)} rows={5} dir="rtl" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Caracteristiques</Label>
                <Button type="button" variant="outline" size="sm" onClick={addHighlight}>
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter
                </Button>
              </div>
              <div className="space-y-2">
                {draft.highlights.map((highlight, index) => (
                  <div key={index} className="grid grid-cols-[150px_minmax(0,1fr)_40px] gap-2">
                    <Select value={highlight.icon} onValueChange={(value: HighlightIcon) => updateHighlight(index, { icon: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.keys(highlightIcons).map((icon) => (
                          <SelectItem key={icon} value={icon}>{icon}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input value={highlight.label} onChange={(event) => updateHighlight(index, { label: event.target.value })} placeholder="Ex: 690 L" />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeHighlight(index)} aria-label="Supprimer">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Couleurs disponibles</Label>
                <Button type="button" variant="outline" size="sm" onClick={addColor}>
                  <Plus className="w-4 h-4 mr-2" />
                  Couleur
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {draft.colors.map((color, index) => (
                  <div key={index} className="flex items-center gap-2 border border-border rounded-md p-2">
                    <input type="color" value={color} onChange={(event) => updateColor(index, event.target.value)} className="w-8 h-8 bg-transparent border-0 p-0" />
                    <Input value={color} onChange={(event) => updateColor(index, event.target.value)} className="w-28" />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeColor(index)} aria-label="Supprimer">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="flex items-center gap-3 text-sm font-medium">
                <Switch checked={draft.visible} onCheckedChange={(visible) => updateDraft({ visible })} />
                Visible sur le site
              </label>
              <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold">Produits</h2>
              <span className="text-xs text-muted-foreground">{productStats.hidden} masques</span>
            </div>
            <div className="space-y-2 max-h-[620px] overflow-auto pr-1">
              {isLoading && <p className="text-sm text-muted-foreground">Chargement du catalogue...</p>}
              {products.map((product) => (
                <div key={product.id} className={`border rounded-lg p-3 transition-colors ${selectedId === product.id ? "border-primary bg-primary/5" : "border-border"}`}>
                  <button type="button" className="w-full text-left" onClick={() => selectProduct(product)}>
                    <div className="flex gap-3">
                      <img src={product.image} alt={product.title} className="w-16 h-14 object-cover rounded-md bg-muted" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{product.title}</p>
                        <p className="text-xs text-muted-foreground">{product.categoryKey}</p>
                        <p className="text-xs text-muted-foreground mt-1">{product.visible ? "Visible" : "Masque"}</p>
                      </div>
                    </div>
                  </button>
                  <div className="flex items-center gap-1 mt-3">
                    <Button type="button" variant="outline" size="sm" className="flex-1" onClick={() => {
                      toggleProductVisibility(product.id).catch((toggleError) => {
                        toast.error(toggleError instanceof Error ? toggleError.message : "Modification impossible.");
                      });
                    }}>
                      {product.visible ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                      {product.visible ? "Masquer" : "Afficher"}
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => {
                      removeProduct(product.id).catch((deleteError) => {
                        toast.error(deleteError instanceof Error ? deleteError.message : "Suppression impossible.");
                      });
                    }} aria-label="Supprimer">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <h2 className="font-display text-lg font-bold">Sauvegarde</h2>
            <p className="text-sm text-muted-foreground">Ce panneau fonctionne cote navigateur. Exportez le catalogue pour le conserver ou le transferer.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              <Button variant="outline" onClick={exportProducts}>
                <Download className="w-4 h-4 mr-2" />
                Exporter JSON
              </Button>
              <Button variant="outline" asChild>
                <label className="cursor-pointer">
                  <FileUp className="w-4 h-4 mr-2" />
                  Importer JSON
                  <input className="sr-only" type="file" accept="application/json" onChange={importProducts} />
                </label>
              </Button>
              <Button variant="outline" onClick={() => {
                setProducts(defaultProducts);
                startNewProduct();
                toast.success("Catalogue initial recharge.");
              }}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Recharger initial
              </Button>
              <Button variant="destructive" onClick={() => {
                restoreDefaults()
                  .then(() => {
                    startNewProduct();
                    toast.success("Catalogue restaure.");
                  })
                  .catch((restoreError) => {
                    toast.error(restoreError instanceof Error ? restoreError.message : "Restauration impossible.");
                  });
              }}>
                <Trash2 className="w-4 h-4 mr-2" />
                Restaurer defaults
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default OwnerPanel;
