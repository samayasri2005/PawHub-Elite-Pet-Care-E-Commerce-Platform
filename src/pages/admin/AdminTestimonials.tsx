import { useState, useEffect } from "react";
import { Star, MessageSquare, Plus, Pencil, Trash2, CheckCircle2, Clock, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
    serverTimestamp
} from "firebase/firestore";
import type { Testimonial } from "@/data/adminData";

export default function AdminTestimonials() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        pet: "",
        text: "",
        rating: 5,
        featured: false,
        status: "approved" as "pending" | "approved"
    });

    useEffect(() => {
        setLoading(true);
        const q = query(collection(db, "testimonials"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Testimonial[]);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching testimonials:", error);
            toast.error("Failed to load testimonials");
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleOpenCreate = () => {
        setFormData({ name: "", pet: "", text: "", rating: 5, featured: false, status: "approved" });
        setEditingId(null);
        setIsDialogOpen(true);
    };

    const handleOpenEdit = (t: Testimonial) => {
        setFormData({
            name: t.name,
            pet: t.pet,
            text: t.text,
            rating: t.rating,
            featured: t.featured,
            status: t.status
        });
        setEditingId(t.id);
        setIsDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.text) {
            toast.error("Name and text are required");
            return;
        }

        try {
            const data = {
                ...formData,
                avatar: formData.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2),
                updatedAt: serverTimestamp()
            };

            if (editingId) {
                await updateDoc(doc(db, "testimonials", editingId), data);
                toast.success("Testimonial updated");
            } else {
                await addDoc(collection(db, "testimonials"), {
                    ...data,
                    createdAt: serverTimestamp()
                });
                toast.success("Testimonial added");
            }
            setIsDialogOpen(false);
        } catch (error) {
            console.error("Error saving testimonial:", error);
            toast.error("Failed to save testimonial");
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this testimonial?")) return;
        try {
            await deleteDoc(doc(db, "testimonials", id));
            toast.success("Testimonial deleted");
        } catch (error) {
            console.error("Error deleting testimonial:", error);
            toast.error("Failed to delete testimonial");
        }
    };

    const toggleFeatured = async (id: string, current: boolean) => {
        try {
            await updateDoc(doc(db, "testimonials", id), { featured: !current });
            toast.success(current ? "Unfeatured" : "Featured on homepage");
        } catch (error) {
            toast.error("Update failed");
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="font-display text-3xl font-bold text-foreground mb-1">Testimonials</h1>
                        <p className="text-muted-foreground">Manage customer success stories and reviews</p>
                    </div>
                    <Button onClick={handleOpenCreate} className="bg-primary hover:bg-primary/90 rounded-xl">
                        <Plus className="h-4 w-4 mr-2" /> Add Testimonial
                    </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <Card className="border-border/60 rounded-2xl">
                        <CardContent className="p-5">
                            <MessageSquare className="h-8 w-8 text-primary mb-2" />
                            <p className="text-2xl font-bold text-foreground">{testimonials.length}</p>
                            <p className="text-xs text-muted-foreground">Total Reviews</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border/60 rounded-2xl">
                        <CardContent className="p-5">
                            <Star className="h-8 w-8 text-secondary mb-2" />
                            <p className="text-2xl font-bold text-foreground">{testimonials.filter(t => t.featured).length}</p>
                            <p className="text-xs text-muted-foreground">Featured</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border/60 rounded-2xl">
                        <CardContent className="p-5">
                            <CheckCircle2 className="h-8 w-8 text-accent mb-2" />
                            <p className="text-2xl font-bold text-foreground">{testimonials.filter(t => t.status === "approved").length}</p>
                            <p className="text-xs text-muted-foreground">Approved</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border/60 rounded-2xl">
                        <CardContent className="p-5">
                            <Clock className="h-8 w-8 text-muted-foreground mb-2" />
                            <p className="text-2xl font-bold text-foreground">{testimonials.filter(t => t.status === "pending").length}</p>
                            <p className="text-xs text-muted-foreground">Pending</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center py-12">Loading testimonials...</div>
                    ) : testimonials.length === 0 ? (
                        <div className="col-span-full text-center py-12">No testimonials found.</div>
                    ) : (
                        testimonials.map((t) => (
                            <Card key={t.id} className="border-border/60 rounded-2xl overflow-hidden group">
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                                                {t.avatar}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm text-foreground">{t.name}</p>
                                                <p className="text-[10px] text-muted-foreground">{t.pet}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleOpenEdit(t)}>
                                                <Pencil className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(t.id)}>
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="flex gap-0.5 mb-3">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} className={`h-3 w-3 ${i < t.rating ? "fill-secondary text-secondary" : "text-muted"}`} />
                                        ))}
                                    </div>

                                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 italic">"{t.text}"</p>

                                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                                        <div className="flex items-center gap-2">
                                            <Switch checked={t.featured} onCheckedChange={() => toggleFeatured(t.id, t.featured)} />
                                            <span className="text-[10px] font-medium text-muted-foreground">Featured</span>
                                        </div>
                                        <Badge variant={t.status === "approved" ? "secondary" : "outline"} className="text-[10px] uppercase">
                                            {t.status}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>{editingId ? "Edit Testimonial" : "Add New Testimonial"}</DialogTitle>
                            <DialogDescription>Customer feedback appear on the homepage.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Customer Name</Label>
                                    <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="John Doe" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Pet / Context</Label>
                                    <Input value={formData.pet} onChange={e => setFormData({ ...formData, pet: e.target.value })} placeholder="Dog parent" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Rating (1-5)</Label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(r => (
                                        <button
                                            key={r}
                                            onClick={() => setFormData({ ...formData, rating: r })}
                                            className={`p-2 rounded-lg border transition-all ${formData.rating >= r ? "bg-secondary/10 border-secondary text-secondary" : "bg-muted border-transparent text-muted-foreground"}`}
                                        >
                                            <Star className={`h-4 w-4 ${formData.rating >= r ? "fill-current" : ""}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Testimonial Text</Label>
                                <Textarea value={formData.text} onChange={e => setFormData({ ...formData, text: e.target.value })} placeholder="Write the feedback here..." className="min-h-[100px]" />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                                <div className="space-y-0.5">
                                    <Label>Featured</Label>
                                    <p className="text-[10px] text-muted-foreground">Show on hero section of homepage</p>
                                </div>
                                <Switch checked={formData.featured} onCheckedChange={v => setFormData({ ...formData, featured: v })} />
                            </div>
                            <Button onClick={handleSubmit} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                                {editingId ? "Save Changes" : "Create Testimonial"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
