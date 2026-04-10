import { Activity, Coach, NewsItem } from './types';

export const MOCK_COACHES: Coach[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    sport: 'Tennis',
    experience: 8,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=400&h=500&auto=format&fit=crop',
    bio: 'Former professional tennis player with a passion for teaching fundamentals to all ages.',
    schedule: ['Mon 10:00 AM', 'Wed 2:00 PM', 'Fri 4:00 PM'],
    reviews: [
      { id: 'r1', userName: 'Mike D.', rating: 5, comment: 'Excellent coach, very patient!', date: '2024-03-15' },
      { id: 'r2', userName: 'Anna S.', rating: 4, comment: 'Great session, learned a lot.', date: '2024-03-10' }
    ]
  },
  {
    id: '2',
    name: 'David Chen',
    sport: 'Swimming',
    experience: 12,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1530549387631-afb16881127e?q=80&w=400&h=500&auto=format&fit=crop',
    bio: 'Specializes in stroke correction and competitive training for youth athletes.',
    schedule: ['Tue 8:00 AM', 'Thu 8:00 AM', 'Sat 10:00 AM'],
    reviews: [
      { id: 'r3', userName: 'Chris L.', rating: 5, comment: 'Transformed my butterfly stroke!', date: '2024-03-12' }
    ]
  },
  {
    id: '3',
    name: 'Marcus Thorne',
    sport: 'Fitness & Gym',
    experience: 10,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&h=500&auto=format&fit=crop',
    bio: 'Certified strength and conditioning specialist focused on functional movement.',
    schedule: ['Mon-Fri 6:00 AM - 12:00 PM'],
    reviews: [
      { id: 'r4', userName: 'James K.', rating: 5, comment: 'Best personal trainer I have ever had.', date: '2024-03-20' }
    ]
  }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    name: 'Tennis Pro Session',
    category: 'Tennis',
    coachId: '1',
    coachName: 'Sarah Johnson',
    schedule: 'Mon, Wed, Fri',
    image: 'https://images.unsplash.com/photo-1595435066219-408138972630?q=80&w=800&h=500&auto=format&fit=crop',
    description: 'Intensive tennis training focusing on serve and volley techniques.',
    price: 45
  },
  {
    id: 'a2',
    name: 'Advanced Swimming',
    category: 'Swimming',
    coachId: '2',
    coachName: 'David Chen',
    schedule: 'Tue, Thu, Sat',
    image: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?q=80&w=800&h=500&auto=format&fit=crop',
    description: 'Master all four strokes with professional guidance and underwater analysis.',
    price: 35
  },
  {
    id: 'a3',
    name: 'HIIT & Strength',
    category: 'Fitness',
    coachId: '3',
    coachName: 'Marcus Thorne',
    schedule: 'Daily Morning',
    image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=800&h=500&auto=format&fit=crop',
    description: 'High-intensity interval training combined with heavy lifting for maximum results.',
    price: 25
  }
];

export const MOCK_NEWS: NewsItem[] = [
  {
    id: 'n1',
    title: 'Annual Summer Tournament',
    type: 'Event',
    date: 'April 15, 2024',
    description: 'Registration is now open for our annual multi-sport summer tournament.',
    content: 'Join us for a week of competitive sports, community spirit, and great prizes. We will be hosting tournaments in Tennis, Swimming, and Basketball.',
    image: 'https://images.unsplash.com/photo-1461896756984-7fd2f5b15726?q=80&w=800&h=500&auto=format&fit=crop',
    category: 'Events'
  },
  {
    id: 'n2',
    title: 'New Recovery Center Opening',
    type: 'Announcement',
    date: 'April 10, 2024',
    description: 'We are excited to announce the opening of our state-of-the-art recovery center.',
    content: 'Featuring cryotherapy, infrared saunas, and professional massage therapy to help you recover faster and perform better.',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=800&h=500&auto=format&fit=crop',
    category: 'Facility'
  },
  {
    id: 'n3',
    title: 'Nutrition Workshop with Dr. Miller',
    type: 'Education',
    date: 'April 5, 2024',
    description: 'Learn how to fuel your body for peak performance in our upcoming workshop.',
    content: 'Dr. Miller will cover macro-nutrients, timing, and supplementation strategies for athletes of all levels.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=800&h=500&auto=format&fit=crop',
    category: 'Education'
  }
];
