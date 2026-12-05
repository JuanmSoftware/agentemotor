import { useState } from 'react';
import { ShieldCheck, ArrowRight, PlayCircle } from 'lucide-react';

export default function LoginScreen({ onLogin, onEnterDemo, loading }) {
  const [email, setEmail] = useState('asesor@agentemotor.co');
  const [password, setPassword] = useState('••••••••••••');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Ingresa tu correo electrónico corporativo.');
      return;
    }
    await onLogin({ email: email.trim(), password });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-[#0F1E36] flex items-center justify-center text-white shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#111827] leading-none">
              Agente Motor
            </h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Gestión de Pólizas y Renovaciones Vehiculares
            </p>
          </div>
        </div>

        {/* Minimalist Auth Card */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs p-7 sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#111827]">
              Iniciar sesión
            </h2>
            <p className="text-sm text-[#6B7280] mt-1">
              Accede al workspace operativo de cartera automotriz.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-[#111827] mb-1.5"
              >
                Correo corporativo
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@aseguradora.co"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] transition-colors"
                disabled={loading}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#111827]"
                >
                  Contraseña
                </label>
                <span className="text-xs text-[#6B7280]">SSO / Local</span>
              </div>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] transition-colors"
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-medium px-4 py-2.5 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Conectando...' : 'Iniciar Sesión'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5E7EB]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2.5 text-[#6B7280]">o continúa sin servidor</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onEnterDemo}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-[#111827] text-sm font-medium px-4 py-2.5 transition-colors cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#1E3A8A]" />
            Explorar Demo Interactiva
          </button>
        </div>

        <p className="text-center text-xs text-[#6B7280] mt-6">
          Agente Motor · Plataforma de Retención y Control Regulatorio
        </p>
      </div>
    </div>
  );
}
