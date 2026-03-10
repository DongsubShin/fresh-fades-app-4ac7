import apiClient from './api-client';
import { Booking, Service, QueueItem } from '../../types';

export const bookingService = {
  getServices: () => apiClient.get<Service[]>('/services').then(res => res.data),
  getBookings: () => apiClient.get<Booking[]>('/bookings').then(res => res.data),
  getQueue: () => apiClient.get<QueueItem[]>('/queue').then(res => res.data),
  joinQueue: (data: Partial<QueueItem>) => apiClient.post<QueueItem>('/queue', data).then(res => res.data),
  createBooking: (data: Partial<Booking>) => apiClient.post<Booking>('/bookings', data).then(res => res.data),
};