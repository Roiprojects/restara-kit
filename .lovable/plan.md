

## Plan: Shorten Order ID Format + DLT-Compliant SMS Templates

### New Order ID Format

**Format:** `{4 lowercase letters}-{5 digits}`  
**Examples:** `dhcy-65756`, `mxpk-48231`, `tqnr-90147`

Short, readable, SMS-friendly, DLT-compliant.

### Changes

#### 1. Database Migration — Rewrite `generate_order_number()` function
Replace the current date-counter logic with the new 4-letter + 5-digit random format. Include a uniqueness loop to prevent collisions.

#### 2. `src/pages/Checkout.tsx` (line 125)
Replace:
```
REST-${Date.now()}-${Math.random()...}
```
With new format: `{4 random lowercase letters}-{5 random digits}`

#### 3. `src/pages/admin/OrderManagement.tsx` — DLT-compliant notification messages
Update `createNotification` status messages to use the exact DLT templates:
- **confirmed/pending:** "Thank you for shopping with Restara Mattress. Your order {ORDER_ID} has been successfully placed. We will notify you once your order is dispatched."
- **shipped:** "Good news! Your Restara Mattress order {ORDER_ID} has been dispatched. Tracking ID: {TRACKING_ID}. You can track your order for delivery updates."
- **delivered:** "Your Restara Mattress order {ORDER_ID} has been delivered successfully. We hope you enjoy a comfortable sleep experience with us."

#### 4. `supabase/functions/send-login-otp/index.ts` (line 92)
Update SMS body to DLT template:
```
Your Restara Mattress login OTP is {OTP}. This OTP is valid for 5 minutes. Do not share this OTP with anyone.
```

#### 5. `supabase/functions/send-order-email/index.ts`
Update email body text to use the DLT-compliant messages matching the order status.

### No UI changes needed
All order display pages (OrderSuccess, MyOrders, OrderDetail, admin views) already read `order.order_number` from the database — they'll automatically show the new shorter format.

### Files to Modify
| File | Change |
|------|--------|
| DB migration | Rewrite `generate_order_number()` |
| `src/pages/Checkout.tsx` | New short order ID format (line 125) |
| `src/pages/admin/OrderManagement.tsx` | DLT SMS templates in notifications |
| `supabase/functions/send-login-otp/index.ts` | DLT OTP SMS template |
| `supabase/functions/send-order-email/index.ts` | Updated email copy |

