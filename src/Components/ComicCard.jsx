const ComicCard = ({ comic, onAddToCart, onAddToWishlist }) => {
  return (
    <div className="rounded-2xl border-4 border-black bg-white shadow-[8px_8px_0_#000] hover:-translate-y-2 transition">
      <img
        src={comic.image}
        alt={comic.title}
        className="h-48 w-full object-cover rounded-t-xl"
      />

      <div className="p-5">
        <h3 className="text-xl font-extrabold text-black mb-2">
          {comic.title}
        </h3>

        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < Math.round(comic.rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-gray-300 text-gray-300"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-extrabold text-black">
            ₹{comic.price}
          </span>

          <div className="flex gap-2">
            <button
              onClick={() => onAddToWishlist?.(comic.id)}
              className="icon-btn text-red-500"
            >
              <Heart />
            </button>

            <button
              onClick={() => onAddToCart?.(comic.id)}
              className="icon-btn text-blue-500"
            >
              <ShoppingCart />
            </button>
          </div>
        </div>

        {comic.subCategory && (
          <span className="inline-block mt-3 px-3 py-1 bg-purple-600 text-white text-sm font-bold rounded-full">
            {comic.subCategory}
          </span>
        )}
      </div>
    </div>
  );
};
