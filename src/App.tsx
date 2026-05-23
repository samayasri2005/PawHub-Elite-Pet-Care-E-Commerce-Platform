// App root component
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Offers from "./pages/Offers";
import PetCare from "./pages/PetCare";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import PaymentGateway from "./pages/PaymentGateway";
import Tracking from "./pages/Tracking";
import Login from "./pages/Login";
import Account from "./pages/Account";
import Wishlist from "./pages/Wishlist";
import PetDetail from "./pages/PetDetail";
import Membership from "./pages/Membership";
import NotFound from "./pages/NotFound";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCatalog from "./pages/admin/AdminCatalog";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminMembership from "./pages/admin/AdminMembership";
import AdminReports from "./pages/admin/AdminReports";
import AdminDelivery from "./pages/admin/AdminDelivery";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminOffers from "./pages/admin/AdminOffers";
import AdminEnquiries from "./pages/admin/AdminEnquiries";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminBlog from "./pages/admin/AdminBlog";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminReviews from "./pages/admin/AdminReviews";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useTracking } from "./hooks/useTracking";

const queryClient = new QueryClient();

const TrackerSetup = () => {
  useTracking();
  return null;
};

// Protected Route for Admin
const AdminProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const accessKey = localStorage.getItem("admin_access_key");
  const hasLocalAdmin = accessKey === `authorized_${today}`;

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>;
  }

  if (hasLocalAdmin || (user && isAdmin)) {
    return <>{children}</>;
  }

  return <Navigate to="/admin/login" replace />;
};

// Protected Route for Users
const UserProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Layout wrapper for customer-facing pages
const CustomerLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <Navbar />
    {children}
    <Footer />
  </>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <TrackerSetup />
          <Routes>
            <Route path="/" element={<CustomerLayout><Index /></CustomerLayout>} />
            <Route path="/products" element={<CustomerLayout><Products /></CustomerLayout>} />
            <Route path="/products/:id" element={<CustomerLayout><ProductDetail /></CustomerLayout>} />
            <Route path="/offers" element={<CustomerLayout><Offers /></CustomerLayout>} />
            <Route path="/pet-care" element={<CustomerLayout><PetCare /></CustomerLayout>} />
            <Route path="/about" element={<CustomerLayout><About /></CustomerLayout>} />
            <Route path="/contact" element={<CustomerLayout><Contact /></CustomerLayout>} />
            <Route path="/cart" element={<CustomerLayout><Cart /></CustomerLayout>} />
            <Route path="/checkout" element={<CustomerLayout><Checkout /></CustomerLayout>} />
            <Route path="/payment-gateway" element={<PaymentGateway />} />
            <Route path="/tracking" element={<CustomerLayout><Tracking /></CustomerLayout>} />
            <Route path="/membership" element={<CustomerLayout><Membership /></CustomerLayout>} />
            <Route path="/login" element={<CustomerLayout><Login /></CustomerLayout>} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/account" element={<UserProtectedRoute><CustomerLayout><Account /></CustomerLayout></UserProtectedRoute>} />
            <Route path="/wishlist" element={<UserProtectedRoute><CustomerLayout><Wishlist /></CustomerLayout></UserProtectedRoute>} />
            <Route path="/pets/:id" element={<CustomerLayout><PetDetail /></CustomerLayout>} />

            {/* Admin routes - no navbar/footer, protected */}
            <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
            <Route path="/admin/catalog" element={<AdminProtectedRoute><AdminCatalog /></AdminProtectedRoute>} />
            <Route path="/admin/orders" element={<AdminProtectedRoute><AdminOrders /></AdminProtectedRoute>} />
            <Route path="/admin/customers" element={<AdminProtectedRoute><AdminCustomers /></AdminProtectedRoute>} />
            <Route path="/admin/categories" element={<AdminProtectedRoute><AdminCategories /></AdminProtectedRoute>} />
            <Route path="/admin/membership" element={<AdminProtectedRoute><AdminMembership /></AdminProtectedRoute>} />
            <Route path="/admin/reports" element={<AdminProtectedRoute><AdminReports /></AdminProtectedRoute>} />
            <Route path="/admin/delivery" element={<AdminProtectedRoute><AdminDelivery /></AdminProtectedRoute>} />
            <Route path="/admin/payments" element={<AdminProtectedRoute><AdminPayments /></AdminProtectedRoute>} />
            <Route path="/admin/offers" element={<AdminProtectedRoute><AdminOffers /></AdminProtectedRoute>} />
            <Route path="/admin/enquiries" element={<AdminProtectedRoute><AdminEnquiries /></AdminProtectedRoute>} />
            <Route path="/admin/analytics" element={<AdminProtectedRoute><AdminAnalytics /></AdminProtectedRoute>} />
            <Route path="/admin/blog" element={<AdminProtectedRoute><AdminBlog /></AdminProtectedRoute>} />
            <Route path="/admin/testimonials" element={<AdminProtectedRoute><AdminTestimonials /></AdminProtectedRoute>} />
            <Route path="/admin/reviews" element={<AdminProtectedRoute><AdminReviews /></AdminProtectedRoute>} />

            <Route path="*" element={<CustomerLayout><NotFound /></CustomerLayout>} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
