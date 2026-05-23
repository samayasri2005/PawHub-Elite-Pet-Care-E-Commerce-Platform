import { useState, useEffect } from "react";
import { Crown, Check, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import type { MembershipPlan } from "@/data/adminData";

export default function Membership() {
    const [plans, setPlans] = useState<MembershipPlan[]>([]);
    const [loading, setLoading] = useState(true);
    const { profile, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const q = query(collection(db, "membershipPlans"), where("enabled", "==", true));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPlans(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as MembershipPlan[]);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleJoin = async (plan: MembershipPlan) => {
        if (!user) {
            toast.info("Please login to join a membership");
            navigate("/login");
            return;
        }

        // Redirect to simulated Stripe payment gateway
        navigate(`/payment-gateway?type=membership&plan=${encodeURIComponent(plan.name)}&amount=${plan.price}`);
    };

    return (
        <div className="min-h-screen pt-32 md:pt-36 pb-20 bg-gradient-to-b from-background to-muted/20">
            <div className="container-custom">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-4">
                        <Crown className="h-3 w-3" /> Pawsome Rewards
                    </div>
                    <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                        Level Up Your Pet Parenting
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Join our exclusive membership plans to unlock premium benefits, extra discounts, and priority care for your furry friends.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-8">
                        {plans.map((plan) => (
                            <Card
                                key={plan.id}
                                className={`border-border/60 rounded-3xl overflow-hidden relative transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${profile?.membershipPlan === plan.name ? "ring-2 ring-primary ring-offset-4" : ""
                                    }`}
                            >
                                {profile?.membershipPlan === plan.name && (
                                    <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1">
                                        <Sparkles className="h-3 w-3" /> My Active Plan
                                    </div>
                                )}

                                <CardHeader className="bg-muted/30 pb-8 pt-10">
                                    <CardTitle className="font-display text-2xl font-bold">{plan.name}</CardTitle>
                                    <CardDescription className="text-primary font-medium tracking-wide uppercase text-[10px] mt-1">
                                        {plan.duration.toUpperCase()} ACCESS
                                    </CardDescription>
                                    <div className="mt-6 flex items-baseline gap-1">
                                        <span className="text-4xl font-bold text-foreground">₹{plan.price}</span>
                                        <span className="text-muted-foreground">/{plan.duration === "monthly" ? "mo" : plan.duration === "quarterly" ? "3mo" : "yr"}</span>
                                    </div>
                                </CardHeader>

                                <CardContent className="pt-8 pb-10 space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center">
                                                <Check className="h-3 w-3 text-secondary" />
                                            </div>
                                            <span className="text-sm font-semibold text-foreground">{plan.discountPercent}% OFF on all products</span>
                                        </div>
                                        {plan.priorityDelivery && (
                                            <div className="flex items-center gap-3">
                                                <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center">
                                                    <Check className="h-3 w-3 text-secondary" />
                                                </div>
                                                <span className="text-sm text-foreground">Priority delivery processing</span>
                                            </div>
                                        )}
                                        {plan.earlyOfferAccess && (
                                            <div className="flex items-center gap-3">
                                                <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center">
                                                    <Check className="h-3 w-3 text-secondary" />
                                                </div>
                                                <span className="text-sm text-foreground">12h Early access to flash deals</span>
                                            </div>
                                        )}
                                        {plan.benefits.map((benefit, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center">
                                                    <Check className="h-3 w-3 text-secondary" />
                                                </div>
                                                <span className="text-sm text-foreground">{benefit}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <Button
                                        onClick={() => handleJoin(plan)}
                                        disabled={profile?.membershipPlan === plan.name}
                                        className={`w-full rounded-2xl h-12 font-semibold ${profile?.membershipPlan === plan.name
                                            ? "bg-secondary text-secondary-foreground hover:bg-secondary"
                                            : "bg-primary hover:bg-primary/90 text-primary-foreground"
                                            }`}
                                    >
                                        {profile?.membershipPlan === plan.name ? "Active Plan" : "Upgrade Now"}
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                <div className="mt-20 p-8 rounded-[2.5rem] bg-accent/5 border border-accent/10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                            <ShieldCheck className="h-8 w-8" />
                        </div>
                        <div>
                            <h3 className="font-display font-bold text-xl mb-1">Safe & Reliable Payments</h3>
                            <p className="text-muted-foreground text-sm">Cancel your membership anytime from your account settings. No hidden charges.</p>
                        </div>
                    </div>
                    <Button variant="outline" className="rounded-xl px-8 h-12" asChild>
                        <a href="/contact">Learn More</a>
                    </Button>
                </div>
            </div>
        </div>
    );
}
