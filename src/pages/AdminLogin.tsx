import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Shield, Lock, Mail, Loader2, Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ADMIN_EMAIL = "support@restara.com";

const AdminLogin = () => {
  const { loginAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Idempotent bootstrap so admin user always exists
    supabase.functions.invoke("bootstrap-admin").catch(() => {});
  }, []);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Please enter email and password");
      triggerShake();
      return;
    }

    if (cleanEmail !== ADMIN_EMAIL) {
      setError("Access denied. This account is not authorized.");
      triggerShake();
      return;
    }

    setLoading(true);
    try {
      let { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      // If account not yet provisioned, bootstrap then retry once
      if (signInError) {
        try {
          await supabase.functions.invoke("bootstrap-admin");
          const retry = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
          data = retry.data;
          signInError = retry.error;
        } catch {}
      }

      if (signInError || !data?.user) {
        setError("Invalid credentials. Please try again.");
        toast.error("Invalid email or password");
        triggerShake();
        setLoading(false);
        return;
      }

      // Verify admin role
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin");

      if (!roles || roles.length === 0) {
        await supabase.auth.signOut();
        setError("Access denied. You are not an admin.");
        toast.error("Access denied");
        triggerShake();
        setLoading(false);
        return;
      }

      loginAdmin();
      toast.success("Welcome back, Admin");
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
      toast.error(err.message || "Login failed");
      triggerShake();
      setLoading(false);
    }
  };

  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 10,
  }));

  return (
    <div
      className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-8"
      style={{ background: "linear-gradient(135deg, #0B1C2D 0%, #102A43 50%, #0B1C2D 100%)" }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full opacity-20"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              background: "hsl(200, 82%, 60%)",
              animation: `adminFloat ${p.duration}s ease-in-out ${p.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-10"
        style={{ background: "radial-gradient(circle, hsl(200, 82%, 60%) 0%, transparent 70%)" }}
      />

      <div
        className={cn(
          "relative z-10 w-full max-w-md transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          shake && "animate-admin-shake"
        )}
      >
        <form
          onSubmit={handleLogin}
          className="rounded-2xl p-7 sm:p-9 md:p-10 border"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "rgba(100,180,255,0.15)",
            boxShadow: "0 0 40px rgba(56,152,236,0.08), 0 25px 50px rgba(0,0,0,0.4)",
          }}
        >
          <div className="flex justify-center mb-6">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(56,152,236,0.2), rgba(56,152,236,0.05))",
                border: "1px solid rgba(100,180,255,0.2)",
              }}
            >
              <Shield className="w-8 h-8" style={{ color: "hsl(200, 82%, 60%)" }} />
            </div>
          </div>

          <h1
            className="text-center text-2xl md:text-3xl font-bold tracking-tight mb-1"
            style={{ color: "hsl(0, 0%, 95%)" }}
          >
            RESTARA Admin
          </h1>
          <p className="text-center text-sm mb-8" style={{ color: "rgba(255,255,255,0.45)" }}>
            Secure Control Panel Access
          </p>

          {/* Email */}
          <label
            className="block text-xs font-medium mb-2 tracking-wide uppercase"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            Email
          </label>
          <div className="relative mb-4">
            <Mail
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: "rgba(255,255,255,0.3)" }}
            />
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              placeholder="admin@restara.com"
              className="w-full h-11 pl-10 pr-4 rounded-lg text-sm outline-none transition-all duration-300 focus:ring-2"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(100,180,255,0.12)",
                color: "hsl(0, 0%, 92%)",
                caretColor: "hsl(200, 82%, 60%)",
              }}
              onFocus={(e) => { e.target.style.borderColor = "rgba(56,152,236,0.5)"; e.target.style.boxShadow = "0 0 15px rgba(56,152,236,0.15)"; }}
              onBlur={(e) => { e.target.style.borderColor = "rgba(100,180,255,0.12)"; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {/* Password */}
          <label
            className="block text-xs font-medium mb-2 tracking-wide uppercase"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            Password
          </label>
          <div className="relative mb-2">
            <Lock
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: "rgba(255,255,255,0.3)" }}
            />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Enter password"
              className="w-full h-11 pl-10 pr-11 rounded-lg text-sm outline-none transition-all duration-300 focus:ring-2"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(100,180,255,0.12)",
                color: "hsl(0, 0%, 92%)",
                caretColor: "hsl(200, 82%, 60%)",
              }}
              onFocus={(e) => { e.target.style.borderColor = "rgba(56,152,236,0.5)"; e.target.style.boxShadow = "0 0 15px rgba(56,152,236,0.15)"; }}
              onBlur={(e) => { e.target.style.borderColor = "rgba(100,180,255,0.12)"; e.target.style.boxShadow = "none"; }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
              style={{ color: "rgba(255,255,255,0.5)" }}
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-center text-xs mt-3 mb-1" style={{ color: "hsl(0, 84%, 65%)" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0"
            style={{
              background: "linear-gradient(135deg, hsl(200, 82%, 48%), hsl(205, 62%, 33%))",
              color: "white",
              boxShadow: "0 4px 20px rgba(56,152,236,0.35)",
            }}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Sign In Securely</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-center text-xs mt-8" style={{ color: "rgba(255,255,255,0.25)" }}>
            Protected by RESTARA Security
          </p>
        </form>
      </div>

      <style>{`
        @keyframes adminFloat {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.15; }
          25% { transform: translateY(-30px) translateX(10px); opacity: 0.3; }
          50% { transform: translateY(-15px) translateX(-10px); opacity: 0.15; }
          75% { transform: translateY(-40px) translateX(5px); opacity: 0.25; }
        }
        .animate-admin-shake { animation: adminShake 0.5s ease-in-out; }
        @keyframes adminShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;