import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, MapPin, Plus } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useCheckout } from "../context/checkoutContext";

const Checkout = () => {
  const { cart } = useCart();
  const { isAuthenticated } = useAuth();
  const {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    editAddress,
    deleteAddress,
  } = useCheckout();

  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });

  // AUTH GUARD
  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <ShoppingBag className="w-16 h-16 text-gray-400" />
        <h2 className="text-3xl font-extrabold">
          Your cart is empty
        </h2>
        <Link
          to="/"
          className="px-6 py-3 bg-yellow-400 border-4 border-black rounded-xl font-bold shadow-[4px_4px_0_#000]"
        >
          GO SHOPPING
        </Link>
      </div>
    );
  }

  // TOTAL
  const total = cart.reduce(
    (sum, item) => sum + item.qty * 100,
    0
  );

  const handleContinue = () => {
    if (!selectedAddressId) {
      toast.error("Select a delivery address");
      return;
    }
    navigate("/payment");
  };

  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      pincode: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-16 space-y-12">

      {/* HEADER */}
      <div className="text-center">
        <p className="font-extrabold text-yellow-400">
          STEP 1 OF 2
        </p>
        <h1 className="text-5xl font-extrabold">
          DELIVERY
        </h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">

          {/* ADDRESS LIST */}
          <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000]">
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4">
              <MapPin /> Delivery Address
            </h2>

            {addresses.length === 0 && (
              <p className="font-bold text-gray-500">
                No address added
              </p>
            )}

            {addresses.map((addr) => (
              <div
                key={addr.id}
                className={`border-4 rounded-xl p-4 mb-4 font-bold
                  ${
                    selectedAddressId === addr.id
                      ? "border-black bg-yellow-100"
                      : "border-gray-300"
                  }`}
              >
                <label className="cursor-pointer block">
                  <input
                    type="radio"
                    className="mr-3"
                    checked={selectedAddressId === addr.id}
                    onChange={() =>
                      setSelectedAddressId(addr.id)
                    }
                  />
                  <p>
                    {addr.name} ({addr.phone})
                  </p>
                  <p className="text-sm">
                    {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </label>

                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => {
                      setEditingId(addr.id);
                      setForm(addr);
                      setShowForm(true);
                    }}
                    className="px-3 py-1 bg-yellow-400 border-2 border-black rounded font-bold"
                  >
                    EDIT
                  </button>

                  <button
                    onClick={() => deleteAddress(addr.id)}
                    className="px-3 py-1 bg-red-500 text-white border-2 border-black rounded font-bold"
                  >
                    DELETE
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="flex items-center gap-2 mt-4 px-4 py-2 bg-blue-500 text-white
                         border-4 border-black rounded-xl font-bold shadow-[4px_4px_0_#000]"
            >
              <Plus /> Add New Address
            </button>
          </div>

          {/* ADDRESS FORM */}
          {showForm && (
            <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000] space-y-4">
              <h2 className="text-2xl font-extrabold">
                {editingId ? "Edit Address" : "Add New Address"}
              </h2>

              {Object.keys(form).map((key) => (
                <input
                  key={key}
                  placeholder={key.toUpperCase()}
                  className="w-full p-3 border-4 border-black rounded-xl font-bold"
                  value={form[key]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.value })
                  }
                />
              ))}

              <div className="flex gap-4">
                <button
                  onClick={() => {
                    if (Object.values(form).some((v) => !v)) {
                      toast.error("Fill all fields");
                      return;
                    }

                    if (editingId) {
                      editAddress(editingId, form);
                    } else {
                      addAddress(form);
                    }

                    resetForm();
                  }}
                  className="px-6 py-3 bg-green-500 text-black
                             border-4 border-black rounded-xl
                             font-bold shadow-[4px_4px_0_#000]"
                >
                  SAVE ADDRESS
                </button>

                <button
                  onClick={resetForm}
                  className="px-6 py-3 bg-gray-300 text-black
                             border-4 border-black rounded-xl
                             font-bold shadow-[4px_4px_0_#000]"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ORDER SUMMARY */}
        <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000] h-fit space-y-6">
          <h2 className="text-2xl font-extrabold">
            Order Summary
          </h2>

          <div className="flex justify-between font-bold">
            <span>Items</span>
            <span>{cart.length}</span>
          </div>

          <div className="flex justify-between text-2xl font-extrabold border-t pt-4">
            <span>Total</span>
            <span>₹{total}</span>
          </div>

          <button
            onClick={handleContinue}
            className="w-full px-6 py-4 bg-green-500 text-black
                       border-4 border-black rounded-xl
                       font-extrabold shadow-[6px_6px_0_#000]"
          >
            CONTINUE TO PAYMENT <ArrowRight className="inline ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
