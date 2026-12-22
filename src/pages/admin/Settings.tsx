import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, Save } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const [showKeys, setShowKeys] = useState({
    resend: false,
    twilioSid: false,
    twilioToken: false,
  });

  const [keys, setKeys] = useState({
    resend: '',
    twilioSid: '',
    twilioToken: '',
    twilioPhone: '',
  });

  const handleSave = async () => {
    // Note: These would need to be saved to Supabase secrets
    // For now, we'll show a message to the user
    toast({
      title: "Important",
      description: "API keys must be configured in Supabase Edge Function secrets. Contact your administrator.",
      variant: "default",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Configure API keys for email and SMS services
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>📧 Email Service (Resend)</CardTitle>
          <CardDescription>
            Configure Resend API for sending order confirmation and promotional emails
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="resend-key">Resend API Key</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="resend-key"
                  type={showKeys.resend ? "text" : "password"}
                  placeholder="re_xxxxxxxxxxxxx"
                  value={keys.resend}
                  onChange={(e) => setKeys({ ...keys, resend: e.target.value })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  onClick={() => setShowKeys({ ...showKeys, resend: !showKeys.resend })}
                >
                  {showKeys.resend ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Get your API key from{" "}
              <a
                href="https://resend.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                resend.com/api-keys
              </a>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>📱 SMS Service (Twilio)</CardTitle>
          <CardDescription>
            Configure Twilio API for sending order status SMS notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="twilio-sid">Account SID</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="twilio-sid"
                  type={showKeys.twilioSid ? "text" : "password"}
                  placeholder="ACxxxxxxxxxxxxx"
                  value={keys.twilioSid}
                  onChange={(e) => setKeys({ ...keys, twilioSid: e.target.value })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  onClick={() => setShowKeys({ ...showKeys, twilioSid: !showKeys.twilioSid })}
                >
                  {showKeys.twilioSid ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="twilio-token">Auth Token</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="twilio-token"
                  type={showKeys.twilioToken ? "text" : "password"}
                  placeholder="xxxxxxxxxxxxxxxx"
                  value={keys.twilioToken}
                  onChange={(e) => setKeys({ ...keys, twilioToken: e.target.value })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  onClick={() => setShowKeys({ ...showKeys, twilioToken: !showKeys.twilioToken })}
                >
                  {showKeys.twilioToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="twilio-phone">Twilio Phone Number</Label>
            <Input
              id="twilio-phone"
              type="text"
              placeholder="+1234567890"
              value={keys.twilioPhone}
              onChange={(e) => setKeys({ ...keys, twilioPhone: e.target.value })}
            />
          </div>

          <p className="text-sm text-muted-foreground">
            Get your credentials from{" "}
            <a
              href="https://console.twilio.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              console.twilio.com
            </a>
          </p>
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50">
        <CardHeader>
          <CardTitle className="text-amber-900">⚠️ Important Note</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-amber-800">
            API keys must be configured as Supabase Edge Function secrets to work properly.
            Please add these keys to your Supabase project:
          </p>
          <ul className="list-disc list-inside mt-2 text-sm text-amber-800 space-y-1">
            <li><code>RESEND_API_KEY</code></li>
            <li><code>TWILIO_ACCOUNT_SID</code></li>
            <li><code>TWILIO_AUTH_TOKEN</code></li>
            <li><code>TWILIO_PHONE_NUMBER</code></li>
          </ul>
          <p className="text-sm text-amber-800 mt-2">
            Visit{" "}
            <a
              href="https://supabase.com/dashboard/project/cdxuygyjgnktpzlxkknf/settings/functions"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Supabase Edge Function Settings
            </a>
            {" "}to add these secrets.
          </p>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
          <Save className="mr-2 h-4 w-4" />
          View Supabase Settings
        </Button>
      </div>
    </div>
  );
}
