import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const CartContext = createContext();
const getCartKey = (userId) => `booktales_cart_${userId}`;

export const CartProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState([]);

  /* LOAD CART PER USER */
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setCart([]);
      return;
    }

    const stored = localStorage.getItem(getCartKey(user.id));
    setCart(stored ? JSON.parse(stored) : []);
  }, [isAuthenticated, user?.id]);

  /* SAVE CART PER USER */
  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;
    localStorage.setItem(getCartKey(user.id), JSON.stringify(cart));
  }, [cart, isAuthenticated, user?.id]);

  /* CHECK (UI ONLY) */
  const isInCart = (productId) =>
    cart.some((i) => String(i.productId) === String(productId));

  /* ADD OR INCREASE QTY */
  const addToCart = (productId) => {
    if (!isAuthenticated) {
      toast.error("Please login to add items");
      return;
    }


    setCart((prev) => {
      const index = prev.findIndex(
        (i) => String(i.productId) === String(productId)
      );

      if (index !== -1) {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          qty: updated[index].qty + 1,
        };
        return updated;
      }
      
      return [...prev, { productId, qty: 1 }];
      
    });
  };

  /* DECREMENT QTY */
  const decrementCart = (productId) => {
    setCart((prev) =>
      prev
        .map((i) =>
          String(i.productId) === String(productId)
            ? { ...i, qty: i.qty - 1 }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  /* REMOVE SINGLE ITEM */
  const removeFromCart = (productId) => {
    setCart((prev) =>
      prev.filter(
        (i) => String(i.productId) !== String(productId)
      )
    );
    toast.success("Item removed ");
  };

  /*CLEAR ENTIRE CART */
  const clearCart = () => {
    setCart([]);
    toast.success("Cart cleared 🧹");
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        decrementCart,
        removeFromCart,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
