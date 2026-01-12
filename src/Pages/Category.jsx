import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import ProductCard from "../Components/productCard";
import Pagination from "../Components/Pagination";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

const Category = () => {
  const { id } = useParams();

  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [subCategory, setSubCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  // 🔹 PAGINATION STATE
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);

  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  // FETCH PRODUCTS
  useEffect(() => {
    setLoading(true);
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  }, []);

  // FILTER PRODUCTS
  useEffect(() => {
    let data = products.filter(
      (product) => product.category === id
    );

    if (id === "manga" && subCategory !== "all") {
      data = data.filter(
        (product) => product.subCategory === subCategory
      );
    }

    setFiltered(data);
    setCurrentPage(1); // reset page on filter change
  }, [products, id, subCategory]);

  // 🔹 PAGINATION LOGIC
  const lastIndex = currentPage * ITEMS_PER_PAGE;
  const firstIndex = lastIndex - ITEMS_PER_PAGE;
  const paginatedProducts = filtered.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  // MANGA SUB CATEGORIES
  const mangaSubCategories = [
    ...new Set(
      products
        .filter(
          (p) => p.category === "manga" && p.subCategory
        )
        .map((p) => p.subCategory)
    ),
  ];

  if (loading) {
    return (
      <div className="text-center py-20 text-xl font-bold">
        Loading Comics...
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-16">
      {/* HEADER */}
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold uppercase tracking-widest">
          {id}
        </h1>
        <p className="text-gray-400 font-bold mt-2">
          {id === "marvel" && "Avengers • Spider-Man • X-Men"}
          {id === "dc" && "Batman • Superman • Justice League"}
          {id === "manga" && "Naruto • One Piece • AOT • More"}
        </p>
      </div>

      {/* MANGA FILTER */}
      {id === "manga" && (
        <div className="flex flex-wrap gap-3 justify-center">
          <button
            onClick={() => setSubCategory("all")}
            className={`px-4 py-2 rounded-xl border-3 font-bold shadow-[3px_3px_0_#000] ${
              subCategory === "all"
                ? "bg-purple-600 text-white border-black"
                : "bg-gray-900 border-gray-700"
            }`}
          >
            ALL
          </button>

          {mangaSubCategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setSubCategory(sub)}
              className={`px-4 py-2 rounded-xl border-3 font-bold shadow-[3px_3px_0_#000] ${
                subCategory === sub
                  ? "bg-purple-600 text-white border-black"
                  : "bg-gray-900 border-gray-700"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* PRODUCT GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {paginatedProducts.length === 0 ? (
          <p className="text-center col-span-full font-bold">
            No comics found.
          </p>
        ) : (
          paginatedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
              onAddToWishlist={toggleWishlist}
              isAuthenticated={isAuthenticated}
              isWishlisted={wishlist.includes(product.id)}
            />
          ))
        )}
      </div>

      {/* PAGINATION COMPONENT */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default Category;
