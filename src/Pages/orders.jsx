import { useEffect, useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  /* AUTH GUARD */
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, navigate]);

  /* FETCH DATA */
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
      addToCart(item.productId);
    });
    navigate("/cart");
  };

  if (loading) {
    return (
      <div className="text-center py-20 font-bold text-black">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6 text-black">

      {/* HEADER */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-1 font-bold text-black"
        >
          <ArrowLeft />
          Back
        </button>
        <h1 className="text-3xl font-extrabold text-black">
          My Orders
        </h1>
      </div>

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
                  <p className="font-bold text-black">
                    Order #{order.id}
                  </p>
                  <p className="text-sm font-bold text-black">
                    {firstProduct?.title}
                  </p>
                  <p className="text-sm font-bold text-black">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                  <p className="text-sm font-bold text-black">
                    Total: ₹{order.total}
                  </p>
                </div>
              </div>

              <button
                onClick={() => toggleView(order.id)}
                className="px-4 py-1.5 text-sm font-extrabold
                           bg-yellow-400 text-black
                           border-2 border-black rounded-md
                           shadow-[2px_2px_0_#000]"
              >
                {openId === order.id ? "Hide" : "View"}
              </button>
            </div>

            {/* DROPDOWN */}
            {openId === order.id && (
              <div className="border-t-2 border-black p-4 bg-white space-y-4">
                {order.items.map((item) => {
                  const product = products.find(
                    (p) => p.id === item.productId
                  );
                  if (!product) return null;

                  return (
                    <div
                      key={item.productId}
                      className="flex items-center gap-4 text-black"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-16 h-22 object-cover
                                   border-2 border-black rounded"
                      />
                      <div>
                        <p className="font-bold text-black">
                          {product.title}
                        </p>
                        <p className="text-sm font-bold text-black">
                          Qty: {item.qty}
                        </p>
                        <p className="font-bold text-black">
                          ₹{product.price}
                        </p>
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => handleReorder(order)}
                  className="w-full flex items-center justify-center gap-2
                             px-4 py-3 bg-yellow-400 text-black font-extrabold
                             border-2 border-black rounded-lg
                             shadow-[2px_2px_0_#000]"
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
