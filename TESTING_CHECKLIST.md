# Restara Mattress E-Commerce Testing Checklist

## Phase 9: Comprehensive Testing Guide

### 9.1 User Functionality Testing

#### ✅ Authentication & User Management
- [ ] **Email Registration**
  - Register new user with email
  - Verify email confirmation flow
  - Check profile creation in database
  - Verify default user role assignment
  
- [ ] **Email Login**
  - Login with registered email
  - Test "Remember Me" functionality
  - Test "Forgot Password" flow
  - Verify session persistence

- [ ] **Phone Number Login** (Optional - requires SMS gateway)
  - Register/login with phone number
  - Verify OTP delivery
  - Test OTP verification
  - Check phone number storage in metadata

#### ✅ Product Browsing & Discovery
- [ ] **Homepage**
  - Hero slider displays correctly
  - Featured products load
  - Category grid shows all main categories
  - Testimonials section displays
  - "Shop by Size" section functional
  
- [ ] **Category Navigation**
  - Browse products by category
  - Nested categories work (Mattresses > Orthopedic > Firm Support)
  - Filters work correctly (Size, Thickness, Firmness, Material)
  - Sort by price (low to high, high to low)
  - Breadcrumb navigation accurate

- [ ] **Product Details Page**
  - All product images display
  - Size selector works
  - Thickness selector works (if applicable)
  - Price updates based on selection
  - Features and benefits visible
  - Warranty information clear
  - Rating and review count shown
  - Related products display

#### ✅ Custom Size Calculator
- [ ] **Memory Foam King Mattress (Custom Size)**
  - Open custom size calculator
  - Enter width (30-80 inches)
  - Enter length (60-96 inches)
  - Enter thickness (4-10 inches)
  - Verify price calculation: 
    - Base: width × length × ₹10/sq inch
    - Thickness: ₹500 + (thickness × ₹100)
  - Add to cart with custom dimensions

#### ✅ Shopping Cart
- [ ] **Add to Cart**
  - Add product with standard size
  - Add product with custom size
  - Add multiple quantities
  - Add different products
  - Verify cart icon updates count
  
- [ ] **Cart Management**
  - Update quantity (+ / -)
  - Remove items
  - View total price
  - Cart persists on page refresh
  - Cart syncs across tabs

#### ✅ Wishlist
- [ ] Add products to wishlist
- [ ] Remove from wishlist
- [ ] View all wishlist items
- [ ] Move wishlist item to cart

#### ✅ Checkout Process
- [ ] **Address Selection**
  - View saved addresses
  - Select existing address
  - Add new shipping address
  - Set address as default
  - Use same for billing
  - Add different billing address
  
- [ ] **Payment Method**
  - Select Cash on Delivery
  - (Future: Other payment methods)
  
- [ ] **Order Review**
  - Verify cart items in summary
  - Check subtotal calculation
  - Verify free shipping
  - Check total amount
  
- [ ] **Place Order**
  - Order created successfully
  - Order number generated (REST-XXXXX)
  - Redirected to order success page
  - Cart cleared after order
  - Order items saved correctly

#### ✅ Order Management (User Side)
- [ ] **My Orders**
  - View all orders
  - See order status
  - View order details
  - Track order number
  - Download invoice (if available)

#### ✅ Profile & Settings
- [ ] **Profile Management**
  - View profile information
  - Update full name
  - Update phone number
  - Update email
  - Upload avatar (if implemented)
  
- [ ] **Address Management**
  - Add new address
  - Edit existing address
  - Delete address
  - Set default address
  - View all saved addresses

- [ ] **Notification Preferences**
  - Toggle email notifications (order, promotional, enquiry)
  - Toggle SMS notifications
  - Save preferences
  - Preferences persist

### 9.2 Admin Functionality Testing

#### ✅ Admin Access & Security
- [ ] Login as admin (pramod0605@gmail.com)
- [ ] Verify admin dashboard access
- [ ] Test role-based permissions
- [ ] Non-admin users blocked from /admin routes

