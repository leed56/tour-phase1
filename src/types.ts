export type Screen = 'splash' | 'login' | 'home' | 'explore' | 'hotels' | 'ai-planner' | 'itinerary' | 'chat' | 'profile';

export interface Destination {
  id: string;
  name: string;
  region: string;
  category: string;
  rating: number;
  image: string;
  description: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  image: string;
  amenities: string[];
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
