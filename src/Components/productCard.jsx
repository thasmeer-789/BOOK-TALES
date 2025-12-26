import { Heart, ShoppingCart, Star, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProductCard = ({
  product,
  onAddToCart,
  onAddToWishlist,
  isAuthenticated,
  isWishlisted,
}) => {
  const navigate = useNavigate(); 

  const {
    id,
    title,
    image,
    price,
    rating,
    subCategory,
  } = product;

  // ✅ BUY NOW HANDLER
  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    onAddToCart?.(id);
    navigate("/checkout");
  };

  return (
    <div className="group rounded-xl border-2 border-black bg-white 
    shadow-[4px_4px_0_#000] hover:-translate-y-1 transition">

      {/* IMAGE */}
      <img
        onClick={() => navigate(`/product/${id}`)}
        src={image}
        alt={title}
        className="h-70 w-full object-cover rounded-t-lg cursor-pointer"
      />

      {/* CONTENT */}
      <div className="p-3">

        {/* TITLE */}
        <h3
          onClick={() => navigate(`/product/${id}`)}
          className="text-sm font-extrabold text-black mb-1 
          line-clamp-2 group-hover:text-red-600 cursor-pointer"
        >
          {title}
        </h3>

        {/* RATING */}
        <div className="flex items-center gap-0.5 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3 h-3 ${
                i < Math.round(rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-gray-300 text-gray-300"
              }`}
            />
          ))}
        </div>

        {/* PRICE */}
        <span className="text-lg font-extrabold text-black">
          ₹{price}
        </span>

        {/* BUY NOW */}
        <button
          onClick={handleBuyNow}
          className="w-full mt-2 py-2 text-xs font-extrabold
          bg-black text-white rounded-md
          border-2 border-black
          shadow-[2px_2px_0_#000]
          hover:-translate-y-0.5 transition
          flex items-center justify-center gap-1"
        >
          BUY NOW <Zap className="w-3 h-3" />
        </button>

        {/* WISHLIST + CART */}
        <div className="flex gap-1 mt-2">

          {/* ❤️ WISHLIST */}
          <button
            onClick={() => isAuthenticated && onAddToWishlist?.(id)}
            disabled={!isAuthenticated}
            className={`flex-1 p-1.5 border-2 border-black rounded-md 
            shadow-[2px_2px_0_#000] transition
            ${
              isWishlisted
                ? "bg-red-600 text-white"
                : "bg-red-100 text-red-600 hover:bg-red-600 hover:text-white"
            }
            ${!isAuthenticated ? "opacity-40 cursor-not-allowed" : ""}
          `}
          >
            <Heart
              className={`w-3.5 h-3.5 mx-auto ${
                isWishlisted ? "fill-white" : ""
              }`}
            />
          </button>

          {/* 🛒 CART */}
          <button
            onClick={() => isAuthenticated && onAddToCart?.(id)}
            disabled={!isAuthenticated}
            className={`flex-1 p-1.5 border-2 border-black rounded-md 
            shadow-[2px_2px_0_#000] transition
            bg-blue-100 text-blue-600 hover:bg-blue-600 hover:text-white
            ${!isAuthenticated ? "opacity-40 cursor-not-allowed" : ""}
          `}
          >
            <ShoppingCart className="w-3.5 h-3.5 mx-auto" />
          </button>

        </div>

        {/* SUB CATEGORY */}
        {subCategory && (
          <span className="inline-block mt-2 px-2 py-0.5 
          bg-purple-600 text-white text-[10px] font-bold rounded-full">
            {subCategory}
          </span>
        )}

      </div>
    </div>
  );
};

export default ProductCard;