#### ✅ Category Management
- [ ] **Create Categories**
  - Add parent category (e.g., Mattresses)
  - Add child category (e.g., Orthopedic)
  - Add nested child (e.g., Firm Support)
  - Upload category image
  - Set SEO meta title and description
  
- [ ] **Edit Categories**
  - Update category name
  - Change parent category
  - Update display order
  - Toggle active/inactive
  
- [ ] **Delete Categories**
  - Delete category without products
  - Prevent deletion with products (if applicable)

#### ✅ Attributes Management
- [ ] **Master Attributes**
  - View Size, Thickness, Firmness, Material
  - Add new attribute type
  - Edit attribute name
  - Toggle active/inactive
  
- [ ] **Attribute Values**
  - Add values to each attribute
  - Edit existing values
  - Set display order
  - Delete unused values

#### ✅ Product Management
- [ ] **Create Product**
  - Use Product Wizard
  - Enter basic info (name, description, warranty)
  - Select category
  - Upload images
  - Set base price
  - Add multiple sizes with pricing
  - Add product attributes
  - Enable/disable custom sizing
  - Set custom pricing formula
  - Publish product
  
- [ ] **Edit Product**
  - Update product details
  - Change images
  - Modify pricing
  - Add/remove sizes
  - Update stock status
  
- [ ] **Delete Product**
  - Delete unused product
  - Verify removal from frontend

