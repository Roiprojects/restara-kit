import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Phone, Mail, MapPin, FileText, Clock } from "lucide-react";

interface ContactInfo {
  phone?: string;
  email?: string;
  address_short?: string;
  address_full?: string;
  fax?: string;
  business_hours?: string;
}

const ContactInfoSettings = () => {
  const [headerInfo, setHeaderInfo] = useState<ContactInfo>({});
  const [footerInfo, setFooterInfo] = useState<ContactInfo>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .in("setting_key", ["contact_header", "contact_footer"]);

      if (error) throw error;

      data?.forEach((setting) => {
        if (setting.setting_key === "contact_header") {
          setHeaderInfo(setting.setting_value as ContactInfo);
        } else if (setting.setting_key === "contact_footer") {
          setFooterInfo(setting.setting_value as ContactInfo);
        }
      });
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (type: 'header' | 'footer') => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const settingKey = `contact_${type}`;
      const settingValue = type === 'header' ? headerInfo : footerInfo;

      const { error } = await supabase
        .from("site_settings")
        .upsert({
          setting_key: settingKey,
          setting_value: settingValue as any,
          category: "contact",
          updated_by: user?.id,
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;

      toast({
        title: "Settings saved",
        description: `${type === 'header' ? 'Header' : 'Footer'} contact information has been updated successfully.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Contact Information Settings</h1>
        <p className="text-muted-foreground">
          Manage contact details displayed in your website header and footer
        </p>
      </div>

      <Tabs defaultValue="header" className="space-y-6">
        <TabsList>
          <TabsTrigger value="header">Header Contact</TabsTrigger>
          <TabsTrigger value="footer">Footer Contact</TabsTrigger>
        </TabsList>

        {/* Header Contact Tab */}
        <TabsContent value="header">
          <Card>
            <CardHeader>
              <CardTitle>Header Contact Information</CardTitle>
              <CardDescription>
                This information appears in the top navigation bar of your website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="header-phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="header-phone"
                  type="tel"
                   placeholder="+91 99028 92713"
                  value={headerInfo.phone || ""}
                  onChange={(e) => setHeaderInfo({ ...headerInfo, phone: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="header-email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email Address
                </Label>
                 <Input
                   id="header-email"
                   type="email"
                   placeholder="Restaramattressindia@gmail.com"
                   value={headerInfo.email || ""}
                   onChange={(e) => setHeaderInfo({ ...headerInfo, email: e.target.value })}
                 />
              </div>

              <div className="space-y-2">
                <Label htmlFor="header-address" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Short Address (Optional)
                </Label>
                <Input
                  id="header-address"
                  type="text"
                  placeholder="Bengaluru, Karnataka"
                  value={headerInfo.address_short || ""}
                  onChange={(e) => setHeaderInfo({ ...headerInfo, address_short: e.target.value })}
                />
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('header')} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Header Contact
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Footer Contact Tab */}
        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Footer Contact Information</CardTitle>
              <CardDescription>
                This information appears in the footer section of your website
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="footer-address" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Full Address
                </Label>
                <Textarea
                  id="footer-address"
                  rows={4}
                  placeholder="Restara Mattress Factory&#10;123 Industrial Area&#10;Bengaluru, Karnataka 560001"
                  value={footerInfo.address_full || ""}
                  onChange={(e) => setFooterInfo({ ...footerInfo, address_full: e.target.value })}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="footer-email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email Address
                  </Label>
                   <Input
                     id="footer-email"
                     type="email"
                     placeholder="Restaramattressindia@gmail.com"
                     value={footerInfo.email || ""}
                     onChange={(e) => setFooterInfo({ ...footerInfo, email: e.target.value })}
                   />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="footer-phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </Label>
                  <Input
                    id="footer-phone"
                    type="tel"
                     placeholder="+91 99028 92713"
                    value={footerInfo.phone || ""}
                    onChange={(e) => setFooterInfo({ ...footerInfo, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="footer-fax" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Fax Number (Optional)
                </Label>
                <Input
                  id="footer-fax"
                  type="tel"
                  placeholder="+91 80 1234 5678"
                  value={footerInfo.fax || ""}
                  onChange={(e) => setFooterInfo({ ...footerInfo, fax: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="footer-hours" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Business Hours
                </Label>
                <Textarea
                  id="footer-hours"
                  rows={3}
                  placeholder="Monday - Saturday: 9 AM - 7 PM&#10;Sunday: 10 AM - 5 PM"
                  value={footerInfo.business_hours || ""}
                  onChange={(e) => setFooterInfo({ ...footerInfo, business_hours: e.target.value })}
                />
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('footer')} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Footer Contact
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ContactInfoSettings;
