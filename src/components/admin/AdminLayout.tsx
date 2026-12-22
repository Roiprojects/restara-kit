import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  FolderTree, 
  Tag, 
  HelpCircle, 
  Image, 
  Bell, 
  Users,
  Settings as SettingsIcon,
  Timer,
  CreditCard,
  LogOut,
  Menu,
  X,
  Star,
  FileSpreadsheet,
  Mail,
  ChevronDown,
  ChevronRight,
  Film
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

const AdminLayout = () => {
  const { user, loading, isAdmin, hasRole } = useAuth();
  const { isAdminAuthenticated, logoutAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Allow access if either test-bypass admin auth OR real Supabase admin
  const isAuthorized = isAdminAuthenticated || (!loading && user && isAdmin());

  const handleLogout = async () => {
    logoutAdmin();
    logoutAdmin();
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate("/admin/login");
  };

  if (!isAdminAuthenticated && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/admin/login" replace />;
  }

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin/dashboard", roles: ["admin"] },
    { icon: FolderTree, label: "Categories", path: "/admin/categories", roles: ["admin", "inventory_manager"] },
    { icon: Tag, label: "Attributes", path: "/admin/attributes", roles: ["admin", "inventory_manager"] },
    { icon: Package, label: "Products", path: "/admin/products", roles: ["admin", "inventory_manager"] },
    { icon: ShoppingCart, label: "Orders", path: "/admin/orders", roles: ["admin", "order_manager"] },
    { icon: FileSpreadsheet, label: "GST Export", path: "/admin/gst-export", roles: ["admin", "order_manager"] },
    { icon: HelpCircle, label: "Enquiries", path: "/admin/enquiries", roles: ["admin", "support_agent", "order_manager"] },
    { icon: Mail, label: "Contact Enquiries", path: "/admin/contact-enquiries", roles: ["admin", "support_agent"] },
    { icon: Image, label: "Banners", path: "/admin/banners", roles: ["admin", "marketing_manager"] },
    { icon: Image, label: "Inner Page Banners", path: "/admin/inner-page-banners", roles: ["admin", "marketing_manager"] },
    { icon: Film, label: "Reels", path: "/admin/reels", roles: ["admin", "marketing_manager"] },
    { icon: Bell, label: "Notifications", path: "/admin/notifications", roles: ["admin", "marketing_manager", "support_agent"] },
    { icon: Star, label: "Testimonials", path: "/admin/testimonials", roles: ["admin", "marketing_manager"] },
    { icon: Timer, label: "Deals Settings", path: "/admin/deals-settings", roles: ["admin", "marketing_manager"] },
    { icon: Users, label: "Users", path: "/admin/users", roles: ["admin"] },
  ];

  const settingsMenu = [
    { label: "API Keys", path: "/admin/settings" },
    { label: "Payment Settings", path: "/admin/payment-settings" },
    { label: "Contact Info", path: "/admin/settings/contact-info" },
    { label: "Social Media", path: "/admin/settings/social-media" },
  ];

  // For test bypass admin, show all admin menu items
  const effectiveHasRole = (role: string) => isAdminAuthenticated ? role === "admin" || true : hasRole(role);
  
  const filteredMenuItems = menuItems.filter(item => 
    item.roles.some(role => effectiveHasRole(role))
  );

  const isActive = (path: string) => location.pathname === path;
  const isSettingsActive = settingsMenu.some(item => location.pathname === item.path);

  // Width classes shared by desktop sidebar + mobile drawer
  const expandedWidth = "w-64";
  const collapsedWidth = "w-[72px]";
  // On mobile, drawer is always expanded (full 16rem)
  const showLabels = mobileOpen || !desktopCollapsed;

  const SidebarBody = (
    <>
      {/* Brand header */}
      <div className="h-16 border-b flex items-center justify-between px-4 shrink-0">
        {showLabels ? (
          <h2 className="text-base font-semibold text-primary tracking-tight">Admin Panel</h2>
        ) : (
          <span className="mx-auto h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">A</span>
        )}
        {/* Mobile close button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Navigation (scrollable) */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {filteredMenuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              title={!showLabels ? item.label : undefined}
              className={cn(
                "w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-colors",
                "h-10 px-3",
                showLabels ? "justify-start" : "justify-center px-0",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {showLabels && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}

        {/* Settings Submenu */}
        {effectiveHasRole("admin") && (
          <Collapsible open={settingsOpen || isSettingsActive} onOpenChange={setSettingsOpen}>
            <CollapsibleTrigger asChild>
              <button
                title={!showLabels ? "Settings" : undefined}
                className={cn(
                  "w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-colors h-10 px-3",
                  showLabels ? "justify-start" : "justify-center px-0",
                  isSettingsActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/75 hover:bg-muted hover:text-foreground"
                )}
              >
                <SettingsIcon className="h-[18px] w-[18px] shrink-0" />
                {showLabels && (
                  <>
                    <span className="flex-1 text-left truncate">Settings</span>
                    {settingsOpen || isSettingsActive ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </>
                )}
              </button>
            </CollapsibleTrigger>
            {showLabels && (
              <CollapsibleContent className="space-y-1 mt-1">
                {settingsMenu.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      "w-full flex items-center rounded-lg text-sm transition-colors h-9 pl-11 pr-3",
                      isActive(item.path)
                        ? "bg-secondary text-secondary-foreground font-medium"
                        : "text-foreground/70 hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </CollapsibleContent>
            )}
          </Collapsible>
        )}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t shrink-0">
        <button
          onClick={handleLogout}
          title={!showLabels ? "Logout" : undefined}
          className={cn(
            "w-full flex items-center gap-3 rounded-lg text-sm font-medium transition-colors h-10 px-3 text-foreground/75 hover:bg-destructive/10 hover:text-destructive",
            showLabels ? "justify-start" : "justify-center px-0"
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {showLabels && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex w-full bg-muted/30">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex bg-card border-r transition-all duration-300 flex-col sticky top-0 h-screen",
          desktopCollapsed ? collapsedWidth : expandedWidth
        )}
      >
        {SidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-foreground/40 backdrop-blur-sm animate-fade-in"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "lg:hidden fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r flex flex-col transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {SidebarBody}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Sticky header */}
        <header className="sticky top-0 z-30 h-16 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            {/* Desktop collapse toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:flex h-9 w-9"
              onClick={() => setDesktopCollapsed(!desktopCollapsed)}
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-base sm:text-lg font-semibold truncate">
              {[...menuItems, ...settingsMenu].find((item: any) => isActive(item.path))?.label || "Admin Dashboard"}
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-3 min-w-0">
            <span className="text-xs sm:text-sm text-muted-foreground truncate max-w-[220px]">{user?.email}</span>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;