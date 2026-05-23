// Admin system data types and mock data

export interface DeliveryCity {
  id: string;
  name: string;
  enabled: boolean;
  deliveryCharge: number;
  minOrderAmount: number;
  estimatedDeliveryDays: string;
}

export interface PaymentGateway {
  id: string;
  name: string;
  type: "razorpay" | "cashfree" | "cod";
  enabled: boolean;
  methods: PaymentMethod[];
  apiKeyConfigured: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: "upi" | "card" | "netbanking" | "wallet" | "cod";
  enabled: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  enabled: boolean;
  displayOrder: number;
  productCount: number;
}

export interface MembershipPlan {
  id: string;
  name: string;
  duration: "monthly" | "quarterly" | "yearly";
  price: number;
  originalPrice?: number;
  benefits: string[];
  discountPercent: number;
  priorityDelivery: boolean;
  earlyOfferAccess: boolean;
  exclusiveContent: boolean;
  enabled: boolean;
}

export interface SalesReport {
  date: string;
  orders: number;
  revenue: number;
  avgOrderValue: number;
}

export interface ProductSalesData {
  sku: string;
  productName: string;
  stock: number;
  sold: number;
  revenue: number;
  status: "active" | "low-stock" | "out-of-stock" | "not-moving";
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  type: string;
  code?: string;
  discountValue?: number;
  minPurchase?: number;
  expiryDate?: string;
  enabled: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  text: string;
  rating: number;
  pet: string;
  featured: boolean;
  status: "pending" | "approved";
  createdAt: any;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  readTime: string;
  date: string;
  featured?: boolean;
  createdAt: any;
}

// Mock delivery cities
export const deliveryCities: DeliveryCity[] = [
  { id: "c1", name: "Bhilwara", enabled: true, deliveryCharge: 50, minOrderAmount: 500, estimatedDeliveryDays: "1-2 days" },
  { id: "c2", name: "Chittorgarh", enabled: true, deliveryCharge: 60, minOrderAmount: 500, estimatedDeliveryDays: "2-3 days" },
  { id: "c3", name: "Udaipur", enabled: true, deliveryCharge: 70, minOrderAmount: 600, estimatedDeliveryDays: "2-3 days" },
  { id: "c4", name: "Ajmer", enabled: true, deliveryCharge: 80, minOrderAmount: 700, estimatedDeliveryDays: "3-4 days" },
  { id: "c5", name: "Kota", enabled: false, deliveryCharge: 100, minOrderAmount: 800, estimatedDeliveryDays: "4-5 days" },
  { id: "c6", name: "Neemach", enabled: false, deliveryCharge: 90, minOrderAmount: 700, estimatedDeliveryDays: "3-4 days" },
];

// Mock payment gateways
export const paymentGateways: PaymentGateway[] = [
  {
    id: "pg1", name: "Razorpay", type: "razorpay", enabled: true, apiKeyConfigured: false,
    methods: [
      { id: "m1", name: "UPI", type: "upi", enabled: true },
      { id: "m2", name: "Credit/Debit Card", type: "card", enabled: true },
      { id: "m3", name: "Net Banking", type: "netbanking", enabled: true },
      { id: "m4", name: "Wallets", type: "wallet", enabled: true },
    ]
  },
  {
    id: "pg2", name: "Cashfree", type: "cashfree", enabled: false, apiKeyConfigured: false,
    methods: [
      { id: "m5", name: "UPI", type: "upi", enabled: true },
      { id: "m6", name: "Credit/Debit Card", type: "card", enabled: true },
      { id: "m7", name: "Net Banking", type: "netbanking", enabled: false },
    ]
  },
  {
    id: "pg3", name: "Cash on Delivery", type: "cod", enabled: true, apiKeyConfigured: true,
    methods: [
      { id: "m8", name: "Cash on Delivery", type: "cod", enabled: true },
    ]
  },
];

// Mock categories
export const categories: Category[] = [
  { id: "cat1", name: "Dog", slug: "dog", icon: "🐕", enabled: true, displayOrder: 1, productCount: 5 },
  { id: "cat2", name: "Cat", slug: "cat", icon: "🐈", enabled: true, displayOrder: 2, productCount: 4 },
  { id: "cat3", name: "Fish", slug: "fish", icon: "🐟", enabled: true, displayOrder: 3, productCount: 1 },
  { id: "cat4", name: "Bird", slug: "bird", icon: "🦜", enabled: true, displayOrder: 4, productCount: 1 },
  { id: "cat5", name: "Small Pets", slug: "small-pets", icon: "🐹", enabled: true, displayOrder: 5, productCount: 1 },
];

