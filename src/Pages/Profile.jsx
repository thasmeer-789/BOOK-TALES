import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Package,
  LogOut,
  Calendar,
  Trophy,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import api from "../api/api";

const Profile = () => {
  const navigate = useNavigate();

  const { user, logout, loading } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // 🔹 PROFILE EDIT STATES
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [saving, setSaving] = useState(false);

  // SAFE REDIRECT
  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  // FETCH ORDERS
  useEffect(() => {
    if (user?.id) {
      api
        .get(`/orders?userId=${user.id}&_sort=createdAt&_order=desc`)
        .then((res) => setOrders(res.data))
        .finally(() => setOrdersLoading(false));
    }
  }, [user]);

  // SYNC USERNAME
  useEffect(() => {
    if (user?.username) {
      setEditedName(user.username);
    }
  }, [user]);

  if (loading || ordersLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-xl font-bold">LOADING PROFILE...</p>
      </div>
    );
  }

  if (!user) return null;

  const totalOrders = orders.length;
  const totalSpent = orders.reduce(
    (sum, o) => sum + Number(o.total || 0),
    0
  );

  const cartItemsCount = cart.reduce(
    (sum, i) => sum + i.qty,
    0
  );
  const wishlistCount = wishlist.length;

  const recentOrders = orders.slice(0, 3);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="space-y-8 pb-16">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold">MY PROFILE</h1>
          <p className="text-gray-400">Your comic journey</p>
        </div>

        <button
          onClick={logout}
          className="px-6 py-2 bg-red-600 text-white font-bold
                     border-4 border-black rounded-xl
                     shadow-[4px_4px_0_#000]"
        >
          <LogOut className="inline mr-2" />
          LOGOUT
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* LEFT */}
        <div className="space-y-6">

          {/* PROFILE CARD */}
          <div className="border-4 border-black rounded-2xl bg-black p-6 text-center shadow-[8px_8px_0_#000]">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-yellow-400
                            flex items-center justify-center border-4 border-white">
              <span className="text-3xl font-extrabold text-black">
                {user.username?.charAt(0).toUpperCase()}
              </span>
            </div>

            {/* USERNAME */}
            {!isEditing ? (
              <h2 className="text-2xl font-bold">
                {user.username}
              </h2>
            ) : (
              <input
                value={editedName}
                onChange={(e) =>
                  setEditedName(e.target.value)
                }
                className="w-full text-center text-2xl font-bold
                           bg-gray-800 border-2 border-yellow-400
                           rounded-lg px-3 py-1 focus:outline-none"
              />
            )}

            {/* EMAIL */}
            <p className="flex justify-center items-center gap-2 text-gray-400 mt-2">
              <Mail className="w-4 h-4" />
              {user.email}
            </p>

            {/* EDIT BUTTONS */}
            <div className="mt-4 flex gap-3 justify-center">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-yellow-400 text-black font-bold
                             border-3 border-black rounded-lg
                             shadow-[3px_3px_0_#000]"
                >
                  EDIT PROFILE
                </button>
              ) : (
                <>
                  <button
                    disabled={saving}
                    onClick={async () => {
                      setSaving(true);
                      await api.patch(`/users/${user.id}`, {
                        username: editedName,
                      });
                      user.username = editedName;
                      setIsEditing(false);
                      setSaving(false);
                    }}
                    className="px-4 py-2 bg-green-500 text-black font-bold
                               border-3 border-black rounded-lg
                               shadow-[3px_3px_0_#000]"
                  >
                    SAVE
                  </button>

                  <button
                    onClick={() => {
                      setEditedName(user.username);
                      setIsEditing(false);
                    }}
                    className="px-4 py-2 bg-red-500 text-black font-bold
                               border-3 border-black rounded-lg
                               shadow-[3px_3px_0_#000]"
                  >
                    CANCEL
                  </button>
                </>
              )}
            </div>
          </div>

          {/* COLLECTOR STATS */}
          <div className="border-4 border-black rounded-2xl bg-black p-6 shadow-[8px_8px_0_#000]">
            <h3 className="text-xl font-extrabold flex items-center gap-2 mb-6">
              <Trophy className="text-yellow-400" />
              COLLECTOR STATS
            </h3>

            <Stat label="Total Orders" value={totalOrders} />
            <Stat label="Total Spent" value={`₹${totalSpent}`} />
            <Stat label="Cart Items" value={cartItemsCount} />
            <Stat label="Wishlist" value={wishlistCount} />
          </div>
        </div>

        {/* RIGHT */}
        <div className="lg:col-span-2 border-4 border-black rounded-2xl bg-black p-6 shadow-[8px_8px_0_#000]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-extrabold flex items-center gap-2">
              <Package />
              RECENT ORDERS
            </h3>

            <span className="bg-yellow-400 text-black px-3 py-1 font-bold rounded-full">
              {totalOrders}
            </span>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-center py-12 font-bold">
              No orders yet
            </p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="border-2 border-gray-700 rounded-xl p-4"
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-bold">
                      ORDER #{order.id}
                    </span>
                    <span className="font-bold">
                      ₹{order.total}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Calendar className="w-4 h-4" />
                    {formatDate(order.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {orders.length > 3 && (
            <div className="text-center mt-6">
              <button
                onClick={() => navigate("/orders")}
                className="px-6 py-3 bg-blue-500 text-black font-bold
                           border-4 border-black rounded-xl
                           shadow-[4px_4px_0_#000]"
              >
                VIEW ALL ORDERS
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Stat = ({ label, value }) => (
  <div className="flex justify-between items-center mb-3">
    <span className="text-gray-400">{label}</span>
    <span className="text-xl font-bold">{value}</span>
  </div>
);

export default Profile;
