import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart, Star, ArrowLeft, Zap } from "lucide-react";

import api from "../api/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  /* =========================
     FETCH PRODUCT
  ========================= */
  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-32 text-xl font-bold">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-32 space-y-6">
        <p className="text-2xl font-extrabold">
          Product not found
        </p>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-yellow-400 border-4 border-black
                     rounded-xl font-bold shadow-[4px_4px_0_#000]"
        >
          GO BACK
        </button>
      </div>
    );
  }

  const isWishlisted = wishlist.includes(product.id);

  /* =========================
     BUY NOW HANDLER
  ========================= */
  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    addToCart(product.id);
    navigate("/checkout");
  };

  return (
    <div className="max-w-6xl mx-auto pb-16 space-y-12">

      {/* 🔙 BACK */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 font-bold hover:text-yellow-400"
      >
        <ArrowLeft />
        Back to Products
      </button>

      <div className="grid md:grid-cols-2 gap-12">

        {/* IMAGE PANEL */}
        <div className="border-4 border-black rounded-2xl
                        shadow-[8px_8px_0_#000] overflow-hidden">
          <img
            src={product.image}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* DETAILS PANEL */}
        <div className="space-y-6">

          {/* TITLE */}
          <h1 className="text-4xl font-extrabold">
            {product.title}
          </h1>

          {/* RATING */}
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(product.rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-gray-300 text-gray-300"
                }`}
              />
            ))}
            <span className="ml-2 font-bold">
              {product.rating} ★
            </span>
          </div>

          {/* PRICE */}
          <p className="text-3xl font-extrabold">
            ₹{product.price}
          </p>

          {/* DESCRIPTION */}
          <p className="text-gray-400 leading-relaxed">
            {product.description ??
              "Experience this premium comic edition with iconic artwork, rich storytelling, and collector-grade print quality. A must-have addition for every true comic fan."}
          </p>

          {/* TRUST INFO */}
          <div className="text-sm font-bold text-gray-500 space-y-1">
            <p>✔ Free delivery available</p>
            <p>✔ 7-day replacement policy</p>
            <p>✔ Secure & encrypted payments</p>
          </div>

          {/* ACTION BUTTONS */}
          <div className="space-y-4 pt-4">

            {/* BUY NOW */}
            <button
              onClick={handleBuyNow}
              className="w-full py-4 text-lg font-extrabold
              bg-yellow-400 text-black rounded-xl
              border-4 border-black
              shadow-[6px_6px_0_#000]
              hover:-translate-y-1 transition
              flex items-center justify-center gap-2"
            >
              BUY NOW <Zap />
            </button>

            <div className="flex gap-4">

              {/* ADD TO CART */}
              <button
                onClick={() =>
                  isAuthenticated && addToCart(product.id)
                }
                disabled={!isAuthenticated}
                className={`flex-1 px-6 py-3 border-4 border-black rounded-xl
                            font-bold shadow-[4px_4px_0_#000]
                            bg-blue-100 text-blue-600
                            hover:bg-blue-600 hover:text-white
                            ${!isAuthenticated ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <ShoppingCart className="inline mr-2" />
                Add to Cart
              </button>

              {/* WISHLIST */}
              <button
                onClick={() =>
                  isAuthenticated && toggleWishlist(product.id)
                }
                disabled={!isAuthenticated}
                className={`flex-1 px-6 py-3 border-4 border-black rounded-xl
                            font-bold shadow-[4px_4px_0_#000]
                            ${
                              isWishlisted
                                ? "bg-red-600 text-white"
                                : "bg-red-100 text-red-600 hover:bg-red-600 hover:text-white"
                            }
                            ${!isAuthenticated ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <Heart
                  className={`inline mr-2 ${
                    isWishlisted ? "fill-white" : ""
                  }`}
                />
                Wishlist
              </button>

            </div>
          </div>

          {/* CATEGORY TAG */}
          {product.subCategory && (
            <span className="inline-block mt-4 px-4 py-2
                             bg-purple-600 text-white
                             font-bold rounded-full">
              {product.subCategory}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
