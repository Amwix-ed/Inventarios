import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ApiService } from "../services/ApiService";
import { AuthManager } from "../services/DesignPatterns";
import { toast } from "sonner";
import { Lock, User, Mail, UserPlus } from "lucide-react";

export function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const api = ApiService.getInstance();
  const authManager = AuthManager.getInstance();

  useEffect(() => {
    if (authManager.isAuthenticated()) {
      navigate("/dashboard");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        console.log('🔐 Intentando login con:', { email });
        const data = await api.login(email, password);
        console.log('✅ Login exitoso:', data);
        toast.success(`¡Bienvenido ${data.user.name}!`);
        navigate("/dashboard");
      } else {
        console.log('📝 Intentando registro con:', { email, name, role });
        await api.signup(email, password, name, role);
        console.log('✅ Registro exitoso');
        toast.success("¡Cuenta creada! Ahora puedes iniciar sesión.");
        setIsLogin(true);
        setPassword("");
      }
    } catch (error: any) {
      console.error('❌ Error en autenticación:', error);
      const errorMessage = error.message || "Error en la operación";
      toast.error(errorMessage);
      
      // Mostrar más información en consola para debugging
      if (!errorMessage.includes('encontrado')) {
        console.log('💡 Sugerencia: Verifica que el servidor backend esté corriendo en http://localhost:3001');
        console.log('💡 Verifica que la base de datos tenga los usuarios insertados');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (userType: 'admin' | 'manager' | 'user') => {
    const credentials = {
      admin: { email: 'admin@test.com', password: 'admin123' },
      manager: { email: 'manager@test.com', password: 'manager123' },
      user: { email: 'user@test.com', password: 'user123' }
    };
    setEmail(credentials[userType].email);
    setPassword(credentials[userType].password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Sistema de Inventario
            </h1>
            <p className="text-gray-600">
              {isLogin ? "Inicia sesión en tu cuenta" : "Crea una nueva cuenta"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Juan Pérez"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="tu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rol
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="user">Usuario</option>
                  <option value="manager">Gerente</option>
                  <option value="admin">Administrador</option>
                </select>
                <p className="mt-2 text-xs text-gray-500">
                  Admin: acceso total | Gerente: crear/editar | Usuario: solo lectura
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                "Procesando..."
              ) : isLogin ? (
                <>
                  <Lock className="w-5 h-5" />
                  Iniciar Sesión
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  Registrarse
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setPassword("");
                setEmail("");
                setName("");
              }}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              {isLogin
                ? "¿No tienes cuenta? Regístrate"
                : "¿Ya tienes cuenta? Inicia sesión"}
            </button>
          </div>

          {isLogin && (
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
              <p className="text-sm font-bold text-gray-800 mb-3 text-center">
                🚀 Inicio Rápido - Haz clic para autocompletar
              </p>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('admin')}
                  className="w-full bg-red-100 hover:bg-red-200 text-red-800 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-between"
                >
                  <span>👑 Administrador</span>
                  <span className="text-xs">admin@test.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('manager')}
                  className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-between"
                >
                  <span>👨‍💼 Gerente</span>
                  <span className="text-xs">manager@test.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoCredentials('user')}
                  className="w-full bg-green-100 hover:bg-green-200 text-green-800 py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-between"
                >
                  <span>👤 Usuario</span>
                  <span className="text-xs">user@test.com</span>
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-3 text-center">
                💡 Si las cuentas no existen, regístrate primero para crear una.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}