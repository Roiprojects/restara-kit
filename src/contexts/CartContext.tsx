import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  size: string;
  unit_price?: number | null;
  original_unit_price?: number | null;
  product?: {
    name: string;
    price: number;
    original_price?: number | null;
    image: string;
    slug: string;
  };
}

interface CartContextType {
  cart: CartItem[];
  loading: boolean;
  addToCart: (
    productId: string,
    size: string,
    quantity?: number,
    unitPrice?: number | null,
    originalUnitPrice?: number | null,
  ) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // 1. Restore session first
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
        loadCart(session.user.id);
      }
      setLoading(false);
    });

    // 2. Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        loadCart(session.user.id);
      } else {
        setUserId(null);
        setCart([]);
        setLoading(false);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const loadCart = async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from("cart")
        .select(`
          id,
          product_id,
          quantity,
          size,
          unit_price,
          original_unit_price,
          products (
            name,
            price,
            original_price,
            images,
            slug
          )
        `)
        .eq("user_id", uid);

      if (error) throw error;

      const formattedCart = data?.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        quantity: item.quantity,
        size: item.size,
        unit_price: item.unit_price,
        original_unit_price: item.original_unit_price,
        product: item.products ? {
          name: item.products.name,
          // Prefer the variant price captured at add-time so the cart
          // reflects the exact size/thickness the user selected.
          price: item.unit_price != null ? Number(item.unit_price) : Number(item.products.price),
          original_price:
            item.original_unit_price != null
              ? Number(item.original_unit_price)
              : item.products.original_price ?? null,
          image: item.products.images?.[0] || "",
          slug: item.products.slug,
        } : undefined,
      })) || [];

      setCart(formattedCart);
    } catch (error: any) {
      toast({
        title: "Error loading cart",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const addToCart = async (
    productId: string,
    size: string,
    quantity: number = 1,
    unitPrice: number | null = null,
    originalUnitPrice: number | null = null,
  ) => {
    // Always verify session directly from Supabase to avoid stale state
    let currentUserId = userId;
    if (!currentUserId) {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        currentUserId = session.user.id;
        setUserId(currentUserId);
      } else {
        toast({
          title: "Please login",
          description: "You need to be logged in to add items to cart",
          variant: "destructive",
        });
        return;
      }
    }

    try {
      const { data: existingItems } = await supabase
        .from("cart")
        .select("id, quantity")
        .eq("user_id", currentUserId)
        .eq("product_id", productId)
        .eq("size", size)
        .maybeSingle();

      if (existingItems) {
        const { error } = await supabase
          .from("cart")
          .update({
            quantity: existingItems.quantity + quantity,
            ...(unitPrice != null ? { unit_price: unitPrice } : {}),
            ...(originalUnitPrice != null ? { original_unit_price: originalUnitPrice } : {}),
          })
          .eq("id", existingItems.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("cart").insert({
          user_id: currentUserId,
          product_id: productId,
          quantity,
          size,
          unit_price: unitPrice,
          original_unit_price: originalUnitPrice,
        });

        if (error) throw error;
      }

      await loadCart(currentUserId);

      toast({
        title: "Added to cart",
        description: "Item successfully added to your cart",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase.from("cart").delete().eq("id", itemId);

      if (error) throw error;
      await loadCart(userId);

      toast({
        title: "Removed from cart",
        description: "Item removed from your cart",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!userId) return;

    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    try {
      const { error } = await supabase
        .from("cart")
        .update({ quantity })
        .eq("id", itemId);

      if (error) throw error;
      await loadCart(userId);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const clearCart = async () => {
    if (!userId) return;

    try {
      const { error } = await supabase.from("cart").delete().eq("user_id", userId);

      if (error) throw error;
      setCart([]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      return total + (item.product?.price || 0) * item.quantity;
    }, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};