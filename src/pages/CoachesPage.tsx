import React from 'react';
import { CoachCard } from '@/src/components/CoachCard';
import { motion } from 'motion/react';
import { Coach } from '@/src/types';
import { getCoaches } from '@/src/services/firestoreService';
import { useFirebase } from '@/src/context/FirebaseContext';

export const CoachesPage = () => {
  const { club } = useFirebase();
  const [coaches, setCoaches] = React.useState<Coach[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsub = getCoaches((data) => {
      setCoaches(data.filter(c => c.published !== false));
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
            EXPERT <span className="text-secondary">COACHES</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 max-w-2xl mx-auto text-lg"
          >
            Train with elite professionals at {club?.name || 'Sheikh Zayed Sports Club'} who are dedicated to your athletic success.
          </motion.p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {coaches.map((coach, index) => (
              <motion.div
                key={coach.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <CoachCard coach={coach} />
              </motion.div>
            ))}
            {coaches.length === 0 && (
              <div className="col-span-full text-center py-20 text-slate-400 font-medium">
                No coaches available at the moment.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
