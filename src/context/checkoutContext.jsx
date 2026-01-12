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

  // 🔹 SYNC ADDRESSES FROM USER
  useEffect(() => {
    if (user?.address) {
      setAddresses(user.address);
      setSelectedAddressId(user.address[0]?.id || null);
    } else {
      setAddresses([]);
      setSelectedAddressId(null);
    }
  }, [user]);

  // 🔹 ADD ADDRESS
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
      updateUser(updatedUser);
      setSelectedAddressId(newAddress.id);
      toast.success("Address added");
    } catch {
      toast.error("Failed to add address");
    }
  };

  // 🔹 EDIT ADDRESS
  const editAddress = async (id, updatedForm) => {
    if (!user) return;

    const updatedAddresses = addresses.map((addr) =>
      addr.id === id ? { ...addr, ...updatedForm } : addr
    );

    const updatedUser = {
      ...user,
      address: updatedAddresses,
      updatedAt: new Date().toISOString(),
    };

    try {
      await api.put(`/users/${user.id}`, updatedUser);
      updateUser(updatedUser);
      toast.success("Address updated");
    } catch {
      toast.error("Failed to update address");
    }
  };

  // 🔹 DELETE ADDRESS
  const deleteAddress = async (id) => {
    if (!user) return;

    const updatedAddresses = addresses.filter(
      (addr) => addr.id !== id
    );

    const updatedUser = {
      ...user,
      address: updatedAddresses,
      updatedAt: new Date().toISOString(),
    };

    try {
      await api.put(`/users/${user.id}`, updatedUser);
      updateUser(updatedUser);

      if (selectedAddressId === id) {
        setSelectedAddressId(updatedAddresses[0]?.id || null);
      }

      toast.success("Address deleted");
    } catch {
      toast.error("Failed to delete address");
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
        editAddress,
        deleteAddress,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => useContext(CheckoutContext);
