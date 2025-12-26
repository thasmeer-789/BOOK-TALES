import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);

 
  useEffect(() => {
    if (isAuthenticated && user?.wishlist) {
      setWishlist(user.wishlist);
    } else {
      setWishlist([]);
    }
  }, [user, isAuthenticated]);


  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) return;

    let updatedWishlist;

    if (wishlist.includes(productId)) {
      updatedWishlist = wishlist.filter(
        (id) => id !== productId
      );
      toast.success("Removed from wishlist ❤️");
    } else {
      updatedWishlist = [...wishlist, productId];
toast.success("Moved to cart 🛒");
    }
    setWishlist(updatedWishlist);
    await api.put(`/users/${user.id}`, {
      ...user,
      wishlist: updatedWishlist,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
