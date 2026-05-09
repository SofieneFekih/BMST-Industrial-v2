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
  const [products, setProductsState] = useState<Product[]>(() => readProducts());
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
          setProductsState(remoteProducts.length ? remoteProducts : defaultProducts);
          setError(null);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load products");
          setProductsState(readProducts());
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

  const setProducts = useCallback((nextProducts: Product[]) => {
    setProductsState(nextProducts);
    writeProducts(nextProducts);
    saveRemoteProducts(nextProducts).catch((saveError) => {
      setError(saveError instanceof Error ? saveError.message : "Unable to save products");
    });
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

      setProductsState(nextProducts);
      writeProducts(nextProducts);
      await saveRemoteProduct(product, nextProducts.findIndex((item) => item.id === product.id));

      return product;
    },
    [products],
  );

  const removeProduct = useCallback(
    async (productId: string) => {
      const nextProducts = products.filter((product) => product.id !== productId);
      setProductsState(nextProducts);
      writeProducts(nextProducts);
      await deleteRemoteProduct(productId);
    },
    [products],
  );

  const toggleProductVisibility = useCallback(
    async (productId: string) => {
      const nextProducts = products.map((product) =>
        product.id === productId ? { ...product, visible: !product.visible } : product,
      );
      const updatedProduct = nextProducts.find((product) => product.id === productId);

      setProductsState(nextProducts);
      writeProducts(nextProducts);

      if (updatedProduct) {
        await saveRemoteProduct(updatedProduct, nextProducts.findIndex((product) => product.id === productId));
      }
    },
    [products],
  );

  const restoreDefaults = useCallback(async () => {
    resetProducts();
    setProductsState(defaultProducts);
    await saveRemoteProducts(defaultProducts);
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
