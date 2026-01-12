# Product Maintenance - SAP Fiori Application

A complete CRUD (Create, Read, Update, Delete) application for managing products built with SAP UI5/Fiori.

## Features

### ✅ Complete CRUD Operations
- **Create**: Add new products with detailed information
- **Read**: View product list and individual product details
- **Update**: Edit existing product information
- **Delete**: Remove products with confirmation dialog

### 🎨 User Interface
- Responsive design that works on desktop, tablet, and phone
- Master-detail pattern with routing
- Search and filter functionality
- Status indicators with color coding
- Quantity warnings (low stock alerts)

### 📊 Product Management
- Product ID, Name, Category
- Price with currency support (USD, EUR, GBP)
- Quantity tracking with status
- Supplier information
- Product description
- Last modified timestamp
- Product status (Available, Out of Stock, Discontinued)

## Project Structure

```
fiori-product-crud/
└── webapp/
    ├── controller/
    │   ├── ProductList.controller.js    # Main list controller with CRUD operations
    │   └── ProductDetail.controller.js  # Detail view controller
    ├── view/
    │   ├── ProductList.view.xml         # Main list view with table
    │   ├── ProductDetail.view.xml       # Detail view with product info
    │   └── ProductDialog.fragment.xml   # Dialog for create/edit
    ├── model/
    │   └── products.json                # Mock product data
    ├── i18n/
    │   └── i18n.properties             # Internationalization texts
    ├── css/
    │   └── style.css                    # Custom styles
    ├── Component.js                     # Application component
    ├── manifest.json                    # Application descriptor
    └── index.html                       # Entry point
```

## How to Run

1. **Simple HTTP Server** (Recommended for testing):
   ```bash
   # Using Python 3
   cd fiori-product-crud/webapp
   python -m http.server 8080
   ```

   Then open: http://localhost:8080

2. **Using UI5 Tooling**:
   ```bash
   npm install -g @ui5/cli
   cd fiori-product-crud
   ui5 serve
   ```

3. **Using any web server** - Just point to the `webapp` directory

## Usage Guide

### Viewing Products
- The main page displays all products in a table
- Click on any product row to view detailed information
- Use the search bar to filter products by ID, name, category, or supplier

### Creating a Product
1. Click the "Add Product" button in the header
2. Fill in all required fields:
   - Product ID (must be unique)
   - Product Name
   - Category (select from dropdown)
   - Supplier
   - Price
   - Currency
   - Quantity
   - Status
   - Description (optional)
3. Click "Save" to create the product

### Editing a Product
1. Click the edit icon (✏️) on any product in the list, OR
2. Navigate to product details and click "Edit" button
3. Modify the fields as needed
4. Click "Save" to update

### Deleting a Product
1. Click the delete icon (🗑️) on any product in the list, OR
2. Navigate to product details and click "Delete" button
3. Confirm the deletion in the dialog

## Technical Details

### Technologies Used
- **SAP UI5 / OpenUI5**: Version 1.93+
- **SAPUI5 Controls**: sap.m, sap.ui.layout
- **Data Binding**: JSON Model
- **Routing**: SAP UI5 Router with master-detail pattern
- **Theming**: SAP Horizon theme

### Key Features Implementation

#### Data Model
- JSON-based model with local storage
- Mock data with 8 sample products
- Real-time updates without backend

#### Validation
- Required field validation
- Duplicate product ID check
- Numeric validation for price and quantity

#### Responsive Design
- Table columns adapt based on screen size
- Popin behavior for smaller screens
- Touch-friendly controls

#### User Feedback
- Success/error message toasts
- Confirmation dialogs for destructive actions
- Visual status indicators

## Customization

### Adding More Categories
Edit [ProductDialog.fragment.xml](webapp/view/ProductDialog.fragment.xml) and add items to the category Select control.

### Adding More Currencies
Edit [ProductDialog.fragment.xml](webapp/view/ProductDialog.fragment.xml) and add items to the currency Select control.

### Changing Theme
Modify the `data-sap-ui-theme` attribute in [index.html](webapp/index.html):
```html
data-sap-ui-theme="sap_horizon"  <!-- Default -->
<!-- Options: sap_fiori_3, sap_fiori_3_dark, sap_belize, etc. -->
```

### Connecting to Backend
Replace the JSON model in [manifest.json](webapp/manifest.json) with an OData service:
```json
"dataSources": {
  "productService": {
    "type": "OData",
    "uri": "/sap/opu/odata/sap/YOUR_SERVICE/",
    "settings": {
      "odataVersion": "2.0"
    }
  }
}
```

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License
This is a sample application for educational purposes.

## Author
Created as a complete CRUD demonstration for SAP Fiori/UI5 development.
