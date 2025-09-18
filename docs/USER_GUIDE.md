# VSS Order Management System - User Guide

## 🎯 **Getting Started**

### **System Overview**
The VSS Order Management System is a comprehensive platform for managing steel trading operations. It allows sales managers to create orders, manage stock, and track client information through an intuitive multi-step process.

### **Key Features**
- **Multi-Step Order Creation** - Streamlined order creation process
- **Real-time Stock Management** - Live stock availability checking
- **Advanced Cart Management** - Add, edit, and delete order items
- **Client Management** - Search and manage client information
- **GST Calculations** - Automatic GST calculation and display
- **Responsive Design** - Works on desktop, tablet, and mobile

## 🚀 **Order Creation Process**

### **Step 1: Client Selection**

#### **Selecting an Existing Client**
1. **View Client List** - The system displays all available clients in a scrollable list
2. **Search Clients** - Use the search functionality to find specific clients
3. **Click to Select** - Click on any client card to select them
4. **Visual Feedback** - Selected client will be highlighted with a blue checkmark
5. **Auto-fill Details** - Client details will automatically populate the form

#### **Adding a New Client**
1. **Fill Required Fields**:
   - **Client Name** (required)
   - **Firm Name** (required)
   - **Phone** (required)
   - **City** (required)
   - **Delivery Date** (required)
2. **Fill Optional Fields**:
   - **Email**
   - **Address**
3. **Click Next** - The "Next: Select Products" button will be enabled when all required fields are filled

#### **Client Selection Tips**
- Use the search bar to quickly find clients by name, firm, or email
- The client list is scrollable for easy navigation
- Selected clients are clearly marked with visual indicators
- All client information is automatically saved

### **Step 2: Product Selection**

#### **Selecting Product Category**
1. **Choose Category** - Click on any product category card (HR COIL, CR SHEET, etc.)
2. **Visual Feedback** - Selected category will be highlighted in blue
3. **Category Information** - Each category shows a description of the product type

#### **Filling Product Details**
1. **Company** - Select the steel company (JSW, TATA, etc.)
2. **Grade** - Choose the steel grade (PRIME, SECONDARY, etc.)
3. **Color** - Select the color (BLUE, GREEN, etc.)
4. **Coating** - Choose coating type (80, 120, etc.)
5. **Temper** - Select temper (SOFT, HARD, etc.)
6. **Guard Film** - Choose guard film type (HINDUSTAN, etc.)

#### **Stock Availability Checking**
- **Automatic Check** - Stock availability is checked automatically when all details are filled
- **Visual Indicators**:
  - ✅ **Green Checkmark** - Stock is available
  - ❌ **Red X** - Stock is not available
  - ⏳ **Loading Spinner** - Checking stock availability
- **Stock Message** - Clear message about stock availability
- **Next Button** - Only enabled when stock is available and all details are filled

#### **Product Selection Tips**
- All 6 product detail fields are required
- Stock availability is checked in real-time
- The system will show if alternative products are available
- Wait for stock check to complete before proceeding

### **Step 3: Product Configuration**

#### **Order Summary**
At the top of the page, you'll see:
- **Client Information** - Selected client details
- **Product Category** - Selected product category
- **Product Details** - All product specifications

#### **Entering Dimensions**
1. **Thickness** - Enter thickness in millimeters (mm)
2. **Width** - Enter width with unit selection:
   - **Millimeters (mm)** - Direct input
   - **Feet & Inches** - Enter feet and inches separately
3. **Length** - Enter length with unit selection:
   - **Millimeters (mm)** - Direct input
   - **Feet & Inches** - Enter feet and inches separately
4. **Pieces** - Enter number of pieces

#### **Weight Calculation**
- **Automatic Calculation** - Weight is calculated automatically as you enter dimensions
- **Formula** - Uses steel density of 7.85 g/cm³
- **Real-time Updates** - Weight updates immediately when dimensions change
- **Unit Conversion** - All units are converted to millimeters for calculation

#### **Stock Availability Check**
- **Automatic Check** - Stock is checked when all 4 fields are filled
- **Cart Consideration** - Checks availability considering items already in cart
- **Visual Feedback** - Clear indication of stock availability
- **Error Prevention** - Cannot add more than available stock

#### **Entering Rate**
1. **Rate per Kg** - Enter the price per kilogram
2. **Validation** - Rate cannot be negative
3. **Amount Calculation** - Both amounts (with and without GST) are calculated automatically

#### **GST Options**
- **Without GST** - Base amount without 18% GST
- **With GST** - Amount including 18% GST
- **Visual Display** - Both amounts are clearly displayed
- **GST Calculation** - 18% GST is automatically calculated

