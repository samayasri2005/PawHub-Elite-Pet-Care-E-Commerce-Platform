import { createContext, useContext, useState, useCallback, type ReactNode, useEffect, useRef } from "react";
import type { Product, CartItem } from "@/data/mockData";
import { useAuth } from "./AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, onSnapshot, query, collection, where, getDocs } from "firebase/firestore";
interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, variant: string, qty?: number) => void;
  removeItem: (productId: string, variant: string) => void;
  updateQty: (productId: string, variant: string, qty: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  total: number;
  discount: number;
  appliedCoupon: any | null;
  setAppliedCoupon: (coupon: any | null) => void;
}

const CartContext = createContext<CartContextType | null>(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be within CartProvider");
  return ctx;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [membershipDiscount, setMembershipDiscount] = useState(0);
  const { user, profile } = useAuth();
  const isInitialLoad = useRef(true);

  // Load cart from Firestore when user logs in
  useEffect(() => {
    if (user) {
      const cartDocRef = doc(db, "users", user.uid, "cart", "current");

      const unsubscribe = onSnapshot(cartDocRef, (snapshot) => {
        if (snapshot.exists() && isInitialLoad.current) {
          const data = snapshot.data();
          setItems(data.items || []);
          isInitialLoad.current = false;
        }
      });

      return () => {
        unsubscribe();
        isInitialLoad.current = true;
      };
    } else {
      const saved = localStorage.getItem("pet-hub-cart");
      if (saved) {
        try {
          setItems(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse cart from localStorage", e);
        }
      }
    }
  }, [user]);

  // Fetch membership discount if user has a plan
  useEffect(() => {
    if (profile?.membershipPlan) {
      const fetchMembership = async () => {
        const q = query(collection(db, "membershipPlans"), where("name", "==", profile.membershipPlan));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const plan = snap.docs[0].data();
          setMembershipDiscount(plan.discountPercent || 0);
        }
      };
      fetchMembership();
    } else {
      setMembershipDiscount(0);
    }
  }, [profile]);

  // Save cart
  useEffect(() => {
    if (!isInitialLoad.current || !user) {
      if (user) {
        const cartDocRef = doc(db, "users", user.uid, "cart", "current");
        setDoc(cartDocRef, { items, updatedAt: new Date().toISOString() }, { merge: true });
      } else {
        localStorage.setItem("pet-hub-cart", JSON.stringify(items));
      }
    }
    if (isInitialLoad.current && user) { } else { isInitialLoad.current = false; }
  }, [items, user]);

  const addItem = useCallback((product: Product, variant: string, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id && i.variant === variant);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.variant === variant
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { product, variant, quantity: qty }];
    });
  }, []);

  const removeItem = useCallback((productId: string, variant: string) => {
    setItems((prev) => prev.filter((i) => !(i.product.id === productId && i.variant === variant)));
  }, []);

  const updateQty = useCallback((productId: string, variant: string, qty: number) => {
    if (qty <= 0) return removeItem(productId, variant);
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.variant === variant ? { ...i, quantity: qty } : i
      )
    );
  }, [removeItem]);

  const clearCart = useCallback(() => { setItems([]); setAppliedCoupon(null); }, []);

  const subtotal = items.reduce((sum, i) => {
    const v = i.product.variants.find((v) => v.label === i.variant);
    return sum + (v?.price ?? i.product.price) * i.quantity;
  }, 0);

  // Calculate Discounts
  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      couponDiscount = (subtotal * appliedCoupon.value) / 100;
      if (appliedCoupon.maxDiscount) couponDiscount = Math.min(couponDiscount, appliedCoupon.maxDiscount);
    } else {
      couponDiscount = appliedCoupon.value;
    }
  }

  const memDiscountValue = (subtotal * membershipDiscount) / 100;
  const totalDiscount = couponDiscount + memDiscountValue;
  const total = Math.max(0, subtotal - totalDiscount);

  return (
    <CartContext.Provider
      value={{
        items, addItem, removeItem, updateQty, clearCart,
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
        subtotal,
        total,
        discount: totalDiscount,
        appliedCoupon,
        setAppliedCoupon
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
