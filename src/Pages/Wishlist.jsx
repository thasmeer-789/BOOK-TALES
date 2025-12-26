import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ShoppingCart, Heart } from "lucide-react";
import toast from "react-hot-toast";

import api from "../api/api";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Wishlist = () => {
  const { wishlist, toggleWishlist } = useWishlist();
  const { cart, addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [movingId, setMovingId] = useState(null);

  /* FETCH PRODUCTS */
  useEffect(() => {
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  }, []);

  /* NOT LOGGED IN */
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <Heart className="w-16 h-16 text-gray-400" />
        <h2 className="text-3xl font-extrabold">
          Login to view wishlist
        </h2>
        <Link
          to="/login"
          className="px-6 py-3 bg-yellow-400 text-black font-bold
                     border-4 border-black rounded-xl
                     shadow-[4px_4px_0_#000]"
        >
          LOGIN
        </Link>
      </div>
    );
  }

  /* LOADING */
  if (loading) {
    return (
      <div className="text-center py-32 font-bold">
        Loading wishlist...
      </div>
    );
  }

  /* MAP PRODUCTS */
  const wishlistItems = wishlist
    .map((id) =>
      products.find((p) => String(p.id) === String(id))
    )
    .filter(Boolean);

  /* EMPTY WISHLIST */
  if (wishlistItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-6">
        <Heart className="w-16 h-16 text-gray-400" />
        <h2 className="text-3xl font-extrabold">
          Your wishlist is empty
        </h2>
        <Link
          to="/"
          className="px-6 py-3 bg-blue-500 text-white font-bold
                     border-4 border-black rounded-xl
                     shadow-[4px_4px_0_#000]"
        >
          GO SHOPPING
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-16 space-y-10">
      <h1 className="text-5xl font-extrabold tracking-widest">
        MY WISHLIST
      </h1>

      {wishlistItems.map((item) => {
        const isInCart = cart.some(
          (c) => String(c.productId) === String(item.id)
        );

        return (
          <div
            key={item.id}
            className="flex gap-6 bg-white text-black
                       border-4 border-black rounded-2xl p-4
                       shadow-[6px_6px_0_#000]"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-28 h-40 object-cover rounded-lg"
            />

            <div className="flex-1">
              <h2 className="text-2xl font-extrabold">
                {item.title}
              </h2>
              <p className="font-bold mt-2">
                ₹{item.price}
              </p>
            </div>

            <div className="flex flex-col gap-3">

              {/* ADD TO CART */}
              <button
                disabled={isInCart || movingId === item.id}
                onClick={() => {
                  setMovingId(item.id);

                  addToCart(item.id);
                  toggleWishlist(item.id);

                  toast((t) => (
                    <span className="font-bold">
                      Moved to cart 🛒
                      <button
                        onClick={() => {
                          toggleWishlist(item.id);
                          toast.dismiss(t.id);
                        }}
                        className="ml-3 underline text-blue-600"
                      >
                        UNDO
                      </button>
                    </span>
                  ));

                  setTimeout(() => setMovingId(null), 400);
                }}
                className={`p-3 border-4 border-black rounded-xl
                  shadow-[3px_3px_0_#000]
                  ${
                    isInCart
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-500 text-white hover:-translate-y-1 transition"
                  }`}
                title={isInCart ? "Already in cart" : "Move to cart"}
              >
                <ShoppingCart />
              </button>

              {/* REMOVE */}
              <button
                onClick={() => toggleWishlist(item.id)}
                className="p-3 bg-red-500 text-white
                           border-4 border-black rounded-xl
                           shadow-[3px_3px_0_#000]"
                title="Remove"
              >
                <Trash2 />
              </button>

            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Wishlist;
