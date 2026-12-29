import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    if (!user) {
      setCartCount(0);
      return;
    }

    const { data, error } = await supabase
      .from("cart_items")
      .select("quantity, products(id)")
      .eq("user_id", user.id);

    if (!error && data) {
      const total = data.reduce(
        (sum, item) => (item.products ? sum + (item.quantity || 1) : sum),
        0,
      );
      setCartCount(total);
    }
  }, [user]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
