import { useState, useEffect } from "react";
import { BookOpen, Plus, Pencil, Trash2, Calendar, Clock, Image as ImageIcon, Send, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
    serverTimestamp
} from "firebase/firestore";
import type { BlogPost } from "@/data/adminData";

export default function AdminBlog() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        title: "",
        excerpt: "",
        content: "",
        category: "Healthcare",
        image: "",
        readTime: "5 min",
        featured: false
    });

    useEffect(() => {
        setLoading(true);
        const q = query(collection(db, "blogPosts"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[]);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching posts:", error);
            toast.error("Failed to load blog posts");
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleOpenCreate = () => {
        setFormData({
            title: "",
            excerpt: "",
            content: "",
            category: "Healthcare",
            image: "",
            readTime: "5 min",
            featured: false
        });
        setEditingId(null);
        setIsDialogOpen(true);
    };

    const handleOpenEdit = (p: BlogPost) => {
        setFormData({
            title: p.title,
            excerpt: p.excerpt,
            content: p.content,
            category: p.category,
            image: p.image,
            readTime: p.readTime,
            featured: !!p.featured
        });
        setEditingId(p.id);
        setIsDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.content) {
            toast.error("Title and content are required");
            return;
        }

        try {
            const data = {
                ...formData,
                date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
                updatedAt: serverTimestamp()
            };

            if (editingId) {
                await updateDoc(doc(db, "blogPosts", editingId), data);
                toast.success("Article updated");
            } else {
                await addDoc(collection(db, "blogPosts"), {
                    ...data,
                    createdAt: serverTimestamp()
                });
                toast.success("Article published");
            }
            setIsDialogOpen(false);
        } catch (error) {
            toast.error("Process failed");
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="font-display text-3xl font-bold text-foreground mb-1">Pet Care Blog</h1>
                        <p className="text-muted-foreground">Publish articles, tips and expert guidance</p>
                    </div>
                    <Button onClick={handleOpenCreate} className="bg-primary hover:bg-primary/90 rounded-xl">
                        <Plus className="h-4 w-4 mr-2" /> Write Article
                    </Button>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center py-12">Loading posts...</div>
                    ) : posts.length === 0 ? (
                        <div className="col-span-full text-center py-12">No articles published yet.</div>
                    ) : (
                        posts.map((p) => (
                            <Card key={p.id} className="border-border/60 rounded-2xl overflow-hidden group flex flex-col">
                                <div className="aspect-[16/9] bg-muted relative overflow-hidden">
                                    {p.image ? (
                                        <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                                            <ImageIcon className="h-12 w-12" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        <span className="bg-white/90 dark:bg-black/90 backdrop-blur-sm text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                                            {p.category}
                                        </span>
                                        {p.featured && (
                                            <span className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-full uppercase flex items-center gap-1">
                                                <Sparkles className="h-2.5 w-2.5" /> Featured
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <CardContent className="p-5 flex-1 flex flex-col">
                                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-2">
                                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {p.date}</span>
                                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {p.readTime}</span>
                                    </div>
                                    <h3 className="font-display font-bold text-foreground mb-2 line-clamp-2">{p.title}</h3>
                                    <p className="text-xs text-muted-foreground line-clamp-3 mb-6">{p.excerpt}</p>

                                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-border/50">
                                        <Button size="sm" variant="outline" className="rounded-lg h-8 text-xs" onClick={() => handleOpenEdit(p)}>
                                            <Pencil className="h-3 w-3 mr-1.5" /> Edit
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={async () => {
                                            if (window.confirm("Delete this article?")) await deleteDoc(doc(db, "blogPosts", p.id));
                                        }}>
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>{editingId ? "Edit Article" : "Write New Article"}</DialogTitle>
                            <DialogDescription>Share expert pet care knowledge with your community.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Article Title</Label>
                                <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. 5 Signs Your Pet Needs a Vet Visit" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Category</Label>
                                    <Select value={formData.category} onValueChange={v => setFormData({ ...formData, category: v })}>
                                        <SelectTrigger><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                                            <SelectItem value="Nutrition">Nutrition</SelectItem>
                                            <SelectItem value="Lifestyle">Lifestyle</SelectItem>
                                            <SelectItem value="Behavior">Behavior</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Read Time</Label>
                                    <Input value={formData.readTime} onChange={e => setFormData({ ...formData, readTime: e.target.value })} placeholder="e.g. 5 min" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Featured Image URL</Label>
                                <Input value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="https://images.unsplash.com/..." />
                            </div>
                            <div className="space-y-2">
                                <Label>Short Excerpt</Label>
                                <Textarea value={formData.excerpt} onChange={e => setFormData({ ...formData, excerpt: e.target.value })} placeholder="A brief summary for the preview card..." className="h-20" />
                            </div>
                            <div className="space-y-2">
                                <Label>Article Content (Markdown supported)</Label>
                                <Textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} placeholder="Write your full article here..." className="min-h-[250px]" />
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                                <div className="space-y-0.5">
                                    <Label>Feature Article</Label>
                                    <p className="text-[10px] text-muted-foreground">Highlight this post in the resources section</p>
                                </div>
                                <Switch checked={formData.featured} onCheckedChange={v => setFormData({ ...formData, featured: v })} />
                            </div>
                            <Button onClick={handleSubmit} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11">
                                <Send className="h-4 w-4 mr-2" /> {editingId ? "Save Changes" : "Publish Article"}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
