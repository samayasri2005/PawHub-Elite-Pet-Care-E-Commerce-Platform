import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreditCard, Smartphone, Wallet, Building2, ShieldCheck, Lock, ArrowLeft, CheckCircle, MapPin, Banknote, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/context/CartContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { deliveryCities } from "@/data/adminData";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const paymentMethods = [
  { id: "upi", label: "UPI", icon: Smartphone, sub: "Google Pay, PhonePe, Paytm" },
  { id: "cards", label: "Credit / Debit Card", icon: CreditCard, sub: "Visa, Mastercard, Rupay" },
  { id: "wallet", label: "Wallet", icon: Wallet, sub: "Paytm, Mobikwik, Freecharge" },
  { id: "netbanking", label: "Net Banking", icon: Building2, sub: "All major banks" },
  { id: "cod", label: "Cash on Delivery", icon: Banknote, sub: "Pay when you receive" },
];

export default function Checkout() {
  const { total, subtotal, discount, appliedCoupon, items, clearCart } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState("upi");
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderId, setOrderId] = useState("");
  const { user, profile } = useAuth();

  // ... refs ...
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const addr1Ref = useRef<HTMLInputElement>(null);
  const addr2Ref = useRef<HTMLInputElement>(null);
  const pincodeRef = useRef<HTMLInputElement>(null);

  const enabledCities = deliveryCities.filter(c => c.enabled);
  const cityData = enabledCities.find(c => c.id === selectedCity);
  const deliveryCharge = cityData?.deliveryCharge || 0;
  const minOrder = cityData?.minOrderAmount || 0;
  const meetsMinOrder = total >= minOrder;
  const grandTotal = total + deliveryCharge;

  const handlePay = async () => {
    if (!selectedCity || !meetsMinOrder) return;

    if (!nameRef.current?.value || !phoneRef.current?.value || !addr1Ref.current?.value || !pincodeRef.current?.value) {
      toast.error("Please fill in all required shipping address fields.");
      return;
    }

    const orderItems = items.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      variant: item.variant,
      price: item.product.variants.find(v => v.label === item.variant)?.price ?? item.product.price,
      quantity: item.quantity,
    }));

    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

    const newOrder = {
      orderNumber,
      customerName: nameRef.current.value || profile?.displayName || user?.displayName || "Guest",
      customerEmail: user?.email || "",
      customerPhone: phoneRef.current.value,
      address: addr1Ref.current.value + (addr2Ref.current?.value ? `, ${addr2Ref.current.value}` : ""),
      pincode: pincodeRef.current.value,
      city: cityData?.name || selectedCity,
      cityId: selectedCity,
      items: orderItems,
      subtotal: subtotal,
      discount: discount,
      couponCode: appliedCoupon?.code || null,
      deliveryCharge,
      total: grandTotal,
      paymentMethod: method,
      status: "pending",
      createdAt: new Date().toISOString(), // Will convert to serverTimestamp on gateway
    };

    if (method === "cod") {
      setIsPlacingOrder(true);
      try {
        const docRef = await addDoc(collection(db, "orders"), {
          ...newOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        setOrderId(docRef.id);
        clearCart();
        setShowSuccess(true);
      } catch (error) {
        console.error("Error placing order:", error);
        toast.error("Failed to place order");
      } finally {
        setIsPlacingOrder(false);
      }
    } else {
      // Online Payment Flow
      localStorage.setItem("pending_order_data", JSON.stringify(newOrder));
      navigate(`/payment-gateway?type=order&amount=${grandTotal}`);
    }
  };

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom max-w-3xl">
        <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to cart
        </Link>

        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Checkout</h1>
        <p className="text-muted-foreground mb-8">Complete your payment securely</p>

        <div className="flex flex-wrap items-center gap-4 mb-8 p-4 rounded-xl bg-secondary/5 border border-secondary/20">
          <div className="flex items-center gap-2 text-sm text-secondary">
            <ShieldCheck className="h-4 w-4" /> Secure Payment
          </div>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <Lock className="h-4 w-4" /> 256-bit Encryption
          </div>
          <span className="text-xs text-muted-foreground">PCI DSS Compliant</span>
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          <div className="md:col-span-3 space-y-6">
            {/* Delivery Location */}
            <div>
              <h2 className="font-display font-semibold text-lg mb-3 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" /> Delivery Location
              </h2>
              <div className="p-4 rounded-xl border border-border space-y-3">
                <div className="space-y-2">
                  <Label className="text-sm">Select your city</Label>
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Choose delivery city" />
                    </SelectTrigger>
                    <SelectContent>
                      {enabledCities.map((city) => (
                        <SelectItem key={city.id} value={city.id}>
                          {city.name} — ₹{city.deliveryCharge} delivery
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {cityData && (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-muted/30 text-center">
                      <p className="text-lg font-bold text-foreground">₹{cityData.deliveryCharge}</p>
                      <p className="text-[10px] text-muted-foreground">Delivery Charge</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 text-center">
                      <p className="text-lg font-bold text-foreground">₹{cityData.minOrderAmount}</p>
                      <p className="text-[10px] text-muted-foreground">Min Order</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Truck className="h-4 w-4 text-primary" />
                        <p className="text-sm font-bold text-foreground">{cityData.estimatedDeliveryDays}</p>
                      </div>
                      <p className="text-[10px] text-muted-foreground">Est. Delivery</p>
                    </div>
                  </div>
                )}
                {selectedCity && !meetsMinOrder && (
                  <p className="text-xs text-destructive bg-destructive/5 rounded-lg p-2">
                    Minimum order amount for {cityData?.name} is ₹{minOrder}. Add ₹{(minOrder - total).toLocaleString()} more.
                  </p>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div>
              <h2 className="font-display font-semibold text-lg mb-3">Shipping Address</h2>
              <div className="p-4 rounded-xl border border-border space-y-3">
                <Input ref={nameRef} defaultValue={profile?.displayName || user?.displayName || ""} placeholder="Full Name *" className="rounded-xl" required />
                <Input ref={phoneRef} placeholder="Phone Number *" className="rounded-xl" type="tel" required />
                <Input ref={addr1Ref} placeholder="Address Line 1 *" className="rounded-xl" required />
                <Input ref={addr2Ref} placeholder="Address Line 2 (Optional)" className="rounded-xl" />
                <div className="grid grid-cols-2 gap-3">
                  <Input ref={pincodeRef} placeholder="Pincode *" className="rounded-xl" />
                  <Input value={cityData?.name || ""} readOnly placeholder="City" className="rounded-xl bg-muted/30" />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h2 className="font-display font-semibold text-lg mb-3">Payment Method</h2>
              <div className="space-y-3">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.id}
                    onClick={() => setMethod(pm.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${method === pm.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-primary/40"
                      }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${method === pm.id ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      }`}>
                      <pm.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">{pm.label}</p>
                      <p className="text-xs text-muted-foreground">{pm.sub}</p>
                    </div>
                  </button>
                ))}
              </div>

              {method === "upi" && (
                <div className="mt-3 p-4 rounded-xl border border-border space-y-3">
                  <Input placeholder="Enter UPI ID (e.g., name@upi)" className="rounded-xl" />
                </div>
              )}
              {method === "cards" && (
                <div className="mt-3 p-4 rounded-xl border border-border space-y-3">
                  <Input placeholder="Card Number" className="rounded-xl" />
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="MM/YY" className="rounded-xl" />
                    <Input placeholder="CVV" className="rounded-xl" />
                  </div>
                  <Input placeholder="Cardholder Name" className="rounded-xl" />
                </div>
              )}
              {method === "cod" && (
                <div className="mt-3 p-4 rounded-xl bg-accent/5 border border-accent/20">
                  <p className="text-sm text-foreground font-medium">Cash on Delivery</p>
                  <p className="text-xs text-muted-foreground mt-1">Pay in cash when your order is delivered. Please keep exact change ready.</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="md:col-span-2">
            <div className="card-premium p-5 sticky top-24">
              <h3 className="font-display font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                {items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate max-w-[150px]">{item.product.name} × {item.quantity}</span>
                    <span className="font-medium text-foreground">
                      ₹{((item.product.variants.find(v => v.label === item.variant)?.price ?? item.product.price) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border/50 pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-secondary">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="font-medium">-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium">{selectedCity ? `₹${deliveryCharge}` : "Select city"}</span>
                </div>
              </div>

              <div className="border-t border-border/50 pt-3 mt-3 flex justify-between mb-5">
                <span className="font-semibold">Total</span>
                <span className="font-display font-bold text-xl">₹{grandTotal.toLocaleString()}</span>
              </div>

              <Button
                onClick={handlePay}
                disabled={!selectedCity || !meetsMinOrder || items.length === 0 || isPlacingOrder}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-11 font-semibold disabled:opacity-50"
              >
                {isPlacingOrder
                  ? "Placing Order..."
                  : method === "cod"
                    ? `Place Order (COD) ₹${grandTotal.toLocaleString()}`
                    : `Pay ₹${grandTotal.toLocaleString()}`}
              </Button>

              {cityData && (
                <div className="mt-3 p-2 rounded-lg bg-muted/30 text-xs text-muted-foreground flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 text-primary" />
                  Estimated delivery: {cityData.estimatedDeliveryDays} to {cityData.name}
                </div>
              )}

              <div className="mt-4 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Refund Policy</p>
                Full refund within 7 days of delivery. No questions asked.
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="rounded-2xl text-center">
          <DialogHeader>
            <DialogTitle className="flex flex-col items-center gap-3 font-display">
              <CheckCircle className="h-12 w-12 text-secondary" />
              {method === "cod" ? "Order Placed!" : "Payment Successful!"}
            </DialogTitle>
            <DialogDescription>
              {method === "cod"
                ? "Your order has been placed. Pay in cash on delivery."
                : "Your payment was successful. Your order has been confirmed."}
              {" "}Track your order from the tracking page.
              {orderId && <span className="block mt-2 text-xs text-muted-foreground">Order ID: {orderId}</span>}
            </DialogDescription>
          </DialogHeader>
          <Link to="/tracking">
            <Button className="bg-primary text-primary-foreground rounded-xl mt-2">Track Order</Button>
          </Link>
        </DialogContent>
      </Dialog>
    </div>
  );
}
