import { CreditCard, Wallet, Truck, Lock, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import api from "../api/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useCheckout } from "../context/checkoutContext";

const Payment = () => {
  const { cart, removeFromCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const {
    addresses,
    selectedAddressId,
    paymentMethod,
    setPaymentMethod,
  } = useCheckout();

  const navigate = useNavigate();

  /* LOCAL INPUT STATE (UI ONLY) */
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });

  /* 🔒 AUTH GUARD */
  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  const address = addresses.find(
    (a) => a.id === selectedAddressId
  );

  if (!address) {
    navigate("/checkout");
    return null;
  }

  /* 💰 TOTAL */
  const total = cart.reduce(
    (sum, item) => sum + item.qty * 100,
    0
  );

  const placeOrder = async () => {
    if (!paymentMethod) {
      toast.error("Select a payment method");
      return;
    }

    if (paymentMethod === "UPI" && !upiId) {
      toast.error("Enter UPI ID");
      return;
    }

    if (paymentMethod === "CARD" && !card.number) {
      toast.error("Enter card details");
      return;
    }

    const order = {
      userId: user.id,
      items: cart,
      total,
      paymentMethod,
      address,
      status: "PAID",
      createdAt: new Date().toISOString(),
    };

    try {
      await api.post("/orders", order);
      cart.forEach((item) =>
        removeFromCart(item.productId)
      );
      toast.success("Order placed 🎉");
      navigate(`/orders`);
    } catch {
      toast.error("Payment failed");
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-16 space-y-12">

      {/* HEADER */}
      <div className="text-center">
        <p className="font-extrabold text-yellow-400">
          STEP 2 OF 2
        </p>
        <h1 className="text-5xl font-extrabold">
          PAYMENT
        </h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* LEFT — PAYMENT OPTIONS */}
        <div className="lg:col-span-2 bg-white text-black
                        border-4 border-black rounded-2xl
                        p-6 shadow-[8px_8px_0_#000] space-y-6">

          <h2 className="text-2xl font-extrabold">
            Choose Payment Method
          </h2>

          {/* COD */}
          <label className="flex flex-col gap-2 font-bold
                            border-4 border-black p-4 rounded-xl cursor-pointer">
            <div className="flex items-center gap-4">
              <input
                type="radio"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              <Truck /> Cash on Delivery
            </div>
            {paymentMethod === "COD" && (
              <p className="text-sm text-gray-600">
                Pay with cash when your order is delivered.
              </p>
            )}
          </label>

          {/* UPI */}
          <label className="flex flex-col gap-2 font-bold
                            border-4 border-black p-4 rounded-xl cursor-pointer">
            <div className="flex items-center gap-4">
              <input
                type="radio"
                checked={paymentMethod === "UPI"}
                onChange={() => setPaymentMethod("UPI")}
              />
              <Wallet /> UPI
            </div>

            {paymentMethod === "UPI" && (
              <input
                type="text"
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="border-2 border-black rounded-md p-3 font-bold"
              />
            )}
          </label>

          {/* CARD */}
          <label className="flex flex-col gap-3 font-bold
                            border-4 border-black p-4 rounded-xl cursor-pointer">
            <div className="flex items-center gap-4">
              <input
                type="radio"
                checked={paymentMethod === "CARD"}
                onChange={() => setPaymentMethod("CARD")}
              />
              <CreditCard /> Credit / Debit Card
            </div>

            {paymentMethod === "CARD" && (
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Card Number"
                  value={card.number}
                  onChange={(e) =>
                    setCard({ ...card, number: e.target.value })
                  }
                  className="col-span-2 border-2 border-black rounded-md p-3"
                />
                <input
                  placeholder="MM/YY"
                  value={card.expiry}
                  onChange={(e) =>
                    setCard({ ...card, expiry: e.target.value })
                  }
                  className="border-2 border-black rounded-md p-3"
                />
                <input
                  placeholder="CVV"
                  value={card.cvv}
                  onChange={(e) =>
                    setCard({ ...card, cvv: e.target.value })
                  }
                  className="border-2 border-black rounded-md p-3"
                />
                <input
                  placeholder="Name on Card"
                  value={card.name}
                  onChange={(e) =>
                    setCard({ ...card, name: e.target.value })
                  }
                  className="col-span-2 border-2 border-black rounded-md p-3"
                />
              </div>
            )}
          </label>
        </div>

        {/* RIGHT — ORDER SUMMARY */}
        <div className="bg-white text-black
                        border-4 border-black rounded-2xl
                        p-6 shadow-[8px_8px_0_#000]
                        h-fit space-y-6">

          <h2 className="text-2xl font-extrabold">
            Order Summary
          </h2>

          <div className="space-y-2">
            <h3 className="font-bold flex items-center gap-2">
              <MapPin /> Deliver To
            </h3>
            <p className="text-sm font-bold">
              {address.name}, {address.street}, {address.city},{" "}
              {address.state} - {address.pincode}
            </p>
          </div>

          <div className="flex justify-between text-2xl font-extrabold
                          border-t pt-4">
            <span>Total</span>
            <span>₹{total}</span>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold">
            <Lock className="w-4 h-4" />
            100% secure & encrypted payments
          </div>

          <button
            onClick={placeOrder}
            className="w-full px-6 py-4 bg-yellow-400 text-black
                       border-4 border-black rounded-xl
                       font-extrabold shadow-[6px_6px_0_#000]"
          >
            PAY ₹{total}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Payment;
