import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  /* LOAD WISHLIST FROM USER */
  useEffect(() => {
    if (isAuthenticated && user?.wishlist) {
      setWishlist(user.wishlist);
    } else {
      setWishlist([]);
    }
  }, [user, isAuthenticated]);

  /* TOGGLE WISHLIST */
  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) return;

    let updatedWishlist;

    if (wishlist.includes(productId)) {
      updatedWishlist = wishlist.filter(
        (id) => id !== productId
      );
      toast.success("Removed from wishlist ");
    } else {
      updatedWishlist = [...wishlist, productId];
      toast.success("Added to wishlist ");
    }

    setWishlist(updatedWishlist);

    await api.put(`/users/${user.id}`, {
      ...user,
      wishlist: updatedWishlist,
      updatedAt: new Date().toISOString(),
    });
  };

  /* CLEAR ENTIRE WISHLIST */
  const clearWishlist = async () => {
    if (!isAuthenticated) return;

    setWishlist([]);

    await api.put(`/users/${user.id}`, {
      ...user,
      wishlist: [],
      updatedAt: new Date().toISOString(),
    });

    toast.success("Wishlist cleared ");
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        clearWishlist, 
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
