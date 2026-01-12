import { useEffect, useState } from "react";
import {
  Package,
  ShoppingCart,
  Users,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";
import api from "../../api/api";

/* ---------------- STAT CARD ---------------- */
const StatCard = ({ label, value, icon: Icon, hint }) => (
  <div className="relative bg-white/60 rounded-2xl p-6 border border-[#948979]/30 shadow-sm hover:shadow-md transition">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-bold text-[#3C5B6F] uppercase tracking-wide">
          {label}
        </p>
        <p className="text-3xl font-extrabold text-[#153448] mt-2">
          {value}
        </p>
      </div>
      <div className="p-3 rounded-xl bg-[#3C5B6F]/10">
        <Icon className="text-[#153448]" />
      </div>
    </div>

    {hint && (
      <div className="flex items-center gap-1 mt-3 text-sm text-green-700 font-bold">
        <ArrowUpRight size={16} />
        {hint}
      </div>
    )}
  </div>
);

/* ---------------- DASHBOARD ---------------- */
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      const [p, o, u] = await Promise.all([
        api.get("/products"),
        api.get("/orders"),
        api.get("/users"),
      ]);

      const revenue = o.data.reduce(
        (sum, x) => sum + Number(x.total || 0),
        0
      );

      setStats({
        products: p.data.length,
        orders: o.data.length,
        users: u.data.length,
        revenue,
      });

      setRecentOrders(o.data.slice(-5).reverse());
    };

    loadDashboard();
  }, []);

  if (!stats)
    return (
      <div className="text-lg font-bold text-[#153448]">
        Loading dashboard…
      </div>
    );

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-extrabold text-[#153448]">
          Admin Dashboard
        </h1>
        <p className="text-[#3C5B6F] font-semibold mt-1">
          Store overview & performance
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard
          label="Products"
          value={stats.products}
          icon={Package}
          hint="Inventory active"
        />
        <StatCard
          label="Orders"
          value={stats.orders}
          icon={ShoppingCart}
          hint="Growing sales"
        />
        <StatCard
          label="Users"
          value={stats.users}
          icon={Users}
          hint="Registered users"
        />
        <StatCard
          label="Revenue"
          value={`₹${stats.revenue}`}
          icon={IndianRupee}
          hint="Total earnings"
        />
      </div>

      {/* RECENT ORDERS */}
      <div className="bg-white/60 rounded-2xl border border-[#948979]/30 p-6">
        <h2 className="text-xl font-extrabold text-[#153448] mb-4">
          Recent Orders
        </h2>

        {recentOrders.length === 0 ? (
          <p className="text-[#3C5B6F] font-semibold">
            No orders yet
          </p>
        ) : (
          <div className="space-y-3">
            {recentOrders.map((o) => (
              <div
                key={o.id}
                className="flex justify-between items-center bg-white rounded-xl p-4 border border-[#948979]/20"
              >
                <div>
                  <p className="font-bold text-[#153448]">
                    Order #{o.id}
                  </p>
                  <p className="text-sm text-[#3C5B6F]">
                    {o.items?.length || 0} items
                  </p>
                </div>
                <p className="font-extrabold text-[#153448]">
                  ₹{o.total}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