#### **Adding to Cart**
1. **Add Without GST** - Adds item to cart without GST
2. **Add With GST** - Adds item to cart with GST included
3. **Button States** - Buttons are only enabled when all fields are filled
4. **Cart Update** - Item is immediately added to cart preview

#### **Cart Management**
- **View Cart** - Cart is displayed on the right side
- **Edit Items** - Click the blue edit button to modify items
- **Delete Items** - Click the red trash button to remove items
- **Cart Summary** - Shows total products, weight, and value

#### **Product Configuration Tips**
- Enter dimensions carefully for accurate weight calculation
- Check stock availability before adding to cart
- Use appropriate units for your measurements
- Review cart items before proceeding to next step

### **Step 4: Order Review**

#### **Review Client Information**
- **Client Details** - Verify all client information is correct
- **Contact Information** - Check phone and email details
- **Delivery Information** - Confirm delivery date and address

#### **Review Order Items**
- **Product Details** - Verify all product specifications
- **Dimensions** - Check thickness, width, length, and pieces
- **Amounts** - Verify amounts and GST inclusion
- **Total Calculation** - Review total weight, products, and amount

#### **Order Summary**
- **Total Weight** - Sum of all item weights
- **Total Products** - Number of items in order
- **Total Amount** - Final amount including GST where applicable

#### **Submitting Order**
1. **Review Everything** - Double-check all information
2. **Click Submit Order** - Green button to create the order
3. **Confirmation** - Success message will appear
4. **Order ID** - Unique order ID will be generated

## 🛒 **Cart Management**

### **Adding Items to Cart**
1. **Configure Product** - Fill all required fields
2. **Choose GST Option** - Select with or without GST
3. **Click Add Button** - Item is added to cart immediately
4. **Visual Feedback** - Item appears in cart preview

### **Editing Cart Items**
1. **Click Edit Button** - Blue edit icon next to item
2. **Form Pre-fills** - Item details populate the form
3. **Make Changes** - Modify dimensions, rate, or GST option
4. **Add to Cart** - Item is updated in cart

### **Deleting Cart Items**
1. **Click Delete Button** - Red trash icon next to item
2. **Item Removed** - Item is immediately removed from cart
3. **Cart Updates** - Summary totals are recalculated

### **Cart Summary**
- **Total Products** - Number of items in cart
- **Total Weight** - Sum of all item weights
- **Total Value** - Final amount including GST

## 📊 **Stock Management**

### **Understanding Stock Availability**
- **Green Checkmark** - Stock is available for the requested quantity
- **Red X** - Stock is not available or insufficient
- **Loading Spinner** - System is checking stock availability
- **Stock Message** - Detailed information about availability

### **Cart-Aware Stock Checking**
- **Existing Cart** - System considers items already in cart
- **Prevent Over-ordering** - Cannot add more than available stock
- **Real-time Updates** - Stock status updates when cart changes
- **Accurate Matching** - Only considers identical product specifications

### **Stock Information Display**
- **Product Details** - Company, grade, color, coating, temper, guard film
- **Dimensions** - Thickness, width, length specifications
- **Available Weight** - Total weight available in stock
- **Price Information** - Rate per kilogram

## 💰 **Pricing & GST**

### **Understanding Pricing**
- **Rate per Kg** - Price per kilogram of steel
- **Weight Calculation** - Based on dimensions and steel density
- **Base Amount** - Weight × Rate per Kg
- **GST Amount** - 18% of base amount
- **Total Amount** - Base amount + GST (when applicable)

### **GST Options**
- **Without GST** - Base amount only
- **With GST** - Base amount + 18% GST
- **Visual Display** - Both amounts are shown clearly
- **Cart Display** - Items show which GST option was selected

### **Amount Display**
- **Individual Items** - Each item shows its amount
- **Cart Summary** - Total amount for all items
- **Order Total** - Final amount for the entire order

## 🔍 **Client Management**

### **Searching Clients**
1. **Use Search Bar** - Type client name, firm, or email
2. **Case Insensitive** - Search works regardless of case
3. **Real-time Results** - Results update as you type
4. **Click to Select** - Click on any result to select

### **Adding New Clients**
1. **Fill Required Fields** - Name, firm, phone, city, delivery date
2. **Fill Optional Fields** - Email and address
3. **Client is Saved** - Automatically saved to database
4. **Available for Future** - Can be selected in future orders

### **Client Information**
- **Personal Details** - Name and contact information
- **Business Details** - Firm name and address
- **Delivery Information** - City and delivery date
- **Order History** - Past orders (future feature)

