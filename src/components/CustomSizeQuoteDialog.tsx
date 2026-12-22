import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Ruler, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useContactInfo, useSocialMedia } from "@/hooks/useSiteSettings";

interface CustomSizeQuoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
}

const CustomSizeQuoteDialog = ({ open, onOpenChange, productName }: CustomSizeQuoteDialogProps) => {
  const { contactInfo } = useContactInfo("footer");
  const { footerLinks } = useSocialMedia();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [width, setWidth] = useState("");
  const [length, setLength] = useState("");
  const [thickness, setThickness] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fallbackPhone =
    (contactInfo?.phone as string) ||
    (contactInfo?.phone_number as string) ||
    "+919902892713";
  const wa = footerLinks.find((l) => l.platform.toLowerCase() === "whatsapp");
  const waNumber = (wa?.number || fallbackPhone).replace(/[^0-9]/g, "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !width || !length || !thickness) {
      toast.error("Please fill all required fields");
      return;
    }
    setSubmitting(true);
    const message = `Hello Restrara, I want a custom size mattress quote.

Name: ${name}
Email: ${email}
Phone: ${phone}
Width: ${width} inches
Length: ${length} inches
Thickness: ${thickness} inches
Notes: ${notes || "-"}
Product: ${productName}`;
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Opening WhatsApp...");
    setSubmitting(false);
    onOpenChange(false);
    setName("");
    setEmail("");
    setPhone("");
    setWidth("");
    setLength("");
    setThickness("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Ruler className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-semibold text-gray-900">
                Get a Custom Size Quote
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500 mt-1">
                Tell us your required mattress dimensions and we'll provide a personalized quote.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="csq-name">Full Name *</Label>
            <Input id="csq-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="csq-email">Email *</Label>
              <Input id="csq-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="csq-phone">Phone *</Label>
              <Input id="csq-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} required />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="csq-width">Width (inches) *</Label>
              <Input id="csq-width" type="number" min={1} value={width} onChange={(e) => setWidth(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="csq-length">Length (inches) *</Label>
              <Input id="csq-length" type="number" min={1} value={length} onChange={(e) => setLength(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="csq-thickness">Thickness (inches) *</Label>
              <Input id="csq-thickness" type="number" min={1} value={thickness} onChange={(e) => setThickness(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="csq-notes">Additional Notes</Label>
            <Textarea id="csq-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={3} placeholder="Any specific requirements?" />
          </div>
          <Button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 rounded-lg">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Quote Request"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CustomSizeQuoteDialog;