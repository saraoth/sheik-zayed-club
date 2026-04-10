export interface UserProfile {
  uid: string;
  email: string | null;
  role: 'admin' | 'member';
  name: string | null;
  clubId?: string;
}

export interface Club {
  id: string;
  name: string;
  logo_url: string;
  primary_color: string;
  created_at: any;
}

export interface Coach {
  id: string;
  clubId?: string;
  name: string;
  sport: string;
  experience: number;
  rating: number;
  image: string;
  bio: string;
  reviews: Review[];
  schedule: string[];
  published?: boolean;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Activity {
  id: string;
  clubId?: string;
  name: string;
  category: string;
  coachId: string;
  coachName: string;
  schedule: string;
  image: string;
  description: string;
  price: number;
  published?: boolean;
}

export interface NewsItem {
  id: string;
  clubId?: string;
  title: string;
  type: string;
  date: string;
  description: string;
  content: string;
  image: string;
  category: string;
  published?: boolean;
}

export interface Booking {
  id: string;
  clubId?: string;
  activityId: string;
  coachId: string;
  date: string;
  time: string;
  userName: string;
  userEmail: string;
  userId: string;
}
