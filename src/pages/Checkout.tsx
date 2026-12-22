import { useState, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePaymentSettings } from "@/hooks/usePaymentSettings";
import { Loader2, CreditCard, Truck } from "lucide-react";
import BackButton from "@/components/BackButton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fbqTrack } from "@/lib/metaPixel";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const Checkout = () => {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [needGST, setNeedGST] = useState(false);
  const [saveAddress, setSaveAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const { cart, getCartTotal, clearCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: paymentSettings } = usePaymentSettings();

  // Meta Pixel: InitiateCheckout (fires once when checkout opens with items)
  useEffect(() => {
    if (cart && cart.length > 0) {
      fbqTrack("InitiateCheckout", {
        value: getCartTotal(),
        currency: "INR",
        num_items: cart.reduce((n, i) => n + (i.quantity || 0), 0),
        content_ids: cart.map((i) => i.product_id),
        contents: cart.map((i) => ({
          id: i.product_id,
          quantity: i.quantity,
          item_price: i.product?.price || 0,
        })),
        content_type: "product",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.length]);

  useEffect(() => {
    const loadAddresses = async () => {
      const { data: { session } } = await supabase.auth.getSession(); const user = session?.user ?? null;
      if (user) {
        const { data } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", user.id)
          .order("is_default", { ascending: false });
        
        if (data && data.length > 0) {
          setAddresses(data);
          setSelectedAddress(data[0].id);
        } else {
          setUseNewAddress(true);
        }
      }
    };
    loadAddresses();
  }, []);

  const getAddressData = useCallback((formData: FormData) => {
    let shippingAddress: any;
    let billingAddress: any;

    if (!useNewAddress && selectedAddress) {
      const address = addresses.find(a => a.id === selectedAddress);
      if (address) {
        shippingAddress = {
          fullName: address.full_name,
          phone: address.phone,
          addressLine1: address.address_line1,
          addressLine2: address.address_line2 || "",
          city: address.city,
          state: address.state,
          pincode: address.pincode,
        };
        billingAddress = shippingAddress;
      }
    } else {
      shippingAddress = {
        fullName: formData.get("fullName") as string,
        phone: formData.get("phone") as string,
        addressLine1: formData.get("addressLine1") as string,
        addressLine2: formData.get("addressLine2") as string,
        city: formData.get("city") as string,
        state: formData.get("state") as string,
        pincode: formData.get("pincode") as string,
      };
      billingAddress = sameAsBilling ? shippingAddress : {
        fullName: formData.get("billingFullName") as string,
        phone: formData.get("billingPhone") as string,
        addressLine1: formData.get("billingAddressLine1") as string,
        addressLine2: formData.get("billingAddressLine2") as string,
        city: formData.get("billingCity") as string,
        state: formData.get("billingState") as string,
        pincode: formData.get("billingPincode") as string,
      };
    }
    return { shippingAddress, billingAddress };
  }, [useNewAddress, selectedAddress, addresses, sameAsBilling]);

  const createOrderInDB = async (
    user: any,
    formData: FormData,
    shippingAddress: any,
    billingAddress: any,
    method: string,
    razorpayPaymentId?: string,
    razorpayOrderId?: string,
  ) => {
    const subtotal = getCartTotal();
    const gstAmount = needGST ? subtotal * 0.18 : 0;
    const totalAmount = subtotal + gstAmount;
    const letters = Array.from({ length: 4 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]).join('');
    const digits = Array.from({ length: 5 }, () => Math.floor(Math.random() * 10)).join('');
    const orderNumber = `${letters}-${digits}`;

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        subtotal,
        gst_amount: gstAmount,
        total_amount: totalAmount,
        is_gst_invoice: needGST,
        gst_company_name: needGST ? (formData.get("gstCompany") as string) : null,
        gst_number: needGST ? (formData.get("gstNumber") as string) : null,
        status: method === "razorpay" ? "confirmed" : "pending",
        payment_method: method,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        phone: shippingAddress.phone,
        email: user.email || "",
        razorpay_payment_id: razorpayPaymentId || null,
        razorpay_order_id: razorpayOrderId || null,
      })
      .select()
      .single();

    if (orderError) throw orderError;

    const orderItems = cart.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.product?.name || "",
      quantity: item.quantity,
      size: item.size,
      price_at_purchase: item.product?.price || 0,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) throw itemsError;

    if (saveAddress && useNewAddress) {
      await supabase.from("addresses").insert({
        user_id: user.id,
        full_name: shippingAddress.fullName,
        phone: shippingAddress.phone,
        address_line1: shippingAddress.addressLine1,
        address_line2: shippingAddress.addressLine2,
        city: shippingAddress.city,
        state: shippingAddress.state,
        pincode: shippingAddress.pincode,
      });
    }

    await clearCart();
    toast({ title: "Order Placed Successfully!", description: `Your order number is ${orderNumber}` });

    // Send DLT order confirmation SMS (fire-and-forget)
    try {
      await supabase.functions.invoke("send-sms", {
        body: { to: shippingAddress.phone, template: "order_confirmation", variable: orderNumber },
      });
    } catch (smsErr) {
      console.error("Order confirmation SMS failed:", smsErr);
    }

    navigate(`/order-success/${order.id}`);
  };

  const handleRazorpayPayment = async (user: any, formData: FormData, shippingAddress: any, billingAddress: any) => {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      toast({ title: "Error", description: "Failed to load payment gateway. Please try again.", variant: "destructive" });
      setLoading(false);
      return;
    }

    const subtotal = getCartTotal();
    const gstAmount = needGST ? subtotal * 0.18 : 0;
    const totalAmount = subtotal + gstAmount;

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      toast({ title: "Error", description: "Invalid payment amount. Please refresh and try again.", variant: "destructive" });
      setLoading(false);
      return;
    }

    const fallbackKeyId = paymentSettings?.razorpay_key_id?.trim();
    if (!fallbackKeyId) {
      toast({ title: "Error", description: "Payment gateway not configured. Please contact support.", variant: "destructive" });
      setLoading(false);
      return;
    }

    const { data: orderData, error: fnError } = await supabase.functions.invoke("create-razorpay-order", {
      body: { amount: totalAmount, currency: "INR", receipt: `rcpt_${Date.now()}` },
    });

    const razorpayOrderId = orderData?.id || orderData?.razorpay_order_id;
    const razorpayAmount = Number(orderData?.amount);
    const razorpayCurrency = typeof orderData?.currency === "string" ? orderData.currency : "INR";
    const razorpayKeyId = typeof orderData?.key_id === "string" && orderData.key_id.trim()
      ? orderData.key_id.trim()
      : fallbackKeyId;

    if (
      fnError ||
      !razorpayOrderId ||
      !Number.isFinite(razorpayAmount) ||
      razorpayAmount <= 0 ||
      !razorpayCurrency ||
      !razorpayKeyId
    ) {
      console.error("Razorpay order creation failed:", { fnError, orderData });
      toast({
        title: "Error",
        description: orderData?.error || "Could not initiate payment. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const options = {
      key: razorpayKeyId,
      amount: razorpayAmount,
      currency: razorpayCurrency,
      name: paymentSettings?.company_name || "Restara",
      description: "Order Payment",
      order_id: razorpayOrderId,
      handler: async (response: any) => {
        if (!response?.razorpay_order_id || !response?.razorpay_payment_id || !response?.razorpay_signature) {
          toast({
            title: "Payment Failed",
            description: "Missing payment confirmation details. Please try again.",
            variant: "destructive",
          });
          setLoading(false);
          return;
        }

        try {
          const { data: verifyData, error: verifyErr } = await supabase.functions.invoke("verify-razorpay-payment", {
            body: {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
          });

          if (verifyErr || !verifyData?.verified) {
            console.error("Payment verification failed:", { verifyErr, verifyData });
            toast({
              title: "Payment Verification Failed",
              description: verifyData?.error || "Please contact support.",
              variant: "destructive",
            });
            setLoading(false);
            return;
          }

          await createOrderInDB(
            user,
            formData,
            shippingAddress,
            billingAddress,
            "razorpay",
            response.razorpay_payment_id,
            response.razorpay_order_id,
          );
        } catch (err: any) {
          toast({ title: "Error", description: err.message, variant: "destructive" });
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: shippingAddress.fullName,
        email: user.email,
        contact: shippingAddress.phone,
      },
      theme: { color: paymentSettings?.theme_color || "#528d3e" },
      modal: {
        ondismiss: () => setLoading(false),
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        console.error("Razorpay payment failed:", response?.error);
        toast({
          title: "Payment Failed",
          description: response?.error?.description || "Payment was not completed. Please try again.",
          variant: "destructive",
        });
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      console.error("Razorpay open error:", err);
      toast({ title: "Error", description: "Failed to open payment gateway. Please try again.", variant: "destructive" });
      setLoading(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    if (cart.length === 0) {
      toast({ title: "Cart is empty", description: "Add items to your cart before checkout.", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession(); const user = session?.user ?? null;
      if (!user) throw new Error("Not authenticated. Please login again.");

      if (!formRef.current) throw new Error("Form not found. Please refresh and try again.");
      const formData = new FormData(formRef.current);
      const { shippingAddress, billingAddress } = getAddressData(formData);

      if (!shippingAddress?.fullName || !shippingAddress?.phone || !shippingAddress?.addressLine1 || !shippingAddress?.city || !shippingAddress?.state || !shippingAddress?.pincode) {
        throw new Error("Please fill in all required shipping address fields.");
      }

      const isRazorpay = paymentMethod.startsWith('razorpay_');
      if (isRazorpay) {
        await handleRazorpayPayment(user, formData, shippingAddress, billingAddress);
      } else {
        await createOrderInDB(user, formData, shippingAddress, billingAddress, 'cod');
        setLoading(false);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      setLoading(false);
    }
  };

  const razorpayEnabled = paymentSettings?.razorpay_enabled && paymentSettings?.razorpay_key_id;
  const codEnabled = paymentSettings?.cod_enabled ?? true;

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <BackButton className="mb-4" />
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <form ref={formRef} onSubmit={handleCheckout}>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Information */}
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Shipping Information</h2>
                
                {addresses.length > 0 && (
                  <div className="mb-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Saved Addresses</h3>
                      <Button type="button" variant="outline" size="sm" onClick={() => setUseNewAddress(!useNewAddress)}>
                        {useNewAddress ? "Use Saved Address" : "Add New Address"}
                      </Button>
                    </div>

                    {!useNewAddress && (
                      <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
                        {addresses.map((addr) => (
                          <div key={addr.id} className="flex items-start space-x-2 border rounded p-3">
                            <RadioGroupItem value={addr.id} id={addr.id} />
                            <Label htmlFor={addr.id} className="flex-1 cursor-pointer">
                              <div className="font-semibold">{addr.full_name}</div>
                              <div className="text-sm text-muted-foreground">
                                {addr.address_line1}, {addr.address_line2 && `${addr.address_line2}, `}
                                {addr.city}, {addr.state} - {addr.pincode}
                              </div>
                              <div className="text-sm">{addr.phone}</div>
                              {addr.is_default && <span className="text-xs text-primary">Default</span>}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    )}
                  </div>
                )}
                
                {useNewAddress && (
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input id="fullName" name="fullName" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input id="phone" name="phone" type="tel" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addressLine1">Address Line 1 *</Label>
                      <Input id="addressLine1" name="addressLine1" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="addressLine2">Address Line 2</Label>
                      <Input id="addressLine2" name="addressLine2" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input id="city" name="city" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">State *</Label>
                        <Input id="state" name="state" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pincode">PIN Code *</Label>
                        <Input id="pincode" name="pincode" required />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 mt-4">
                      <Checkbox id="saveAddress" checked={saveAddress} onCheckedChange={(checked) => setSaveAddress(checked as boolean)} />
                      <label htmlFor="saveAddress" className="text-sm cursor-pointer">Save this address for future orders</label>
                    </div>
                  </div>
                )}
              </Card>

              {/* GST Details */}
              <Card className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox id="needGST" checked={needGST} onCheckedChange={(checked) => setNeedGST(checked as boolean)} />
                  <label htmlFor="needGST" className="font-semibold cursor-pointer">Need GST Invoice?</label>
                </div>
                {needGST && (
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="gstCompany">Company Name *</Label>
                      <Input id="gstCompany" name="gstCompany" required={needGST} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gstNumber">GSTIN *</Label>
                      <Input id="gstNumber" name="gstNumber" placeholder="22AAAAA0000A1Z5" pattern="^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$" required={needGST} />
                      <p className="text-xs text-muted-foreground">Enter valid 15-character GSTIN</p>
                    </div>
                  </div>
                )}
              </Card>

              {/* Billing Address */}
              <Card className="p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox id="sameAsBilling" checked={sameAsBilling} onCheckedChange={(checked) => setSameAsBilling(checked as boolean)} />
                  <label htmlFor="sameAsBilling" className="font-semibold cursor-pointer">Billing address same as shipping</label>
                </div>
                {!sameAsBilling && (
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="billingFullName">Full Name *</Label>
                        <Input id="billingFullName" name="billingFullName" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billingPhone">Phone Number *</Label>
                        <Input id="billingPhone" name="billingPhone" type="tel" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billingAddressLine1">Address Line 1 *</Label>
                      <Input id="billingAddressLine1" name="billingAddressLine1" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billingAddressLine2">Address Line 2</Label>
                      <Input id="billingAddressLine2" name="billingAddressLine2" />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="billingCity">City *</Label>
                        <Input id="billingCity" name="billingCity" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billingState">State *</Label>
                        <Input id="billingState" name="billingState" required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billingPincode">PIN Code *</Label>
                        <Input id="billingPincode" name="billingPincode" required />
                      </div>
                    </div>
                  </div>
                )}
              </Card>

              {/* Payment Method */}
              <Card className="p-6">
                <h2 className="text-xl font-bold mb-4">Payment Method</h2>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                  {razorpayEnabled && (
                    <>
                      <div className={`border rounded-lg p-4 transition-colors cursor-pointer ${paymentMethod === 'razorpay_upi' ? 'border-primary bg-primary/5' : ''}`}>
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="razorpay_upi" id="razorpay_upi" />
                          <Label htmlFor="razorpay_upi" className="flex items-center gap-3 cursor-pointer flex-1">
                            <div className="flex items-center gap-2 shrink-0">
                              <svg viewBox="0 0 80 32" className="h-6 w-auto"><rect width="80" height="32" rx="4" fill="#5f259f"/><text x="40" y="21" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold" fontFamily="Arial,sans-serif">UPI</text></svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium">UPI</div>
                              <div className="text-sm text-muted-foreground">Pay using any UPI app</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <svg viewBox="0 0 40 16" className="h-5 w-auto"><text x="0" y="13" fill="#4285F4" fontSize="11" fontWeight="bold" fontFamily="Arial,sans-serif">G</text><text x="8" y="13" fill="#EA4335" fontSize="11" fontWeight="bold" fontFamily="Arial,sans-serif">P</text><text x="16" y="13" fill="#FBBC05" fontSize="11" fontWeight="bold" fontFamily="Arial,sans-serif">a</text><text x="24" y="13" fill="#4285F4" fontSize="11" fontWeight="bold" fontFamily="Arial,sans-serif">y</text></svg>
                              <svg viewBox="0 0 60 20" className="h-5 w-auto"><rect width="60" height="20" rx="3" fill="#5f259f"/><text x="30" y="14" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial,sans-serif">PhonePe</text></svg>
                              <svg viewBox="0 0 56 20" className="h-5 w-auto"><rect width="56" height="20" rx="3" fill="#00BAF2"/><text x="28" y="14" textAnchor="middle" fill="#002E6E" fontSize="9" fontWeight="bold" fontFamily="Arial,sans-serif">Paytm</text></svg>
                            </div>
                          </Label>
                        </div>
                      </div>

                      <div className={`border rounded-lg p-4 transition-colors cursor-pointer ${paymentMethod === 'razorpay_card' ? 'border-primary bg-primary/5' : ''}`}>
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="razorpay_card" id="razorpay_card" />
                          <Label htmlFor="razorpay_card" className="flex items-center gap-3 cursor-pointer flex-1">
                            <CreditCard className="h-5 w-5 text-muted-foreground shrink-0" />
                            <div className="flex-1 min-w-0">
                              <div className="font-medium">Debit / Credit Card</div>
                              <div className="text-sm text-muted-foreground">Visa, Mastercard, RuPay & more</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <svg viewBox="0 0 48 16" className="h-5 w-auto"><text x="0" y="14" fill="#1A1F71" fontSize="14" fontWeight="bold" fontFamily="Arial,sans-serif" fontStyle="italic">VISA</text></svg>
                              <svg viewBox="0 0 24 16" className="h-5 w-auto"><circle cx="8" cy="8" r="7" fill="#EB001B"/><circle cx="16" cy="8" r="7" fill="#F79E1B"/><path d="M12 2.4a7 7 0 0 1 0 11.2 7 7 0 0 1 0-11.2z" fill="#FF5F00"/></svg>
                              <svg viewBox="0 0 56 20" className="h-4 w-auto"><rect width="56" height="20" rx="3" fill="#097FBF"/><text x="28" y="14" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial,sans-serif">RuPay</text></svg>
                            </div>
                          </Label>
                        </div>
                      </div>

                      <div className={`border rounded-lg p-4 transition-colors cursor-pointer ${paymentMethod === 'razorpay_netbanking' ? 'border-primary bg-primary/5' : ''}`}>
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="razorpay_netbanking" id="razorpay_netbanking" />
                          <Label htmlFor="razorpay_netbanking" className="flex items-center gap-3 cursor-pointer flex-1">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-muted-foreground shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="5" width="22" height="16" rx="2" /><path d="M1 10h22" /></svg>
                            <div>
                              <div className="font-medium">Net Banking</div>
                              <div className="text-sm text-muted-foreground">All major banks supported</div>
                            </div>
                          </Label>
                        </div>
                      </div>

                    </>
                  )}
                  {codEnabled && (
                    <div className={`border rounded-lg p-4 transition-colors cursor-pointer ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : ''}`}>
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem value="cod" id="cod" />
                        <Label htmlFor="cod" className="flex items-center gap-3 cursor-pointer flex-1">
                          <Truck className="h-5 w-5 text-muted-foreground shrink-0" />
                          <div>
                            <div className="font-medium">Cash on Delivery (COD)</div>
                            <div className="text-sm text-muted-foreground">Pay when your order arrives</div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  )}
                </RadioGroup>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-4">
                <h3 className="text-xl font-bold mb-4">Order Summary</h3>
                <div className="space-y-3 mb-4">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.product?.name} x {item.quantity}</span>
                      <span>₹{((item.product?.price || 0) * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{getCartTotal().toLocaleString()}</span>
                  </div>
                  {needGST && (
                    <div className="flex justify-between">
                      <span>GST (18%)</span>
                      <span>₹{(getCartTotal() * 0.18).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-green-600">FREE</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{(getCartTotal() * (needGST ? 1.18 : 1)).toLocaleString()}</span>
                  </div>
                </div>
                <Button type="submit" className="w-full mt-6" size="lg" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {paymentMethod.startsWith('razorpay_') ? 'Pay Now' : 'Place Order'}
                </Button>
              </Card>
            </div>
          </div>
        </form>
      </div>
      <Footer />
    </>
  );
};

export default Checkout;
