import React from 'react';
import { ArrowRight, Star, Users, Target, Newspaper, ChevronRight, Trophy, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Coach, Activity, NewsItem } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { getCoaches, getActivities, getNews } from '../services/firestoreService';
import { CoachCard } from '../components/CoachCard';
import { ActivityCard } from '../components/ActivityCard';
import { NewsCard } from '../components/NewsCard';

export const HomePage = () => {
  const { user, club, signIn } = useFirebase();
  const [coaches, setCoaches] = React.useState<Coach[]>([]);
  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [news, setNews] = React.useState<NewsItem[]>([]);

  React.useEffect(() => {
    const unsubCoaches = getCoaches((data) => setCoaches(data.filter(c => c.published !== false).slice(0, 3)), club?.id);
    const unsubActivities = getActivities((data) => setActivities(data.filter(a => a.published !== false).slice(0, 3)), club?.id);
    const unsubNews = getNews((data) => setNews(data.filter(n => n.published !== false).slice(0, 3)), club?.id);

    return () => {
      unsubCoaches();
      unsubActivities();
      unsubNews();
    };
  }, [club?.id]);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920&auto=format&fit=crop" 
            alt="Gym Hero"
            className="w-full h-full object-cover brightness-[0.4]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-8">
              <Trophy className="w-4 h-4" />
              <span className="text-sm font-bold tracking-wide uppercase">{club?.name || 'Sheikh Zayed Sports Club'}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] mb-8 uppercase">
              EXCELLENCE <br />
              <span className="text-secondary underline decoration-primary decoration-8 underline-offset-8">IN EVERY</span> MOVE
            </h1>
            <p className="text-xl text-slate-300 mb-10 leading-relaxed font-medium">
              {club?.name || 'Sheikh Zayed Sports Club'} - Discover a world of athletic possibilities. From professional training to community sports, we provide the ultimate environment for growth and performance.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/booking"
                className="px-8 py-4 bg-primary text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/20 group"
              >
                Book a Session
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/activities"
                className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-2xl font-bold hover:bg-white/20 transition-all"
              >
                Our Programs
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Activities */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-4xl font-black text-slate-900 mb-4">FEATURED PROGRAMS</h2>
              <p className="text-slate-500 max-w-xl">Explore our diverse range of sports activities tailored for all ages and skill levels.</p>
            </div>
            <Link to="/activities" className="hidden md:flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
              View All <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {activities.map((activity, i) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <ActivityCard activity={activity} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Coaches */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-900 mb-4">MEET OUR EXPERTS</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">Train with the best in the industry. Our certified coaches are here to help you reach your goals.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {coaches.map((coach, i) => (
              <motion.div
                key={coach.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <CoachCard coach={coach} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-4xl font-black text-slate-900 mb-4">LATEST UPDATES</h2>
              <p className="text-slate-500 max-w-xl">Stay informed about club events, tournaments, and health tips.</p>
            </div>
            <Link to="/news" className="hidden md:flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
              Read More <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {news.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <NewsCard item={item} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative bg-slate-900 rounded-[60px] p-12 md:p-24 overflow-hidden shadow-2xl">
            <div className="absolute inset-0 opacity-20">
              <img 
                src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1920&auto=format&fit=crop" 
                alt="Gym Background"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="relative z-10 text-center max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight uppercase">
                READY TO JOIN THE <br />
                <span className="text-secondary">CHAMPIONS?</span>
              </h2>
              <p className="text-xl text-slate-500 mb-12">
                Join {club?.name || 'Sheikh Zayed Sports Club'} today and experience the best in sports and fitness.
              </p>
              {!user ? (
                <button 
                  onClick={signIn}
                  className="px-12 py-5 bg-primary text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/40"
                >
                  Become a Member
                </button>
              ) : (
                <Link 
                  to="/booking"
                  className="px-12 py-5 bg-primary text-white rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/40"
                >
                  Book Your Session
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
