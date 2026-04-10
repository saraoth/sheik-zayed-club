import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Coach } from '@/src/types';

export const CoachCard = ({ coach }: { coach: Coach }) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 group"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={coach.image}
          alt={coach.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Star className="w-4 h-4 text-secondary fill-secondary" />
          <span className="text-sm font-bold text-slate-900">{coach.rating}</span>
        </div>
      </div>
      <div className="p-6">
        <div className="mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">{coach.sport}</span>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">{coach.name}</h3>
        <p className="text-slate-500 text-sm mb-6 line-clamp-2">{coach.bio}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{coach.experience} years exp.</span>
          <Link
            to={`/coach/${coach.id}`}
            className="text-sm font-bold text-slate-900 hover:text-primary transition-colors"
          >
            View Profile
          </Link>
        </div>
      </div>
    </motion.div>
  );
};
