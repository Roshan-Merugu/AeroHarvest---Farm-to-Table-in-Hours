import { User, ProduceListing, Order, Delivery, Notification } from '@/types';

export const mockUsers: User[] = [
  {
    id: 'f1',
    fullName: 'Somchai Patel',
    email: 'somchai@farm.co',
    role: 'farmer',
    phone: '+66 89 123 4567',
    location: 'Chiang Mai, Thailand',
    businessName: 'Green Valley Farm',
    createdAt: '2024-01-15',
  },
  {
    id: 'f2',
    fullName: 'Nguyen Thi Lan',
    email: 'lan@freshgreens.vn',
    role: 'farmer',
    phone: '+84 91 234 5678',
    location: 'Da Lat, Vietnam',
    businessName: 'Fresh Greens Co.',
    createdAt: '2024-02-10',
  },
  {
    id: 'r1',
    fullName: 'Marcus Chen',
    email: 'marcus@urbanplate.sg',
    role: 'restaurant',
    phone: '+65 9123 4567',
    location: 'Singapore',
    businessName: 'Urban Plate',
    createdAt: '2024-01-20',
  },
  {
    id: 'r2',
    fullName: 'Anya Santos',
    email: 'anya@cloudkitchen.ph',
    role: 'restaurant',
    phone: '+63 917 123 4567',
    location: 'Manila, Philippines',
    businessName: 'Cloud Kitchen Manila',
    createdAt: '2024-03-05',
  },
  {
    id: 'a1',
    fullName: 'Admin User',
    email: 'admin@aeroharvest.io',
    role: 'admin',
    phone: '+65 9000 0000',
    location: 'Singapore',
    businessName: 'AeroHarvest',
    createdAt: '2024-01-01',
  },
];

export const mockProduce: ProduceListing[] = [
  {
    id: 'p1', farmerId: 'f1', farmerName: 'Somchai Patel',
    name: 'Thai Basil', category: 'Herbs', quantity: 50, unit: 'kg',
    pricePerUnit: 3.5, currency: 'USD', harvestTime: '2024-03-20T06:00:00',
    freshnessStatus: 'just-harvested', available: true, location: 'Chiang Mai',
  },
  {
    id: 'p2', farmerId: 'f1', farmerName: 'Somchai Patel',
    name: 'Morning Glory', category: 'Vegetables', quantity: 80, unit: 'kg',
    pricePerUnit: 2.0, currency: 'USD', harvestTime: '2024-03-20T05:30:00',
    freshnessStatus: 'just-harvested', available: true, location: 'Chiang Mai',
  },
  {
    id: 'p3', farmerId: 'f2', farmerName: 'Nguyen Thi Lan',
    name: 'Dragon Fruit', category: 'Fruits', quantity: 120, unit: 'kg',
    pricePerUnit: 4.0, currency: 'USD', harvestTime: '2024-03-19T14:00:00',
    freshnessStatus: 'fresh', available: true, location: 'Da Lat',
  },
  {
    id: 'p4', farmerId: 'f2', farmerName: 'Nguyen Thi Lan',
    name: 'Lettuce Mix', category: 'Vegetables', quantity: 40, unit: 'kg',
    pricePerUnit: 5.0, currency: 'USD', harvestTime: '2024-03-20T07:00:00',
    freshnessStatus: 'just-harvested', available: true, location: 'Da Lat',
  },
  {
    id: 'p5', farmerId: 'f1', farmerName: 'Somchai Patel',
    name: 'Lemongrass', category: 'Herbs', quantity: 30, unit: 'kg',
    pricePerUnit: 2.5, currency: 'USD', harvestTime: '2024-03-19T10:00:00',
    freshnessStatus: 'fresh', available: true, location: 'Chiang Mai',
  },
  {
    id: 'p6', farmerId: 'f2', farmerName: 'Nguyen Thi Lan',
    name: 'Cherry Tomatoes', category: 'Vegetables', quantity: 60, unit: 'kg',
    pricePerUnit: 6.0, currency: 'USD', harvestTime: '2024-03-18T08:00:00',
    freshnessStatus: 'good', available: true, location: 'Da Lat',
  },
];

