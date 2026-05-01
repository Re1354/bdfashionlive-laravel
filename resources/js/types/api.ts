export type Permission =
    | 'dashboard' | 'products' | 'categories'
    | 'orders' | 'reviews' | 'users' | 'settings';

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: 'owner' | 'manager';
    permissions: Permission[];
    active: boolean;
    createdAt?: string;
}

export interface Category {
    id: string;
    name: string;
    slug: string;
    order: number;
    createdAt?: string;
    _count?: { products: number };
}

export interface ProductImage {
    id: string;
    url: string;
    order: number;
    productId: string;
}

export interface Product {
    id: string;
    name: string;
    slug: string;
    code?: string | null;
    price: number;
    oldPrice?: number | null;
    onSale: boolean;
    description: string;
    featured: boolean;
    categoryId?: string | null;
    category?: Category | null;
    images?: ProductImage[];
    flashOfferEnabled?: boolean;
    flashOfferEndsAt?: string | null;
    soldCounterEnabled?: boolean;
    soldCounterText?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface Review {
    id: string;
    productId: string;
    name: string;
    contact?: string;
    phone?: string;
    email?: string;
    rating: number;
    comment: string;
    images: string[];
    approved: boolean;
    createdAt?: string;
    product?: Pick<Product, 'name' | 'slug'>;
}

export interface OrderItem {
    id?: string;
    orderId?: string;
    productId?: string | null;
    productName: string;
    productImage?: string | null;
    quantity: number;
    unitPrice: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
    id: string;
    name: string;
    phone: string;
    address: string;
    shipping: 'inside' | 'outside';
    subtotal: number;
    shippingCost: number;
    total: number;
    status: OrderStatus;
    items?: OrderItem[];
    createdAt?: string;
}

export interface CustomerCareLink {
    label: string;
    url: string;
}

export interface SiteSetting {
    id: string;
    logoUrl?: string | null;
    siteName: string;
    heroMessage: string;
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    youtubeUrl?: string | null;
    whatsappUrl?: string | null;
    footerAbout: string;
    address: string;
    phone: string;
    supportEmail: string;
    newsletterText: string;
    customerCareLinks: CustomerCareLink[];
    shippingInside: number;
    shippingOutside: number;
    primaryColor: string;
    primaryColorStrong: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
}

export interface CartItem {
    productId: string;
    name: string;
    slug: string;
    image?: string;
    price: number;
    quantity: number;
}

export interface ProductsResponse {
    items: Product[];
    total: number;
    page: number;
    pageSize: number;
}

export interface Notifications {
    orders: number;
    reviews: number;
}