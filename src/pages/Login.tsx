import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Phone, Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { useNavigate, useLocation } from "react-router-dom";
import logoImg from "@/assets/pet-hub-logo.png";
import { seedDatabase } from "@/scripts/seed-db";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

async function hashPassword(password: string) {
  const msgUint8 = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export default function Login() {
  const [loading, setLoading] = useState(false);

  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || "/";

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
      toast.success("Signed in successfully!");
      navigate(from, { replace: true });
    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Failed to sign in with Google");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-md">
        <div className="card-premium p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <img src={logoImg} alt="The Pet Hub" className="w-10 h-10 object-contain" />
              <div className="flex items-baseline gap-0.5">
                <span className="brand-the text-sm">The</span>
                <span className="brand-pet text-xl leading-none">Pet</span>
                <span className="brand-hub text-sm">Hub</span>
              </div>
            </Link>
            <h1 className="font-display text-2xl font-bold text-foreground">Welcome Back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to access your account</p>
          </div>

          <div className="space-y-6">
            <Button
              variant="outline"
              className="w-full rounded-2xl h-14 font-semibold text-base border-primary/20 hover:bg-primary/5 hover:border-primary/40 transition-all flex items-center justify-center gap-3"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
              {loading ? "Authenticating..." : "Continue with Google"}
            </Button>

            <div className="text-center">
              <p className="text-xs text-muted-foreground px-4">
                By joining, you agree to our <Link to="/about" className="underline">Terms</Link> and <Link to="/about" className="underline">Privacy Policy</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
