import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User, Package, Heart, MapPin, PawPrint, Calendar,
  ChevronRight, LogOut, Edit2, Plus, Shell, Activity,
  Scale, Trash2, Camera, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection, query, where, onSnapshot, orderBy,
  addDoc, serverTimestamp, updateDoc, doc, deleteDoc
} from "firebase/firestore";
import { type Order } from "@/data/adminData";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

const statusColors: Record<string, string> = {
  Delivered: "bg-secondary/10 text-secondary",
  Shipped: "bg-primary/10 text-primary",
  Processing: "bg-accent/10 text-accent",
  Pending: "bg-muted text-muted-foreground",
};

export default function Account() {
  const { profile, logout, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [pets, setPets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Pet Modal State
  const [isPetModalOpen, setIsPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<any>(null);
  const [petForm, setPetForm] = useState({
    name: "", type: "Dog", breed: "", birthday: "", weight: "", gender: "Male"
  });

  useEffect(() => {
    if (!authLoading && !profile) { navigate("/login"); return; }
    if (profile) {
      setLoading(true);
      const unsubOrders = onSnapshot(query(collection(db, "orders"), where("customerEmail", "==", profile.email), orderBy("createdAt", "desc")), (s) => setOrders(s.docs.map(d => ({ id: d.id, ...d.data() })) as Order[]));
      const unsubAddresses = onSnapshot(collection(db, "users", profile.uid, "addresses"), (s) => setAddresses(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      const unsubPets = onSnapshot(collection(db, "users", profile.uid, "pets"), (s) => setPets(s.docs.map(d => ({ id: d.id, ...d.data() }))));
      setLoading(false);
      return () => { unsubOrders(); unsubAddresses(); unsubPets(); };
    }
  }, [profile, authLoading, navigate]);

  const handleOpenPetModal = (pet?: any) => {
    if (pet) {
      setEditingPet(pet);
      setPetForm({ ...pet });
    } else {
      setEditingPet(null);
      setPetForm({ name: "", type: "Dog", breed: "", birthday: "", weight: "", gender: "Male" });
    }
    setIsPetModalOpen(true);
  };

  const savePet = async () => {
    if (!petForm.name) return;
    try {
      if (editingPet) {
        await updateDoc(doc(db, "users", profile!.uid, "pets", editingPet.id), { ...petForm, updatedAt: serverTimestamp() });
        toast.success("Pet profile updated!");
      } else {
        await addDoc(collection(db, "users", profile!.uid, "pets"), { ...petForm, createdAt: serverTimestamp() });
        toast.success("New pet added to your portfolio!");
      }
      setIsPetModalOpen(false);
    } catch (e) { toast.error("Action failed"); }
  };

  const deletePet = async (id: string) => {
    if (!confirm("Remove this pet?")) return;
    try {
      await deleteDoc(doc(db, "users", profile!.uid, "pets", id));
      toast.success("Pet removed");
    } catch (e) { toast.error("Failed to remove"); }
  };

  if (authLoading || (loading && profile)) return <div className="min-h-screen flex items-center justify-center font-display text-xl animate-pulse">Accessing Pet Hub Vault...</div>;
  if (!profile) return null;

  return (
    <div className="min-h-screen pt-32 md:pt-40 pb-24 bg-muted/20">
      <div className="container-custom max-w-5xl">
        {/* Premium Profile Header */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 mb-12 p-8 rounded-3xl bg-card border border-border/40 shadow-xl shadow-primary/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="relative w-24 h-24 rounded-3xl overflow-hidden bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border-4 border-card shadow-lg">
            {profile.photoURL ? <img src={profile.photoURL} className="w-full h-full object-cover" /> : <User className="h-10 w-10 text-primary" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-3xl font-black text-foreground tracking-tight">{profile.displayName || "Pet Parent"}</h1>
              {profile.membershipPlan && <Badge className="bg-primary text-primary-foreground font-black px-3 py-1 rounded-full text-[10px] uppercase tracking-widest">{profile.membershipPlan} MEMBER</Badge>}
            </div>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              {profile.email} • <span className="text-xs uppercase tracking-tighter">Gold Tier Access</span>
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => logout()} className="rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/5 font-bold px-6 h-12">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>

        <Tabs defaultValue="pets" className="w-full">
          <TabsList className="bg-card/50 backdrop-blur-sm border border-border/40 w-full justify-start rounded-2xl h-auto p-1 mb-10 overflow-x-auto">
            {[
              { val: "pets", lab: "Pet Portfolio", icon: PawPrint },
              { val: "orders", lab: "Order History", icon: Package },
              { val: "wishlist", lab: "My Wishlist", icon: Heart },
              { val: "addresses", lab: "Addresses", icon: MapPin },
            ].map(t => (
              <TabsTrigger key={t.val} value={t.val} className="flex-1 md:flex-none rounded-xl px-6 py-3 font-bold text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all gap-2">
                <t.icon className="h-4 w-4" /> {t.lab}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="pets" className="mt-0">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="font-display text-2xl font-black text-foreground">Your Pet Portfolio</h2>
                <p className="text-muted-foreground text-sm">Manage health details and records for your loved ones.</p>
              </div>
              <Button onClick={() => handleOpenPetModal()} className="rounded-2xl bg-secondary hover:bg-secondary/90 text-secondary-foreground font-black px-6 h-12 shadow-lg shadow-secondary/20 transition-all hover:scale-105">
                <Plus className="h-5 w-5 mr-2" /> Add My Pet
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {pets.length === 0 ? (
                <div className="col-span-full py-20 bg-card/40 rounded-3xl border-2 border-dashed border-border flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4"><PawPrint className="h-10 w-10 text-muted-foreground/30" /></div>
                  <h3 className="font-display font-bold text-xl mb-1">Portfolio currently empty</h3>
                  <p className="text-muted-foreground mb-6">Start by adding your pet's information below.</p>
                </div>
              ) : (
                pets.map((pet) => (
                  <motion.div key={pet.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="group relative bg-card border border-border/40 rounded-3xl overflow-hidden hover:shadow-2xl transition-all hover:border-primary/20">
                    <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="ghost" className="h-9 w-9 rounded-full bg-background/80 hover:bg-primary/10 text-primary" onClick={() => handleOpenPetModal(pet)}><Edit2 className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-9 w-9 rounded-full bg-background/80 hover:bg-destructive/10 text-destructive" onClick={() => deletePet(pet.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-3xl shadow-sm border border-primary/5">
                          {pet.type === "Dog" ? "🐕" : "🐱"}
                        </div>
                        <div>
                          <h3 className="font-display text-xl font-black text-foreground flex items-center gap-2">
                            {pet.name} <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase font-black">{pet.gender}</span>
                          </h3>
                          <p className="text-sm font-medium text-muted-foreground flex items-center gap-1"><Shell className="h-3 w-3" /> {pet.breed}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-6">
                        {[{ icon: Calendar, label: "Birthday", val: pet.birthday || "N/A" }, { icon: Scale, label: "Weight", val: pet.weight || "N/A" }, { icon: Activity, label: "Status", val: "Healthy" }].map((stat, i) => (
                          <div key={i} className="p-3 bg-muted/20 rounded-2xl flex flex-col items-center text-center">
                            <stat.icon className="h-3.5 w-3.5 text-primary/60 mb-1.5" />
                            <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">{stat.label}</p>
                            <p className="text-xs font-bold text-foreground truncate w-full">{stat.val}</p>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                        <p className="text-[10px] font-bold text-primary flex items-center gap-1 uppercase tracking-widest"><ShieldAlert className="h-3 w-3" /> Health Records</p>
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] font-black uppercase text-muted-foreground hover:text-primary">View Documents <ChevronRight className="h-3 w-3 ml-0.5" /></Button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="mt-0 space-y-4">
            {orders.length > 0 ? (
              <div className="grid gap-4">
                {orders.map((order) => (
                  <div key={order.id} className="bg-card border border-border/40 rounded-2xl p-6 hover:shadow-lg transition-all group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center"><Package className="h-6 w-6 text-muted-foreground" /></div>
                        <div>
                          <p className="font-display font-black text-foreground uppercase tracking-wider text-xs">ORDER {order.orderNumber || order.id.slice(0, 8)}</p>
                          <p className="text-xs text-muted-foreground">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : "Just now"}</p>
                        </div>
                      </div>
                      <Badge className={cn("px-4 py-1.5 rounded-full font-black text-[10px] uppercase shadow-sm", statusColors[order.status] || "bg-muted text-muted-foreground")}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {order.items.map((it, idx) => <Badge key={idx} variant="outline" className="bg-muted/10 text-[10px] font-bold">{it.productName} × {it.quantity}</Badge>)}
                    </div>
                    <div className="flex items-center justify-between border-t border-border/40 pt-4">
                      <span className="font-display text-2xl font-black text-foreground italic tracking-tight">₹{order.total.toLocaleString()}</span>
                      <Button variant="outline" className="rounded-xl border-primary/20 text-primary font-bold hover:bg-primary/5 h-10 px-6">Track & Support</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-card border border-border/40 rounded-3xl"><Package className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" /><p className="text-muted-foreground italic">No historical orders found.</p></div>
            )}
          </TabsContent>

          <TabsContent value="addresses" className="mt-0 space-y-4">
            <div className="grid gap-4">
              {addresses.map((addr) => (
                <div key={addr.id} className="bg-card border border-border/40 rounded-2xl p-6 flex items-start justify-between group hover:border-primary/30 transition-all">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center"><MapPin className="h-5 w-5 text-muted-foreground" /></div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-display font-black text-sm uppercase tracking-wider">{addr.label}</span>
                        {addr.isDefault && <Badge className="bg-primary/10 text-primary text-[9px] font-black">DEFAULT</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed max-w-md">{addr.address}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="group-hover:text-primary"><Edit2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button onClick={async () => {
                await addDoc(collection(db, "users", profile.uid, "addresses"), { label: "Work", address: "Full street name, locality...", isDefault: false });
                toast.success("Address added! Ready for editing.");
              }} variant="outline" className="w-full rounded-2xl border-2 border-dashed border-border text-muted-foreground hover:border-primary/30 hover:text-primary transition-all font-bold h-16">+ Add Delivery Location</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Pet Modal */}
      <Dialog open={isPetModalOpen} onOpenChange={setIsPetModalOpen}>
        <DialogContent className="sm:max-w-lg rounded-3xl shadow-2xl border-none">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-black text-premium-sparkle">Pet Profile Card</DialogTitle>
            <DialogDescription>Let's build a health-focused profile for your furry friend.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Pet Name</Label>
              <Input value={petForm.name} onChange={e => setPetForm({ ...petForm, name: e.target.value })} className="rounded-xl h-12 bg-muted/20 border-border/50" placeholder="e.g. Leo" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Pet Type</Label>
              <Select value={petForm.type} onValueChange={v => setPetForm({ ...petForm, type: v })}>
                <SelectTrigger className="rounded-xl h-12 bg-muted/20 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Dog">Dog 🐕</SelectItem>
                  <SelectItem value="Cat">Cat 🐱</SelectItem>
                  <SelectItem value="Bird">Bird 🦜</SelectItem>
                  <SelectItem value="Other">Other 🐾</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Breed</Label>
              <Input value={petForm.breed} onChange={e => setPetForm({ ...petForm, breed: e.target.value })} className="rounded-xl h-12 bg-muted/20 border-border/50" placeholder="e.g. Golden Retriever" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Birthday</Label>
              <Input value={petForm.birthday} onChange={e => setPetForm({ ...petForm, birthday: e.target.value })} type="date" className="rounded-xl h-12 bg-muted/20 border-border/50" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Weight (kg)</Label>
              <Input value={petForm.weight} onChange={e => setPetForm({ ...petForm, weight: e.target.value })} className="rounded-xl h-12 bg-muted/20 border-border/50" placeholder="e.g. 10.5" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest">Gender</Label>
              <Select value={petForm.gender} onValueChange={v => setPetForm({ ...petForm, gender: v })}>
                <SelectTrigger className="rounded-xl h-12 bg-muted/20 border-border/50"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button onClick={savePet} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-14 rounded-2xl shadow-xl shadow-primary/20">
              {editingPet ? "Update Passport" : "Confirm Entry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
