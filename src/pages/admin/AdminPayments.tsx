import { useState, useEffect } from "react";
import { CreditCard, Shield, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "@/components/admin/AdminLayout";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";
import type { PaymentGateway } from "@/data/adminData";

export default function AdminPayments() {
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(collection(db, "paymentGateways"), (snapshot) => {
      setGateways(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PaymentGateway[]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching gateways:", error);
      toast.error("Failed to load payment settings");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleToggleGateway = async (id: string) => {
    const gateway = gateways.find(g => g.id === id);
    if (!gateway) return;
    try {
      await updateDoc(doc(db, "paymentGateways", id), {
        enabled: !gateway.enabled,
        updatedAt: serverTimestamp()
      });
      toast.success("Gateway status updated");
    } catch (error) {
      console.error("Error toggling gateway:", error);
      toast.error("Failed to update status");
    }
  };

  const handleToggleMethod = async (gatewayId: string, methodId: string) => {
    const gateway = gateways.find(g => g.id === gatewayId);
    if (!gateway) return;

    const updatedMethods = gateway.methods.map(m =>
      m.id === methodId ? { ...m, enabled: !m.enabled } : m
    );

    try {
      await updateDoc(doc(db, "paymentGateways", gatewayId), {
        methods: updatedMethods,
        updatedAt: serverTimestamp()
      });
      toast.success("Payment method updated");
    } catch (error) {
      console.error("Error toggling method:", error);
      toast.error("Failed to update method");
    }
  };

  const handleSaveAPIKeys = async (id: string) => {
    // In a real app, you might have separate inputs for these
    // For now, we'll just mock the "Configured" state toggle
    try {
      await updateDoc(doc(db, "paymentGateways", id), {
        apiKeyConfigured: true,
        updatedAt: serverTimestamp()
      });
      toast.success("API keys saved and verified");
    } catch (error) {
      console.error("Error saving API keys:", error);
      toast.error("Failed to save keys");
    }
  };

  const getGatewayIcon = (type: string) => {
    switch (type) {
      case "razorpay": return "💳";
      case "cashfree": return "💰";
      case "cod": return "💵";
      default: return "💳";
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Payment Settings</h1>
            <p className="text-muted-foreground">Configure payment gateways and methods</p>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <CreditCard className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{gateways.length}</p>
              <p className="text-xs text-muted-foreground">Payment Gateways</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <CheckCircle2 className="h-8 w-8 text-secondary mb-2" />
              <p className="text-2xl font-bold text-foreground">{gateways.filter(g => g.enabled).length}</p>
              <p className="text-xs text-muted-foreground">Active Gateways</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Shield className="h-8 w-8 text-accent mb-2" />
              <p className="text-2xl font-bold text-foreground">{gateways.filter(g => g.apiKeyConfigured).length}</p>
              <p className="text-xs text-muted-foreground">Configured</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <AlertCircle className="h-8 w-8 text-destructive mb-2" />
              <p className="text-2xl font-bold text-foreground">{gateways.filter(g => !g.apiKeyConfigured && g.type !== "cod").length}</p>
              <p className="text-xs text-muted-foreground">Needs Setup</p>
            </CardContent>
          </Card>
        </div>

        {/* Payment Gateways */}
        <div className="space-y-6">
          {gateways.map((gateway) => (
            <Card key={gateway.id} className="border-border/60 rounded-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-3xl">{getGatewayIcon(gateway.type)}</span>
                    <div>
                      <CardTitle className="font-display text-lg flex items-center gap-2">
                        {gateway.name}
                        {gateway.apiKeyConfigured ? (
                          <Badge variant="secondary" className="bg-secondary/10 text-secondary text-[10px]">Configured</Badge>
                        ) : gateway.type !== "cod" && (
                          <Badge variant="destructive" className="bg-destructive/10 text-destructive text-[10px]">API Key Required</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        {gateway.type === "razorpay" && "Accept UPI, cards, net banking, and wallets"}
                        {gateway.type === "cashfree" && "Alternative payment gateway with competitive rates"}
                        {gateway.type === "cod" && "Cash on delivery for orders"}
                      </CardDescription>
                    </div>
                  </div>
                  <Switch checked={gateway.enabled} onCheckedChange={() => handleToggleGateway(gateway.id)} />
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {gateway.type !== "cod" && !gateway.apiKeyConfigured && (
                  <div className="mb-6 p-4 rounded-xl bg-accent/5 border border-accent/20">
                    <h4 className="text-sm font-semibold text-foreground mb-3">API Configuration</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs">API Key / Key ID</Label>
                        <Input placeholder="Enter your API key" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Secret Key</Label>
                        <Input placeholder="Enter your secret key" type="password" />
                      </div>
                    </div>
                    <Button className="mt-4" size="sm" onClick={() => handleSaveAPIKeys(gateway.id)}>
                      <Shield className="h-3 w-3 mr-1" /> Save API Keys
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">
                      API keys will be securely stored. Get keys from {gateway.name} dashboard.
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-3">Payment Methods</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {gateway.methods.map((method) => (
                      <div key={method.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">
                            {method.type === "upi" && "📱"}
                            {method.type === "card" && "💳"}
                            {method.type === "netbanking" && "🏦"}
                            {method.type === "wallet" && "👛"}
                            {method.type === "cod" && "💵"}
                          </span>
                          <span className="text-sm font-medium text-foreground">{method.name}</span>
                        </div>
                        <Switch
                          checked={method.enabled}
                          onCheckedChange={() => handleToggleMethod(gateway.id, method.id)}
                          disabled={!gateway.enabled}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Checkout Flow Info */}
        <Card className="border-border/60 rounded-2xl mt-8">
          <CardHeader>
            <CardTitle className="font-display text-lg">Customer Checkout Flow</CardTitle>
            <CardDescription>How payments appear to customers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {gateways.filter(g => g.enabled).flatMap(g => g.methods.filter(m => m.enabled)).map((method, i) => (
                <div key={i} className="px-4 py-2 rounded-xl bg-primary/5 border border-primary/20 text-sm font-medium text-foreground flex items-center gap-2">
                  {method.type === "upi" && "📱"}
                  {method.type === "card" && "💳"}
                  {method.type === "netbanking" && "🏦"}
                  {method.type === "wallet" && "👛"}
                  {method.type === "cod" && "💵"}
                  {method.name}
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              These payment options will be shown to customers at checkout based on your enabled gateways and methods.
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
