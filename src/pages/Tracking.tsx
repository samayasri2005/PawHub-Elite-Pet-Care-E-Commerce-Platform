import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MapPin, Truck, Package, Clock, AlertCircle } from "lucide-react";
import TimelineTracker from "@/components/shared/TimelineTracker";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, limit } from "firebase/firestore";
import { type Order } from "@/data/adminData";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";

export default function Tracking() {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get("id") || "";

  const [orderQuery, setOrderQuery] = useState(initialOrderId);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryAvailability, setDeliveryAvailability] = useState<{ fee: number; partner: string; days: string } | null>(null);

  const fetchOrder = async (queryId: string) => {
    if (!queryId.trim()) return;
    setLoading(true);
    try {
      // Try fetching by ID first
      const docRef = doc(db, "orders", queryId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setOrder({ id: docSnap.id, ...docSnap.data() } as Order);
      } else {
        // Try fetching by orderNumber
        const q = query(collection(db, "orders"), where("orderNumber", "==", queryId), limit(1));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          const d = qSnap.docs[0];
          setOrder({ id: d.id, ...d.data() } as Order);
        } else {
          setOrder(null);
          toast.error("Order not found");
        }
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to fetch order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderId) {
      fetchOrder(initialOrderId);
    }
  }, [initialOrderId]);

  const checkPincode = async () => {
    if (pincode.length === 6) {
      // Simple logic for demo, could be fetched from firestore deliveryCities
      setDeliveryAvailability({
        fee: pincode.startsWith("4") ? 0 : 79,
        partner: "BlueDart Express",
        days: "2-3 business days"
      });
    } else {
      toast.error("Please enter a valid 6-digit pincode");
    }
  };

  const getStepsForStatus = (status: string, updatedAt: any) => {
    const dateStr = updatedAt?.toDate ? updatedAt.toDate().toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : "Updating...";

    const steps = [
      { label: "Order Placed", description: "Your order has been received", completed: true, active: false },
      { label: "Processing", description: "Preparing your items", completed: false, active: false },
      { label: "Shipped", description: "On the way to your city", completed: false, active: false },
      { label: "Out for Delivery", description: "Our partner is arriving today", completed: false, active: false },
      { label: "Delivered", description: "Order completed", completed: false, active: false },
    ];

    const statusMap: Record<string, number> = {
      "pending": 0,
      "processing": 1,
      "shipped": 2,
      "out-for-delivery": 3,
      "delivered": 4,
      "cancelled": -1
    };

    const currentIdx = statusMap[status.toLowerCase()] ?? 0;

    return steps.map((step, idx) => ({
      ...step,
      completed: idx <= currentIdx,
      active: idx === currentIdx,
      description: idx === currentIdx ? dateStr : step.description
    }));
  };

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Order Tracking</h1>
        <p className="text-muted-foreground mb-8">Track your deliveries and service bookings</p>

        {/* Order Search */}
        <div className="card-premium p-6 mb-8">
          <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" /> Track Your Order
          </h3>
          <form
            onSubmit={(e) => { e.preventDefault(); fetchOrder(orderQuery); }}
            className="flex gap-3"
          >
            <Input
              placeholder="Enter Order ID or Number (e.g. ORD-12345)"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              className="rounded-lg flex-1"
            />
            <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground rounded-lg">
              {loading ? <Clock className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4 mr-1" />}
              Track
            </Button>
          </form>
        </div>

        {order ? (
          <div className="space-y-6">
            <div className="card-premium p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Order {order.orderNumber || `#${order.id}`}</p>
                  <h3 className="font-display font-semibold text-lg text-foreground">
                    {order.items?.length > 0 ? `${order.items[0].productName}${order.items.length > 1 ? ` + ${order.items.length - 1} more` : ""}` : "Order Items"}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">Total: ₹{order.total?.toLocaleString()}</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${order.status === "delivered" ? "bg-secondary/10 text-secondary" :
                      order.status === "cancelled" ? "bg-destructive/10 text-destructive" :
                        "bg-primary/10 text-primary"
                    }`}>
                    {order.status}
                  </span>
                  {order.updatedAt && (
                    <p className="text-[10px] text-muted-foreground mt-2">
                      Last update: {order.updatedAt?.toDate?.() ? order.updatedAt.toDate().toLocaleString() : "Recently"}
                    </p>
                  )}
                </div>
              </div>

              {order.status === "cancelled" ? (
                <div className="bg-destructive/5 border border-destructive/10 rounded-xl p-6 text-center">
                  <AlertCircle className="h-10 w-10 text-destructive mx-auto mb-3" />
                  <h4 className="font-display font-bold text-destructive mb-1">Order Cancelled</h4>
                  <p className="text-sm text-muted-foreground">This order has been cancelled and is no longer being tracked.</p>
                </div>
              ) : (
                <TimelineTracker steps={getStepsForStatus(order.status, order.updatedAt)} variant="delivery" />
              )}
            </div>

            {/* Order Details Mini Card */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="card-premium p-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Shipping To</h4>
                <p className="text-sm font-medium">{order.customerName}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{order.address}</p>
                <p className="text-xs text-muted-foreground">{order.city} - {order.pincode}</p>
              </div>
              <div className="card-premium p-4">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Payment</h4>
                <p className="text-sm font-medium capitalize">{order.paymentMethod?.replace("-", " ") || "Not specified"}</p>
                <p className="text-xs text-muted-foreground mt-1">Status: {order.status === "pending" && order.paymentMethod !== "cod" ? "Awaiting Payment" : "Confirmed"}</p>
              </div>
            </div>
          </div>
        ) : !loading && initialOrderId && (
          <div className="text-center py-12 card-premium">
            <Package className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-muted-foreground italic">Enter a valid order ID to track your delivery</p>
          </div>
        )}

        {/* Pincode Checker */}
        <div className="card-premium p-6 mt-12">
          <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> Check Delivery Availability
          </h3>
          <div className="flex gap-3">
            <Input
              placeholder="Enter pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="rounded-lg max-w-xs"
            />
            <Button onClick={checkPincode} className="bg-primary text-primary-foreground rounded-lg">
              <Search className="h-4 w-4 mr-1" /> Check
            </Button>
          </div>
          {deliveryAvailability && (
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <span>{deliveryAvailability.partner}</span>
              </div>
              <span className="text-muted-foreground">Delivery: {deliveryAvailability.days}</span>
              <span className="font-semibold text-foreground">
                {deliveryAvailability.fee === 0 ? "Free Delivery" : `₹${deliveryAvailability.fee} delivery fee`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
