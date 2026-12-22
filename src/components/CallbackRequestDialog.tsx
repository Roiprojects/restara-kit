import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { HelpCircle, Loader2 } from "lucide-react";
import { z } from "zod";

const callbackSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(100, "Name too long"),
  phone: z.string().trim().min(10, "Valid phone number required").max(15, "Phone number too long"),
  email: z.string().trim().email("Valid email required").max(255, "Email too long"),
  message: z.string().trim().min(1, "Message is required").max(1000, "Message too long"),
  best_time: z.string().min(1, "Please select a time"),
});

interface CallbackRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId?: string;
  productName?: string;
}

const CallbackRequestDialog = ({ open, onOpenChange, productId, productName }: CallbackRequestDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    best_time: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate input
      const validated = callbackSchema.parse(formData);

      // Get current user if logged in
      const { data: userData } = await supabase.auth.getUser();

      const enquiryData = {
        user_id: userData.user?.id || null,
        full_name: validated.full_name,
        email: validated.email,
        phone: validated.phone,
        subject: productName ? `Callback Request - ${productName}` : "Callback Request",
        message: `Best time to call: ${validated.best_time}\n\n${validated.message}`,
        enquiry_type: "callback_request",
        product_id: productId || null,
        status: "new",
        priority: "high",
      };

      const { error } = await supabase
        .from("enquiries")
        .insert([enquiryData]);

      if (error) throw error;

      toast.success("Request submitted successfully! Our team will call you soon.");
      onOpenChange(false);
      setFormData({
        full_name: "",
        email: "",
        phone: "",
        best_time: "",
        message: "",
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        console.error("Error submitting callback request:", error);
        toast.error("Failed to submit request. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            Request a Callback
          </DialogTitle>
          <DialogDescription>
            Need help choosing the right product? Our sleep experts will call you!
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="full_name">Full Name *</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="John Doe"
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
              placeholder="+91 98765 43210"
              maxLength={15}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
              maxLength={255}
              required
            />
          </div>
          <div>
            <Label htmlFor="best_time">Best Time to Call *</Label>
            <Select value={formData.best_time} onValueChange={(value) => setFormData({ ...formData, best_time: value })} required>
              <SelectTrigger>
                <SelectValue placeholder="Choose a time slot" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="morning">Morning (9 AM - 12 PM)</SelectItem>
                <SelectItem value="afternoon">Afternoon (12 PM - 4 PM)</SelectItem>
                <SelectItem value="evening">Evening (4 PM - 7 PM)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="message">Your Question *</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Tell us what you need help with..."
              rows={3}
              maxLength={1000}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              "Request Callback"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CallbackRequestDialog;