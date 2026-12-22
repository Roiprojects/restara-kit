import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import Index from "./pages/Index";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Auth from "./pages/Auth";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import Dashboard from "./pages/Dashboard";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import AboutUs from "./pages/AboutUs";
import Contact from "./pages/Contact";
import NotificationPreferences from "./pages/NotificationPreferences";
import ProductManagement from "./pages/admin/ProductManagement";
import ProductPricing from "./pages/admin/ProductPricing";
import OrderManagement from "./pages/admin/OrderManagement";
import OrderDetail from "./pages/admin/OrderDetail";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import Categories from "./pages/admin/Categories";
import Attributes from "./pages/admin/Attributes";
import Enquiries from "./pages/admin/Enquiries";
import Banners from "./pages/admin/Banners";
import InnerPageBanners from "./pages/admin/InnerPageBanners";
import Reels from "./pages/admin/Reels";
import Notifications from "./pages/admin/Notifications";
import Settings from "./pages/admin/Settings";
import SocialMediaSettings from "./pages/admin/SocialMediaSettings";
import ContactInfoSettings from "./pages/admin/ContactInfoSettings";
import ContactEnquiries from "./pages/admin/ContactEnquiries";
import Users from "./pages/admin/Users";
import Testimonials from "./pages/admin/Testimonials";
import UserDetail from "./pages/admin/UserDetail";
import GSTExport from "./pages/admin/GSTExport";
import DealsSettings from "./pages/admin/DealsSettings";
import PaymentSettings from "./pages/admin/PaymentSettings";
import SupportTickets from "./pages/dashboard/SupportTickets";
import AdminLogin from "./pages/AdminLogin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <AdminAuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:category" element={<Products />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/order-success/:orderId" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard/orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
            <Route path="/dashboard/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/dashboard/addresses" element={<ProtectedRoute><Addresses /></ProtectedRoute>} />
            <Route path="/dashboard/support" element={<ProtectedRoute><SupportTickets /></ProtectedRoute>} />
            <Route path="/notification-preferences" element={<ProtectedRoute><NotificationPreferences /></ProtectedRoute>} />
            
            <Route path="/admin/login" element={<AdminLogin />} />
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="categories" element={<Categories />} />
              <Route path="attributes" element={<Attributes />} />
              <Route path="products" element={<ProductManagement />} />
              <Route path="products/:id/pricing" element={<ProductPricing />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="enquiries" element={<Enquiries />} />
              <Route path="banners" element={<Banners />} />
              <Route path="inner-page-banners" element={<InnerPageBanners />} />
              <Route path="reels" element={<Reels />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
              <Route path="settings/social-media" element={<SocialMediaSettings />} />
              <Route path="settings/contact-info" element={<ContactInfoSettings />} />
              <Route path="contact-enquiries" element={<ContactEnquiries />} />
              <Route path="users" element={<Users />} />
              <Route path="users/:userId" element={<UserDetail />} />
              <Route path="gst-export" element={<GSTExport />} />
              <Route path="testimonials" element={<Testimonials />} />
              <Route path="deals-settings" element={<DealsSettings />} />
              <Route path="payment-settings" element={<PaymentSettings />} />
            </Route>
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </AdminAuthProvider>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
