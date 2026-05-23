import { useState, useEffect } from "react";
import { Crown, Plus, Pencil, Save, X, Check, Sparkles, AlertCircle, Loader2, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminLayout from "@/components/admin/AdminLayout";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import type { MembershipPlan } from "@/data/adminData";
import { type UserProfile } from "@/context/AuthContext";

export default function AdminMembership() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [activeMembers, setActiveMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  const defaultPlanState: Partial<MembershipPlan> = {
    name: "", duration: "monthly", price: 199, discountPercent: 5, benefits: [],
    priorityDelivery: false, earlyOfferAccess: true, exclusiveContent: true, enabled: true
  };

  const [formData, setFormData] = useState<Partial<MembershipPlan>>(defaultPlanState);
  const [newBenefit, setNewBenefit] = useState("");

  useEffect(() => {
    let unsubPlans = () => { };
    let unsubMembers = () => { };

    try {
      setLoading(true);
      const qPlans = query(collection(db, "membershipPlans"), orderBy("price", "asc"));
      unsubPlans = onSnapshot(qPlans, (snapshot) => {
        const plansData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as MembershipPlan[];
        setPlans(plansData);
        setError(null);
      }, (err) => {
        console.error("Firestore plans error:", err);
        setError("Failed to load plans. Check database permissions or indexes.");
      });

      unsubMembers = onSnapshot(collection(db, "users"), (snapshot) => {
        const users = snapshot.docs.map(doc => ({
          uid: doc.id,
          ...doc.data()
        })) as unknown as UserProfile[];
        setActiveMembers(users.filter(u => u && u.membershipPlan));
        setLoading(false);
      }, (err) => {
        console.error("Firestore users error:", err);
        setLoading(false);
      });

    } catch (e: any) {
      console.error("Setup error:", e);
      setError(e.message || "Unknown setup error");
      setLoading(false);
    }

    return () => {
      unsubPlans();
      unsubMembers();
    };
  }, []);

  const handleTogglePlan = async (id: string) => {
    const plan = plans.find(p => p.id === id);
    if (!plan) return;
    try {
      await updateDoc(doc(db, "membershipPlans", id), {
        enabled: !plan.enabled,
        updatedAt: serverTimestamp()
      });
      toast.success("Plan status updated");
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleOpenCreate = () => {
    setEditingPlanId(null);
    setFormData(defaultPlanState);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (plan: MembershipPlan) => {
    setEditingPlanId(plan.id);
    setFormData({ ...plan });
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.error("Please enter a plan name");
      return;
    }

    try {
      const planData = {
        name: formData.name || "",
        duration: formData.duration || "monthly",
        price: Number(formData.price) || 0,
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
        benefits: formData.benefits || [],
        discountPercent: Number(formData.discountPercent) || 0,
        priorityDelivery: !!formData.priorityDelivery,
        earlyOfferAccess: !!formData.earlyOfferAccess,
        exclusiveContent: !!formData.exclusiveContent,
        enabled: formData.enabled ?? true,
        updatedAt: serverTimestamp(),
      };

      if (editingPlanId) {
        await updateDoc(doc(db, "membershipPlans", editingPlanId), planData);
        toast.success("Plan updated successfully!");
      } else {
        (planData as any).createdAt = serverTimestamp();
        await addDoc(collection(db, "membershipPlans"), planData);
        toast.success("Plan created successfully!");
      }

      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error saving plan:", error);
      toast.error("Failed to save plan");
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan? This action cannot be undone.")) return;
    try {
      await deleteDoc(doc(db, "membershipPlans", id));
      toast.success("Plan deleted successfully");
    } catch (error) {
      toast.error("Failed to delete plan");
    }
  };

  const addBenefit = () => {
    if (!newBenefit.trim()) return;
    setFormData(prev => ({ ...prev, benefits: [...(prev.benefits || []), newBenefit.trim()] }));
    setNewBenefit("");
  };

  if (error) {
    return (
      <AdminLayout>
        <div className="h-[80vh] flex flex-col items-center justify-center p-6 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-6 max-w-sm">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry Connection</Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Membership Plans</h1>
            <p className="text-muted-foreground">Manage subscription plans and member benefits</p>
          </div>
          <Button onClick={handleOpenCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Create Plan
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">{editingPlanId ? 'Edit' : 'Create'} Membership Plan</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Plan Name</Label>
                    <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g., Pawsome Pro" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Select value={formData.duration} onValueChange={(v: any) => setFormData(prev => ({ ...prev, duration: v }))}>
                      <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Price (₹)</Label>
                    <Input type="number" value={formData.price} onChange={(e) => setFormData(prev => ({ ...prev, price: Number(e.target.value) }))} className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label>Original Price</Label>
                    <Input type="number" value={formData.originalPrice || ""} onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: Number(e.target.value) || undefined }))} placeholder="Optional" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label>Discount %</Label>
                    <Input type="number" value={formData.discountPercent} onChange={(e) => setFormData(prev => ({ ...prev, discountPercent: Number(e.target.value) }))} className="rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Benefits</Label>
                  <div className="flex gap-2">
                    <Input value={newBenefit} onChange={(e) => setNewBenefit(e.target.value)} placeholder="Add a benefit" className="rounded-xl" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addBenefit())} />
                    <Button type="button" size="sm" onClick={addBenefit} className="rounded-xl">Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(formData.benefits || []).map((b, i) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase flex items-center gap-1">
                        {b}
                        <button type="button" onClick={() => setFormData(prev => ({ ...prev, benefits: (prev.benefits || []).filter((_, idx) => idx !== i) }))} className="ml-1 hover:text-destructive">×</button>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="space-y-3 pt-2">
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">Special Features</Label>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <span className="text-sm font-medium">Priority Delivery</span>
                    <Switch checked={formData.priorityDelivery} onCheckedChange={(v) => setFormData(prev => ({ ...prev, priorityDelivery: v }))} />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <span className="text-sm font-medium">Early Offer Access</span>
                    <Switch checked={formData.earlyOfferAccess} onCheckedChange={(v) => setFormData(prev => ({ ...prev, earlyOfferAccess: v }))} />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <span className="text-sm font-medium">Exclusive Content</span>
                    <Switch checked={formData.exclusiveContent} onCheckedChange={(v) => setFormData(prev => ({ ...prev, exclusiveContent: v }))} />
                  </div>
                </div>
                <Button onClick={handleSubmit} className="w-full h-12 rounded-xl font-bold bg-primary shadow-lg shadow-primary/20">
                  {editingPlanId ? 'Save Changes' : 'Create Plan'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Crown className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{plans.length}</p>
              <p className="text-xs text-muted-foreground">Total Plans</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Sparkles className="h-8 w-8 text-secondary mb-2" />
              <p className="text-2xl font-bold text-foreground">{activeMembers.length}</p>
              <p className="text-xs text-muted-foreground">Active Members</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center mb-2">
                <span className="text-accent text-lg font-bold">₹</span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{plans.reduce((sum, p) => sum + (Number(p.price) || 0), 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Value</p>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Card key={plan.id} className={`border-border/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all ${!plan.enabled && "opacity-60 bg-muted/20"}`}>
                <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="font-display text-lg">{plan.name}</CardTitle>
                      <CardDescription className="text-[10px] uppercase font-bold tracking-wider text-primary">
                        {plan.duration.toUpperCase()} ACCESS
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeletePlan(plan.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Switch checked={plan.enabled} onCheckedChange={() => handleTogglePlan(plan.id)} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-3xl font-bold text-foreground">₹{plan.price}</span>
                    {plan.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through opacity-50">₹{plan.originalPrice}</span>
                    )}
                  </div>

                  <div className="space-y-2 mb-6">
                    {plan.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span className="text-foreground/80">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-border/50 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Store Discount</span>
                      <span className="font-bold text-emerald-600">{plan.discountPercent}% OFF</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Priority Support</span>
                      <span className={plan.priorityDelivery ? "font-bold text-primary" : "text-muted-foreground"}>{plan.priorityDelivery ? "ENABLED" : "NO"}</span>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-2 rounded-xl group" onClick={() => handleOpenEdit(plan)}>
                      <Pencil className="h-3.5 w-3.5 mr-2 group-hover:text-primary transition-colors" />
                      Edit Plan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {plans.length === 0 && !loading && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-3xl">
                <p className="text-muted-foreground">No membership plans found. Click "Create Plan" to get started.</p>
              </div>
            )}
          </div>
        )}

        {/* Active Members Preview */}
        {!loading && activeMembers.length > 0 && (
          <Card className="border-border/60 rounded-2xl mt-8 overflow-hidden shadow-sm">
            <CardHeader className="bg-muted/10 border-b border-border/50">
              <CardTitle className="font-display text-lg">Active Members</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/30 text-xs text-muted-foreground uppercase tracking-widest">
                      <th className="text-left p-4 font-bold">Customer</th>
                      <th className="text-left p-4 font-bold">Current Plan</th>
                      <th className="text-left p-4 font-bold">Spend (Total)</th>
                      <th className="text-left p-4 font-bold">Orders</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeMembers.map((customer) => (
                      <tr key={customer.uid} className="border-b border-border/40 hover:bg-muted/10 transition-colors">
                        <td className="p-4">
                          <p className="font-semibold text-foreground">{customer.displayName || (customer as any).name || "Member"}</p>
                          <p className="text-xs text-muted-foreground">{customer.email}</p>
                        </td>
                        <td className="p-4">
                          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase shadow-sm border border-emerald-100">
                            {customer.membershipPlan}
                          </span>
                        </td>
                        <td className="p-4 font-display font-medium text-foreground">₹{(customer.totalSpent || 0).toLocaleString()}</td>
                        <td className="p-4 font-medium text-muted-foreground">{customer.totalOrders || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
