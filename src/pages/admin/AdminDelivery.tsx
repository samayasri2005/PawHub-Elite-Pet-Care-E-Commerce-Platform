import { useState } from "react";
import { Truck, Plus, Pencil, Save, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import AdminLayout from "@/components/admin/AdminLayout";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
  type DocumentData
} from "firebase/firestore";
import { useEffect } from "react";
import type { DeliveryCity } from "@/data/adminData";

export default function AdminDelivery() {
  const [cities, setCities] = useState<DeliveryCity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCity, setEditingCity] = useState<DeliveryCity | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCity, setNewCity] = useState<Partial<DeliveryCity>>({
    name: "", enabled: true, deliveryCharge: 50, minOrderAmount: 500, estimatedDeliveryDays: "2-3 days"
  });

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "deliveryCities"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as DeliveryCity[]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching cities:", error);
      toast.error("Failed to load delivery settings");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleToggleCity = async (id: string) => {
    const city = cities.find(c => c.id === id);
    if (!city) return;
    try {
      await updateDoc(doc(db, "deliveryCities", id), {
        enabled: !city.enabled,
        updatedAt: serverTimestamp()
      });
      toast.success("City status updated");
    } catch (error) {
      console.error("Error toggling city:", error);
      toast.error("Failed to update status");
    }
  };

  const handleUpdateCity = async (city: DeliveryCity) => {
    try {
      await updateDoc(doc(db, "deliveryCities", city.id), {
        name: city.name,
        enabled: city.enabled,
        deliveryCharge: Number(city.deliveryCharge),
        minOrderAmount: Number(city.minOrderAmount),
        estimatedDeliveryDays: city.estimatedDeliveryDays,
        updatedAt: serverTimestamp()
      } as DocumentData);
      setEditingCity(null);
      toast.success("City settings saved");
    } catch (error) {
      console.error("Error updating city:", error);
      toast.error("Failed to save settings");
    }
  };

  const handleAddCity = async () => {
    if (!newCity.name) return;
    try {
      const cityData = {
        name: newCity.name || "",
        enabled: newCity.enabled ?? true,
        deliveryCharge: Number(newCity.deliveryCharge) || 50,
        minOrderAmount: Number(newCity.minOrderAmount) || 500,
        estimatedDeliveryDays: newCity.estimatedDeliveryDays || "2-3 days",
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "deliveryCities"), cityData);
      setNewCity({ name: "", enabled: true, deliveryCharge: 50, minOrderAmount: 500, estimatedDeliveryDays: "2-3 days" });
      setIsDialogOpen(false);
      toast.success("City added successfully");
    } catch (error) {
      console.error("Error adding city:", error);
      toast.error("Failed to add city");
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Delivery Settings</h1>
            <p className="text-muted-foreground">Manage delivery locations, charges, and estimates</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                <Plus className="h-4 w-4 mr-2" /> Add City
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Delivery City</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>City Name</Label>
                  <Input value={newCity.name} onChange={(e) => setNewCity(prev => ({ ...prev, name: e.target.value }))} placeholder="Enter city name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Delivery Charge (₹)</Label>
                    <Input type="number" value={newCity.deliveryCharge} onChange={(e) => setNewCity(prev => ({ ...prev, deliveryCharge: Number(e.target.value) }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Min Order (₹)</Label>
                    <Input type="number" value={newCity.minOrderAmount} onChange={(e) => setNewCity(prev => ({ ...prev, minOrderAmount: Number(e.target.value) }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Estimated Delivery</Label>
                  <Input value={newCity.estimatedDeliveryDays} onChange={(e) => setNewCity(prev => ({ ...prev, estimatedDeliveryDays: e.target.value }))} placeholder="e.g., 2-3 days" />
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={newCity.enabled} onCheckedChange={(v) => setNewCity(prev => ({ ...prev, enabled: v }))} />
                  <Label>Enable delivery to this city</Label>
                </div>
                <Button onClick={handleAddCity} className="w-full">Add City</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Truck className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{cities.length}</p>
              <p className="text-xs text-muted-foreground">Total Cities</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
                <span className="text-secondary text-lg">✓</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{cities.filter(c => c.enabled).length}</p>
              <p className="text-xs text-muted-foreground">Active Cities</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center mb-2">
                <span className="text-accent text-lg">₹</span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{Math.min(...cities.map(c => c.deliveryCharge))}</p>
              <p className="text-xs text-muted-foreground">Min Charge</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center mb-2">
                <span className="text-destructive text-lg">⏱</span>
              </div>
              <p className="text-2xl font-bold text-foreground">1-5</p>
              <p className="text-xs text-muted-foreground">Days Range</p>
            </CardContent>
          </Card>
        </div>

        {/* Cities List */}
        <Card className="border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-display text-lg">Delivery Locations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {cities.map((city) => (
                <div key={city.id} className="p-4 rounded-xl bg-muted/30 border border-border/50">
                  {editingCity?.id === city.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">City Name</Label>
                          <Input value={editingCity.name} onChange={(e) => setEditingCity({ ...editingCity, name: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Delivery Charge (₹)</Label>
                          <Input type="number" value={editingCity.deliveryCharge} onChange={(e) => setEditingCity({ ...editingCity, deliveryCharge: Number(e.target.value) })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Min Order (₹)</Label>
                          <Input type="number" value={editingCity.minOrderAmount} onChange={(e) => setEditingCity({ ...editingCity, minOrderAmount: Number(e.target.value) })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Est. Delivery</Label>
                          <Input value={editingCity.estimatedDeliveryDays} onChange={(e) => setEditingCity({ ...editingCity, estimatedDeliveryDays: e.target.value })} />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleUpdateCity(editingCity)} className="bg-secondary hover:bg-secondary/90">
                          <Save className="h-3 w-3 mr-1" /> Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingCity(null)}>
                          <X className="h-3 w-3 mr-1" /> Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <Switch checked={city.enabled} onCheckedChange={() => handleToggleCity(city.id)} />
                        <div>
                          <p className="font-semibold text-foreground">{city.name}</p>
                          <p className="text-xs text-muted-foreground">{city.estimatedDeliveryDays} delivery</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-sm font-bold text-foreground">₹{city.deliveryCharge}</p>
                          <p className="text-[10px] text-muted-foreground">Delivery</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-foreground">₹{city.minOrderAmount}</p>
                          <p className="text-[10px] text-muted-foreground">Min Order</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => setEditingCity(city)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
