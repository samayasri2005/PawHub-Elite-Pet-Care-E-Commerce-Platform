import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tags, Crown,
  BarChart3, Truck, CreditCard, Percent, PawPrint, TrendingUp,
  Menu, X, ChevronRight, Store, BookOpen, MessageSquare, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminLayoutProps {
  children: ReactNode;
}

const sidebarItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { label: "Catalog Manager", icon: Package, path: "/admin/catalog" },
  { label: "Orders", icon: ShoppingCart, path: "/admin/orders" },
  { label: "Customers", icon: Users, path: "/admin/customers" },
  { label: "Categories", icon: Tags, path: "/admin/categories" },
  { label: "Membership", icon: Crown, path: "/admin/membership" },
  { label: "Blog / Tips", icon: BookOpen, path: "/admin/blog" },
  { label: "Testimonials", icon: MessageSquare, path: "/admin/testimonials" },
  { label: "Product Reviews", icon: Star, path: "/admin/reviews" },
  { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  { label: "Delivery Settings", icon: Truck, path: "/admin/delivery" },
  { label: "Payment Settings", icon: CreditCard, path: "/admin/payments" },
  { label: "Offers", icon: Percent, path: "/admin/offers" },
  { label: "Pet Enquiries", icon: PawPrint, path: "/admin/enquiries" },
  { label: "Analytics", icon: TrendingUp, path: "/admin/analytics" },
];

import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newOrders, setNewOrders] = useState(0);
  const [newEnquiries, setNewEnquiries] = useState(0);
  const [newReviews, setNewReviews] = useState(0);

  useEffect(() => {
    onSnapshot(query(collection(db, "orders"), where("status", "==", "Pending")), (s) => setNewOrders(s.size));
    onSnapshot(query(collection(db, "petEnquiries"), where("status", "==", "new")), (s) => setNewEnquiries(s.size));
    onSnapshot(query(collection(db, "reviews"), where("status", "==", "pending")), (s) => setNewReviews(s.size));
  }, []);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50 flex items-center px-4">
        <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
        <Link to="/" className="flex items-center gap-2 ml-3">
          <Store className="h-6 w-6 text-primary" />
          <span className="font-display font-bold text-foreground">Pet Hub Admin</span>
        </Link>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed top-0 left-0 h-full bg-card border-r border-border z-50 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo */}
        <div
          className={cn(
            "h-16 flex items-center border-b border-border px-4 cursor-pointer hover:bg-muted/30 transition-colors",
            collapsed && "justify-center"
          )}
          onClick={() => setCollapsed(!collapsed)}
        >
          <div className="flex items-center gap-2">
            <Store className="h-7 w-7 text-primary flex-shrink-0" />
            {!collapsed && <span className="font-display font-bold text-lg text-foreground">Pet Hub</span>}
          </div>
        </div>

        {/* Nav items */}
        <nav className="p-2 space-y-1 overflow-y-auto h-[calc(100%-4rem)]">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path !== "/admin" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  collapsed && "justify-center px-2"
                )}
              >
                <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive && "text-primary-foreground")} />
                {!collapsed && (
                  <div className="flex items-center justify-between w-full">
                    <span>{item.label}</span>
                    {item.label === "Orders" && newOrders > 0 && (
                      <Badge className="ml-2 bg-white text-primary hover:bg-white border-none h-5 px-1.5 min-w-[20px] justify-center text-[10px] font-black">
                        {newOrders}
                      </Badge>
                    )}
                    {item.label === "Pet Enquiries" && newEnquiries > 0 && (
                      <Badge className="ml-2 bg-secondary text-secondary-foreground hover:bg-secondary border-none h-5 px-1.5 min-w-[20px] justify-center text-[10px] font-black">
                        {newEnquiries}
                      </Badge>
                    )}
                    {item.label === "Product Reviews" && newReviews > 0 && (
                      <Badge className="ml-2 bg-accent text-accent-foreground hover:bg-accent border-none h-5 px-1.5 min-w-[20px] justify-center text-[10px] font-black">
                        {newReviews}
                      </Badge>
                    )}
                  </div>
                )}
                {collapsed && (item.label === "Orders" && newOrders > 0) && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full border-2 border-primary" />
                )}
                {collapsed && (item.label === "Pet Enquiries" && newEnquiries > 0) && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full border-2 border-secondary" />
                )}
                {collapsed && (item.label === "Product Reviews" && newReviews > 0) && (
                  <div className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full border-2 border-accent" />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className={cn(
        "transition-all duration-300 pt-16 lg:pt-0",
        collapsed ? "lg:ml-16" : "lg:ml-64"
      )}>
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