export const mockOrders: Order[] = [
  {
    id: 'o1', restaurantId: 'r1', restaurantName: 'Urban Plate',
    farmerId: 'f1', farmerName: 'Somchai Patel',
    items: [
      { produceId: 'p1', produceName: 'Thai Basil', quantity: 10, unit: 'kg', pricePerUnit: 3.5 },
      { produceId: 'p2', produceName: 'Morning Glory', quantity: 15, unit: 'kg', pricePerUnit: 2.0 },
    ],
    totalAmount: 65, currency: 'USD', status: 'in-transit',
    createdAt: '2024-03-20T08:00:00', estimatedDelivery: '2024-03-20T10:30:00',
    deliveryAddress: '123 Orchard Road, Singapore',
  },
  {
    id: 'o2', restaurantId: 'r2', restaurantName: 'Cloud Kitchen Manila',
    farmerId: 'f2', farmerName: 'Nguyen Thi Lan',
    items: [
      { produceId: 'p3', produceName: 'Dragon Fruit', quantity: 20, unit: 'kg', pricePerUnit: 4.0 },
    ],
    totalAmount: 80, currency: 'USD', status: 'confirmed',
    createdAt: '2024-03-20T09:00:00', estimatedDelivery: '2024-03-20T13:00:00',
    deliveryAddress: '45 Makati Ave, Manila',
  },
  {
    id: 'o3', restaurantId: 'r1', restaurantName: 'Urban Plate',
    farmerId: 'f2', farmerName: 'Nguyen Thi Lan',
    items: [
      { produceId: 'p4', produceName: 'Lettuce Mix', quantity: 8, unit: 'kg', pricePerUnit: 5.0 },
      { produceId: 'p6', produceName: 'Cherry Tomatoes', quantity: 10, unit: 'kg', pricePerUnit: 6.0 },
    ],
    totalAmount: 100, currency: 'USD', status: 'delivered',
    createdAt: '2024-03-19T14:00:00', estimatedDelivery: '2024-03-19T17:00:00',
    deliveryAddress: '123 Orchard Road, Singapore',
  },
  {
    id: 'o4', restaurantId: 'r2', restaurantName: 'Cloud Kitchen Manila',
    farmerId: 'f1', farmerName: 'Somchai Patel',
    items: [
      { produceId: 'p5', produceName: 'Lemongrass', quantity: 5, unit: 'kg', pricePerUnit: 2.5 },
    ],
    totalAmount: 12.5, currency: 'USD', status: 'pending',
    createdAt: '2024-03-20T10:30:00', estimatedDelivery: '2024-03-20T14:00:00',
    deliveryAddress: '45 Makati Ave, Manila',
  },
];

export const mockDeliveries: Delivery[] = [
  {
    id: 'd1', orderId: 'o1', droneId: 'DRN-001', status: 'in-transit',
    pickupLocation: 'Chiang Mai, Thailand', deliveryLocation: 'Singapore',
    eta: '2024-03-20T10:30:00', startedAt: '2024-03-20T08:30:00', distance: '1,890 km',
  },
  {
    id: 'd2', orderId: 'o2', droneId: 'DRN-003', status: 'confirmed',
    pickupLocation: 'Da Lat, Vietnam', deliveryLocation: 'Manila, Philippines',
    eta: '2024-03-20T13:00:00', distance: '1,650 km',
  },
  {
    id: 'd3', orderId: 'o3', droneId: 'DRN-002', status: 'delivered',
    pickupLocation: 'Da Lat, Vietnam', deliveryLocation: 'Singapore',
    eta: '2024-03-19T17:00:00', startedAt: '2024-03-19T14:30:00',
    completedAt: '2024-03-19T16:45:00', distance: '1,200 km',
  },
];

export const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'r1', title: 'Order In Transit', message: 'Your order #o1 is on its way!', read: false, createdAt: '2024-03-20T08:35:00', type: 'delivery' },
  { id: 'n2', userId: 'f1', title: 'New Order Received', message: 'Urban Plate placed an order for Thai Basil and Morning Glory.', read: false, createdAt: '2024-03-20T08:00:00', type: 'order' },
  { id: 'n3', userId: 'r1', title: 'Order Delivered', message: 'Your order #o3 has been delivered successfully.', read: true, createdAt: '2024-03-19T16:45:00', type: 'delivery' },
  { id: 'n4', userId: 'a1', title: 'System Update', message: 'New drone DRN-004 registered in the fleet.', read: false, createdAt: '2024-03-20T07:00:00', type: 'system' },
];

export const dashboardStats = {
  farmer: {
    activeListings: 4,
    totalOrders: 12,
    revenue: 2340,
    pendingOrders: 2,
  },
  restaurant: {
    totalOrders: 8,
    activeDeliveries: 1,
    totalSpent: 1580,
    favoriteItems: 6,
  },
  admin: {
    totalUsers: 47,
    totalOrders: 156,
    activeDeliveries: 12,
    totalRevenue: 34500,
    activeFarmers: 23,
    activeRestaurants: 24,
  },
};
