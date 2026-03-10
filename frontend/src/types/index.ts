export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
}

export interface Booking {
  id: string;
  clientId: string;
  serviceId: string;
  barberId: string;
  startTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  totalPrice: number;
}

export interface QueueItem {
  id: string;
  clientName: string;
  serviceId: string;
  estimatedWaitTime: number;
  joinedAt: string;
  status: 'waiting' | 'in-progress' | 'completed';
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyaltyPoints: number;
  lastVisit: string;
  totalVisits: number;
}