#### ✅ Product Sizing & Pricing
- [ ] **Standard Sizes**
  - Add Single (4", 6", 8")
  - Add Double (4", 6", 8")
  - Add Queen (4", 6", 8", 10")
  - Add King (4", 6", 8", 10")
  - Set individual pricing per combination
  - Set original price (for discount display)
  
- [ ] **Custom Size Pricing**
  - Enable custom sizing for product
  - Set price per square inch (e.g., ₹10)
  - Set min/max width (30-80 inches)
  - Set min/max length (60-96 inches)
  - Set min/max thickness (4-10 inches)
  - Set thickness base price (₹500)
  - Set thickness multiplier (₹100/inch)

#### ✅ Order Management (Admin)
- [ ] **View Orders**
  - See all orders in list
  - Filter by status (pending, confirmed, dispatched, delivered, cancelled)
  - Search by order number
  - Search by customer name/email
  
- [ ] **Update Order Status**
  - Change status to "Confirmed"
  - Add tracking number
  - Change to "Dispatched"
  - Add courier partner
  - Set expected delivery date
  - Change to "Delivered"
  - Set actual delivery date
  - Cancel order (with reason)
  
- [ ] **Order Details**
  - View customer information
  - See shipping address
  - View order items with pricing
  - See payment method
  - View order timeline
  - Add internal notes

#### ✅ Enquiry Management
- [ ] **View Enquiries**
  - List all enquiries
  - Filter by status (new, in-progress, resolved)
  - Filter by priority
  - Assign to support agent
  
- [ ] **Respond to Enquiries**
  - Add response message
  - Mark as resolved
  - Add internal notes
  - Link to related product

#### ✅ Banner Management
- [ ] **Create Banner**
  - Upload banner image
  - Set title and description
  - Set position (hero, sidebar, footer)
  - Set link URL
  - Set target audience (all, new, returning)
  - Set start and end dates
  - Set display order
  
- [ ] **Edit Banner**
  - Update image
  - Change dates
  - Toggle active/inactive
  
- [ ] **Delete Banner**
  - Remove banner
  - Verify frontend update

#### ✅ Testimonials Management
- [ ] **Add Testimonial**
  - Enter customer name
  - Add location
  - Set rating (1-5 stars)
  - Write review text
  - Link to product (optional)
  - Mark as featured
  
- [ ] **Edit Testimonial**
  - Update review text
  - Change rating
  - Toggle featured status
  
- [ ] **Delete Testimonial**
  - Remove testimonial
  - Verify homepage update

#### ✅ User Management
- [ ] View all registered users
- [ ] Search users by email/name
- [ ] View user details
- [ ] Assign/remove roles (admin, support_agent, order_manager, etc.)
- [ ] Deactivate user (if implemented)

#### ✅ Notification Management
- [ ] **Send Notifications**
  - Create order notification
  - Create promotional notification
  - Send to specific user
  - Send to all users
  - Schedule notification
  
- [ ] **Notification Delivery**
  - Email sent (if RESEND_API_KEY configured)
  - SMS sent (if Twilio configured)
  - In-app notification created
  - Real-time notification appears in bell icon

#### ✅ Settings
- [ ] **API Keys Configuration**
  - View instructions for Resend setup
  - View instructions for Twilio setup
  - Link to Supabase Edge Function secrets
  - Test email notification
  - Test SMS notification

### 9.3 Notification Testing

#### ✅ Email Notifications (Requires RESEND_API_KEY)
- [ ] **Order Confirmation**
  - Email sent on order placement
  - Correct order details included
  - Customer name and order number correct
  - Order items listed
  
- [ ] **Order Status Updates**
  - Email on order confirmed
  - Email on order dispatched (with tracking)
  - Email on order delivered
  - Email on order cancelled
  
- [ ] **Enquiry Response**
  - Email when support agent responds
  - Includes response text
  - Link to view full enquiry

- [ ] **Promotional Emails**
  - Admin can send promotional campaigns
  - Users can opt-out in preferences
  - Respects user notification settings

#### ✅ SMS Notifications (Requires Twilio)
- [ ] Order dispatched SMS
- [ ] Order delivered SMS
- [ ] Critical notifications only
- [ ] Character limit respected
- [ ] User can opt-out

#### ✅ In-App Notifications
- [ ] **Notification Bell**
  - Unread count displays
  - Badge shows on new notification
  - Click opens notification dropdown
  
- [ ] **Notification List**
  - Recent 10 notifications shown
  - Unread marked visually
  - Click marks as read
  - Click navigates to relevant page
  
- [ ] **Real-Time Updates**
  - New notification appears without refresh
  - Bell badge updates in real-time
  - Supabase Realtime working

### 9.4 SEO & Performance Testing

#### ✅ SEO Implementation
- [ ] **Meta Tags**
  - Homepage has title and description
  - Product pages have unique titles
  - Category pages have meta descriptions
  - OpenGraph tags present
  - Twitter Card tags present
  
- [ ] **Structured Data**
  - Product schema with price
  - Organization schema
  - Breadcrumb schema
  - Review/Rating schema
  - Validate with Google Rich Results Test
  
- [ ] **Sitemap**
  - /sitemap.xml accessible
  - All products included
  - All categories included
  - Static pages included
  - Last modified dates correct
  
- [ ] **Canonical URLs**
  - Each page has canonical tag
  - No duplicate content issues

#### ✅ Performance Testing
- [ ] **Page Load Speed**
  - Homepage loads under 3 seconds
  - Product pages load under 2 seconds
  - Images lazy load
  - Lighthouse score above 90
  
- [ ] **Database Optimization**
  - Indexes created and working
  - Query performance acceptable
  - No slow queries (check Supabase logs)
  
- [ ] **Image Optimization**
  - Lazy loading implemented
  - Images responsive
  - Proper alt text on all images

### 9.5 Mobile Responsiveness Testing

#### ✅ Mobile Navigation
- [ ] Hamburger menu works
- [ ] Mobile menu animates smoothly
- [ ] All links accessible
- [ ] Cart icon visible
- [ ] Search functional (if implemented)

#### ✅ Mobile Pages
- [ ] **Homepage**
  - Hero slider adapts
  - Categories stack properly
  - Touch controls work
  
- [ ] **Product Listing**
  - Grid adjusts to mobile
  - Filters collapsible
  - Sort dropdown accessible
  - Infinite scroll or pagination works
  
- [ ] **Product Detail**
  - Image gallery swipeable
  - Size/thickness selectors touch-friendly
  - Add to cart button prominent
  - Reviews readable
  
- [ ] **Cart & Checkout**
  - Cart items display properly
  - Quantity controls large enough
  - Form inputs accessible
  - Address entry smooth
  - Payment method selection easy
  
- [ ] **User Dashboard**
  - Orders list readable
  - Profile form accessible
  - Address management works
  - Notification preferences toggleable

#### ✅ Tablet Testing
- [ ] Test on iPad (portrait and landscape)
- [ ] Test on Android tablets
- [ ] Verify 2-column layouts work
- [ ] Check touch targets (min 44x44px)

### 9.6 Browser Compatibility Testing

- [ ] **Chrome** (Latest)
- [ ] **Firefox** (Latest)
- [ ] **Safari** (Latest)
- [ ] **Edge** (Latest)
- [ ] **Mobile Safari** (iOS)
- [ ] **Chrome Mobile** (Android)

### 9.7 Security Testing

#### ✅ Authentication & Authorization
- [ ] Cannot access admin without login
- [ ] Non-admin blocked from admin routes
- [ ] User cannot see other users' orders
- [ ] RLS policies enforced on all tables
- [ ] Session timeout working
- [ ] SQL injection prevented

#### ✅ Data Protection
- [ ] Sensitive data not exposed in API
- [ ] Passwords hashed (Supabase Auth)
- [ ] User roles properly restricted
- [ ] No unauthorized data modification

### 9.8 Edge Cases & Error Handling

- [ ] **Empty States**
  - Empty cart message
  - No orders message
  - No wishlist items
  - No saved addresses
  
- [ ] **Form Validation**
  - Required fields enforced
  - Email format validated
  - Phone number format checked
  - Password strength requirements
  
- [ ] **Error Messages**
  - User-friendly error messages
  - Network errors handled gracefully
  - Out of stock products
  - Invalid product combinations
  
- [ ] **Loading States**
  - Loading indicators on all async actions
  - Skeleton loaders for lists
  - Button disabled during submission
  - No multiple form submissions

### 9.9 Analytics & Monitoring (Post-Launch)

- [ ] Google Analytics 4 setup
- [ ] Conversion tracking configured
- [ ] Error logging (Sentry or similar)
- [ ] Supabase logs monitored
- [ ] Edge function logs checked

---

## Test Environment Setup

### Prerequisites
1. Supabase project active
2. Admin user: pramod0605@gmail.com
3. Sample data seeded
4. Edge functions deployed

### Optional Configuration (For Full Testing)
- RESEND_API_KEY (for email testing)
- TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN (for SMS testing)

### Testing URLs
- **Frontend**: https://[your-lovable-preview].lovable.app
- **Admin**: https://[your-lovable-preview].lovable.app/admin
- **Supabase Dashboard**: https://supabase.com/dashboard/project/cdxuygyjgnktpzlxkknf

---

## Issue Reporting Template

```
**Issue Title**: [Brief description]

**Severity**: Critical / High / Medium / Low

**Steps to Reproduce**:
1. 
2. 
3. 

**Expected Behavior**: 

**Actual Behavior**: 

**Screenshots**: [If applicable]

**Browser/Device**: 

**User Role**: Admin / Customer / Guest

**Additional Notes**: 
```

---

## Sign-Off Checklist

- [ ] All critical functionality tested
- [ ] No blocking bugs
- [ ] Mobile responsive
- [ ] Performance acceptable
- [ ] SEO implemented
- [ ] Security verified
- [ ] Admin functions working
- [ ] Customer flows complete
- [ ] Notifications functional
- [ ] Ready for production deployment

**Tested By**: _______________  
**Date**: _______________  
**Sign-Off**: _______________
