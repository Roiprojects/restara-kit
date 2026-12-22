import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Package, Truck } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ShippingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: any;
  onUpdate: (shippingData: any) => void;
}

const ShippingDialog = ({ open, onOpenChange, order, onUpdate }: ShippingDialogProps) => {
  const [courierPartner, setCourierPartner] = useState(order?.courier_partner || "");
  const [trackingNumber, setTrackingNumber] = useState(order?.tracking_number || "");
  const [pickupDate, setPickupDate] = useState<Date | undefined>(
    order?.pickup_date ? new Date(order.pickup_date) : undefined
  );
  const [expectedDelivery, setExpectedDelivery] = useState<Date | undefined>(
    order?.expected_delivery_date ? new Date(order.expected_delivery_date) : undefined
  );
  const [internalNotes, setInternalNotes] = useState(order?.internal_notes || "");

  const handleSubmit = () => {
    onUpdate({
      courier_partner: courierPartner,
      tracking_number: trackingNumber,
      pickup_date: pickupDate?.toISOString().split('T')[0],
      expected_delivery_date: expectedDelivery?.toISOString().split('T')[0],
      internal_notes: internalNotes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Shipping Details - {order?.order_number}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Shipping Address Display */}
          <div className="p-4 border rounded-lg bg-muted/50">
            <p className="font-semibold mb-2">Shipping Address</p>
            {order?.shipping_address && (
              <div className="text-sm space-y-1">
                <p>{order.shipping_address.full_name}</p>
                <p>{order.shipping_address.address_line1}</p>
                {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                <p>{order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}</p>
                <p>Phone: {order.shipping_address.phone}</p>
              </div>
            )}
          </div>

          {/* Courier Partner */}
          <div className="space-y-2">
            <Label htmlFor="courier">Courier Partner *</Label>
            <Select value={courierPartner} onValueChange={setCourierPartner}>
              <SelectTrigger>
                <SelectValue placeholder="Select courier partner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Blue Dart">Blue Dart</SelectItem>
                <SelectItem value="DTDC">DTDC</SelectItem>
                <SelectItem value="Delhivery">Delhivery</SelectItem>
                <SelectItem value="FedEx">FedEx</SelectItem>
                <SelectItem value="Professional Courier">Professional Courier</SelectItem>
                <SelectItem value="Ecom Express">Ecom Express</SelectItem>
                <SelectItem value="India Post">India Post</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tracking Number */}
          <div className="space-y-2">
            <Label htmlFor="tracking">Tracking Number *</Label>
            <Input
              id="tracking"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Pickup Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !pickupDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {pickupDate ? format(pickupDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={pickupDate}
                    onSelect={setPickupDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Expected Delivery</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !expectedDelivery && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {expectedDelivery ? format(expectedDelivery, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={expectedDelivery}
                    onSelect={setExpectedDelivery}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Internal Notes</Label>
            <Textarea
              id="notes"
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              rows={3}
              placeholder="Add internal notes (not visible to customer)"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!courierPartner || !trackingNumber}
            >
              <Package className="mr-2 h-4 w-4" />
              Update Shipping Details
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShippingDialog;
