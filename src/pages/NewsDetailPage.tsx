import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { NewsItem } from '@/src/types';
import { getNewsItemById } from '@/src/services/firestoreService';

export const NewsDetailPage = () => {
  const { id } = useParams();
  const [item, setItem] = React.useState<NewsItem | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (id) {
      getNewsItemById(id).then((data) => {
        if (data && data.published === false) {
          setItem(null);
        } else {
          setItem(data || null);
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

  if (!item) {
    return (
      <div className="pt-32 pb-24 text-center">
        <h2 className="text-2xl font-bold">News article not found</h2>
        <Link to="/news" className="text-secondary mt-4 inline-block">Back to News</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/news" className="inline-flex items-center gap-2 text-slate-500 hover:text-secondary transition-colors mb-12">
          <ArrowLeft className="w-4 h-4" />
          Back to News
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4 mb-6">
            <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <Tag className="w-3 h-3" />
              {item.category}
            </span>
            <span className="text-sm text-slate-400 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {item.date}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-8 leading-tight">
            {item.title}
          </h1>

          <div className="aspect-[21/9] rounded-[40px] overflow-hidden mb-12 shadow-2xl">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="prose prose-lg max-w-none text-slate-600 leading-relaxed space-y-6">
            <p className="text-xl font-medium text-slate-900">{item.description}</p>
            <div className="h-px bg-slate-100 my-8" />
            <p className="whitespace-pre-wrap">{item.content}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
