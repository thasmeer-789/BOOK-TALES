import { useEffect, useState } from "react";
import api from "../../api/api";
import { Plus, Pencil, Trash2 } from "lucide-react";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // modal + form
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    price: "",
    category: "",
    image: "",
  });

  // fetch products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const res = await api.get("/products");
    setProducts(res.data || []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ title: "", price: "", category: "", image: "" });
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      price: p.price,
      category: p.category,
      image: p.image || "",
    });
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await api.patch(`/products/${editingId}`, {
        ...form,
        price: Number(form.price),
      });
    } else {
      await api.post("/products", {
        ...form,
        price: Number(form.price),
      });
    }

    setOpen(false);
    fetchProducts();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await api.delete(`/products/${id}`);
    setProducts(products.filter((p) => p.id !== id));
  };

  if (loading) return <p className="text-lg font-bold">Loading products…</p>;

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-extrabold text-[#153448]">
          Products
        </h1>

        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-[#3C5B6F] text-white px-4 py-2 rounded-xl font-bold hover:opacity-90"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white/60 rounded-xl border border-[#948979]/30 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-[#153448] text-white">
            <tr>
              <th className="p-4">Image</th>
              <th className="p-4">Title</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-t border-[#948979]/30 hover:bg-white/40"
              >
                <td className="p-4">
                  <img
                    src={p.image || "/placeholder.png"}
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                </td>
                <td className="p-4 font-bold text-[#153448]">
                  {p.title}
                </td>
                <td className="p-4 capitalize">{p.category}</td>
                <td className="p-4 font-bold">₹{p.price}</td>
                <td className="p-4 flex gap-3">
                  <button
                    onClick={() => openEdit(p)}
                    className="text-blue-600 hover:underline"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => remove(p.id)}
                    className="text-red-600 hover:underline"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <form
            onSubmit={submit}
            className="bg-[#DFD0B8] p-6 rounded-xl w-full max-w-md"
          >
            <h2 className="text-xl font-extrabold mb-4">
              {editingId ? "Edit Product" : "Add Product"}
            </h2>

            <input
              className="w-full mb-3 p-3 rounded-lg"
              placeholder="Title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <input
              className="w-full mb-3 p-3 rounded-lg"
              placeholder="Category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              required
            />

            <input
              type="number"
              className="w-full mb-3 p-3 rounded-lg"
              placeholder="Price"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
              required
            />

            <input
              className="w-full mb-4 p-3 rounded-lg"
              placeholder="Image URL"
              value={form.image}
              onChange={(e) =>
                setForm({ ...form, image: e.target.value })
              }
            />

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#153448] text-white rounded-lg font-bold"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
