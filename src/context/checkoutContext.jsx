import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CheckoutContext = createContext();

export const CheckoutProvider = ({ children }) => {
  const { user, updateUser } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  /* =========================
     SYNC ADDRESSES
  ========================= */
  useEffect(() => {
    if (user?.address) {
      setAddresses(user.address);
      setSelectedAddressId(user.address[0]?.id || null);
    } else {
      setAddresses([]);
    }
  }, [user]);

  /* =========================
     ADD ADDRESS (FIXED)
  ========================= */
  const addAddress = async (form) => {
    if (!user) return;

    const newAddress = {
      id: Date.now(),
      ...form,
    };

    const updatedUser = {
      ...user,
      address: [...(user.address || []), newAddress],
      updatedAt: new Date().toISOString(),
    };

    try {
      await api.put(`/users/${user.id}`, updatedUser);
      updateUser(updatedUser); // 🔥 sync context + localStorage
      setSelectedAddressId(newAddress.id);
      toast.success("Address saved");
    } catch {
      toast.error("Failed to save address");
    }
  };

  return (
    <CheckoutContext.Provider
      value={{
        addresses,
        selectedAddressId,
        setSelectedAddressId,
        paymentMethod,
        setPaymentMethod,
        addAddress,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => useContext(CheckoutContext);