// Mock offers
export const offers: Offer[] = [
  { id: "o1", title: "Flat 20% Off", description: "On all dog food this week", type: "DOG FOOD", enabled: true },
  { id: "o2", title: "Buy 2 Get 1 Free", description: "Cat toys collection", type: "CAT TOYS", enabled: true },
  { id: "o3", title: "Up to 30% Off", description: "Premium pet beds & accessories", type: "ACCESSORIES", enabled: true },
];

// Mock membership plans
export const membershipPlans: MembershipPlan[] = [
  {
    id: "mp1", name: "Pawsome Monthly", duration: "monthly", price: 199, originalPrice: 299,
    benefits: ["5% off all products", "Early access to sales", "Monthly pet care tips"],
    discountPercent: 5, priorityDelivery: false, earlyOfferAccess: true, exclusiveContent: true, enabled: true
  },
  {
    id: "mp2", name: "Pawsome Quarterly", duration: "quarterly", price: 499, originalPrice: 699,
    benefits: ["10% off all products", "Priority delivery", "Early access to sales", "Exclusive pet care content", "Free veterinary consultation"],
    discountPercent: 10, priorityDelivery: true, earlyOfferAccess: true, exclusiveContent: true, enabled: true
  },
  {
    id: "mp3", name: "Pawsome Yearly", duration: "yearly", price: 1499, originalPrice: 2399,
    benefits: ["15% off all products", "Free priority delivery", "VIP early access", "All exclusive content", "2 free vet consultations", "Birthday treats for pet"],
    discountPercent: 15, priorityDelivery: true, earlyOfferAccess: true, exclusiveContent: true, enabled: true
  },
];

// Mock sales data
export const salesReportData: SalesReport[] = [
  { date: "2026-03-09", orders: 23, revenue: 47850, avgOrderValue: 2080 },
  { date: "2026-03-08", orders: 31, revenue: 62400, avgOrderValue: 2013 },
  { date: "2026-03-07", orders: 28, revenue: 54200, avgOrderValue: 1936 },
  { date: "2026-03-06", orders: 19, revenue: 38100, avgOrderValue: 2005 },
  { date: "2026-03-05", orders: 35, revenue: 71500, avgOrderValue: 2043 },
  { date: "2026-03-04", orders: 22, revenue: 44800, avgOrderValue: 2036 },
  { date: "2026-03-03", orders: 27, revenue: 55650, avgOrderValue: 2061 },
];

export const productSalesData: ProductSalesData[] = [
  { sku: "PH-DF-001", productName: "Premium Chicken & Rice", stock: 45, sold: 234, revenue: 304566, status: "active" },
  { sku: "PH-CF-002", productName: "Salmon & Sweet Potato", stock: 3, sold: 189, revenue: 169911, status: "low-stock" },
  { sku: "PH-DT-003", productName: "Interactive Puzzle Ball", stock: 67, sold: 156, revenue: 77844, status: "active" },
  { sku: "PH-CT-004", productName: "Feather Wand Deluxe", stock: 28, sold: 98, revenue: 34202, status: "active" },
  { sku: "PH-DA-005", productName: "Orthopedic Memory Bed", stock: 12, sold: 312, revenue: 779688, status: "active" },
  { sku: "PH-DM-006", productName: "Joint Care Plus", stock: 0, sold: 87, revenue: 69513, status: "out-of-stock" },
  { sku: "PH-FF-007", productName: "Tropical Flakes Mix", stock: 89, sold: 12, revenue: 3588, status: "not-moving" },
  { sku: "PH-BF-008", productName: "Seed & Pellet Mix", stock: 34, sold: 45, revenue: 17955, status: "active" },
  { sku: "PH-DA-009", productName: "LED Collar Pro", stock: 52, sold: 201, revenue: 140499, status: "active" },
  { sku: "PH-SPT-010", productName: "Hamster Wheel Deluxe", stock: 19, sold: 78, revenue: 46722, status: "active" },
  { sku: "PH-CM-011", productName: "Probiotic Digestive Aid", stock: 7, sold: 134, revenue: 87066, status: "low-stock" },
  { sku: "PH-CA-012", productName: "Ceramic Food Bowl Set", stock: 41, sold: 8, revenue: 7192, status: "not-moving" },
];

// Mock orders
export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address?: string;
  pincode?: string;
  city: string;
  cityId?: string;
  items: { productName: string; quantity: number; price: number }[];
  subtotal: number;
  deliveryCharge: number;
  total: number;
  status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "out-for-delivery";
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  createdAt: any;
  updatedAt: any;
}

