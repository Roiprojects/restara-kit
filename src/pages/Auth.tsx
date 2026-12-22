import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Phone, Shield, ArrowLeft } from "lucide-react";
import heroImg from "@/assets/hero-mattress-1.jpg";
import restaraLogo from "@/assets/restara-logo.png";

type AuthStep = "phone" | "otp" | "register";

const Auth = () => {
  const [step, setStep] = useState<AuthStep>("phone");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const redirectTo = searchParams.get("redirect") || "/";

  // Redirect if already logged in
  useEffect(() => {
    const checkExisting = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        navigate(redirectTo, { replace: true });
        return;
      }
      setCheckingSession(false);
    };
    checkExisting();
  }, [navigate, redirectTo]);

  const startCountdown = () => {
    setCountdown(30);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 10);
    return digits;
  };

  const handleSendOtp = async () => {
    const cleanDigits = phone.replace(/\D/g, "");
    if (cleanDigits.length !== 10) {
      toast({
        title: "Invalid Number",
        description: "Please enter a valid 10-digit mobile number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {

      const res = await supabase.functions.invoke("send-login-otp", {
        body: { phone: `+91${cleanDigits}` },
      });

      if (res.error) throw new Error(res.error.message || "Failed to send OTP");
      if (res.data?.error) throw new Error(res.data.error);

      toast({
        title: "OTP Sent! 📱",
        description: `Verification code sent to +91 ${cleanDigits}`,
      });
      setStep("otp");
      startCountdown();
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all 6 digits entered
    if (value && index === 5 && newOtp.every((d) => d !== "")) {
      handleVerifyOtp(newOtp.join(""));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      const newOtp = pasted.split("");
      setOtp(newOtp);
      otpRefs.current[5]?.focus();
      handleVerifyOtp(pasted);
    }
  };

  const handleVerifyOtp = async (otpCode?: string) => {
    const code = otpCode || otp.join("");
    if (code.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the complete 6-digit code",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const cleanDigits = phone.replace(/\D/g, "");

      const res = await supabase.functions.invoke("verify-login-otp", {
        body: {
          phone: `+91${cleanDigits}`,
          otp: code,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
        },
      });

      if (res.error) throw new Error(res.error.message || "Verification failed");
      if (res.data?.error) throw new Error(res.data.error);

      if (res.data?.session) {
        // Set the session in Supabase client
        await supabase.auth.setSession({
          access_token: res.data.session.access_token,
          refresh_token: res.data.session.refresh_token,
        });

        toast({
          title: "Welcome! 🎉",
          description: "You have successfully logged in",
        });
        navigate(redirectTo);
      } else {
        throw new Error("No session returned");
      }
    } catch (error: any) {
      if (error.message?.includes("Invalid or expired")) {
        setOtp(["", "", "", "", "", ""]);
        otpRefs.current[0]?.focus();
      }
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid OTP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    await handleSendOtp();
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-primary/5 via-background to-accent/5 lg:grid lg:grid-cols-[1.05fr_1fr] lg:gap-0">
      {/* ===== LEFT — Brand panel (desktop) ===== */}
      <div className="hidden lg:flex relative overflow-hidden">
        <img
          src={heroImg}
          alt="Restara Premium Mattress"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/85 via-primary/70 to-[hsl(var(--primary-dark))]/90" />
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-accent/30 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 text-primary-foreground w-full">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-white/95 flex items-center justify-center shadow-lg">
              <img src={restaraLogo} alt="​" className="h-8 w-8 object-contain" />
            </div>
            <span className="text-xl font-bold tracking-wide">​</span>
          </div>

          <div className="max-w-md space-y-6 animate-fade-in">
            <h1 className="text-5xl xl:text-6xl font-bold leading-[1.05] tracking-tight">
              Sleep<br/>Reimagined.
            </h1>
            <p className="text-lg xl:text-xl text-primary-foreground/90 leading-relaxed">
              Login or sign up to unlock exclusive offers, faster checkout, and order tracking on India's most loved mattress brand.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-2">
              {[
                { icon: "🇮🇳", title: "Handcrafted in India", desc: "Made fresh at our Bengaluru factory" },
                { icon: "🛏️", title: "100-Night Sleep Trial", desc: "Try it risk-free, love it or return it" },
                { icon: "⭐", title: "1500+ 5-Star Reviews", desc: "Trusted by thousands of happy sleepers" },
              ].map((f) => (
                <div key={f.title} className="flex items-start gap-3 rounded-2xl bg-white/10 backdrop-blur-md ring-1 ring-white/20 p-4">
                  <div className="text-2xl shrink-0">{f.icon}</div>
                  <div>
                    <div className="font-semibold text-base">{f.title}</div>
                    <div className="text-sm text-primary-foreground/80">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-primary-foreground/70">
            © {new Date().getFullYear()} ​ · Pure Comfort · Made with ♥ in Bengaluru
          </p>
        </div>
      </div>

      {/* ===== RIGHT — Auth form ===== */}
      <div className="relative flex items-center justify-center min-h-screen lg:min-h-0 px-4 py-8 sm:px-8 sm:py-12">
        {/* Mobile top brand bar */}
        <div className="lg:hidden absolute top-0 inset-x-0 px-5 pt-5 pb-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/70 hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <img src={restaraLogo} alt="​" className="h-14 w-14 sm:h-16 sm:w-16 object-contain" />
            <span className="font-semibold text-foreground tracking-wide">​</span>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="hidden lg:inline-flex absolute top-6 right-6 text-muted-foreground hover:text-primary"
          onClick={() => navigate("/")}
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Home
        </Button>

        <div className="w-full max-w-md mt-14 lg:mt-0">
          <Card className="w-full border-0 lg:border shadow-none lg:shadow-[0_20px_60px_-20px_hsl(var(--primary)/0.25)] rounded-3xl bg-card/95 backdrop-blur animate-fade-in">
            <CardHeader className="text-center pb-4 pt-8">
              <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-primary/10 ring-1 ring-primary/20 flex items-center justify-center">
                {step === "otp" ? (
                  <Shield className="h-7 w-7 text-primary" />
                ) : (
                  <Phone className="h-7 w-7 text-primary" />
                )}
              </div>
              <CardTitle className="text-2xl sm:text-3xl font-bold tracking-tight">
                {step === "phone" && "Login or Sign Up"}
                {step === "otp" && "Verify Your Number"}
                {step === "register" && "Complete Profile"}
              </CardTitle>
              <CardDescription className="text-sm sm:text-base mt-2">
                {step === "phone" && "Enter your mobile number — we'll send you an OTP"}
                {step === "otp" && (
                  <>We sent a 6-digit code to <span className="font-semibold text-foreground">+91 {phone}</span></>
                )}
                {step === "register" && "Tell us your name to get started"}
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6 sm:px-8 pb-8">
              {/* Step 1: Phone Number */}
              {step === "phone" && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-sm font-medium">Mobile Number</Label>
                    <div className="flex items-stretch rounded-2xl border border-input bg-background overflow-hidden focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary transition-all">
                      <div className="flex items-center gap-1.5 px-4 bg-muted/60 text-sm font-semibold text-foreground border-r border-input shrink-0">
                        <span className="text-base">🇮🇳</span>
                        +91
                      </div>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(formatPhone(e.target.value))}
                        onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                        disabled={loading}
                        maxLength={10}
                        className="h-14 border-0 text-lg font-medium tracking-wider focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleSendOtp}
                    className="w-full h-14 text-base font-semibold rounded-2xl shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)] hover:shadow-[0_15px_35px_-10px_hsl(var(--primary)/0.6)] transition-all active:scale-[0.99]"
                    disabled={loading || phone.replace(/\D/g, "").length !== 10}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Sending OTP…
                      </>
                    ) : (
                      <>Send OTP</>
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground leading-relaxed">
                    By continuing, you agree to ​'s{" "}
                    <span className="text-primary font-medium">Terms of Use</span> &{" "}
                    <span className="text-primary font-medium">Privacy Policy</span>
                  </p>
                </div>
              )}

              {/* Step 2: OTP Verification */}
              {step === "otp" && (
                <div className="space-y-6">
                  <div className="flex justify-center gap-2 sm:gap-3" onPaste={handleOtpPaste}>
                    {otp.map((digit, i) => (
                      <Input
                        key={i}
                        ref={(el) => { otpRefs.current[i] = el; }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        disabled={loading}
                        className="w-11 h-14 sm:w-12 sm:h-16 text-center text-2xl font-bold rounded-xl border-2 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                    ))}
                  </div>

                  <Button
                    onClick={() => handleVerifyOtp()}
                    className="w-full h-14 text-base font-semibold rounded-2xl shadow-[0_10px_30px_-10px_hsl(var(--primary)/0.5)] active:scale-[0.99] transition-all"
                    disabled={loading || otp.some((d) => !d)}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      <>Verify & Continue</>
                    )}
                  </Button>

                  <div className="flex items-center justify-between text-sm">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-primary"
                      onClick={() => {
                        setStep("phone");
                        setOtp(["", "", "", "", "", ""]);
                      }}
                      disabled={loading}
                    >
                      <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                      Change Number
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary font-semibold disabled:text-muted-foreground"
                      onClick={handleResendOtp}
                      disabled={loading || countdown > 0}
                    >
                      {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <p className="lg:hidden text-center text-xs text-muted-foreground mt-6">
            🛡️ Secured by 256-bit encryption · OTP-based login
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
