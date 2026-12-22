import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InnerPageBanner from "@/components/InnerPageBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Clock, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import BackButton from "@/components/BackButton";
import { z } from "zod";
import contactBanner from "@/assets/lifestyle-comfort.jpg";
import { useContactInfo, useSocialMedia } from "@/hooks/useSiteSettings";

const contactSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(100, "Name too long"),
  email: z.string().trim().email("Valid email required").max(255, "Email too long"),
  phone: z.string().trim().min(10, "Valid phone number required").max(15, "Phone number too long"),
  subject: z.string().trim().min(1, "Subject is required").max(200, "Subject too long"),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000, "Message too long"),
});

const Contact = () => {
  const { contactInfo } = useContactInfo("footer");
  const { footerLinks } = useSocialMedia();
  const fallbackPhone =
    (contactInfo?.phone as string) ||
    (contactInfo?.phone_number as string) ||
    "+919902892713";
  const waLink = footerLinks.find((l) => l.platform.toLowerCase() === "whatsapp");
  const waNumber = (waLink?.number || fallbackPhone).replace(/[^0-9]/g, "");
  const [loading, setLoading] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [visitLoading, setVisitLoading] = useState(false);
  const [visitSubmitted, setVisitSubmitted] = useState(false);
  const [visitDate, setVisitDate] = useState<Date>();
  const [visitForm, setVisitForm] = useState({ full_name: "", email: "", phone: "", message: "" });
  const [bannerData, setBannerData] = useState<any>(null);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    enquiry_type: "general",
  });

  useEffect(() => {
    const loadBanner = async () => {
      const { data } = await supabase
        .from("inner_page_banners")
        .select("*")
        .eq("page_route", "/contact")
        .eq("is_active", true)
        .maybeSingle();
      
      if (data) setBannerData(data);
    };
    loadBanner();
  }, []);

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitForm.full_name || !visitForm.email || !visitForm.phone || !visitDate) {
      toast.error("Please fill all required fields");
      return;
    }
    setVisitLoading(true);
    try {
      const { error } = await supabase.from("enquiries").insert({
        full_name: visitForm.full_name,
        email: visitForm.email,
        phone: visitForm.phone,
        enquiry_type: "factory_tour",
        subject: `Factory Visit - ${format(visitDate, "PPP")}`,
        message: `Factory visit request:\nDate: ${format(visitDate, "PPP")}\n\nMessage: ${visitForm.message || "None"}`,
        status: "new",
      });
      if (error) throw error;
      const message = `Hello Restara, I'd like to schedule a factory visit.\n\nName: ${visitForm.full_name}\nEmail: ${visitForm.email}\nPhone: ${visitForm.phone}\nDate: ${format(visitDate, "PPP")}\nMessage: ${visitForm.message || "-"}`;
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      toast.success("Visit request sent! Please complete sending on WhatsApp.");
      setVisitOpen(false);
      setVisitForm({ full_name: "", email: "", phone: "", message: "" });
      setVisitDate(undefined);
    } catch {
      toast.error("Failed to submit. Please try again.");
    } finally {
      setVisitLoading(false);
    }
  };

  const getImageUrl = (imageName: string | null) => {
    if (!imageName) return contactBanner;
    if (imageName.includes('http')) return imageName;
    if (imageName === 'lifestyle-comfort.jpg') return contactBanner;
    return imageName;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validated = contactSchema.parse(formData);

      const { data: userData } = await supabase.auth.getUser();

      const { error } = await supabase
        .from("enquiries")
        .insert([{
          user_id: userData.user?.id || null,
          full_name: validated.full_name,
          email: validated.email,
          phone: validated.phone,
          subject: validated.subject,
          message: validated.message,
          enquiry_type: formData.enquiry_type,
          status: "new",
          priority: "medium",
        }]);

      if (error) throw error;

      toast.success("Your enquiry has been submitted successfully! We'll get back to you soon.");
      const waMessage = `Hello Restara, new enquiry from website.\n\nName: ${validated.full_name}\nEmail: ${validated.email}\nPhone: ${validated.phone}\nType: ${formData.enquiry_type}\nSubject: ${validated.subject}\n\nMessage: ${validated.message}`;
      window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`, "_blank", "noopener,noreferrer");
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        enquiry_type: "general",
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        console.error("Error submitting enquiry:", error);
        toast.error("Failed to submit enquiry. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 pt-4">
          <BackButton />
        </div>
        <InnerPageBanner
          title={bannerData?.title || "We're Here to Help"}
          subtitle={bannerData?.subtitle || "Have questions? Our team is ready to assist you with any enquiries about our products and services"}
          backgroundImage={getImageUrl(bannerData?.background_image)}
          gradientOverlay={bannerData?.gradient_overlay as any || "secondary"}
          height={bannerData?.height as any || "medium"}
          ctaText={bannerData?.cta_text}
          ctaLink={bannerData?.cta_link}
          breadcrumbs={[]}
        />

        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Send us a message</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <Label htmlFor="full_name">Full Name *</Label>
                        <Input
                          id="full_name"
                          value={formData.full_name}
                          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                          maxLength={100}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          maxLength={15}
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        maxLength={255}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="enquiry_type">Enquiry Type</Label>
                      <Select value={formData.enquiry_type} onValueChange={(value) => setFormData({ ...formData, enquiry_type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Enquiry</SelectItem>
                          <SelectItem value="product">Product Question</SelectItem>
                          <SelectItem value="order">Order Support</SelectItem>
                          <SelectItem value="custom_size">Custom Size Request</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="subject">Subject *</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        maxLength={200}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        rows={6}
                        maxLength={1000}
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {formData.message.length}/1000 characters
                      </p>
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Enquiry"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Contact Information */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-semibold">Factory Address</p>
                       <p className="text-sm text-muted-foreground leading-relaxed">
                         4 Vajarahalli pipeline road, Kanakapura Main Rd,<br />
                         opp. to Manjunatha Kalyana Mantapa Road,<br />
                         post, Talaghattapura, Bengaluru,<br />
                         Karnataka 560109
                       </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-semibold">Phone</p>
                       <p className="text-sm text-muted-foreground">+91 99028 92713</p>
                    </div>
                  </div>
                   <div className="flex items-start gap-3">
                     <Mail className="h-5 w-5 text-primary mt-1" />
                     <div>
                       <p className="font-semibold">Email</p>
                       <p className="text-sm text-muted-foreground">Restaramattressindia@gmail.com</p>
                     </div>
                   </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-semibold">Business Hours</p>
                      <p className="text-sm text-muted-foreground">
                        All Days: 10 AM - 7 PM
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Visit Our Factory</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Experience the Restara difference firsthand! Visit our state-of-the-art factory in Bengaluru.
                  </p>
                  <Button variant="outline" className="w-full" onClick={() => window.open("https://maps.app.goo.gl/kTx7rBf9SFdmvMk89?g_st=ic", "_blank", "noopener,noreferrer")}>Schedule a Visit</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* Factory Visit Dialog */}
      <Dialog open={visitOpen} onOpenChange={setVisitOpen}>
        <DialogContent className="sm:max-w-lg">
          {visitSubmitted ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
              <DialogTitle className="text-2xl font-bold mb-2">Visit Request Submitted!</DialogTitle>
              <DialogDescription>We'll confirm your factory visit and send details within 24 hours.</DialogDescription>
              <Button className="mt-6" onClick={() => setVisitOpen(false)}>Done</Button>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Schedule a Factory Visit</DialogTitle>
                <DialogDescription>Visit our Bengaluru factory and see how we craft premium mattresses.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleVisitSubmit} className="space-y-4 mt-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input placeholder="Your full name" value={visitForm.full_name} onChange={(e) => setVisitForm({ ...visitForm, full_name: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Email *</Label>
                    <Input type="email" placeholder="you@email.com" value={visitForm.email} onChange={(e) => setVisitForm({ ...visitForm, email: e.target.value })} required />
                  </div>
                  <div>
                     <Label>Phone *</Label>
                     <Input type="tel" placeholder="+91 99028 92713" value={visitForm.phone} onChange={(e) => setVisitForm({ ...visitForm, phone: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <Label>Preferred Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !visitDate && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {visitDate ? format(visitDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={visitDate} onSelect={setVisitDate} disabled={(date) => date < new Date()} />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>Message (Optional)</Label>
                  <Textarea placeholder="Any specific requirements" value={visitForm.message} onChange={(e) => setVisitForm({ ...visitForm, message: e.target.value })} rows={3} />
                </div>
                <Button type="submit" className="w-full" disabled={visitLoading}>
                  {visitLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : "Submit Visit Request"}
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Contact;