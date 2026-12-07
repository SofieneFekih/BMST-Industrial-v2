import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createProductId,
  defaultProducts,
  deleteRemoteProduct,
  fetchRemoteProducts,
  PRODUCT_CHANGE_EVENT,
  readProducts,
  resetProducts,
  saveRemoteProduct,
  saveRemoteProducts,
  writeProducts,
  type Product,
  type ProductDraft,
} from "@/lib/product-store";
import { isSupabaseConfigured } from "@/lib/supabase";

export const useProducts = () => {
  const [products, setProductsState] = useState<Product[]>(() => isSupabaseConfigured ? [] : readProducts());
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isSupabaseConfigured) return;
    const refresh = () => setProductsState(readProducts());

    window.addEventListener("storage", refresh);
    window.addEventListener(PRODUCT_CHANGE_EVENT, refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(PRODUCT_CHANGE_EVENT, refresh);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      if (!isSupabaseConfigured) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const remoteProducts = await fetchRemoteProducts();
        if (mounted) {
          setProductsState(remoteProducts);
          setError(null);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load products");
          setProductsState([]);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  const setProducts = useCallback(async (nextProducts: Product[]) => {
    let savedProducts = nextProducts;
    if (isSupabaseConfigured) {
      savedProducts = await saveRemoteProducts(nextProducts);
    } else {
      writeProducts(nextProducts);
    }
    setProductsState(savedProducts);
  }, []);

  const upsertProduct = useCallback(
    async (draft: ProductDraft) => {
      const product: Product = {
        ...draft,
        id: draft.id || createProductId(),
        visible: draft.visible !== false,
      };

      const nextProducts = products.some((item) => item.id === product.id)
        ? products.map((item) => (item.id === product.id ? product : item))
        : [product, ...products];

      await saveRemoteProduct(product, nextProducts.findIndex((item) => item.id === product.id));
      if (!isSupabaseConfigured) writeProducts(nextProducts);
      setProductsState(nextProducts);

      return product;
    },
    [products],
  );

  const removeProduct = useCallback(
    async (productId: string) => {
      const nextProducts = products.filter((product) => product.id !== productId);
      await deleteRemoteProduct(productId);
      if (!isSupabaseConfigured) writeProducts(nextProducts);
      setProductsState(nextProducts);
    },
    [products],
  );

  const toggleProductVisibility = useCallback(
    async (productId: string) => {
      const nextProducts = products.map((product) =>
        product.id === productId ? { ...product, visible: !product.visible } : product,
      );
      const updatedProduct = nextProducts.find((product) => product.id === productId);

      if (updatedProduct) {
        await saveRemoteProduct(updatedProduct, nextProducts.findIndex((product) => product.id === productId));
      }
      if (!isSupabaseConfigured) writeProducts(nextProducts);
      setProductsState(nextProducts);
    },
    [products],
  );

  const restoreDefaults = useCallback(async () => {
    let restoredProducts = defaultProducts;
    if (isSupabaseConfigured) {
      restoredProducts = await saveRemoteProducts(defaultProducts.map((product) => ({ ...product, id: createProductId() })));
    } else {
      resetProducts();
    }
    setProductsState(restoredProducts);
  }, []);

  const visibleProducts = useMemo(() => products.filter((product) => product.visible), [products]);

  return {
    products,
    visibleProducts,
    isLoading,
    error,
    setProducts,
    upsertProduct,
    removeProduct,
    toggleProductVisibility,
    restoreDefaults,
  };
};
