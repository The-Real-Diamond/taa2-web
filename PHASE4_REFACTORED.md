# Phase 4: Marketplace & Orders - Refactored Implementation

## Changes Made Based on Requirements

### Requirements Summary
1. **Remove**: Suppliers and Purchase Requisitions
2. **Add**: Service Providers (instead of suppliers)
3. **Update**: Products to use uploaded images (not URLs)
4. **Update**: Orders to support both products and service providers
5. **Update**: Rename "Pending Approvals" to "Clinics Pending Approvals"

---

## Backend Changes

### Entities Removed
- ❌ `suppliers` table and entity
- ❌ `purchase_requisitions` table and entity
- ❌ `requisition_items` table and entity
- ❌ `carts` table and entity (not needed for admin ordering)
- ❌ `cart_items` table and entity

### Entities Added/Updated

#### New: Service Providers
**Entity**: `service_providers`
```typescript
- id: number
- name: string
- description: string
- email: string
- phone: string
- address: string
- serviceType: string (e.g., Equipment, Maintenance, Consulting)
- isActive: boolean
- createdAt: Date
- updatedAt: Date
```

#### Updated: Products
**Entity**: `products`
- ✅ Removed `supplierId` field
- ✅ Changed `imageUrl` to `imagePath` (for uploaded files)
- ✅ Removed supplier relation

#### Updated: Orders
**Entity**: `orders`
- ✅ Added `clinicId` - Direct link to clinic placing order
- ✅ Added `orderType` enum - 'product' or 'service_provider'
- ✅ Added `productId` - For product orders (nullable)
- ✅ Added `serviceProviderId` - For service provider orders (nullable)
- ✅ Added `quantity` - Order quantity
- ✅ Added `totalPrice` - Total order price
- ✅ Added `notes` - Additional order notes
- ✅ Removed `requisitionId` - No longer using requisitions

### API Endpoints

#### Marketplace Controller (`/api/v1/admin/marketplace`)

**Categories** (unchanged):
- `GET /categories` - List all categories
- `POST /categories` - Create category
- `GET /categories/:id` - Get category details
- `PATCH /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category

**Products** (updated):
- `GET /products` - List products (removed supplier filter)
- `POST /products` - Create product with image upload
- `GET /products/:id` - Get product details
- `PATCH /products/:id` - Update product with image upload
- `DELETE /products/:id` - Delete product

**Service Providers** (new):
- `GET /service-providers` - List all service providers
- `POST /service-providers` - Create service provider
- `GET /service-providers/:id` - Get service provider details
- `PATCH /service-providers/:id` - Update service provider
- `DELETE /service-providers/:id` - Delete service provider

#### Orders Controller (`/api/v1/admin/orders`)
- `POST /` - Create new order (product or service provider)
- `GET /` - List orders (filter by status, clinic, orderType)
- `GET /:id` - Get order details
- `PATCH /:id/status` - Update order status, tracking, delivery date

### File Upload Configuration
- **Multer** configured in MarketplaceModule
- Upload directory: `./uploads/products`
- Random filename generation for security
- Supports common image formats

---

## Frontend Changes

### Pages Removed
- ❌ `/dashboard/marketplace/suppliers` - Removed
- ❌ `/dashboard/requisitions` - Removed

### Pages Added/Updated

#### New: Service Providers Page
**Route**: `/dashboard/marketplace/service-providers`
- List all service providers with search
- Add/Edit service provider dialog
- Fields: name, description, email, phone, address, serviceType, isActive
- Delete functionality
- Badge display for service type and status

#### Updated: Products Page
**Route**: `/dashboard/marketplace/products`
- ✅ Removed supplier dropdown
- ✅ Added file input for image upload
- ✅ FormData submission for multipart/form-data
- ✅ Display current image path when editing
- Simplified form layout

#### Updated: Orders Page
**Route**: `/dashboard/orders`
- Now supports both product and service provider orders
- Displays order type (product/service_provider)
- Shows related product or service provider details
- Filter by order type, clinic, and status

### Navigation Updates
**Sidebar** (`/dashboard/layout.tsx`):
- ✅ Renamed "Pending Approvals" → "Clinics Pending Approvals"
- ✅ Moved to top of navigation (after Dashboard)
- ✅ Removed "Suppliers" link
- ✅ Removed "Requisitions" link  
- ✅ Added "Service Providers" link
- ✅ Updated icons appropriately

### API Client Updates
**File**: `apps/admin/src/lib/api.ts`
- ✅ Removed `suppliersApi`
- ✅ Removed `requisitionsApi`
- ✅ Added `serviceProvidersApi` with CRUD methods
- ✅ Updated `productsApi` to use FormData for image uploads
- ✅ Updated `ordersApi` with create method

---

## Database Schema

### Tables Structure

#### `service_providers`
```sql
CREATE TABLE service_providers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  email VARCHAR(255),
  phone VARCHAR(50),
  address VARCHAR(255),
  service_type VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### `products` (updated)
