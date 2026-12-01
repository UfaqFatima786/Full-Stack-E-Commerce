import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api, getToken, setToken } from "../lib/api";
import AdminLayout from "./AdminLayout";
import AdminLogin from "./pages/AdminLogin";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import Subscribers from "./pages/Subscribers";
import "./admin.css";

export default function AdminApp() {
  const [state, setState] = useState({ loading: true, user: null, isAdmin: false });

  const fetchRole = useCallback(async () => {
    if (!getToken()) {
      return { loading: false, user: null, isAdmin: false };
    }
    try {
      const { user } = await api.get("/auth/me");
      return { loading: false, user, isAdmin: user.role === "admin" };
    } catch (error) {
      if (error.status === 401) setToken(null);
      return { loading: false, user: null, isAdmin: false };
    }
  }, []);

  const checkRole = useCallback(async () => {
    setState(await fetchRole());
  }, [fetchRole]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const nextState = await fetchRole();
      if (active) setState(nextState);
    };
    void initialize();
    return () => {
      active = false;
    };
  }, [fetchRole]);

  const signOut = async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    setToken(null);
    setState({ loading: false, user: null, isAdmin: false });
  };

  if (state.loading) {
    return <div className="adm-center"><p className="adm-muted">Loading admin…</p></div>;
  }

  return (
    <Routes>
      <Route
        path="login"
        element={
          state.isAdmin ? (
            <Navigate to="/admin" replace />
          ) : (
            <AdminLogin user={state.user} onSignOut={signOut} onLoggedIn={checkRole} />
          )
        }
      />
      <Route
        element={
          state.isAdmin ? (
            <AdminLayout user={state.user} onSignOut={signOut} />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="customers" element={<Customers />} />
        <Route path="subscribers" element={<Subscribers />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
