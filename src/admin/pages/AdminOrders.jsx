import { useEffect, useState } from "react";
import api from "../../api/api";
import Pagination from "../../Components/Pagination";
const ORDERS_PER_PAGE = 5; 

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    api.get("/orders").then(res => setOrders(res.data));
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/orders/${id}`, { status });
    setOrders(
      orders.map(o =>
        o.id === id ? { ...o, status } : o
      )
    );
  };

  const totalPages = Math.ceil(
    orders.length / ORDERS_PER_PAGE
  );

  const startIndex =
    (currentPage - 1) * ORDERS_PER_PAGE;

  const endIndex =
    startIndex + ORDERS_PER_PAGE;

  const visibleOrders = orders.slice(
    startIndex,
    endIndex
  );

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#153448] mb-6">
        Orders
      </h1>

      {visibleOrders.map(order => (
        <div
          key={order.id}
          className="bg-white/60 p-4 rounded mb-4"
        >
          <p className="font-bold text-[#153448]">
            Order #{order.id}
          </p>

          <p className="text-sm">
            Total: ₹{order.total}
          </p>

          <select
            value={order.status}
            onChange={(e) =>
              updateStatus(order.id, e.target.value)
            }
            className="mt-2 border rounded px-2 py-1"
          >
            <option>PENDING</option>
            <option>PAID</option>
            <option>SHIPPED</option>
            <option>DELIVERED</option>
          </select>
        </div>
      ))}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default AdminOrders;
