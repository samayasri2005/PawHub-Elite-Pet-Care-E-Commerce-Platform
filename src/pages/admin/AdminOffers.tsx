import { useState, useEffect } from "react";
import { Percent, Plus, Trash2, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  type DocumentData
} from "firebase/firestore";

interface Offer {
  id: string;
  name: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  enabled: boolean;
  usageLimit: number;
  usedCount: number;
}

export default function AdminOffers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newOffer, setNewOffer] = useState<Partial<Offer>>({
    name: "", code: "", type: "percentage", value: 10, minOrderAmount: 500, enabled: true, usageLimit: 100
  });

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "offers"), orderBy("startDate", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOffers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Offer[]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching offers:", error);
      toast.error("Failed to load offers");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleToggleOffer = async (id: string) => {
    const offer = offers.find(o => o.id === id);
    if (!offer) return;
    try {
      await updateDoc(doc(db, "offers", id), {
        enabled: !offer.enabled,
        updatedAt: serverTimestamp()
      });
      toast.success("Offer status updated");
    } catch (error) {
      console.error("Error toggling offer:", error);
      toast.error("Failed to update status");
    }
  };

  const handleDeleteOffer = async (id: string) => {
    try {
      await deleteDoc(doc(db, "offers", id));
      toast.success("Offer deleted");
    } catch (error) {
      console.error("Error deleting offer:", error);
      toast.error("Failed to delete offer");
    }
  };

  const handleAddOffer = async () => {
    if (!newOffer.name || !newOffer.code) return;
    try {
      const offerData = {
        name: newOffer.name || "",
        code: (newOffer.code || "").toUpperCase(),
        type: newOffer.type || "percentage",
        value: Number(newOffer.value) || 10,
        minOrderAmount: Number(newOffer.minOrderAmount) || 500,
        maxDiscount: newOffer.maxDiscount ? Number(newOffer.maxDiscount) : null,
        startDate: newOffer.startDate || new Date().toISOString().split('T')[0],
        endDate: newOffer.endDate || new Date().toISOString().split('T')[0],
        enabled: newOffer.enabled ?? true,
        usageLimit: Number(newOffer.usageLimit) || 100,
        usedCount: 0,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "offers"), offerData);
      setNewOffer({ name: "", code: "", type: "percentage", value: 10, minOrderAmount: 500, enabled: true, usageLimit: 100 });
      setIsDialogOpen(false);
      toast.success("Offer created");
    } catch (error) {
      console.error("Error adding offer:", error);
      toast.error("Failed to create offer");
    }
  };

  const activeOffers = offers.filter(o => o.enabled);
  const totalUsage = offers.reduce((sum, o) => sum + o.usedCount, 0);

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Offers & Coupons</h1>
            <p className="text-muted-foreground">Create and manage promotional offers</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                <Plus className="h-4 w-4 mr-2" /> Create Offer
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Offer</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Offer Name</Label>
                    <Input value={newOffer.name} onChange={(e) => setNewOffer(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g., Summer Sale" />
                  </div>
                  <div className="space-y-2">
                    <Label>Coupon Code</Label>
                    <Input value={newOffer.code} onChange={(e) => setNewOffer(prev => ({ ...prev, code: e.target.value.toUpperCase() }))} placeholder="e.g., SUMMER20" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={newOffer.type} onValueChange={(v: "percentage" | "fixed") => setNewOffer(prev => ({ ...prev, type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{newOffer.type === "percentage" ? "Discount %" : "Amount ₹"}</Label>
                    <Input type="number" value={newOffer.value} onChange={(e) => setNewOffer(prev => ({ ...prev, value: Number(e.target.value) }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Min Order ₹</Label>
                    <Input type="number" value={newOffer.minOrderAmount} onChange={(e) => setNewOffer(prev => ({ ...prev, minOrderAmount: Number(e.target.value) }))} />
                  </div>
                </div>
                {newOffer.type === "percentage" && (
                  <div className="space-y-2">
                    <Label>Max Discount ₹ (optional)</Label>
                    <Input type="number" value={newOffer.maxDiscount || ""} onChange={(e) => setNewOffer(prev => ({ ...prev, maxDiscount: Number(e.target.value) || undefined }))} placeholder="e.g., 500" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input type="date" value={newOffer.startDate} onChange={(e) => setNewOffer(prev => ({ ...prev, startDate: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input type="date" value={newOffer.endDate} onChange={(e) => setNewOffer(prev => ({ ...prev, endDate: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Usage Limit</Label>
                  <Input type="number" value={newOffer.usageLimit} onChange={(e) => setNewOffer(prev => ({ ...prev, usageLimit: Number(e.target.value) }))} />
                </div>
                <Button onClick={handleAddOffer} className="w-full">Create Offer</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Percent className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{offers.length}</p>
              <p className="text-xs text-muted-foreground">Total Offers</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-secondary/5">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
                <span className="text-secondary text-lg">✓</span>
              </div>
              <p className="text-2xl font-bold text-secondary">{activeOffers.length}</p>
              <p className="text-xs text-muted-foreground">Active</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center mb-2">
                <span className="text-accent text-lg">#</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{totalUsage}</p>
              <p className="text-xs text-muted-foreground">Times Used</p>
            </CardContent>
          </Card>
        </div>

        {/* Offers List */}
        <div className="space-y-4">
          {offers.map((offer) => (
            <Card key={offer.id} className={`border-border/60 rounded-2xl ${!offer.enabled && "opacity-60"}`}>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center">
                      <span className="text-xl font-bold text-primary">
                        {offer.type === "percentage" ? `${offer.value}%` : `₹${offer.value}`}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{offer.name}</p>
                      <p className="text-sm font-mono text-primary bg-primary/5 px-2 py-0.5 rounded inline-block mt-1">{offer.code}</p>
                      <p className="text-xs text-muted-foreground mt-1">Min order: ₹{offer.minOrderAmount} {offer.maxDiscount && `• Max: ₹${offer.maxDiscount}`}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-sm font-bold text-foreground">{offer.usedCount}/{offer.usageLimit}</p>
                      <p className="text-[10px] text-muted-foreground">Used</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(offer.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                        <span>-</span>
                        <span>{new Date(offer.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      </div>
                    </div>
                    <Switch checked={offer.enabled} onCheckedChange={() => handleToggleOffer(offer.id)} />
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDeleteOffer(offer.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
