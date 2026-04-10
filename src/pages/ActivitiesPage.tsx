import React from 'react';
import { ActivityCard } from '@/src/components/ActivityCard';
import { motion } from 'motion/react';
import { Activity } from '@/src/types';
import { getActivities } from '@/src/services/firestoreService';
import { useFirebase } from '@/src/context/FirebaseContext';

export const ActivitiesPage = () => {
  const { club } = useFirebase();
  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsub = getActivities((data) => {
      setActivities(data.filter(a => a.published !== false));
      setLoading(false);
    }, club?.id);
    return () => unsub();
  }, [club?.id]);

  return (
    <div className="pt-32 pb-24 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-black text-slate-900 mb-6 uppercase"
          >
            OUR <span className="text-secondary">PROGRAMS</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 max-w-2xl mx-auto text-lg"
          >
            {club?.name || 'Sheikh Zayed Sports Club'} offers a diverse range of professional sports programs designed to help you excel and stay active.
          </motion.p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {activities.map((activity, index) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <ActivityCard activity={activity} />
              </motion.div>
            ))}
            {activities.length === 0 && (
              <div className="col-span-full text-center py-20 text-slate-400 font-medium">
                No activities available at the moment.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
