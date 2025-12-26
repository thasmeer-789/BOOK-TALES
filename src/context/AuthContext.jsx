import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "../api/api";

export const AuthContext = createContext();
import toast from "react-hot-toast";


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(true);

  /* =========================
     LOAD USER ON REFRESH
  ========================= */
  useEffect(() => {
    const storedUser = localStorage.getItem("booktales_user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const register = async (userData) => {
    setAuthLoading(true);
    setAuthError("");

    try {
      // Check if email already exists
      const { data: existing } = await api.get(
        `/users?email=${userData.email}`
      );

      if (existing.length > 0) {
        throw new Error("Email already registered");
      }

      const newUser = {
        username: userData.username.trim(),
        email: userData.email.trim(),
        password: userData.password,

        role: "user",

        profileImage: "",
        address: [],
        cart: [],
        wishlist: [],
        orders: [],

        isBlocked: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.post("/users", newUser);
      toast.success("🎉 HERO REGISTERED!");


      return { success: true };
    } catch (error) {
      setAuthError(error.message );
        toast.error("Registration failed. Please try again.")
      return { success: false };

    } finally {
      setAuthLoading(false);
    }
  };

  const login = async (email, password) => {
    setAuthLoading(true);
    setAuthError("");

    try {
      const { data: users } = await api.get(
        `/users?email=${email}&password=${password}`
      );

      if (users.length === 0) {
        throw new Error("Invalid email or password");
      }

      if (users[0].isBlocked) {
        throw new Error("Your account has been blocked");
      }

      const loggedUser = users[0];

      localStorage.setItem(
        "booktales_user",
        JSON.stringify(loggedUser)
      );

      setUser(loggedUser);
      setIsAuthenticated(true);

      toast.success("🎉 HERO LOGIN! Welcome to the Book-Tales Universe 🌌")

      return { success: true, user: loggedUser };
    } catch (error) {
      setAuthError(error.message);
      toast.error("INVAILD HERO")
      return { success: false };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("booktales_user");
    setUser(null);
    setIsAuthenticated(false);
  };
  const updateUser = (updatedUser) => {
  setUser(updatedUser);
  localStorage.setItem("booktales_user", JSON.stringify(updatedUser));
};


  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        authLoading,
        authError,
        loading,
        login,
        register,
        logout,
        setAuthError,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);