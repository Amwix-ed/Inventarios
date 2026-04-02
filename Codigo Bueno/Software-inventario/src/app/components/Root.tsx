import { Outlet, useNavigate, useLocation } from "react-router";
import { useEffect } from "react";
import { AuthManager } from "../services/DesignPatterns";

export function Root() {
  const navigate = useNavigate();
  const location = useLocation();
  const authManager = AuthManager.getInstance();

  useEffect(() => {
    // Si no está autenticado y no está en login, redirigir
    if (!authManager.isAuthenticated() && location.pathname !== "/") {
      navigate("/");
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Outlet />
    </div>
  );
}
