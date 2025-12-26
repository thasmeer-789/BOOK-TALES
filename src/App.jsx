import React from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "./Components/Layout";

import Home from "./Pages/Home";
import Category from "./Pages/Category";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Profile from "./Pages/Profile";
import Cart from "./Pages/Cart";
import Wishlist from "./Pages/Wishlist";
import ProductDetails from "./Pages/productDetails";
import Checkout from "./Pages/checkout";
import Payment from "./Pages/payment";
import Orders from "./Pages/orders";
import OrderDetails from "./Pages/orderDetails";
import OrderSuccess from "./Pages/orderSuccess";


import { Toaster } from "react-hot-toast";

function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            border: "3px solid black",
            fontWeight: "bold",
          },
        }}
      />

      <Routes>
        {/* 🔒 PAGES WITH NAVBAR + FOOTER */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/category/:id" element={<Category />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/order-success/:id" element={<OrderSuccess />} />
        </Route>
         
        {/* 🔓 AUTH PAGES (NO NAVBAR) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
       


      </Routes>
    </>
  );
}

export default App;
