import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, Ruler, MapPin, Shield, Truck, Moon, CalendarIcon, CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { useContactInfo, useSocialMedia } from "@/hooks/useSiteSettings";

const customQuoteSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Valid email required"),
  phone: z.string().trim().min(10, "Valid phone number required"),
  width: z.string().min(1, "Width is required"),
  length: z.string().min(1, "Length is required"),
  thickness: z.string().min(1, "Thickness is required"),
  notes: z.string().optional(),
});

const factoryTourSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("Valid email required"),
  phone: z.string().trim().min(10, "Valid phone number required"),
  visitors: z.string().min(1, "Number of visitors is required"),
  preferred_time: z.string().min(1, "Preferred time is required"),
  message: z.string().optional(),
});

const PremiumPromoSection = () => {
  const { contactInfo } = useContactInfo("footer");
  const { footerLinks } = useSocialMedia();
  const fallbackPhone =
    (contactInfo?.phone as string) ||
    (contactInfo?.phone_number as string) ||
    "+919902892713";
  const waLink = footerLinks.find((l) => l.platform.toLowerCase() === "whatsapp");
  const waNumber = (waLink?.number || fallbackPhone).replace(/[^0-9]/g, "");
  const openWhatsApp = (message: string) => {
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const [quoteOpen, setQuoteOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [tourSubmitted, setTourSubmitted] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [tourLoading, setTourLoading] = useState(false);
  const [tourDate, setTourDate] = useState<Date>();

  const [quoteForm, setQuoteForm] = useState({
    full_name: "", email: "", phone: "", width: "", length: "", thickness: "", notes: "",
  });
  const [tourForm, setTourForm] = useState({
    full_name: "", email: "", phone: "", visitors: "", preferred_time: "", message: "",
  });

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = customQuoteSchema.safeParse(quoteForm);
    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }
    setQuoteLoading(true);
    try {
      const { error } = await supabase.from("enquiries").insert({
        full_name: quoteForm.full_name,
        email: quoteForm.email,
        phone: quoteForm.phone,
        enquiry_type: "custom_quote",
        subject: `Custom Size: ${quoteForm.width}" × ${quoteForm.length}" × ${quoteForm.thickness}"`,
        message: `Custom mattress request:\nSize: ${quoteForm.width}" W × ${quoteForm.length}" L × ${quoteForm.thickness}" H\n\nAdditional Notes: ${quoteForm.notes || "None"}`,
        status: "new",
      });
      if (error) throw error;
      openWhatsApp(
        `Hello Restara, I'd like a custom size mattress quote.\n\nName: ${quoteForm.full_name}\nEmail: ${quoteForm.email}\nPhone: ${quoteForm.phone}\nWidth: ${quoteForm.width} inches\nLength: ${quoteForm.length} inches\nThickness: ${quoteForm.thickness} inches\nNotes: ${quoteForm.notes || "-"}`
      );
      toast.success("Quote request sent! Please complete sending on WhatsApp.");
      setQuoteOpen(false);
      resetQuote();
    } catch {
      toast.error("Failed to submit. Please try again.");
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleTourSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = factoryTourSchema.safeParse(tourForm);
    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }
    if (!tourDate) {
      toast.error("Please select a preferred date");
      return;
    }
    setTourLoading(true);
    try {
      const { error } = await supabase.from("enquiries").insert({
        full_name: tourForm.full_name,
        email: tourForm.email,
        phone: tourForm.phone,
        enquiry_type: "factory_tour",
        subject: `Factory Tour - ${format(tourDate, "PPP")} at ${tourForm.preferred_time}`,
        message: `Factory tour booking:\nDate: ${format(tourDate, "PPP")}\nTime: ${tourForm.preferred_time}\nVisitors: ${tourForm.visitors}\n\nMessage: ${tourForm.message || "None"}`,
        status: "new",
      });
      if (error) throw error;
      openWhatsApp(
        `Hello Restara, I'd like to book a factory tour.\n\nName: ${tourForm.full_name}\nEmail: ${tourForm.email}\nPhone: ${tourForm.phone}\nDate: ${format(tourDate!, "PPP")}\nTime: ${tourForm.preferred_time}\nVisitors: ${tourForm.visitors}\nMessage: ${tourForm.message || "-"}`
      );
      toast.success("Tour request sent! Please complete sending on WhatsApp.");
      setTourOpen(false);
      resetTour();
    } catch {
      toast.error("Failed to submit. Please try again.");
    } finally {
      setTourLoading(false);
    }
  };

  const resetQuote = () => {
    setQuoteSubmitted(false);
    setQuoteForm({ full_name: "", email: "", phone: "", width: "", length: "", thickness: "", notes: "" });
  };

  const resetTour = () => {
    setTourSubmitted(false);
    setTourForm({ full_name: "", email: "", phone: "", visitors: "", preferred_time: "", message: "" });
    setTourDate(undefined);
  };

  return (
    <section className="py-16 px-4 bg-gradient-to-br from-background via-secondary/30 to-background">
      <div className="container mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12 animate-fade-in">
          <Badge variant="secondary" className="mb-4 text-lg px-6 py-2">
            Why Choose Restara?
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Experience Factory-Fresh Sleep
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Direct from our Bengaluru factory to your bedroom. No middlemen, just pure comfort.
          </p>
        </div>

        {/* Main Promo Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Large Feature Card */}
          <Card className="md:col-span-2 relative overflow-hidden group hover:shadow-2xl transition-all duration-500 border-2 hover:border-primary/50">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/20 to-primary-dark/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative p-8 md:p-12">
              <Badge className="mb-4 bg-destructive hover:bg-destructive/90 text-lg px-6 py-2 animate-pulse">
                FLAT 25% OFF
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">
                Premium Orthopedic Mattresses
              </h3>
              <p className="text-lg text-muted-foreground mb-6 max-w-xl">
                Scientifically designed for optimal spine alignment. Made in India with pride 🇮🇳
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">100-Night Trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Truck className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Free Delivery</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Moon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">10 Year Warranty</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Made in Bengaluru</span>
                </div>
              </div>
              <Link to="/products" className="block w-full sm:w-auto">
                <Button size="lg" className="group w-full sm:w-auto">
                  Shop Premium Mattresses
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* Two Smaller Cards */}
          <div className="flex flex-col gap-6">
            {/* Custom Sizes Card */}
            <Card className="flex-1 relative overflow-hidden group hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-card to-accent/5">
              <div className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Ruler className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="text-xl font-bold mb-2">Custom Sizes Available</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Need a unique size? We craft mattresses to your exact specifications.
                  </p>
                </div>
              </div>
            </Card>

            {/* Factory Visit Card */}
            <Card className="flex-1 relative overflow-hidden group hover:shadow-xl transition-all duration-300 hover:scale-105 bg-gradient-to-br from-card to-primary/5">
              <div className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <MapPin className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="text-xl font-bold mb-2">Visit Our Factory</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Experience our manufacturing process firsthand in Bengaluru.
                  </p>
                </div>
                <Button variant="outline" className="w-full group" onClick={() => window.open("https://maps.app.goo.gl/kTx7rBf9SFdmvMk89?g_st=ic", "_blank", "noopener,noreferrer")}>
                  Schedule Factory Tour
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-gradient-to-br from-card to-secondary/20">
            <div className="text-3xl font-bold text-primary mb-1">1500+</div>
            <div className="text-sm text-muted-foreground">Happy Customers</div>
          </Card>
          <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-gradient-to-br from-card to-secondary/20">
            <div className="text-3xl font-bold text-primary mb-1">⭐ 4.9</div>
            <div className="text-sm text-muted-foreground">Average Rating</div>
          </Card>
          <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-gradient-to-br from-card to-secondary/20">
            <div className="text-3xl font-bold text-primary mb-1">100%</div>
            <div className="text-sm text-muted-foreground">Made in India</div>
          </Card>
          <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-gradient-to-br from-card to-secondary/20">
            <div className="text-3xl font-bold text-primary mb-1">24/7</div>
            <div className="text-sm text-muted-foreground">Customer Support</div>
          </Card>
        </div>
      </div>

      {/* Custom Quote Dialog */}
      <Dialog open={quoteOpen} onOpenChange={setQuoteOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          {quoteSubmitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
              <DialogTitle className="text-2xl font-bold mb-2">Quote Request Submitted!</DialogTitle>
              <DialogDescription className="text-muted-foreground mb-6">
                Thank you! Our team will review your custom size requirements and get back to you within 24 hours with a personalized quote.
              </DialogDescription>
              <Button onClick={() => setQuoteOpen(false)}>Done</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <Ruler className="h-5 w-5 text-primary" />
                  Get a Custom Size Quote
                </DialogTitle>
                <DialogDescription>
                  Tell us your required mattress dimensions and we'll provide a personalized quote.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleQuoteSubmit} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="q-name">Full Name *</Label>
                    <Input id="q-name" placeholder="Your full name" value={quoteForm.full_name} onChange={(e) => setQuoteForm({ ...quoteForm, full_name: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="q-email">Email *</Label>
                    <Input id="q-email" type="email" placeholder="you@email.com" value={quoteForm.email} onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="q-phone">Phone *</Label>
                    <Input id="q-phone" type="tel" placeholder="+91 98765 43210" value={quoteForm.phone} onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })} required />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="q-width">Width (inches) *</Label>
                    <Input id="q-width" type="number" placeholder="48" value={quoteForm.width} onChange={(e) => setQuoteForm({ ...quoteForm, width: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="q-length">Length (inches) *</Label>
                    <Input id="q-length" type="number" placeholder="72" value={quoteForm.length} onChange={(e) => setQuoteForm({ ...quoteForm, length: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="q-thickness">Thickness (inches) *</Label>
                    <Input id="q-thickness" type="number" placeholder="6" value={quoteForm.thickness} onChange={(e) => setQuoteForm({ ...quoteForm, thickness: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <Label htmlFor="q-notes">Additional Notes</Label>
                  <Textarea id="q-notes" placeholder="Any specific requirements (firmness, material preference, etc.)" value={quoteForm.notes} onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })} rows={3} />
                </div>
                <Button type="submit" className="w-full" disabled={quoteLoading}>
                  {quoteLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : "Submit Quote Request"}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Factory Tour Dialog */}
      <Dialog open={tourOpen} onOpenChange={setTourOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          {tourSubmitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
              <DialogTitle className="text-2xl font-bold mb-2">Tour Request Submitted!</DialogTitle>
              <DialogDescription className="text-muted-foreground mb-6">
                Thank you! We'll confirm your factory tour slot and send you the details via email and phone within 24 hours.
              </DialogDescription>
              <Button onClick={() => setTourOpen(false)}>Done</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl">
                  <MapPin className="h-5 w-5 text-primary" />
                  Schedule a Factory Tour
                </DialogTitle>
                <DialogDescription>
                  Visit our Bengaluru factory and see how we craft premium mattresses.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleTourSubmit} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="t-name">Full Name *</Label>
                    <Input id="t-name" placeholder="Your full name" value={tourForm.full_name} onChange={(e) => setTourForm({ ...tourForm, full_name: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="t-email">Email *</Label>
                    <Input id="t-email" type="email" placeholder="you@email.com" value={tourForm.email} onChange={(e) => setTourForm({ ...tourForm, email: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="t-phone">Phone *</Label>
                    <Input id="t-phone" type="tel" placeholder="+91 98765 43210" value={tourForm.phone} onChange={(e) => setTourForm({ ...tourForm, phone: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <Label>Preferred Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !tourDate && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {tourDate ? format(tourDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={tourDate}
                        onSelect={setTourDate}
                        disabled={(date) => date < new Date() || date.getDay() === 0}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="t-time">Preferred Time *</Label>
                    <Select value={tourForm.preferred_time} onValueChange={(v) => setTourForm({ ...tourForm, preferred_time: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                        <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                        <SelectItem value="12:00 PM">12:00 PM</SelectItem>
                        <SelectItem value="2:00 PM">2:00 PM</SelectItem>
                        <SelectItem value="3:00 PM">3:00 PM</SelectItem>
                        <SelectItem value="4:00 PM">4:00 PM</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="t-visitors">No. of Visitors *</Label>
                    <Select value={tourForm.visitors} onValueChange={(v) => setTourForm({ ...tourForm, visitors: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Person</SelectItem>
                        <SelectItem value="2">2 People</SelectItem>
                        <SelectItem value="3">3 People</SelectItem>
                        <SelectItem value="4">4 People</SelectItem>
                        <SelectItem value="5+">5+ People</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="t-msg">Message (Optional)</Label>
                  <Textarea id="t-msg" placeholder="Any special requests or questions..." value={tourForm.message} onChange={(e) => setTourForm({ ...tourForm, message: e.target.value })} rows={3} />
                </div>
                <Button type="submit" className="w-full" disabled={tourLoading}>
                  {tourLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : "Book Factory Tour"}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default PremiumPromoSection;
