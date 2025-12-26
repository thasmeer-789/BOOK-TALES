import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronUp, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useCart } from "../context/CartContext";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    Promise.all([
      api.get("/orders"),
      api.get("/products"),
    ])
      .then(([ordersRes, productsRes]) => {
        setOrders(ordersRes.data || []);
        setProducts(productsRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleView = (id) => {
    setOpenId(openId === id ? null : id);
  };

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      addToCart(item.productId, item.qty);
    });
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="text-center py-20 font-bold">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">

      {/* HEADER */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-1 font-bold hover:text-yellow-400"
        >
          <ArrowLeft />
          Back
        </button>
        <h1 className="text-3xl font-extrabold">My Orders</h1>
      </div>

      {/* ORDERS */}
      {orders.map((order) => {
        const firstProduct = products.find(
          (p) => p.id === order.items[0]?.productId
        );

        return (
          <div
            key={order.id}
            className="border-2 border-black rounded-xl
            bg-white shadow-[4px_4px_0_#000]"
          >
            {/* SUMMARY */}
            <div className="flex justify-between items-center p-4">

              <div className="flex items-center gap-4">
                {firstProduct && (
                  <img
                    src={firstProduct.image}
                    alt={firstProduct.title}
                    className="w-14 h-20 object-cover
                    border-2 border-black rounded"
                  />
                )}

                <div>
                  <p className="font-bold">
                    Order #{order.id}
                  </p>

                  {/* ✅ PRODUCT NAME SHOWN HERE */}
                  <p className="text-sm font-bold text-gray-800">
                    {firstProduct?.title}
                  </p>

                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>

                  <p className="text-sm font-bold">
                    Total: ₹{order.total}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="px-3 py-1 text-xs font-bold
                bg-green-100 text-green-700 rounded-full">
                  {order.status}
                </span>

                {/* ✅ YELLOW VIEW BUTTON */}
                <button
                  onClick={() => toggleView(order.id)}
                  className="px-4 py-1.5 text-sm font-extrabold
                  bg-yellow-400 text-black
                  border-2 border-black rounded-md
                  shadow-[2px_2px_0_#000]
                  hover:-translate-y-0.5 transition"
                >
                  {openId === order.id ? "Hide" : "View"}
                </button>
              </div>
            </div>

            {/* DROPDOWN */}
            {openId === order.id && (
              <div className="border-t-2 border-black p-4
              bg-gray-50 space-y-4">

                {order.items.map((item) => {
                  const product = products.find(
                    (p) => p.id === item.productId
                  );
                  if (!product) return null;

                  return (
                    <div
                      key={item.productId}
                      className="flex items-center gap-4"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-16 h-22 object-cover
                        border-2 border-black rounded"
                      />
                      <div>
                        <p className="font-bold">{product.title}</p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.qty}
                        </p>
                        <p className="font-bold">
                          ₹{product.price}
                        </p>
                      </div>
                    </div>
                  );
                })}

                {order.address && (
                  <div>
                    <p className="font-bold">Shipping Address</p>
                    <p className="text-sm text-gray-600">
                      {order.address}
                    </p>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <p className="font-bold">
                    Payment: {order.paymentMethod}
                  </p>
                  <p className="font-extrabold">
                    Total: ₹{order.total}
                  </p>
                </div>

                <button
                  onClick={() => handleReorder(order)}
                  className="w-full flex items-center justify-center gap-2
                  px-4 py-3 bg-yellow-400 text-black font-extrabold
                  border-2 border-black rounded-lg
                  shadow-[2px_2px_0_#000]
                  hover:-translate-y-0.5 transition"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Reorder
                </button>

              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Orders;
