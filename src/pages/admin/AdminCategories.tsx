import { useState } from "react";
import { Tags, Plus, Pencil, Trash2, GripVertical, Save, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { categories as initialCategories, type Category } from "@/data/adminData";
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
import { useEffect } from "react";

const EMOJI_OPTIONS = ["🐕", "🐈", "🐟", "🦜", "🐹", "🐰", "🦎", "🐢", "🐴", "🐾"];

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<Partial<Category>>({
    name: "", slug: "", icon: "🐾", enabled: true
  });

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "categories"), orderBy("displayOrder", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Category[]);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleToggleCategory = async (id: string) => {
    const category = categories.find(c => c.id === id);
    if (!category) return;
    try {
      await updateDoc(doc(db, "categories", id), {
        enabled: !category.enabled,
        updatedAt: serverTimestamp()
      });
      toast.success("Category status updated");
    } catch (error) {
      console.error("Error toggling category:", error);
      toast.error("Failed to update status");
    }
  };

  const handleUpdateCategory = async (category: Category) => {
    try {
      await updateDoc(doc(db, "categories", category.id), {
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        enabled: category.enabled,
        updatedAt: serverTimestamp()
      } as DocumentData);
      setEditingCategory(null);
      toast.success("Category updated");
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error("Failed to update category");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name) return;
    try {
      const slug = (newCategory.name || "").toLowerCase().replace(/\s+/g, "-");
      const categoryData = {
        name: newCategory.name || "",
        slug,
        icon: newCategory.icon || "🐾",
        enabled: newCategory.enabled ?? true,
        displayOrder: categories.length + 1,
        productCount: 0,
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "categories"), categoryData);
      setNewCategory({ name: "", slug: "", icon: "🐾", enabled: true });
      setIsDialogOpen(false);
      toast.success("Category added");
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, "categories", id));
      toast.success("Category deleted");
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    }
  };

  const moveCategory = async (id: string, direction: "up" | "down") => {
    const index = categories.findIndex(c => c.id === id);
    if ((direction === "up" && index === 0) || (direction === "down" && index === categories.length - 1)) return;

    const newCategories = [...categories];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    [newCategories[index], newCategories[swapIndex]] = [newCategories[swapIndex], newCategories[index]];

    // Update display order in Firestore
    try {
      const batch: any[] = [];
      newCategories.forEach((c, i) => {
        const order = i + 1;
        if (c.displayOrder !== order) {
          batch.push(updateDoc(doc(db, "categories", c.id), { displayOrder: order }));
        }
      });
      await Promise.all(batch);
      toast.success("Order updated");
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("Failed to update order");
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Category Management</h1>
            <p className="text-muted-foreground">Manage product categories and their display order</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                <Plus className="h-4 w-4 mr-2" /> Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Category Name</Label>
                  <Input value={newCategory.name} onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))} placeholder="Enter category name" />
                </div>
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <div className="flex flex-wrap gap-2">
                    {EMOJI_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setNewCategory(prev => ({ ...prev, icon: emoji }))}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${newCategory.icon === emoji ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"
                          }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={newCategory.enabled} onCheckedChange={(v) => setNewCategory(prev => ({ ...prev, enabled: v }))} />
                  <Label>Enable category</Label>
                </div>
                <Button onClick={handleAddCategory} className="w-full">Add Category</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Tags className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{categories.length}</p>
              <p className="text-xs text-muted-foreground">Total Categories</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center mb-2">
                <span className="text-secondary text-lg">✓</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{categories.filter(c => c.enabled).length}</p>
              <p className="text-xs text-muted-foreground">Active Categories</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center mb-2">
                <span className="text-accent text-lg">#</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{categories.reduce((sum, c) => sum + c.productCount, 0)}</p>
              <p className="text-xs text-muted-foreground">Total Products</p>
            </CardContent>
          </Card>
        </div>

        {/* Categories List */}
        <Card className="border-border/60 rounded-2xl">
          <CardHeader>
            <CardTitle className="font-display text-lg">Categories (drag to reorder)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {categories.sort((a, b) => a.displayOrder - b.displayOrder).map((category, index) => (
                <div key={category.id} className="p-4 rounded-xl bg-muted/30 border border-border/50">
                  {editingCategory?.id === category.id ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Category Name</Label>
                          <Input value={editingCategory.name} onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Icon</Label>
                          <div className="flex gap-1 flex-wrap">
                            {EMOJI_OPTIONS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => setEditingCategory({ ...editingCategory, icon: emoji })}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-all ${editingCategory.icon === emoji ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-muted/80"
                                  }`}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleUpdateCategory(editingCategory)} className="bg-secondary hover:bg-secondary/90">
                          <Save className="h-3 w-3 mr-1" /> Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setEditingCategory(null)}>
                          <X className="h-3 w-3 mr-1" /> Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col gap-1">
                          <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => moveCategory(category.id, "up")} disabled={index === 0}>
                            <span className="text-xs">▲</span>
                          </Button>
                          <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => moveCategory(category.id, "down")} disabled={index === categories.length - 1}>
                            <span className="text-xs">▼</span>
                          </Button>
                        </div>
                        <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                        <span className="text-2xl">{category.icon}</span>
                        <div>
                          <p className="font-semibold text-foreground">{category.name}</p>
                          <p className="text-xs text-muted-foreground">{category.productCount} products • /{category.slug}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch checked={category.enabled} onCheckedChange={() => handleToggleCategory(category.id)} />
                        <Button size="sm" variant="ghost" onClick={() => setEditingCategory(category)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleDeleteCategory(category.id)}>
                          <Trash2 className="h-4 w-4" />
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
