import { useEffect, useState } from "react";
import api from "../../api/api";
import toast from "react-hot-toast";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);

  const fetchUsers = async () => {
    const res = await api.get("/users");
    setUsers(res.data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBlock = async (user) => {
    try {
      await api.patch(`/users/${user.id}`, {
        isBlocked: !user.isBlocked,
      });

      toast.success(
        user.isBlocked ? "User unblocked" : "User blocked"
      );

      fetchUsers();
    } catch (err) {
      toast.error("Action failed");
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#153448] mb-6">
        Users
      </h1>

      <ul className="space-y-3">
        {users.map(user => (
          <li
            key={user.id}
            className="bg-white/60 p-4 rounded flex justify-between items-center"
          >
            <div>
              <p className="font-bold text-[#153448]">
                {user.email}
              </p>
              <p className="text-sm text-[#3C5B6F]">
                ID: {user.id}
              </p>
              <p
                className={`text-xs font-semibold mt-1 ${
                  user.isBlocked ? "text-red-600" : "text-green-600"
                }`}
              >
                {user.isBlocked ? "Blocked" : "Active"}
              </p>
            </div>

            <button
              onClick={() => toggleBlock(user)}
              className={`px-4 py-2 rounded text-white ${
                user.isBlocked
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {user.isBlocked ? "Unblock" : "Block"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminUsers;
