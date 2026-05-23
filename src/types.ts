export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  description: string;
  imageURL: string;
  floor: number;
  capacity: number;
  hourlyRate: number;
  amenities: string[];
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  createdAt: string;
  bookingCount?: number;
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  roomImage: string;
  userId: string;
  userEmail: string;
  userName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  totalCost: number;
  specialNote?: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}