export const orders: Order[] = [
  {
    id: "o1", orderNumber: "PH-2026-0901", customerName: "Priya Sharma", customerEmail: "priya@email.com", customerPhone: "9876543210", city: "Bhilwara",
    items: [{ productName: "Premium Chicken & Rice - 5kg", quantity: 2, price: 2799 }, { productName: "LED Collar Pro - Medium", quantity: 1, price: 699 }],
    subtotal: 6297, deliveryCharge: 50, total: 6347, status: "delivered", paymentMethod: "UPI", paymentStatus: "paid", createdAt: "2026-03-09T10:30:00", updatedAt: "2026-03-09T10:30:00"
  },
  {
    id: "o2", orderNumber: "PH-2026-0902", customerName: "Arjun Mehta", customerEmail: "arjun@email.com", customerPhone: "9876543211", city: "Udaipur",
    items: [{ productName: "Salmon & Sweet Potato - 3kg", quantity: 1, price: 1599 }, { productName: "Feather Wand Deluxe - Premium", quantity: 2, price: 549 }],
    subtotal: 2697, deliveryCharge: 70, total: 2767, status: "shipped", paymentMethod: "Card", paymentStatus: "paid", createdAt: "2026-03-09T11:45:00", updatedAt: "2026-03-09T11:45:00"
  },
  {
    id: "o3", orderNumber: "PH-2026-0903", customerName: "Sneha Reddy", customerEmail: "sneha@email.com", customerPhone: "9876543212", city: "Chittorgarh",
    items: [{ productName: "Orthopedic Memory Bed - Large", quantity: 1, price: 3199 }],
    subtotal: 3199, deliveryCharge: 60, total: 3259, status: "processing", paymentMethod: "COD", paymentStatus: "pending", createdAt: "2026-03-09T14:20:00", updatedAt: "2026-03-09T14:20:00"
  },
  {
    id: "o4", orderNumber: "PH-2026-0904", customerName: "Vikram Patel", customerEmail: "vikram@email.com", customerPhone: "9876543213", city: "Ajmer",
    items: [{ productName: "Joint Care Plus - 60 tabs", quantity: 1, price: 1399 }, { productName: "Probiotic Digestive Aid - 30 sachets", quantity: 1, price: 649 }],
    subtotal: 2048, deliveryCharge: 80, total: 2128, status: "pending", paymentMethod: "Net Banking", paymentStatus: "paid", createdAt: "2026-03-09T16:00:00", updatedAt: "2026-03-09T16:00:00"
  },
];

// Mock customers
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  membershipPlan: string | null;
  joinedAt: string;
}

export const customers: Customer[] = [
  { id: "cu1", name: "Priya Sharma", email: "priya@email.com", phone: "9876543210", city: "Bhilwara", totalOrders: 12, totalSpent: 45600, membershipPlan: "Pawsome Yearly", joinedAt: "2025-06-15" },
  { id: "cu2", name: "Arjun Mehta", email: "arjun@email.com", phone: "9876543211", city: "Udaipur", totalOrders: 8, totalSpent: 28400, membershipPlan: "Pawsome Quarterly", joinedAt: "2025-09-20" },
  { id: "cu3", name: "Sneha Reddy", email: "sneha@email.com", phone: "9876543212", city: "Chittorgarh", totalOrders: 5, totalSpent: 15800, membershipPlan: null, joinedAt: "2025-11-10" },
  { id: "cu4", name: "Vikram Patel", email: "vikram@email.com", phone: "9876543213", city: "Ajmer", totalOrders: 15, totalSpent: 62300, membershipPlan: "Pawsome Yearly", joinedAt: "2025-04-08" },
  { id: "cu5", name: "Ananya Gupta", email: "ananya@email.com", phone: "9876543214", city: "Bhilwara", totalOrders: 3, totalSpent: 8900, membershipPlan: "Pawsome Monthly", joinedAt: "2026-01-25" },
];

// Pet enquiries
export interface PetEnquiry {
  id: string;
  petName: string;
  petBreed: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  message: string;
  status: "new" | "contacted" | "interested" | "sold" | "closed";
  createdAt: string;
}

export const petEnquiries: PetEnquiry[] = [
  { id: "pe1", petName: "Bruno", petBreed: "Golden Retriever", customerName: "Rahul Singh", customerPhone: "9876543215", customerEmail: "rahul@email.com", message: "Very interested in Bruno. Is he good with kids?", status: "new", createdAt: "2026-03-09T09:00:00" },
  { id: "pe2", petName: "Whiskers", petBreed: "Persian Cat", customerName: "Meera Joshi", customerPhone: "9876543216", customerEmail: "meera@email.com", message: "Looking for a calm cat for my apartment. Can I visit?", status: "contacted", createdAt: "2026-03-08T15:30:00" },
  { id: "pe3", petName: "Shadow", petBreed: "German Shepherd", customerName: "Karan Malhotra", customerPhone: "9876543217", customerEmail: "karan@email.com", message: "Need a guard dog. Is Shadow from working line?", status: "interested", createdAt: "2026-03-07T11:00:00" },
];
