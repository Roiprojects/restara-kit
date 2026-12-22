import { Link, useLocation } from "react-router-dom";
import {
  User,
  Heart,
  ShoppingCart,
  Phone,
  Mail,
  LogOut,
  Search,
  Home as HomeIcon,
  LayoutGrid,
  ChevronRight,
  Package,
  Settings as SettingsIcon,
  HelpCircle,
  X,
  Sparkles,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import MobileSearchSheet from "@/components/MobileSearchSheet";
import MobileFloatingActions from "@/components/MobileFloatingActions";
import { NotificationBell } from "@/components/NotificationBell";
import { useContactInfo } from "@/hooks/useSiteSettings";
import restaraLogo from "@/assets/restara-logo.png";
import MattressesMegaMenu from "@/components/MattressesMegaMenu";

const Navbar = () => {
  const { getCartCount } = useCart();
  const [user, setUser] = useState<any>(null);
  const { toast } = useToast();
  const { contactInfo } = useContactInfo("header");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => authListener.subscription.unsubscribe();
  }, []);

  // Scroll behaviour: glass when scrolled, hide on scroll-down (mobile only)
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (y > 120 && y > lastY + 4) setHidden(true);
      else if (y < lastY - 4) setHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
  };

  return (
    <>
      <header className="w-full sticky top-0 z-50 lg:border-b lg:bg-background">
        {/* Top utility bar (desktop only) */}
        <div className="hidden lg:block border-b bg-secondary/30">
          <div className="container mx-auto px-4 py-2">
            <div className="flex justify-between items-center text-sm">
              <div className="flex gap-6">
                <a href="tel:+919902892713" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Phone className="h-4 w-4" />
                  <span className="hidden sm:inline">Customer Service: +91 99028 92713</span>
                </a>
                 <a href="mailto:Restaramattressindia@gmail.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                   <Mail className="h-4 w-4" />
                   <span className="hidden sm:inline">Email: Restaramattressindia@gmail.com</span>
                 </a>
              </div>
            </div>
          </div>
        </div>

        {/* ===== MOBILE HEADER (app style, glass, hide-on-scroll) ===== */}
        <div
          className={`lg:hidden transition-all duration-300 will-change-transform ${
            hidden ? "-translate-y-full" : "translate-y-0"
          } ${
            scrolled
              ? "bg-background/70 backdrop-blur-xl shadow-[0_4px_24px_-12px_hsl(var(--foreground)/0.18)]"
              : "bg-background/95 backdrop-blur-md"
          }`}
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="px-4 pt-2.5 pb-2 flex items-center gap-3">
            <Link to="/" className="flex-1 flex items-center">
              <img
                src={restaraLogo}
                alt="​ - Pure Comfort"
                className="h-10 w-auto object-contain drop-shadow-sm"
              />
            </Link>

            <Link
              to="/dashboard/wishlist"
              aria-label="Wishlist"
              className="relative flex items-center justify-center h-11 w-11 rounded-2xl bg-secondary/70 active:scale-95 transition-transform"
            >
              <Heart className="h-5 w-5 text-foreground" strokeWidth={2.2} />
            </Link>

            <Link
              to="/cart"
              aria-label="Cart"
              className="relative flex items-center justify-center h-11 w-11 rounded-2xl bg-secondary/70 active:scale-95 transition-transform"
            >
              <ShoppingCart className="h-5 w-5 text-foreground" strokeWidth={2.2} />
              {getCartCount() > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-1 ring-2 ring-background animate-in zoom-in-50">
                  {getCartCount()}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="relative flex items-center justify-center h-11 w-11 rounded-2xl bg-transparent text-foreground active:scale-95 transition-transform"
            >
              <span className="flex flex-col gap-[4px] items-end">
                <span className="h-[2px] w-5 rounded-full bg-current" />
                <span className="h-[2px] w-3.5 rounded-full bg-current" />
                <span className="h-[2px] w-5 rounded-full bg-current" />
              </span>
            </button>
          </div>

          {/* Mobile search pill */}
          <div className="px-4 pb-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-full flex items-center gap-3 h-11 rounded-2xl bg-secondary/80 px-4 text-sm text-muted-foreground active:scale-[0.99] transition-transform border border-border/40"
            >
              <Search className="h-4 w-4" />
              <span className="truncate flex-1 text-left">Search mattresses, pillows…</span>
              <span className="text-[10px] font-semibold tracking-wider text-primary uppercase">Search</span>
            </button>
          </div>
        </div>

        {/* ===== DESKTOP NAVBAR ===== */}
        <div className="container mx-auto px-4 hidden lg:block bg-background">
          <nav className="flex items-center justify-between h-[70px]">
            <Link to="/" className="flex items-center">
              <img src={restaraLogo} alt="​ - Pure Comfort" className="h-12 w-auto" />
            </Link>

            <NavigationMenu className="hidden lg:flex">
              <NavigationMenuList>
                <NavigationMenuItem>
                  <Link to="/">
                    <NavigationMenuLink className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                      HOME
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>MATTRESSES</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <MattressesMegaMenu />
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link to="/products/Pillows">
                    <NavigationMenuLink className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                      PILLOWS
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link to="/products/Mattress Protectors">
                    <NavigationMenuLink className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                      MATTRESS PROTECTORS
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link to="/about">
                    <NavigationMenuLink className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                      ABOUT US
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <Link to="/contact">
                    <NavigationMenuLink className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground">
                      CONTACT
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>

            <div className="flex items-center gap-5">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="inline-flex items-center justify-center w-12 h-12 rounded-md text-foreground/70 transition-all duration-300 hover:scale-[1.15] hover:text-primary">
                      <User className="h-8 w-8" strokeWidth={1.8} />
                      <span className="sr-only">My Account</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild><Link to="/dashboard">Dashboard</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/dashboard/orders">My Orders</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/dashboard/profile">My Profile</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/notification-preferences">Notification Settings</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}><LogOut className="mr-2 h-4 w-4" />Logout</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/auth">
                  <button className="inline-flex items-center justify-center w-12 h-12 rounded-md text-foreground/70 transition-all duration-300 hover:scale-[1.15] hover:text-primary">
                    <User className="h-8 w-8" strokeWidth={1.8} />
                    <span className="sr-only">Login</span>
                  </button>
                </Link>
              )}

              <Link to="/dashboard/wishlist">
                <button className="inline-flex items-center justify-center w-12 h-12 rounded-md text-foreground/70 transition-all duration-300 hover:scale-[1.15] hover:text-primary">
                  <Heart className="h-8 w-8" strokeWidth={1.8} />
                  <span className="sr-only">My Wishlist</span>
                </button>
              </Link>

              <NotificationBell />

              <Link to="/cart">
                <button className="relative inline-flex items-center justify-center w-12 h-12 rounded-md text-foreground/70 transition-all duration-300 hover:scale-[1.15] hover:text-primary">
                  <ShoppingCart className="h-8 w-8" strokeWidth={1.8} />
                  {getCartCount() > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full min-w-[20px] h-5 text-[11px] font-bold flex items-center justify-center px-1">
                      {getCartCount()}
                    </span>
                  )}
                  <span className="sr-only">My Cart</span>
                </button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ===== MOBILE DRAWER ===== */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="w-[88vw] max-w-[380px] p-0 border-0 bg-white backdrop-blur-2xl shadow-[0_20px_60px_-10px_hsl(var(--primary)/0.35)]"
        >
          <div className="relative h-full flex flex-col">
            {/* Profile header */}
            <div className="relative px-5 pt-7 pb-7 bg-white text-foreground overflow-hidden border-b border-primary/15">
              <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-primary/15 blur-2xl" />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="absolute top-3 right-3 z-20 h-9 w-9 rounded-full bg-white ring-1 ring-primary/30 flex items-center justify-center text-primary active:scale-90 transition-transform shadow-sm"
                aria-label="Close menu"
                type="button"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative flex items-center gap-3.5">
                <div className="h-14 w-14 rounded-2xl bg-primary/10 backdrop-blur flex items-center justify-center ring-2 ring-primary/30 shadow-md text-primary">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  {user ? (
                    <>
                      <p className="font-semibold text-base truncate">My Account</p>
                      <p className="text-xs text-muted-foreground truncate">Manage orders & profile</p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-base">Hi there 👋</p>
                      <p className="text-xs text-muted-foreground">Sign in for the full experience</p>
                    </>
                  )}
                </div>
              </div>
              {!user && (
                <Link
                  to="/auth"
                  onClick={() => setMobileMenuOpen(false)}
                  className="relative mt-5 flex items-center justify-center h-11 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm shadow-[0_8px_20px_-6px_hsl(var(--primary)/0.45)] active:scale-[0.98] transition-transform"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {[
                { to: "/", icon: HomeIcon, label: "Home" },
                { to: "/products", icon: LayoutGrid, label: "Shop All" },
                { to: "/products/Mattresses", icon: LayoutGrid, label: "Mattresses" },
                { to: "/products/Pillows", icon: LayoutGrid, label: "Pillows" },
                { to: "/products/Mattress Protectors", icon: LayoutGrid, label: "Mattress Protectors" },
                { to: "/products?sort=new", icon: Sparkles, label: "New Arrivals" },
                { to: "/products?sort=offers", icon: Tag, label: "Offers" },
                { to: "/dashboard/orders", icon: Package, label: "My Orders" },
                { to: "/dashboard/wishlist", icon: Heart, label: "Wishlist" },
                { to: "/dashboard/profile", icon: User, label: "Profile" },
                { to: "/notification-preferences", icon: SettingsIcon, label: "Settings" },
                { to: "/about", icon: HelpCircle, label: "About Us" },
                { to: "/contact", icon: Phone, label: "Contact / Support" },
              ].map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="group flex items-center gap-3.5 px-3 py-2.5 rounded-2xl hover:bg-primary/5 active:bg-primary/10 active:scale-[0.99] transition-all"
                >
                  <div className="h-10 w-10 rounded-xl bg-primary/10 ring-1 ring-primary/20 flex items-center justify-center group-hover:bg-primary/15 transition-colors shadow-sm">
                    <item.icon className="h-[18px] w-[18px] text-primary" strokeWidth={2.2} />
                  </div>
                  <span className="flex-1 text-[15px] font-medium text-foreground">{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}

              {user && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="mt-2 w-full flex items-center gap-3.5 px-3 py-2.5 rounded-2xl hover:bg-destructive/10 active:bg-destructive/15 transition-colors text-destructive"
                >
                  <div className="h-10 w-10 rounded-xl bg-destructive/10 ring-1 ring-destructive/20 flex items-center justify-center">
                    <LogOut className="h-[18px] w-[18px]" strokeWidth={2.2} />
                  </div>
                  <span className="flex-1 text-left text-[15px] font-medium">Logout</span>
                </button>
              )}
            </nav>

            <div className="px-5 py-4 border-t border-primary/15 text-center bg-white">
              <p className="text-[11px] text-primary tracking-wide">Restara · Pure Comfort</p>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ===== MOBILE BOTTOM NAV ===== */}
      <MobileBottomNav
        cartCount={getCartCount()}
        pathname={location.pathname}
        onSearch={() => setSearchOpen(true)}
      />

      {/* ===== MOBILE SEARCH SHEET ===== */}
      <MobileSearchSheet open={searchOpen} onOpenChange={setSearchOpen} />

      {/* ===== MOBILE FLOATING CALL/WHATSAPP ===== */}
      <MobileFloatingActions />
    </>
  );
};

