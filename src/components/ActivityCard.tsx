import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity } from '@/src/types';

export const ActivityCard = ({ activity }: { activity: Activity }) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 group"
    >
      <div className="relative aspect-video overflow-hidden">
        <img
          src={activity.image}
          alt={activity.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-4 left-4 bg-primary text-white px-4 py-1 rounded-full text-sm font-bold">
          ${activity.price}/session
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-slate-900 mb-4">{activity.name}</h3>
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-slate-500 text-sm">
            <User className="w-4 h-4 text-secondary" />
            <span>Coach: {activity.coachName}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500 text-sm">
            <Calendar className="w-4 h-4 text-secondary" />
            <span>{activity.schedule}</span>
          </div>
        </div>
        <Link
          to={`/booking?activity=${activity.id}`}
          className="w-full py-3 bg-slate-50 text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white transition-all"
        >
          Book Now
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
};
