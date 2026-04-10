import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star as StarIcon, Calendar, ArrowLeft, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { Coach } from '@/src/types';
import { getCoachById } from '@/src/services/firestoreService';

export const CoachProfilePage = () => {
  const { id } = useParams();
  const [coach, setCoach] = React.useState<Coach | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (id) {
      getCoachById(id).then((data) => {
        if (data && data.published === false) {
          setCoach(null);
        } else {
          setCoach(data || null);
        }
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!coach) {
    return (
      <div className="pt-32 pb-24 text-center">
        <h2 className="text-2xl font-bold">Coach not found</h2>
        <Link to="/coaches" className="text-secondary mt-4 inline-block">Back to Coaches</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/coaches" className="inline-flex items-center gap-2 text-slate-500 hover:text-secondary transition-colors mb-12">
          <ArrowLeft className="w-4 h-4" />
          Back to Coaches
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-[4/5] rounded-[40px] overflow-hidden shadow-2xl"
            >
              <img
                src={coach.image}
                alt={coach.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            
            <div className="mt-12 grid grid-cols-2 gap-4">
              <div className="p-6 bg-slate-50 rounded-3xl text-center">
                <div className="text-3xl font-black text-slate-900 mb-1">{coach.experience}</div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Years Exp.</div>
              </div>
              <div className="p-6 bg-slate-50 rounded-3xl text-center">
                <div className="text-3xl font-black text-slate-900 mb-1">{coach.rating}</div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Rating</div>
              </div>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-7">
            <div className="mb-8">
              <span className="inline-block px-4 py-1 bg-primary text-white rounded-full text-sm font-bold mb-4">
                {coach.sport} Specialist
              </span>
              <h1 className="text-5xl font-black text-slate-900 mb-6">{coach.name}</h1>
              <p className="text-xl text-slate-500 leading-relaxed mb-8">
                {coach.bio}
              </p>
            </div>

            <div className="space-y-12">
              {/* Schedule */}
              {coach.schedule && coach.schedule.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-secondary" />
                    Available Schedule
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {coach.schedule.map((slot, i) => (
                      <div key={i} className="px-6 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-700 font-medium">
                        {slot}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {coach.reviews && coach.reviews.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-secondary" />
                    Player Feedback
                  </h3>
                  <div className="space-y-6">
                    {coach.reviews.map((review) => (
                      <div key={review.id} className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="font-bold text-slate-900">{review.userName}</div>
                            <div className="text-xs text-slate-400">{review.date}</div>
                          </div>
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i < review.rating ? 'text-secondary fill-secondary' : 'text-slate-200'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-600 leading-relaxed italic">"{review.comment}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-8">
                <Link
                  to={`/booking?coach=${coach.id}`}
                  className="w-full py-5 bg-primary text-white rounded-2xl font-bold text-xl hover:bg-secondary transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
                >
                  Book a Session with {coach.name.split(' ')[0]}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Star = ({ className, key }: { className?: string; key?: any }) => (
  <svg key={key} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
