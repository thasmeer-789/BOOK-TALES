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
  } = useCheckout();

  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });

  /* 🔒 AUTH GUARD */
  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  /* 🛒 EMPTY CART */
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

  /* 💰 TOTAL */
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

        {/* LEFT SIDE */}
        <div className="lg:col-span-2 space-y-8">

          {/* ADDRESS LIST */}
          <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000]">
            <h2 className="text-2xl font-extrabold flex items-center gap-2 mb-4 text-black">
              <MapPin /> Delivery Address
            </h2>

            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`block border-4 rounded-xl p-4 mb-4 cursor-pointer font-bold
                  ${
                    selectedAddressId === addr.id
                      ? "border-black bg-yellow-100"
                      : "border-gray-300"
                  }`}
              >
                <input
                  type="radio"
                  className="mr-3"
                  checked={selectedAddressId === addr.id}
                  onChange={() => setSelectedAddressId(addr.id)}
                />
                <p className="text-black">
                  {addr.name} ({addr.phone})
                </p>
                <p className="text-sm text-black">
                  {addr.street}, {addr.city}, {addr.state} - {addr.pincode}
                </p>
              </label>
            ))}

            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 mt-4 px-4 py-2 bg-blue-500 text-white
                         border-4 border-black rounded-xl font-bold shadow-[4px_4px_0_#000]"
            >
              <Plus /> Add New Address
            </button>
          </div>

          {/* ADDRESS FORM */}
          {showForm && (
            <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000] space-y-4">
              <h2 className="text-2xl font-extrabold text-black">
                Add New Address
              </h2>

              {Object.keys(form).map((key) => (
                <input
                  key={key}
                  placeholder={key.toUpperCase()}
                  className="w-full p-3 border-4 border-black rounded-xl
                             font-bold text-black placeholder-gray-500"
                  value={form[key]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.value })
                  }
                />
              ))}

              <button
                onClick={() => {
                  if (Object.values(form).some((v) => !v)) {
                    toast.error("Fill all fields");
                    return;
                  }

                  addAddress(form);
                  setShowForm(false);
                  setForm({
                    name: "",
                    phone: "",
                    street: "",
                    city: "",
                    state: "",
                    pincode: "",
                  });
                }}
                className="px-6 py-3 bg-green-500 text-black
                           border-4 border-black rounded-xl
                           font-bold shadow-[4px_4px_0_#000]"
              >
                SAVE ADDRESS
              </button>
            </div>
          )}
        </div>

        {/* RIGHT — ORDER SUMMARY */}
        <div className="bg-white text-black border-4 border-black rounded-2xl p-6 shadow-[8px_8px_0_#000] h-fit space-y-6">
          <h2 className="text-2xl font-extrabold text-black">
            Order Summary
          </h2>

          <div className="flex justify-between font-bold text-black">
            <span>Items</span>
            <span>{cart.length}</span>
          </div>

          <div className="flex justify-between text-2xl font-extrabold border-t pt-4 text-black">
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