const MobileBottomNav = ({
  cartCount,
  pathname,
  onSearch,
}: {
  cartCount: number;
  pathname: string;
  onSearch: () => void;
}) => {
  const items = [
    { to: "/", icon: HomeIcon, label: "Home" },
    { to: "/products", icon: LayoutGrid, label: "Shop" },
    { action: onSearch, icon: Search, label: "Search" },
    { to: "/cart", icon: ShoppingCart, label: "Cart", badge: cartCount },
    { to: "/dashboard", icon: User, label: "Account" },
  ] as Array<{
    to?: string;
    action?: () => void;
    icon: typeof HomeIcon;
    label: string;
    badge?: number;
  }>;
  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 pointer-events-none"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="pointer-events-auto mx-3 mb-3 rounded-[22px] bg-background/85 backdrop-blur-xl border border-border/50 shadow-[0_10px_40px_-10px_hsl(var(--foreground)/0.25)]">
        <ul className="grid grid-cols-5 px-1.5 py-1.5">
          {items.map((item, idx) => {
            const active =
              item.to === "/"
                ? pathname === "/"
                : item.to
                ? pathname.startsWith(item.to) && item.label !== "Search"
                : false;
            const Wrapper: any = item.to ? Link : "button";
            const wrapperProps: any = item.to
              ? { to: item.to }
              : { type: "button", onClick: item.action };
            return (
              <li key={idx}>
                <Wrapper
                  {...wrapperProps}
                  className="w-full relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl active:scale-95 transition-transform"
                >
                  <span
                    className={`relative flex items-center justify-center h-9 w-9 rounded-xl transition-all duration-300 ${
                      active
                        ? "bg-primary text-primary-foreground shadow-[0_6px_18px_-6px_hsl(var(--primary)/0.7)] -translate-y-1"
                        : "text-foreground/70"
                    }`}
                  >
                    <item.icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 2} />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-destructive text-white text-[9px] font-bold flex items-center justify-center px-1 ring-2 ring-background">
                        {item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={`text-[10px] font-medium leading-none transition-colors ${
                      active ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                </Wrapper>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Navbar;