```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT DEFAULT 0,
  image_path VARCHAR(500),  -- Changed from image_url
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

#### `orders` (updated)
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  clinic_id INT NOT NULL,
  order_type ENUM('product', 'service_provider') NOT NULL,
  product_id INT,
  service_provider_id INT,
  quantity INT DEFAULT 1,
  total_price DECIMAL(12,2) NOT NULL,
  status ENUM('pending', 'accepted', 'processing', 'shipped', 'delivered', 'rejected', 'completed') DEFAULT 'pending',
  delivery_date DATE,
  tracking_info TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (clinic_id) REFERENCES clinics(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (service_provider_id) REFERENCES service_providers(id)
);
```

---

## Order Flow

### Admin Creates Order
1. Admin selects clinic
2. Admin chooses order type: Product or Service Provider
3. If Product: Select product, enter quantity
4. If Service Provider: Select service provider
5. Enter total price and optional notes
6. Submit order

### Order Lifecycle
1. **Pending** - Order created, awaiting acceptance
2. **Accepted** - Order accepted by supplier/provider
3. **Processing** - Order being prepared
4. **Shipped** - Order shipped (products only)
5. **Delivered** - Order delivered to clinic
6. **Completed** - Order completed and closed

---

## Key Features

### Admin Capabilities

**Marketplace Management**:
- ✅ Create and manage product categories
- ✅ Add products with image uploads
- ✅ Manage product inventory (stock quantities)
- ✅ Add and manage service providers
- ✅ Activate/deactivate products and providers

**Order Management**:
- ✅ Create orders for clinics (products or services)
- ✅ Track order status through lifecycle
- ✅ Add tracking information
- ✅ Set delivery dates
- ✅ Filter orders by clinic, type, and status
- ✅ View complete order history

**Clinic Management**:
- ✅ Dedicated "Clinics Pending Approvals" section
- ✅ Separate from general clinics list
- ✅ Clear navigation structure

---

## Implementation Status

### ✅ Completed
- Backend entities refactored
- Service providers entity and API
- Products updated for image upload
- Orders updated for dual-type support
- Frontend pages created/updated
- Navigation reorganized
- API client updated
- Old files removed

### ⚠️ Pending
- Backend build verification (cleaning cache)
- Database migration (TypeORM will auto-sync in development)
- Upload directory creation (`./uploads/products`)
- Testing end-to-end flow

---

## Usage Instructions

### Adding a Product
1. Navigate to Products page
2. Click "Add Product"
3. Fill in name, description, category, price, stock
4. Upload product image
5. Submit

### Adding a Service Provider
1. Navigate to Service Providers page
2. Click "Add Service Provider"
3. Fill in name, description, contact details
4. Specify service type
5. Submit

### Creating an Order
1. Navigate to Orders page
2. Click "Create Order" (to be added)
3. Select clinic
4. Choose order type (Product/Service Provider)
5. Select item and enter details
6. Submit order

### Managing Orders
1. View all orders on Orders page
2. Filter by status, clinic, or type
3. Click order to view details
4. Update status, add tracking info
5. Set delivery dates

---

## Notes
- Image uploads stored in `./uploads/products` directory
- Products and service providers can be activated/deactivated
- Orders support both product and service provider types
- No cart system - admin creates orders directly
- No requisition approval workflow - direct ordering
