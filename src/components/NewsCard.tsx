import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { NewsItem } from '@/src/types';

export const NewsCard = ({ item }: { item: NewsItem }) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 group flex flex-col"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-900">
          {item.category}
        </div>
      </div>
      <div className="p-6 flex-1 flex flex-col">
        <span className="text-xs text-slate-500 font-medium mb-2">{item.date}</span>
        <h3 className="text-lg font-bold text-slate-900 mb-3 line-clamp-2 group-hover:text-primary transition-colors">
          {item.title}
        </h3>
        <p className="text-slate-500 text-sm mb-6 line-clamp-3 flex-1">{item.description}</p>
        <Link
          to={`/news/${item.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:gap-3 transition-all"
        >
          Read More
          <ArrowRight className="w-4 h-4 text-secondary" />
        </Link>
      </div>
    </motion.div>
  );
};
