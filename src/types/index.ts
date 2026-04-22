export type UserRole = 'farmer' | 'restaurant' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone: string;
  location: string;
  businessName: string;
  avatar?: string;
  createdAt: string;
}

export type FreshnessStatus = 'just-harvested' | 'fresh' | 'good' | 'aging';

export interface ProduceListing {
  id: string;
  farmerId: string;
  farmerName: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  currency: string;
  harvestTime: string;
  freshnessStatus: FreshnessStatus;
  available: boolean;
  image?: string;
  location: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'in-transit' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  farmerId: string;
  farmerName: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  deliveryAddress: string;
}

export interface OrderItem {
  produceId: string;
  produceName: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
}

export type DeliveryStatus = 'pending' | 'confirmed' | 'in-transit' | 'delivered';

export interface Delivery {
  id: string;
  orderId: string;
  droneId: string;
  status: DeliveryStatus;
  pickupLocation: string;
  deliveryLocation: string;
  eta: string;
  startedAt?: string;
  completedAt?: string;
  distance: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: 'order' | 'delivery' | 'system';
}
