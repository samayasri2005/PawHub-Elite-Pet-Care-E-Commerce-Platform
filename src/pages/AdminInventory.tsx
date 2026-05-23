import { useState, useMemo } from "react";
import {
  Package, Search, Filter, AlertTriangle, Plus, Edit2, Eye, Trash2,
  ArrowLeft, Save, X, ImageIcon, TrendingDown, BarChart3, RefreshCw,
  Star, Globe, EyeOff, Award, Sparkles, GripVertical, PawPrint,
  ShieldCheck, Heart, Phone, MessageCircle, Layers, Settings2, Store
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import type { Product, ProductVariant, ProductContent, ProductSuitability, ProductVisibility, LivePet } from "@/data/mockData";
import { Link } from "react-router-dom";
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

const categories = ["all", "dog", "cat", "fish", "bird", "small-pets"] as const;
const types = ["all", "food", "toys", "accessories", "medicines", "wellness"] as const;
const stockFilters = ["all", "in-stock", "low-stock", "out-of-stock"] as const;
const petSuitabilityOptions: ("dog" | "cat" | "fish" | "bird" | "small-pets")[] = ["dog", "cat", "fish", "bird", "small-pets"];

type SortOption = "name-asc" | "name-desc" | "price-asc" | "price-desc" | "stock-asc" | "stock-desc" | "order-asc";

function getStockStatus(stock: number) {
  if (stock === 0) return { label: "Out of Stock", cls: "bg-destructive/10 text-destructive border-destructive/20", dot: "bg-destructive" };
  if (stock <= 5) return { label: "Critical", cls: "bg-destructive/10 text-destructive border-destructive/20", dot: "bg-destructive" };
  if (stock <= 15) return { label: "Low Stock", cls: "bg-accent/10 text-accent border-accent/20", dot: "bg-accent" };
  return { label: "In Stock", cls: "bg-secondary/10 text-secondary border-secondary/20", dot: "bg-secondary" };
}

function getTotalStock(product: Product) {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}

const defaultContent: ProductContent = {
  shortTitle: "", shortDescription: "", fullDescription: "", keyBenefits: "", ingredients: "", usageInstructions: ""
};

const defaultSuitability: ProductSuitability = {
  pets: [], breedSuitability: "", ageSuitability: ""
};

const defaultVisibility: ProductVisibility = {
  featuredOnHomepage: false, showInOffers: false, bestSellerBadge: false, newArrivalBadge: false, hidden: false, displayOrder: 99
};

const emptyProduct: Omit<Product, "id"> = {
  name: "", sku: "", category: "dog", type: "food",
  price: 0, image: "", galleryImages: [], variants: [{ label: "", price: 0, stock: 0 }],
  stock: 0, rating: 0, reviews: 0, description: "", brand: "", isNewArrival: false,
  content: { ...defaultContent }, suitability: { ...defaultSuitability }, visibility: { ...defaultVisibility },
};

const emptyPet: Omit<LivePet, "id"> = {
  name: "", breed: "", category: "dog", age: "", gender: "Male",
  description: "", image: "", vaccinated: false, vaccinationDetails: "",
  healthChecked: false, price: null, availability: "available", traits: []
};

export default function AdminInventory() {
  const [activeTab, setActiveTab] = useState<"products" | "pets">("products");
  const [inventory, setInventory] = useState<Product[]>([]);
  const [pets, setPets] = useState<LivePet[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("order-asc");

  useEffect(() => {
    setLoading(true);
    // Real-time products
    const qProducts = query(collection(db, "products"), orderBy("name", "asc"));
    const unsubProducts = onSnapshot(qProducts, (snapshot) => {
      setInventory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    });

    // Real-time pets
    const unsubPets = onSnapshot(collection(db, "livePets"), (snapshot) => {
      setPets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LivePet[]);
    });

    setLoading(false);
    return () => {
      unsubProducts();
      unsubPets();
    };
  }, []);

  // Product modals
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);
  const [stockUpdateProduct, setStockUpdateProduct] = useState<Product | null>(null);

  // Pet modals
  const [showPetModal, setShowPetModal] = useState(false);
  const [editPet, setEditPet] = useState<LivePet | null>(null);
  const [deletePetConfirm, setDeletePetConfirm] = useState<LivePet | null>(null);

  // Product form state
  const [formData, setFormData] = useState<Omit<Product, "id">>(emptyProduct);
  const [formVariants, setFormVariants] = useState<ProductVariant[]>([{ label: "", price: 0, stock: 0 }]);
  const [formContent, setFormContent] = useState<ProductContent>({ ...defaultContent });
  const [formSuitability, setFormSuitability] = useState<ProductSuitability>({ ...defaultSuitability });
  const [formVisibility, setFormVisibility] = useState<ProductVisibility>({ ...defaultVisibility });
  const [formGallery, setFormGallery] = useState<string[]>([]);
  const [formTab, setFormTab] = useState("basic");

  // Pet form state
  const [petFormData, setPetFormData] = useState<Omit<LivePet, "id">>(emptyPet);
  const [petTraitsInput, setPetTraitsInput] = useState("");

  // Filtering
  const filtered = useMemo(() => {
    let result = inventory.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "all" || p.category === category;
      const matchType = type === "all" || p.type === type;
      const totalStock = getTotalStock(p);
      const matchStock = stockFilter === "all"
        || (stockFilter === "in-stock" && totalStock > 15)
        || (stockFilter === "low-stock" && totalStock > 0 && totalStock <= 15)
        || (stockFilter === "out-of-stock" && totalStock === 0);
      return matchSearch && matchCat && matchType && matchStock;
    });

    result.sort((a, b) => {
      switch (sort) {
        case "name-asc": return a.name.localeCompare(b.name);
        case "name-desc": return b.name.localeCompare(a.name);
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "stock-asc": return getTotalStock(a) - getTotalStock(b);
        case "stock-desc": return getTotalStock(b) - getTotalStock(a);
        case "order-asc": return (a.visibility?.displayOrder || 99) - (b.visibility?.displayOrder || 99);
        default: return 0;
      }
    });

    return result;
  }, [search, category, type, stockFilter, sort, inventory]);

  const filteredPets = useMemo(() => {
    return pets.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.breed.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === "all" || p.category === category;
      return matchSearch && matchCat;
    });
  }, [search, category, pets]);

  const totalProducts = inventory.length;
  const lowStockCount = inventory.filter((p) => { const ts = getTotalStock(p); return ts > 0 && ts <= 15; }).length;
  const outOfStockCount = inventory.filter((p) => getTotalStock(p) === 0).length;
  const totalValue = inventory.reduce((sum, p) => sum + p.variants.reduce((s, v) => s + v.price * v.stock, 0), 0);
  const hiddenCount = inventory.filter(p => p.visibility?.hidden).length;
  const featuredCount = inventory.filter(p => p.visibility?.featuredOnHomepage).length;

  // --- Product handlers ---
  const openAddModal = () => {
    setFormData({ ...emptyProduct });
    setFormVariants([{ label: "", price: 0, stock: 0 }]);
    setFormContent({ ...defaultContent });
    setFormSuitability({ ...defaultSuitability });
    setFormVisibility({ ...defaultVisibility });
    setFormGallery([]);
    setFormTab("basic");
    setShowAddModal(true);
  };

  const openEditModal = (product: Product) => {
    setFormData({ ...product });
    setFormVariants(product.variants.map(v => ({ ...v })));
    setFormContent(product.content ? { ...product.content } : { ...defaultContent });
    setFormSuitability(product.suitability ? { ...product.suitability, pets: [...(product.suitability.pets || [])] } : { ...defaultSuitability });
    setFormVisibility(product.visibility ? { ...product.visibility } : { ...defaultVisibility });
    setFormGallery(product.galleryImages ? [...product.galleryImages] : []);
    setFormTab("basic");
    setEditProduct(product);
  };

  const handleAddVariant = () => setFormVariants([...formVariants, { label: "", price: 0, stock: 0 }]);
  const handleRemoveVariant = (index: number) => { if (formVariants.length <= 1) return; setFormVariants(formVariants.filter((_, i) => i !== index)); };

  const updateVariant = (index: number, field: keyof ProductVariant, value: string | number) => {
    const updated = [...formVariants];
    if (field === "label") updated[index].label = value as string;
    else updated[index][field] = Number(value);
    setFormVariants(updated);
  };

  const handleSaveProduct = async (isEdit: boolean) => {
    if (!formData.name.trim()) { toast.error("Product name is required"); return; }
    if (!formData.sku.trim()) { toast.error("SKU is required"); return; }
    if (!formData.brand.trim()) { toast.error("Brand is required"); return; }
    if (formVariants.some(v => !v.label.trim())) { toast.error("All variants must have a label"); return; }
    if (formVariants.some(v => v.price <= 0)) { toast.error("All variant prices must be greater than 0"); return; }

    const totalStock = formVariants.reduce((s, v) => s + v.stock, 0);
    const basePrice = Math.min(...formVariants.map(v => v.price));

    const productData = {
      name: formData.name,
      sku: formData.sku,
      brand: formData.brand,
      category: formData.category,
      type: formData.type,
      image: formData.image,
      price: basePrice,
      originalPrice: formData.originalPrice || 0,
      stock: totalStock,
      variants: formVariants,
      content: formContent,
      suitability: formSuitability,
      visibility: formVisibility,
      galleryImages: formGallery.filter(Boolean),
      isNewArrival: formVisibility.newArrivalBadge,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isEdit && editProduct) {
        await updateDoc(doc(db, "products", editProduct.id), productData as DocumentData);
        setEditProduct(null);
        toast.success(`"${formData.name}" updated`);
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
          rating: 0,
          reviews: 0,
        });
        setShowAddModal(false);
        toast.success(`"${formData.name}" added to catalog`);
      }
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error("Failed to save product");
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteDoc(doc(db, "products", deleteConfirm.id));
      toast.success(`"${deleteConfirm.name}" removed`);
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to remove product");
    }
    setDeleteConfirm(null);
  };

  const handleStockUpdate = async (variantIndex: number, newStock: number) => {
    if (!stockUpdateProduct) return;
    const updatedVariants = stockUpdateProduct.variants.map((v, i) => i === variantIndex ? { ...v, stock: Math.max(0, newStock) } : v);
    const totalStock = updatedVariants.reduce((s, v) => s + v.stock, 0);

    try {
      await updateDoc(doc(db, "products", stockUpdateProduct.id), {
        variants: updatedVariants,
        stock: totalStock,
        updatedAt: serverTimestamp()
      });
      // Component will automatically update via onSnapshot
    } catch (error) {
      console.error("Error updating stock:", error);
      toast.error("Failed to update stock");
    }
  };

  const toggleVisibility = async (productId: string, field: keyof ProductVisibility) => {
    const product = inventory.find(p => p.id === productId);
    if (!product) return;

    const vis = product.visibility || { ...defaultVisibility };
    const updatedVis = { ...vis, [field]: !vis[field as keyof ProductVisibility] };

    try {
      await updateDoc(doc(db, "products", productId), {
        visibility: updatedVis,
        isNewArrival: field === "newArrivalBadge" ? !vis.newArrivalBadge : product.isNewArrival,
        updatedAt: serverTimestamp()
      });
      toast.success("Visibility updated");
    } catch (error) {
      console.error("Error updating visibility:", error);
      toast.error("Failed to update visibility");
    }
  };

  // --- Pet handlers ---
  const openAddPetModal = () => {
    setPetFormData({ ...emptyPet });
    setPetTraitsInput("");
    setShowPetModal(true);
  };

  const openEditPetModal = (pet: LivePet) => {
    setPetFormData({ ...pet });
    setPetTraitsInput(pet.traits.join(", "));
    setEditPet(pet);
  };

  const handleSavePet = async (isEdit: boolean) => {
    if (!petFormData.name.trim()) { toast.error("Pet name is required"); return; }
    if (!petFormData.breed.trim()) { toast.error("Breed is required"); return; }

    const petData = {
      ...petFormData,
      traits: petTraitsInput.split(",").map(t => t.trim()).filter(Boolean),
      updatedAt: serverTimestamp()
    };

    try {
      if (isEdit && editPet) {
        await updateDoc(doc(db, "livePets", editPet.id), petData as DocumentData);
        setEditPet(null);
        toast.success(`"${petFormData.name}" updated`);
      } else {
        await addDoc(collection(db, "livePets"), {
          ...petData,
          createdAt: serverTimestamp()
        });
        setShowPetModal(false);
        toast.success(`"${petFormData.name}" added`);
      }
    } catch (error) {
      console.error("Error saving pet:", error);
      toast.error("Failed to save pet");
    }
  };

  const handleDeletePet = async () => {
    if (!deletePetConfirm) return;
    try {
      await deleteDoc(doc(db, "livePets", deletePetConfirm.id));
      toast.success(`"${deletePetConfirm.name}" removed`);
    } catch (error) {
      console.error("Error deleting pet:", error);
      toast.error("Failed to remove pet");
    }
    setDeletePetConfirm(null);
  };

  // --- Render product form with tabs ---
  const renderProductForm = (isEdit: boolean) => (
    <div className="max-h-[72vh] overflow-y-auto pr-1">
      <Tabs value={formTab} onValueChange={setFormTab} className="w-full">
        <TabsList className="w-full grid grid-cols-5 mb-4 bg-muted/40 rounded-xl h-9">
          <TabsTrigger value="basic" className="text-[11px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Basic</TabsTrigger>
          <TabsTrigger value="content" className="text-[11px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Content</TabsTrigger>
          <TabsTrigger value="variants" className="text-[11px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Variants</TabsTrigger>
          <TabsTrigger value="suitability" className="text-[11px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Suitability</TabsTrigger>
          <TabsTrigger value="visibility" className="text-[11px] rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Visibility</TabsTrigger>
        </TabsList>

        {/* BASIC INFO */}
        <TabsContent value="basic" className="space-y-4 mt-0">
          <div className="space-y-3">
            <div>
              <Label className="text-xs font-semibold">Product Name *</Label>
              <Input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Premium Chicken & Rice" className="rounded-xl mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">SKU Code *</Label>
                <Input value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} placeholder="PH-DF-013" className="rounded-xl mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Brand *</Label>
                <Input value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} placeholder="NutriPaws" className="rounded-xl mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Category *</Label>
                <Select value={formData.category} onValueChange={v => setFormData({ ...formData, category: v as Product["category"] })}>
                  <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dog">Dog</SelectItem>
                    <SelectItem value="cat">Cat</SelectItem>
                    <SelectItem value="fish">Fish</SelectItem>
                    <SelectItem value="bird">Bird</SelectItem>
                    <SelectItem value="small-pets">Small Pets</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-semibold">Product Type *</Label>
                <Select value={formData.type} onValueChange={v => setFormData({ ...formData, type: v as Product["type"] })}>
                  <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="toys">Toys</SelectItem>
                    <SelectItem value="accessories">Accessories</SelectItem>
                    <SelectItem value="medicines">Medicines</SelectItem>
                    <SelectItem value="wellness">Wellness</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Separator />
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Pricing</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold">Base Price (₹)</Label>
                <Input type="number" value={formData.price || ""} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="Auto from variants" className="rounded-xl mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold">Offer Price / MRP (₹)</Label>
                <Input type="number" value={formData.originalPrice || ""} onChange={e => setFormData({ ...formData, originalPrice: e.target.value ? Number(e.target.value) : undefined })} placeholder="Original MRP" className="rounded-xl mt-1" />
              </div>
            </div>
            <Separator />
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Images</h4>
            <div>
              <Label className="text-xs font-semibold">Main Image URL</Label>
              <Input value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="/images/products/..." className="rounded-xl mt-1" />
            </div>
            <div>
              <Label className="text-xs font-semibold">Gallery Images (one URL per line)</Label>
              <Textarea value={formGallery.join("\n")} onChange={e => setFormGallery(e.target.value.split("\n"))} placeholder="Add additional image URLs" className="rounded-xl mt-1 min-h-[70px] text-xs" />
            </div>
          </div>
        </TabsContent>

        {/* PUBLIC CONTENT */}
        <TabsContent value="content" className="space-y-4 mt-0">
          <p className="text-xs text-muted-foreground bg-muted/30 rounded-xl p-3">These fields control how the product appears on the public storefront.</p>
          <div>
            <Label className="text-xs font-semibold">Short Title</Label>
            <Input value={formContent.shortTitle} onChange={e => setFormContent({ ...formContent, shortTitle: e.target.value })} placeholder="Concise display title" className="rounded-xl mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Short Description</Label>
            <Input value={formContent.shortDescription} onChange={e => setFormContent({ ...formContent, shortDescription: e.target.value })} placeholder="One-line summary" className="rounded-xl mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Full Description</Label>
            <Textarea value={formContent.fullDescription} onChange={e => setFormContent({ ...formContent, fullDescription: e.target.value })} placeholder="Detailed product description for product page" className="rounded-xl mt-1 min-h-[100px]" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Key Benefits</Label>
            <Textarea value={formContent.keyBenefits} onChange={e => setFormContent({ ...formContent, keyBenefits: e.target.value })} placeholder="Bullet points of key benefits" className="rounded-xl mt-1 min-h-[70px]" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Ingredients / Materials</Label>
            <Textarea value={formContent.ingredients} onChange={e => setFormContent({ ...formContent, ingredients: e.target.value })} placeholder="List of ingredients or materials" className="rounded-xl mt-1 min-h-[70px]" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Usage Instructions</Label>
            <Textarea value={formContent.usageInstructions} onChange={e => setFormContent({ ...formContent, usageInstructions: e.target.value })} placeholder="How to use this product" className="rounded-xl mt-1 min-h-[70px]" />
          </div>
        </TabsContent>

        {/* VARIANTS */}
        <TabsContent value="variants" className="space-y-4 mt-0">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Each variant has its own price and stock level.</p>
            <Button type="button" variant="outline" size="sm" onClick={handleAddVariant} className="h-7 text-xs rounded-lg">
              <Plus className="h-3 w-3 mr-1" /> Add Variant
            </Button>
          </div>
          <div className="space-y-2">
            {formVariants.map((variant, i) => (
              <div key={i} className="p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex items-center gap-2 mb-2">
                  <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Variant {i + 1}</span>
                  {formVariants.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveVariant(i)} className="h-6 w-6 p-0 ml-auto text-destructive hover:bg-destructive/10">
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Label (size/weight/type)</Label>
                    <Input value={variant.label} onChange={e => updateVariant(i, "label", e.target.value)} placeholder="e.g. 2kg, Small" className="h-8 text-xs rounded-lg mt-0.5" />
                  </div>
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Price (₹)</Label>
                    <Input type="number" value={variant.price || ""} onChange={e => updateVariant(i, "price", e.target.value)} placeholder="0" className="h-8 text-xs rounded-lg mt-0.5" />
                  </div>
                  <div>
                    <Label className="text-[10px] text-muted-foreground">Stock</Label>
                    <Input type="number" value={variant.stock || ""} onChange={e => updateVariant(i, "stock", e.target.value)} placeholder="0" className="h-8 text-xs rounded-lg mt-0.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* PET SUITABILITY */}
        <TabsContent value="suitability" className="space-y-4 mt-0">
          <p className="text-xs text-muted-foreground bg-muted/30 rounded-xl p-3">Define which pets this product is suitable for.</p>
          <div>
            <Label className="text-xs font-semibold mb-2 block">Suitable for</Label>
            <div className="flex flex-wrap gap-3">
              {petSuitabilityOptions.map(pet => (
                <label key={pet} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formSuitability.pets.includes(pet)}
                    onCheckedChange={(checked) => {
                      setFormSuitability(prev => ({
                        ...prev,
                        pets: checked ? [...prev.pets, pet] : prev.pets.filter(p => p !== pet)
                      }));
                    }}
                  />
                  <span className="text-sm capitalize">{pet === "small-pets" ? "Small Pets" : pet}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-xs font-semibold">Breed Suitability</Label>
            <Input value={formSuitability.breedSuitability} onChange={e => setFormSuitability({ ...formSuitability, breedSuitability: e.target.value })} placeholder="e.g. All breeds, Large breeds only" className="rounded-xl mt-1" />
          </div>
          <div>
            <Label className="text-xs font-semibold">Age Suitability</Label>
            <Input value={formSuitability.ageSuitability} onChange={e => setFormSuitability({ ...formSuitability, ageSuitability: e.target.value })} placeholder="e.g. Adult (1-7 years), Puppy, Senior" className="rounded-xl mt-1" />
          </div>
        </TabsContent>

        {/* VISIBILITY & STOREFRONT */}
        <TabsContent value="visibility" className="space-y-4 mt-0">
          <p className="text-xs text-muted-foreground bg-primary/5 rounded-xl p-3 border border-primary/10">
            <Store className="h-3.5 w-3.5 inline mr-1 text-primary" />
            These settings directly control how this product appears on the public storefront.
          </p>
          <div className="space-y-3">
            {([
              { key: "featuredOnHomepage", label: "Featured on Homepage", desc: "Show in featured products section on homepage", icon: Star },
              { key: "showInOffers", label: "Show in Offers", desc: "Display in the Offers / Deals section", icon: Award },
              { key: "bestSellerBadge", label: "Best Seller Badge", desc: "Show 'Best Seller' badge on product card", icon: Sparkles },
              { key: "newArrivalBadge", label: "New Arrival Badge", desc: "Show 'New' badge on product card", icon: Sparkles },
              { key: "hidden", label: "Hide from Storefront", desc: "Product won't appear in public catalog", icon: EyeOff },
            ] as const).map(item => (
              <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="flex items-center gap-3">
                  <item.icon className={`h-4 w-4 ${item.key === "hidden" ? "text-destructive" : "text-primary"}`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
                <Switch
                  checked={formVisibility[item.key] as boolean}
                  onCheckedChange={v => setFormVisibility({ ...formVisibility, [item.key]: v })}
                />
              </div>
            ))}
          </div>
          <Separator />
          <div>
            <Label className="text-xs font-semibold">Display Order (Priority)</Label>
            <Input type="number" min={1} value={formVisibility.displayOrder} onChange={e => setFormVisibility({ ...formVisibility, displayOrder: Number(e.target.value) })} className="rounded-xl mt-1 w-32" />
            <p className="text-[11px] text-muted-foreground mt-1">Lower number = higher priority on homepage</p>
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold">Rating (0-5)</Label>
              <Input type="number" min={0} max={5} step={0.1} value={formData.rating || ""} onChange={e => setFormData({ ...formData, rating: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
            <div>
              <Label className="text-xs font-semibold">Reviews Count</Label>
              <Input type="number" value={formData.reviews || ""} onChange={e => setFormData({ ...formData, reviews: Number(e.target.value) })} className="rounded-xl mt-1" />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  // --- Render pet form ---
  const renderPetForm = () => (
    <div className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs font-semibold">Pet Name *</Label>
          <Input value={petFormData.name} onChange={e => setPetFormData({ ...petFormData, name: e.target.value })} placeholder="e.g. Bruno" className="rounded-xl mt-1" />
        </div>
        <div>
          <Label className="text-xs font-semibold">Breed *</Label>
          <Input value={petFormData.breed} onChange={e => setPetFormData({ ...petFormData, breed: e.target.value })} placeholder="e.g. Golden Retriever" className="rounded-xl mt-1" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label className="text-xs font-semibold">Category</Label>
          <Select value={petFormData.category} onValueChange={v => setPetFormData({ ...petFormData, category: v as LivePet["category"] })}>
            <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="dog">Dog</SelectItem>
              <SelectItem value="cat">Cat</SelectItem>
              <SelectItem value="fish">Fish</SelectItem>
              <SelectItem value="bird">Bird</SelectItem>
              <SelectItem value="small-pets">Small Pets</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs font-semibold">Age</Label>
          <Input value={petFormData.age} onChange={e => setPetFormData({ ...petFormData, age: e.target.value })} placeholder="e.g. 3 months" className="rounded-xl mt-1" />
        </div>
        <div>
          <Label className="text-xs font-semibold">Gender</Label>
          <Select value={petFormData.gender} onValueChange={v => setPetFormData({ ...petFormData, gender: v as "Male" | "Female" })}>
            <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="text-xs font-semibold">Description</Label>
        <Textarea value={petFormData.description} onChange={e => setPetFormData({ ...petFormData, description: e.target.value })} placeholder="Describe the pet..." className="rounded-xl mt-1 min-h-[80px]" />
      </div>
      <div>
        <Label className="text-xs font-semibold">Image URL</Label>
        <Input value={petFormData.image} onChange={e => setPetFormData({ ...petFormData, image: e.target.value })} placeholder="/images/pets/..." className="rounded-xl mt-1" />
      </div>
      <Separator />
      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Health & Vaccination</h4>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
          <Switch checked={petFormData.vaccinated} onCheckedChange={v => setPetFormData({ ...petFormData, vaccinated: v })} />
          <Label className="text-sm">Vaccinated</Label>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
          <Switch checked={petFormData.healthChecked} onCheckedChange={v => setPetFormData({ ...petFormData, healthChecked: v })} />
          <Label className="text-sm">Health Checked</Label>
        </div>
      </div>
      {petFormData.vaccinated && (
        <div>
          <Label className="text-xs font-semibold">Vaccination Details</Label>
          <Input value={petFormData.vaccinationDetails || ""} onChange={e => setPetFormData({ ...petFormData, vaccinationDetails: e.target.value })} placeholder="e.g. 1st & 2nd dose Nobivac" className="rounded-xl mt-1" />
        </div>
      )}
      <Separator />
      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Pricing & Availability</h4>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs font-semibold">Price (₹) — leave blank for "Contact"</Label>
          <Input type="number" value={petFormData.price || ""} onChange={e => setPetFormData({ ...petFormData, price: e.target.value ? Number(e.target.value) : null })} placeholder="Contact for Price" className="rounded-xl mt-1" />
        </div>
        <div>
          <Label className="text-xs font-semibold">Availability</Label>
          <Select value={petFormData.availability} onValueChange={v => setPetFormData({ ...petFormData, availability: v as LivePet["availability"] })}>
            <SelectTrigger className="rounded-xl mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="reserved">Reserved</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="text-xs font-semibold">Traits (comma separated)</Label>
        <Input value={petTraitsInput} onChange={e => setPetTraitsInput(e.target.value)} placeholder="e.g. KCI Registered, Dewormed, Microchipped" className="rounded-xl mt-1" />
      </div>
    </div>
  );

  return (
    <div>
      <div>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>

            <h1 className="font-display text-3xl font-bold text-foreground flex items-center gap-3">
              <Layers className="h-8 w-8 text-primary" /> Catalog Management
            </h1>
            <p className="text-muted-foreground mt-1">Manage products, live pets, pricing, content & storefront visibility</p>
          </div>
          <div className="flex gap-2">
            {activeTab === "products" ? (
              <Button onClick={openAddModal} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 font-medium">
                <Plus className="h-4 w-4 mr-2" /> Add Product
              </Button>
            ) : (
              <Button onClick={openAddPetModal} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 font-medium">
                <Plus className="h-4 w-4 mr-2" /> Add Pet
              </Button>
            )}
          </div>
        </div>

        {/* Main tabs */}
        <Tabs value={activeTab} onValueChange={v => { setActiveTab(v as "products" | "pets"); setSearch(""); setCategory("all"); }} className="w-full">
          <TabsList className="w-full grid grid-cols-2 mb-6 bg-muted/40 rounded-xl h-11">
            <TabsTrigger value="products" className="rounded-lg text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
              <Package className="h-4 w-4" /> Products ({inventory.length})
            </TabsTrigger>
            <TabsTrigger value="pets" className="rounded-lg text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-2">
              <PawPrint className="h-4 w-4" /> Live Pets ({pets.length})
            </TabsTrigger>
          </TabsList>

          {/* ==================== PRODUCTS TAB ==================== */}
          <TabsContent value="products" className="mt-0">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
              {[
                { label: "Total", value: totalProducts, icon: Package, color: "text-primary", bg: "bg-primary/10" },
                { label: "Low Stock", value: lowStockCount, icon: TrendingDown, color: "text-accent", bg: "bg-accent/10" },
                { label: "Out of Stock", value: outOfStockCount, icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10" },
                { label: "Inventory Value", value: `₹${(totalValue / 1000).toFixed(0)}k`, icon: BarChart3, color: "text-secondary", bg: "bg-secondary/10" },
                { label: "Featured", value: featuredCount, icon: Star, color: "text-primary", bg: "bg-primary/10" },
                { label: "Hidden", value: hiddenCount, icon: EyeOff, color: "text-muted-foreground", bg: "bg-muted/30" },
              ].map((stat) => (
                <Card key={stat.label} className="border-border/60 rounded-2xl overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-7 h-7 rounded-lg ${stat.bg} flex items-center justify-center`}>
                        <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                      </div>
                      <p className="text-[10px] text-muted-foreground font-medium">{stat.label}</p>
                    </div>
                    <p className="font-display text-xl font-bold text-foreground">{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Filters */}
            <Card className="border-border/60 rounded-2xl mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, SKU, brand..." className="pl-10 rounded-xl h-10" />
                    </div>
                    <Select value={sort} onValueChange={v => setSort(v as SortOption)}>
                      <SelectTrigger className="w-[180px] rounded-xl h-10"><SelectValue placeholder="Sort by..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="order-asc">Display Order</SelectItem>
                        <SelectItem value="name-asc">Name A–Z</SelectItem>
                        <SelectItem value="name-desc">Name Z–A</SelectItem>
                        <SelectItem value="price-asc">Price: Low → High</SelectItem>
                        <SelectItem value="price-desc">Price: High → Low</SelectItem>
                        <SelectItem value="stock-asc">Stock: Low → High</SelectItem>
                        <SelectItem value="stock-desc">Stock: High → Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-wrap gap-2 items-center">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    {categories.map((c) => (
                      <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${category === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"}`}>
                        {c === "all" ? "All" : c === "small-pets" ? "Small Pets" : c}
                      </button>
                    ))}
                    <span className="text-muted-foreground/30">|</span>
                    {types.map((t) => (
                      <button key={t} onClick={() => setType(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${type === t ? "border-secondary bg-secondary/10 text-secondary" : "border-border text-muted-foreground hover:border-secondary/30"}`}>
                        {t === "all" ? "All Types" : t}
                      </button>
                    ))}
                    <span className="text-muted-foreground/30">|</span>
                    {stockFilters.map((s) => (
                      <button key={s} onClick={() => setStockFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${stockFilter === s ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"}`}>
                        {s === "all" ? "All Stock" : s.replace("-", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filtered.length}</span> of {inventory.length} products
              </p>
              {(search || category !== "all" || type !== "all" || stockFilter !== "all") && (
                <Button variant="ghost" size="sm" onClick={() => { setSearch(""); setCategory("all"); setType("all"); setStockFilter("all"); }} className="text-xs text-muted-foreground hover:text-foreground">
                  <RefreshCw className="h-3 w-3 mr-1" /> Clear
                </Button>
              )}
            </div>

            {/* Product Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 4xl:grid-cols-6 5xl:grid-cols-7 gap-5">
              {filtered.map((product) => {
                const totalStock = getTotalStock(product);
                const status = getStockStatus(totalStock);
                const vis = product.visibility || defaultVisibility;

                return (
                  <Card key={product.id} className={`border-border/60 rounded-2xl overflow-hidden group relative ${vis.hidden ? "opacity-50" : totalStock === 0 ? "opacity-70" : ""}`}>
                    <div className="relative aspect-[4/3] bg-muted/30 overflow-hidden">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><ImageIcon className="h-10 w-10 text-muted-foreground/30" /></div>
                      )}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                        <Badge className={`${status.cls} text-[10px] font-semibold shadow-sm`}>
                          {totalStock > 0 && totalStock <= 15 && <AlertTriangle className="h-2.5 w-2.5 mr-1" />}
                          {status.label}
                        </Badge>
                      </div>
                      <div className="absolute top-3 right-3 flex flex-wrap gap-1">
                        {vis.hidden && <span className="text-[10px] font-bold uppercase bg-foreground/80 text-background px-2 py-0.5 rounded-md">Hidden</span>}
                        {vis.bestSellerBadge && <span className="text-[10px] font-bold uppercase bg-accent text-accent-foreground px-2 py-0.5 rounded-md">Bestseller</span>}
                        {vis.newArrivalBadge && <span className="text-[10px] font-bold uppercase bg-primary text-primary-foreground px-2 py-0.5 rounded-md">New</span>}
                        {vis.featuredOnHomepage && <span className="text-[10px] font-bold uppercase bg-secondary text-secondary-foreground px-2 py-0.5 rounded-md">Featured</span>}
                      </div>
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        <Button size="sm" variant="secondary" onClick={() => setViewProduct(product)} className="h-8 rounded-lg text-xs bg-card/95 text-foreground hover:bg-card shadow-lg">
                          <Eye className="h-3.5 w-3.5 mr-1" /> View
                        </Button>
                        <Button size="sm" onClick={() => openEditModal(product)} className="h-8 rounded-lg text-xs bg-primary text-primary-foreground shadow-lg">
                          <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="mb-2">
                        <div className="flex items-center gap-2 mb-0.5">
                          {vis.displayOrder < 99 && (
                            <span className="text-[9px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded">#{vis.displayOrder}</span>
                          )}
                          <h3 className="font-display font-semibold text-sm text-foreground leading-tight truncate">{product.name}</h3>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] text-muted-foreground">{product.brand}</p>
                          <code className="text-[10px] bg-muted/50 px-1.5 py-0.5 rounded text-muted-foreground">{product.sku}</code>
                        </div>
                      </div>

                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="font-display text-lg font-bold text-foreground">₹{product.price.toLocaleString()}</span>
                        {product.originalPrice && (
                          <span className="text-xs text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
                        )}
                      </div>

                      {/* Visibility quick toggles */}
                      <div className="flex flex-wrap gap-1 mb-3">
                        <button onClick={() => toggleVisibility(product.id, "featuredOnHomepage")} className={`text-[9px] font-medium px-2 py-1 rounded-md border transition-all ${vis.featuredOnHomepage ? "bg-secondary/10 text-secondary border-secondary/30" : "bg-muted/20 text-muted-foreground border-border/40 hover:border-secondary/30"}`}>
                          <Star className="h-2.5 w-2.5 inline mr-0.5" /> Featured
                        </button>
                        <button onClick={() => toggleVisibility(product.id, "showInOffers")} className={`text-[9px] font-medium px-2 py-1 rounded-md border transition-all ${vis.showInOffers ? "bg-accent/10 text-accent border-accent/30" : "bg-muted/20 text-muted-foreground border-border/40 hover:border-accent/30"}`}>
                          <Award className="h-2.5 w-2.5 inline mr-0.5" /> Offers
                        </button>
                        <button onClick={() => toggleVisibility(product.id, "hidden")} className={`text-[9px] font-medium px-2 py-1 rounded-md border transition-all ${vis.hidden ? "bg-destructive/10 text-destructive border-destructive/30" : "bg-muted/20 text-muted-foreground border-border/40 hover:border-muted-foreground/30"}`}>
                          <EyeOff className="h-2.5 w-2.5 inline mr-0.5" /> {vis.hidden ? "Hidden" : "Visible"}
                        </button>
                      </div>

                      {/* Variant bars */}
                      <div className="space-y-1 mb-3">
                        {product.variants.map((v) => {
                          const pct = Math.min((v.stock / 100) * 100, 100);
                          const vStatus = getStockStatus(v.stock);
                          return (
                            <div key={v.label} className="flex items-center gap-2">
                              <span className="text-[10px] text-foreground/70 w-14 truncate">{v.label}</span>
                              <div className="flex-1 h-1.5 bg-muted/60 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${vStatus.dot}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className={`text-[9px] font-bold w-5 text-right ${v.stock === 0 ? "text-destructive" : v.stock <= 5 ? "text-accent" : "text-foreground/60"}`}>{v.stock}</span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border/40">
                        <span className={`text-xs font-bold ${totalStock === 0 ? "text-destructive" : totalStock <= 10 ? "text-accent" : "text-foreground/70"}`}>
                          {totalStock} units
                        </span>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setStockUpdateProduct({ ...product })} className="h-7 w-7 p-0 text-primary hover:bg-primary/10" title="Update Stock">
                            <RefreshCw className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(product)} className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10" title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">No products match your filters</p>
              </div>
            )}
          </TabsContent>

          {/* ==================== LIVE PETS TAB ==================== */}
          <TabsContent value="pets" className="mt-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {[
                { label: "Total Pets", value: pets.length, icon: PawPrint, color: "text-primary", bg: "bg-primary/10" },
                { label: "Available", value: pets.filter(p => p.availability === "available").length, icon: Heart, color: "text-secondary", bg: "bg-secondary/10" },
                { label: "Reserved", value: pets.filter(p => p.availability === "reserved").length, icon: ShieldCheck, color: "text-accent", bg: "bg-accent/10" },
                { label: "Sold", value: pets.filter(p => p.availability === "sold").length, icon: Star, color: "text-muted-foreground", bg: "bg-muted/30" },
              ].map((stat) => (
                <Card key={stat.label} className="border-border/60 rounded-2xl">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-7 h-7 rounded-lg ${stat.bg} flex items-center justify-center`}>
                        <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                      </div>
                      <p className="text-[10px] text-muted-foreground font-medium">{stat.label}</p>
                    </div>
                    <p className="font-display text-xl font-bold text-foreground">{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-border/60 rounded-2xl mb-6">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or breed..." className="pl-10 rounded-xl h-10" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((c) => (
                      <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${category === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/30"}`}>
                        {c === "all" ? "All" : c === "small-pets" ? "Small Pets" : c}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 4xl:grid-cols-6 gap-5">
              {filteredPets.map((pet) => {
                const availColor = pet.availability === "available" ? "bg-secondary/10 text-secondary border-secondary/20" : pet.availability === "reserved" ? "bg-accent/10 text-accent border-accent/20" : "bg-muted text-muted-foreground border-border";
                return (
                  <Card key={pet.id} className={`border-border/60 rounded-2xl overflow-hidden group ${pet.availability === "sold" ? "opacity-60" : ""}`}>
                    <div className="relative aspect-[4/3] bg-muted/30 overflow-hidden">
                      {pet.image ? (
                        <img src={pet.image} alt={pet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><PawPrint className="h-10 w-10 text-muted-foreground/30" /></div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge className={`${availColor} text-[10px] font-semibold capitalize`}>{pet.availability}</Badge>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="text-[10px] font-bold uppercase bg-card/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-foreground/70 capitalize">{pet.category.replace("-", " ")}</span>
                      </div>
                      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                        <h3 className="font-display font-bold text-white text-sm">{pet.name}</h3>
                        <p className="text-white/80 text-[11px]">{pet.breed}</p>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <span>{pet.age}</span><span>·</span><span>{pet.gender}</span>
                        {pet.vaccinated && <><span>·</span><span className="text-secondary">💉 Vaccinated</span></>}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{pet.description}</p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {pet.traits.map(t => (
                          <span key={t} className="text-[9px] font-medium bg-muted/50 text-foreground/70 px-2 py-0.5 rounded-md">{t}</span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-border/40">
                        <span className="font-display font-bold text-sm text-foreground">
                          {pet.price ? `₹${pet.price.toLocaleString()}` : "Contact"}
                        </span>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => openEditPetModal(pet)} className="h-7 w-7 p-0 text-primary hover:bg-primary/10">
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeletePetConfirm(pet)} className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filteredPets.length === 0 && (
              <div className="text-center py-20 text-muted-foreground">
                <PawPrint className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">No pets match your search</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* === ADD PRODUCT MODAL === */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="rounded-2xl max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" /> Add Product to Catalog
            </DialogTitle>
            <DialogDescription>Complete all tabs — basic info, public content, variants, suitability & visibility.</DialogDescription>
          </DialogHeader>
          {renderProductForm(false)}
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowAddModal(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={() => handleSaveProduct(false)} className="bg-primary text-primary-foreground rounded-xl">
              <Plus className="h-4 w-4 mr-2" /> Add Product
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === EDIT PRODUCT MODAL === */}
      <Dialog open={!!editProduct} onOpenChange={() => setEditProduct(null)}>
        <DialogContent className="rounded-2xl max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Edit2 className="h-5 w-5 text-primary" /> Edit Product
            </DialogTitle>
            <DialogDescription>Update catalog information across all tabs.</DialogDescription>
          </DialogHeader>
          {renderProductForm(true)}
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditProduct(null)} className="rounded-xl">Cancel</Button>
            <Button onClick={() => handleSaveProduct(true)} className="bg-primary text-primary-foreground rounded-xl">
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === VIEW PRODUCT MODAL === */}
      <Dialog open={!!viewProduct} onOpenChange={() => setViewProduct(null)}>
        <DialogContent className="rounded-2xl max-w-2xl">
          {viewProduct && (() => {
            const vis = viewProduct.visibility || defaultVisibility;
            const con = viewProduct.content;
            const suit = viewProduct.suitability;
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="font-display flex items-center gap-2">
                    <Eye className="h-5 w-5 text-primary" /> {viewProduct.name}
                  </DialogTitle>
                  <DialogDescription>{viewProduct.brand} · {viewProduct.sku}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
                  <div className="aspect-[16/9] rounded-xl overflow-hidden bg-muted/30">
                    {viewProduct.image ? (
                      <img src={viewProduct.image} alt={viewProduct.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><ImageIcon className="h-12 w-12 text-muted-foreground/30" /></div>
                    )}
                  </div>

                  {/* Badges row */}
                  <div className="flex flex-wrap gap-2">
                    {vis.featuredOnHomepage && <Badge className="bg-secondary/10 text-secondary border-secondary/20 text-[10px]"><Star className="h-2.5 w-2.5 mr-1" /> Featured</Badge>}
                    {vis.showInOffers && <Badge className="bg-accent/10 text-accent border-accent/20 text-[10px]"><Award className="h-2.5 w-2.5 mr-1" /> Offers</Badge>}
                    {vis.bestSellerBadge && <Badge className="bg-accent/10 text-accent border-accent/20 text-[10px]">Bestseller</Badge>}
                    {vis.newArrivalBadge && <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">New Arrival</Badge>}
                    {vis.hidden && <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]"><EyeOff className="h-2.5 w-2.5 mr-1" /> Hidden</Badge>}
                    <Badge className="bg-muted/30 text-foreground/70 text-[10px]">Order: #{vis.displayOrder}</Badge>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: "Category", value: viewProduct.category },
                      { label: "Type", value: viewProduct.type },
                      { label: "Rating", value: `⭐ ${viewProduct.rating}` },
                      { label: "Reviews", value: viewProduct.reviews },
                    ].map(item => (
                      <div key={item.label} className="text-center p-2.5 rounded-xl bg-muted/30">
                        <p className="text-[10px] text-muted-foreground uppercase">{item.label}</p>
                        <p className="text-sm font-semibold text-foreground capitalize">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {con && (
                    <div className="space-y-2 p-3 rounded-xl bg-muted/20 border border-border/30">
                      <p className="text-[10px] font-bold text-foreground uppercase tracking-wider flex items-center gap-1"><Globe className="h-3 w-3" /> Public Content</p>
                      {con.shortTitle && <p className="text-sm"><span className="text-muted-foreground">Short Title:</span> {con.shortTitle}</p>}
                      {con.shortDescription && <p className="text-sm"><span className="text-muted-foreground">Short Desc:</span> {con.shortDescription}</p>}
                      {con.keyBenefits && <p className="text-sm"><span className="text-muted-foreground">Benefits:</span> {con.keyBenefits}</p>}
                      {con.ingredients && <p className="text-sm"><span className="text-muted-foreground">Ingredients:</span> {con.ingredients}</p>}
                    </div>
                  )}

                  {suit && suit.pets.length > 0 && (
                    <div className="p-3 rounded-xl bg-muted/20 border border-border/30">
                      <p className="text-[10px] font-bold text-foreground uppercase tracking-wider mb-1">Suitability</p>
                      <div className="flex flex-wrap gap-1">
                        {suit.pets.map(p => <Badge key={p} className="bg-primary/10 text-primary border-primary/20 text-[10px] capitalize">{p}</Badge>)}
                      </div>
                      {suit.breedSuitability && <p className="text-xs text-muted-foreground mt-1">Breeds: {suit.breedSuitability}</p>}
                      {suit.ageSuitability && <p className="text-xs text-muted-foreground">Age: {suit.ageSuitability}</p>}
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-foreground uppercase tracking-wider">Variants & Stock</p>
                    {viewProduct.variants.map((v) => {
                      const vStatus = getStockStatus(v.stock);
                      return (
                        <div key={v.label} className="flex items-center justify-between p-3 rounded-xl bg-muted/20 border border-border/30">
                          <div className="flex items-center gap-3">
                            <span className={`w-2.5 h-2.5 rounded-full ${vStatus.dot}`} />
                            <span className="text-sm font-medium text-foreground">{v.label}</span>
                            <span className="text-xs text-muted-foreground">₹{v.price.toLocaleString()}</span>
                          </div>
                          <Badge className={`${vStatus.cls} text-[10px]`}>{v.stock} units</Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <DialogFooter className="gap-2 pt-2">
                  <Button variant="outline" onClick={() => { setViewProduct(null); openEditModal(viewProduct); }} className="rounded-xl">
                    <Edit2 className="h-4 w-4 mr-2" /> Edit
                  </Button>
                  <Button variant="outline" onClick={() => { setViewProduct(null); setStockUpdateProduct({ ...viewProduct }); }} className="rounded-xl text-primary border-primary/30 hover:bg-primary/5">
                    <RefreshCw className="h-4 w-4 mr-2" /> Update Stock
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* === QUICK STOCK UPDATE === */}
      <Dialog open={!!stockUpdateProduct} onOpenChange={() => setStockUpdateProduct(null)}>
        <DialogContent className="rounded-2xl max-w-md">
          {stockUpdateProduct && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display flex items-center gap-2"><RefreshCw className="h-5 w-5 text-primary" /> Update Stock</DialogTitle>
                <DialogDescription>{stockUpdateProduct.name} · {stockUpdateProduct.sku}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                {stockUpdateProduct.variants.map((v, i) => {
                  const vStatus = getStockStatus(v.stock);
                  return (
                    <div key={v.label} className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/30">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full ${vStatus.dot}`} />
                          <span className="text-sm font-medium">{v.label}</span>
                          <span className="text-[10px] text-muted-foreground">₹{v.price.toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline" onClick={() => handleStockUpdate(i, v.stock - 1)} className="h-7 w-7 p-0 rounded-lg">-</Button>
                        <span className="text-sm font-bold w-8 text-center">{v.stock}</span>
                        <Button size="sm" variant="outline" onClick={() => handleStockUpdate(i, v.stock + 1)} className="h-7 w-7 p-0 rounded-lg">+</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <DialogFooter className="pt-2">
                <Button variant="outline" onClick={() => setStockUpdateProduct(null)} className="rounded-xl">Done</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* === DELETE PRODUCT CONFIRM === */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive">Delete Product</DialogTitle>
            <DialogDescription>Are you sure you want to remove "{deleteConfirm?.name}" from the catalog?</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)} className="rounded-xl">Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteProduct} className="rounded-xl">Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === ADD PET MODAL === */}
      <Dialog open={showPetModal} onOpenChange={setShowPetModal}>
        <DialogContent className="rounded-2xl max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2"><PawPrint className="h-5 w-5 text-primary" /> Add Live Pet</DialogTitle>
            <DialogDescription>Enquiry-only listing — not added to product catalog.</DialogDescription>
          </DialogHeader>
          {renderPetForm()}
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowPetModal(false)} className="rounded-xl">Cancel</Button>
            <Button onClick={() => handleSavePet(false)} className="bg-primary text-primary-foreground rounded-xl">
              <Plus className="h-4 w-4 mr-2" /> Add Pet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === EDIT PET MODAL === */}
      <Dialog open={!!editPet} onOpenChange={() => setEditPet(null)}>
        <DialogContent className="rounded-2xl max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2"><Edit2 className="h-5 w-5 text-primary" /> Edit Pet</DialogTitle>
            <DialogDescription>Update pet details and availability.</DialogDescription>
          </DialogHeader>
          {renderPetForm()}
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditPet(null)} className="rounded-xl">Cancel</Button>
            <Button onClick={() => handleSavePet(true)} className="bg-primary text-primary-foreground rounded-xl">
              <Save className="h-4 w-4 mr-2" /> Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* === DELETE PET CONFIRM === */}
      <Dialog open={!!deletePetConfirm} onOpenChange={() => setDeletePetConfirm(null)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive">Remove Pet</DialogTitle>
            <DialogDescription>Remove "{deletePetConfirm?.name}" from live pets listing?</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setDeletePetConfirm(null)} className="rounded-xl">Cancel</Button>
            <Button variant="destructive" onClick={handleDeletePet} className="rounded-xl">Remove</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
