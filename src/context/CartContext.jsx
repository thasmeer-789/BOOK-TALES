import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext"; // ✅ ADD

const CartContext = createContext();
const CART_KEY = "booktales_cart";

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth(); // ✅ ADD (GUARD)

  // Load cart from localStorage
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  // Sync cart → localStorage
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Optional DB sync
  useEffect(() => {
    api.get("/cart").then((res) => {
      if (res.data && res.data.length > 0) {
        setCart(res.data);
      }
    });
  }, []);

  /* =========================
     ADD TO CART
  ========================= */
  const addToCart = async (productId) => {
    if (!isAuthenticated) return;

    let updatedCart = [...cart];

    const index = updatedCart.findIndex(
      (item) => String(item.productId) === String(productId)
    );

    if (index !== -1) {
      updatedCart[index].qty += 1;
    } else {
      updatedCart.push({ productId, qty: 1 });
    }

    setCart(updatedCart);
    toast.success("ITEM ADDED TO CART 🛒"); // ✅ only runs if logged in

    try {
      await api.put("/cart", updatedCart);
    } catch {
      console.error("Cart API sync failed");
    }
  };

  /* =========================
     DECREMENT
  ========================= */
  const decrementCart = async (productId) => {
    if (!isAuthenticated) return; // ✅ guard

    let updatedCart = [...cart];

    const index = updatedCart.findIndex(
      (item) => String(item.productId) === String(productId)
    );

    if (index === -1) return;

    if (updatedCart[index].qty > 1) {
      updatedCart[index].qty -= 1;
    } else {
      updatedCart = updatedCart.filter(
        (item) => String(item.productId) !== String(productId)
      );
    }

    setCart(updatedCart);

    try {
      await api.put("/cart", updatedCart);
    } catch {
      console.error("Cart API sync failed");
    }
  };

  /* =========================
     REMOVE
  ========================= */
  const removeFromCart = async (productId) => {
    if (!isAuthenticated) return; // ✅ guard

    const updatedCart = cart.filter(
      (item) => String(item.productId) !== String(productId)
    );

    setCart(updatedCart);
    toast.success("ITEM REMOVED FROM CART 🗑️");

    try {
      await api.put("/cart", updatedCart);
    } catch {
      console.error("Cart API sync failed");
    }
  };

  return (
    <CartContext.Provider
      value={{ cart, addToCart, decrementCart, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
