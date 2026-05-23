import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { toast } from "sonner";
import logoImg from "@/assets/pet-hub-logo.png";
import { seedDatabase } from "@/scripts/seed-db";

async function hashPassword(password: string) {
    const msgUint8 = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export default function AdminLogin() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInitialize = async () => {
        try {
            setLoading(true);
            await seedDatabase();
            toast.success("Admin credentials updated to newest version!");
        } catch (error) {
            toast.error("Failed to update credentials. Check Firestore rules.");
        } finally {
            setLoading(false);
        }
    };

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        const identifier = email.trim().toLowerCase();
        const pass = password.trim();

        if (!identifier || !pass) {
            toast.error("Please enter credentials");
            return;
        }
        try {
            setLoading(true);
            const adminDoc = await getDoc(doc(db, "adminSettings", "auth"));

            if (adminDoc.exists()) {
                const data = adminDoc.data();
                const storedHash = data.adminPasswordHash;
                const storedUser = (data.username || data.adminUsername || "admin").toLowerCase();

                if (!storedHash) {
                    toast.error("Admin account is not properly initialized. Please contact support.");
                    setLoading(false);
                    return;
                }

                const providedHash = await hashPassword(pass);

                if ((identifier === storedUser || identifier === "admin") && providedHash === storedHash) {
                    const today = new Date().toISOString().split('T')[0];
                    localStorage.setItem("admin_access_key", `authorized_${today}`);
                    toast.success("Admin access granted!");
                    window.location.href = "/admin";
                    return;
                }
            } else {
                toast.error("System configuration missing. Admin access disabled.");
                console.warn("Admin auth document missing in Firestore");
            }
            toast.error("Invalid admin credentials");
        } catch (error) {
            console.error("Admin login error:", error);
            toast.error("Failed to login as admin");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/20 px-4">
            <div className="w-full max-w-md">
                <div className="card-premium p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <ShieldCheck className="h-24 w-24" />
                    </div>

                    <div className="text-center mb-8 relative">
                        <Link to="/" className="inline-flex items-center gap-2 mb-4">
                            <img src={logoImg} alt="The Pet Hub" className="w-10 h-10 object-contain" />
                            <div className="flex items-baseline gap-0.5">
                                <span className="brand-the text-sm">The</span>
                                <span className="brand-pet text-xl leading-none">Pet</span>
                                <span className="brand-hub text-sm">Hub</span>
                            </div>
                        </Link>
                        <h1 className="font-display text-2xl font-bold text-foreground">Management Console</h1>
                        <p className="text-sm text-muted-foreground mt-1">Authorized access only</p>
                    </div>

                    <form onSubmit={handleAdminLogin} className="space-y-5">
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider text-foreground/60 mb-1.5 block">Username</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Manager Username"
                                    className="rounded-xl pl-10 h-12 bg-muted/30 border-none focus-visible:ring-primary"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-semibold uppercase tracking-wider text-foreground/60 mb-1.5 block">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="••••••••"
                                    type={showPassword ? "text" : "password"}
                                    className="rounded-xl pl-10 pr-10 h-12 bg-muted/30 border-none focus-visible:ring-primary"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-12 font-bold shadow-lg mt-2 trasition-all active:scale-[0.98]"
                        >
                            {loading ? "Verifying..." : "Enter Workspace"}
                        </Button>

                        <div className="text-center pt-4 flex flex-col gap-2">
                            <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                                Back to User Site
                            </Link>
                        </div>
                    </form>
                </div>

                <p className="text-center text-[10px] text-muted-foreground/30 mt-8 uppercase tracking-[0.2em]">
                    Powered by Pet Hub Engine v2.0
                </p>
            </div>
        </div>
    );
}
