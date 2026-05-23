import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, CreditCard, CheckCircle2, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import logoImg from "@/assets/pet-hub-logo.png";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp, setDoc, getDoc, addDoc, collection } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

export default function PaymentGateway() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user, profile } = useAuth();
    const { clearCart } = useCart();

    const type = searchParams.get("type"); // 'membership' or 'order'
    const amount = parseFloat(searchParams.get("amount") || "0");
    const planName = searchParams.get("plan");
    const orderDataRaw = localStorage.getItem("pending_order_data");

    const [status, setStatus] = useState<"input" | "processing" | "success">("input");
    const [cardNumber, setCardNumber] = useState("");
    const [expiry, setExpiry] = useState("");
    const [cvv, setCvv] = useState("");

    const handleSimulatePayment = async () => {
        if (cardNumber.length < 16) {
            toast.error("Please enter a valid card number");
            return;
        }

        setStatus("processing");

        // Simulate network delay
        await new Promise(r => setTimeout(r, 2500));

        try {
            if (type === "membership" && planName && user) {
                await updateDoc(doc(db, "users", user.uid), {
                    membershipPlan: planName,
                    updatedAt: serverTimestamp()
                });
                // Log the payment in a 'payments' collection
                await addDoc(collection(db, "payments"), {
                    userId: user.uid,
                    amount,
                    type: "membership",
                    plan: planName,
                    status: "completed",
                    createdAt: serverTimestamp()
                });
            } else if (type === "order" && orderDataRaw) {
                const orderData = JSON.parse(orderDataRaw);
                // Actually save the order now
                const docRef = await addDoc(collection(db, "orders"), {
                    ...orderData,
                    status: "paid",
                    paymentStatus: "completed",
                    paidAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });
                localStorage.removeItem("pending_order_data");
                clearCart();
            }

            setStatus("success");
            toast.success("Payment processed successfully!");

            // Auto redirect after success message
            setTimeout(() => {
                navigate(type === "membership" ? "/account" : "/tracking");
            }, 3000);

        } catch (error) {
            console.error("Payment finalization failed:", error);
            toast.error("Failed to finalize transaction");
            setStatus("input");
        }
    };

    if (status === "success") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-6">
                <div className="text-center max-w-sm">
                    <div className="w-20 h-20 bg-secondary/10 text-secondary rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
                        <CheckCircle2 className="h-10 w-10" />
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Payment Successful!</h1>
                    <p className="text-muted-foreground mb-8">Your transaction has been verified. Redirecting you back to The Pet Hub...</p>
                    <Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/20 flex flex-col">
            <div className="container-custom max-w-lg py-12 flex-1 flex flex-col items-center justify-center">
                <div className="w-full bg-card rounded-[2rem] shadow-2xl overflow-hidden border border-border/40">
                    {/* Header */}
                    <div className="p-8 bg-zinc-950 text-white flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <img src={logoImg} className="w-8 h-8 invert" alt="Logo" />
                            <span className="font-display font-bold">Secure Checkout</span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3" /> PCI COMPLIANT
                        </div>
                    </div>

                    <div className="p-8 pt-10">
                        {status === "processing" ? (
                            <div className="text-center py-20">
                                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
                                <h2 className="text-xl font-bold mb-1">Processing Request...</h2>
                                <p className="text-sm text-muted-foreground">Please do not refresh or close this window.</p>
                            </div>
                        ) : (
                            <>
                                <div className="mb-10">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Payable Amount</p>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-4xl font-display font-bold">₹{amount.toLocaleString()}</span>
                                        <span className="text-xs text-muted-foreground">INR</span>
                                    </div>
                                    <div className="mt-4 p-3 rounded-xl bg-muted/30 border border-border/50 text-sm">
                                        <span className="text-muted-foreground">Paying for: </span>
                                        <span className="font-semibold text-foreground italic">
                                            {type === "membership" ? `Membership Plan (${planName})` : "Store Order Fulfillment"}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="text-xs font-semibold uppercase text-muted-foreground block mb-2">Card Details</label>
                                        <div className="relative">
                                            <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                                            <Input
                                                placeholder="4242 4242 4242 4242"
                                                className="h-14 pl-12 rounded-2xl text-lg font-mono tracking-widest"
                                                maxLength={16}
                                                value={cardNumber}
                                                onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold uppercase text-muted-foreground block mb-2">Expiry</label>
                                            <Input
                                                placeholder="MM / YY"
                                                className="h-14 rounded-2xl text-center"
                                                maxLength={5}
                                                value={expiry}
                                                onChange={(e) => setExpiry(e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold uppercase text-muted-foreground block mb-2">CVC</label>
                                            <div className="relative">
                                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/40" />
                                                <Input
                                                    type="password"
                                                    placeholder="123"
                                                    className="h-14 pl-11 rounded-2xl text-center"
                                                    maxLength={3}
                                                    value={cvv}
                                                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handleSimulatePayment}
                                        disabled={!cardNumber || !expiry || !cvv}
                                        className="w-full h-14 rounded-2xl bg-zinc-950 hover:bg-zinc-900 text-white font-bold text-lg shadow-xl shadow-zinc-950/20 active:scale-[0.98] transition-all"
                                    >
                                        Authorize Payment <ChevronRight className="ml-2 h-5 w-5" />
                                    </Button>

                                    <p className="text-[10px] text-center text-muted-foreground max-w-[80%] mx-auto leading-relaxed">
                                        By clicking Authorize Payment, you agree to our Terms of Service. Your card data is encrypted and handled by Stripe (Simulated).
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="mt-8 flex items-center justify-center gap-8 opacity-30 grayscale pointer-events-none">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" className="h-3" alt="Visa" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" className="h-6" alt="Mastercard" />
                    <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/2560px-Stripe_Logo%2C_revised_2016.svg.png" className="h-6" alt="Stripe" />
                </div>
            </div>
        </div>
    );
}