## 📱 **Mobile & Responsive Design**

### **Mobile Features**
- **Touch Friendly** - Large touch targets for easy interaction
- **Responsive Layout** - Adapts to different screen sizes
- **Scrollable Lists** - Easy scrolling for long lists
- **Optimized Forms** - Mobile-optimized form inputs

### **Desktop Features**
- **Multi-column Layout** - Efficient use of screen space
- **Hover Effects** - Interactive hover states
- **Keyboard Navigation** - Full keyboard support
- **Large Displays** - Optimized for large screens

## ⚠️ **Common Issues & Solutions**

### **Stock Not Available**
- **Check Product Details** - Ensure all 6 fields are filled correctly
- **Try Alternative Products** - System may suggest alternatives
- **Check Cart Quantities** - Reduce quantities if already in cart
- **Contact Admin** - For stock updates or special requests

### **Form Validation Errors**
- **Required Fields** - Fill all required fields marked with *
- **Valid Formats** - Use correct formats for phone, email, dates
- **Positive Values** - Enter positive values for dimensions and rates
- **Check Delivery Date** - Ensure delivery date is in the future

### **Cart Issues**
- **Items Not Adding** - Check all fields are filled and stock is available
- **Wrong Amounts** - Verify GST selection and rate entry
- **Can't Edit Items** - Click the blue edit button to modify items
- **Can't Delete Items** - Click the red trash button to remove items

### **Performance Issues**
- **Slow Loading** - Check internet connection
- **Stock Check Delays** - Wait for stock check to complete
- **Form Lag** - Ensure all required fields are filled
- **Refresh Page** - If issues persist, refresh the page

## 🎯 **Best Practices**

### **Order Creation**
1. **Plan Ahead** - Know your requirements before starting
2. **Check Stock** - Verify stock availability before configuring
3. **Review Carefully** - Double-check all information before submitting
4. **Save Progress** - System auto-saves as you work

### **Cart Management**
1. **Add Items Gradually** - Add items one at a time
2. **Review Cart** - Check cart before proceeding to next step
3. **Edit When Needed** - Use edit function to modify items
4. **Clear Cart** - Remove unwanted items promptly

### **Client Management**
1. **Use Search** - Search for existing clients before adding new ones
2. **Complete Information** - Fill all available fields for better records
3. **Verify Details** - Double-check client information before proceeding
4. **Update Information** - Keep client information current

### **Stock Management**
1. **Check Availability** - Always verify stock before adding to cart
2. **Consider Quantities** - Be aware of cart quantities when checking stock
3. **Plan Orders** - Consider stock availability when planning large orders
4. **Contact Support** - Reach out for stock updates or special requests

## 📞 **Support & Help**

### **Getting Help**
- **User Guide** - This comprehensive guide covers all features
- **Technical Documentation** - Detailed technical information
- **Acceptance Criteria** - Complete feature specifications
- **Changelog** - Recent updates and improvements

### **Common Questions**
- **How do I create an order?** - Follow the 4-step process outlined above
- **How do I check stock?** - Stock is checked automatically when you fill product details
- **How do I manage my cart?** - Use edit and delete buttons in the cart preview
- **How do I add a new client?** - Fill the client form in Step 1

### **System Requirements**
- **Modern Browser** - Chrome, Firefox, Safari, Edge (latest versions)
- **Internet Connection** - Required for real-time features
- **JavaScript Enabled** - Required for all functionality
- **Responsive Device** - Desktop, tablet, or mobile device

---

## 🎉 **Conclusion**

The VSS Order Management System provides a comprehensive solution for steel trading operations. With its intuitive multi-step process, real-time stock management, and advanced cart functionality, it streamlines the order creation process while ensuring accuracy and efficiency.

### **Key Benefits:**
- 🚀 **Efficient Process** - Streamlined order creation
- 🎯 **Accurate Orders** - Real-time validation and checking
- 💰 **Proper Pricing** - Automatic GST calculations
- 📱 **Mobile Ready** - Works on all devices
- 🔒 **Reliable** - Comprehensive error handling

### **Next Steps:**
1. **Explore Features** - Try all the features described in this guide
2. **Create Test Orders** - Practice with sample orders
3. **Manage Clients** - Add and manage client information
4. **Monitor Stock** - Keep track of stock availability
5. **Optimize Workflow** - Develop efficient ordering processes

For technical support or feature requests, please refer to the technical documentation or contact the development team.

---

*This user guide provides comprehensive instructions for using the VSS Order Management System. For technical details, see the Technical Implementation document. For feature specifications, see the Updated Acceptance Criteria document.*
