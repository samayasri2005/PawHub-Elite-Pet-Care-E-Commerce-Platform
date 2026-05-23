import { useState, useEffect } from "react";
import { Star, MessageSquare, Pencil, Trash2, CheckCircle2, XCircle, Search, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminLayout from "@/components/admin/AdminLayout";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import {
    collection,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    getDoc,
    increment
} from "firebase/firestore";

interface Review {
    id: string;
    productId: string;
    productName?: string;
    userId: string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
    status: "pending" | "approved" | "rejected";
    createdAt: any;
}

export default function AdminReviews() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>("all");
    const [search, setSearch] = useState("");

    useEffect(() => {
        setLoading(true);
        const q = filterStatus === "all"
            ? query(collection(db, "reviews"), orderBy("createdAt", "desc"))
            : query(collection(db, "reviews"), where("status", "==", filterStatus), orderBy("createdAt", "desc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Review[]);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching reviews:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [filterStatus]);

    const handleUpdateStatus = async (review: Review, newStatus: "approved" | "rejected") => {
        try {
            await updateDoc(doc(db, "reviews", review.id), { status: newStatus });

            // If approved, update product aggregate rating
            if (newStatus === "approved" && review.status !== "approved") {
                const productRef = doc(db, "products", review.productId);
                const pSnap = await getDoc(productRef);
                if (pSnap.exists()) {
                    const pData = pSnap.data();
                    const currentReviews = pData.reviews || 0;
                    const currentRating = pData.rating || 0;
                    const newTotalReviews = currentReviews + 1;
                    const newAvgRating = ((currentRating * currentReviews) + review.rating) / newTotalReviews;

                    await updateDoc(productRef, {
                        reviews: newTotalReviews,
                        rating: Number(newAvgRating.toFixed(1))
                    });
                }
            }

            toast.success(`Review ${newStatus}`);
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleDeleteReview = async (id: string) => {
        if (!window.confirm("Delete this review permanently?")) return;
        try {
            await deleteDoc(doc(db, "reviews", id));
            toast.success("Review deleted");
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const filteredReviews = reviews.filter(r =>
        r.userName.toLowerCase().includes(search.toLowerCase()) ||
        r.comment.toLowerCase().includes(search.toLowerCase()) ||
        (r.productName && r.productName.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                <div className="mb-8">
                    <h1 className="font-display text-3xl font-bold text-foreground mb-1 text-premium-sparkle flex items-center gap-2">
                        <MessageSquare className="h-8 w-8 text-primary" /> Product Reviews
                    </h1>
                    <p className="text-muted-foreground">Moderate customer ratings and feedback</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reviews, users, products..." className="pl-10 rounded-xl bg-card" />
                    </div>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="w-[180px] rounded-xl bg-card">
                            <SelectValue placeholder="Status Filter" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending Only</SelectItem>
                            <SelectItem value="approved">Approved Only</SelectItem>
                            <SelectItem value="rejected">Rejected Only</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-12">Loading reviews...</div>
                    ) : filteredReviews.length === 0 ? (
                        <div className="text-center py-12 card-premium">No reviews found matching filters.</div>
                    ) : (
                        filteredReviews.map((r) => (
                            <Card key={r.id} className="border-border/60 rounded-2xl overflow-hidden bg-card hover:shadow-md transition-all">
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-4 mb-3">
                                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                                    {r.userName[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-foreground">{r.userName}</p>
                                                    <p className="text-xs text-muted-foreground">{r.userEmail}</p>
                                                    {r.productName && <p className="text-xs font-medium text-primary mt-1">Review for: {r.productName}</p>}
                                                </div>
                                            </div>

                                            <div className="flex gap-0.5 mb-3">
                                                {Array.from({ length: 5 }).map((_, i) => (
                                                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-secondary text-secondary" : "text-muted"}`} />
                                                ))}
                                            </div>

                                            <p className="text-muted-foreground leading-relaxed">"{r.comment}"</p>
                                            <p className="text-[10px] text-muted-foreground mt-4">
                                                {r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString() : "Just now"}
                                            </p>
                                        </div>

                                        <div className="flex flex-col gap-2 min-w-[140px]">
                                            <div className="mb-2">
                                                <Badge variant={r.status === "approved" ? "secondary" : r.status === "pending" ? "outline" : "destructive"} className="w-full justify-center">
                                                    {r.status.toUpperCase()}
                                                </Badge>
                                            </div>

                                            {r.status === "pending" && (
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button size="sm" onClick={() => handleUpdateStatus(r, "approved")} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground gap-1">
                                                        <CheckCircle2 className="h-3 w-3" /> Appr.
                                                    </Button>
                                                    <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(r, "rejected")} className="text-destructive border-destructive/20 hover:bg-destructive/10 gap-1">
                                                        <XCircle className="h-3 w-3" /> Rej.
                                                    </Button>
                                                </div>
                                            )}

                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteReview(r.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full justify-start mt-2">
                                                <Trash2 className="h-4 w-4 mr-2" /> Delete permanently
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
