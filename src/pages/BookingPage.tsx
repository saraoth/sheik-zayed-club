import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Target, CheckCircle2, ArrowRight, LogIn, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Coach } from '@/src/types';
import { getActivities, getCoaches, addBooking } from '@/src/services/firestoreService';
import { useFirebase } from '@/src/context/FirebaseContext';

export const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, club, signIn } = useFirebase();
  const [step, setStep] = React.useState(1);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [coaches, setCoaches] = React.useState<Coach[]>([]);

  const [formData, setFormData] = React.useState({
    activityId: searchParams.get('activity') || '',
    coachId: searchParams.get('coach') || '',
    date: '',
    time: '',
    name: user?.displayName || '',
    email: user?.email || '',
  });

  React.useEffect(() => {
    const unsubActivities = getActivities((data) => setActivities(data.filter(a => a.published !== false)), club?.id);
    const unsubCoaches = getCoaches((data) => setCoaches(data.filter(c => c.published !== false)), club?.id);
    return () => {
      unsubActivities();
      unsubCoaches();
    };
  }, [club?.id]);

  React.useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.displayName || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  const selectedActivity = activities.find(a => a.id === formData.activityId);
  const selectedCoach = coaches.find(c => c.id === formData.coachId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    setError(null);
    try {
      await addBooking({
        activityId: formData.activityId,
        coachId: formData.coachId,
        date: formData.date,
        time: formData.time,
        userName: formData.name,
        userEmail: formData.email,
        userId: user.uid,
        clubId: club?.id,
      });
      setIsSuccess(true);
    } catch (error) {
      console.error('Booking error:', error);
      setError('Failed to book session. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md p-12 bg-white rounded-[40px] shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto mb-8">
            <LogIn className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Sign In Required</h2>
          <p className="text-slate-500 mb-10">Please sign in to book a session at {club?.name || 'Sheikh Zayed Sports Club'}.</p>
          <button
            onClick={signIn}
            className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex items-center justify-center bg-slate-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-12 rounded-[40px] shadow-xl text-center border border-slate-100"
        >
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Booking Confirmed!</h2>
          <p className="text-slate-500 mb-10 leading-relaxed">
            Your session has been successfully scheduled. We've sent a confirmation email with all the details to {formData.email}.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-slate-900 mb-4">BOOK YOUR SESSION</h1>
          <p className="text-slate-500">Fast and easy booking in just a few steps.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                step >= s ? 'bg-primary text-white' : 'bg-white text-slate-300 border border-slate-200'
              }`}>
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-primary' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          {error && (
            <div className="mx-8 mt-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-2">
              <X className="w-4 h-4" />
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="p-8 md:p-12">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Target className="w-4 h-4 text-secondary" />
                        Select Activity
                      </label>
                      <select
                        required
                        value={formData.activityId}
                        onChange={(e) => setFormData({ ...formData, activityId: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      >
                        <option value="">Choose an activity...</option>
                        {activities.map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <User className="w-4 h-4 text-secondary" />
                        Select Coach
                      </label>
                      <select
                        required
                        value={formData.coachId}
                        onChange={(e) => setFormData({ ...formData, coachId: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      >
                        <option value="">Choose a coach...</option>
                        {coaches.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.sport})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={!formData.activityId || !formData.coachId}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    Next Step
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-secondary" />
                        Select Date
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                        <Clock className="w-4 h-4 text-secondary" />
                        Select Time
                      </label>
                      <select
                        required
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      >
                        <option value="">Choose a time...</option>
                        <option value="09:00 AM">09:00 AM</option>
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="01:00 PM">01:00 PM</option>
                        <option value="02:30 PM">02:30 PM</option>
                        <option value="04:00 PM">04:00 PM</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      disabled={!formData.date || !formData.time}
                      className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      Next Step
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Summary Card */}
                  <div className="p-8 bg-blue-50 rounded-3xl border border-blue-100">
                    <h4 className="font-bold text-primary mb-4">Booking Summary</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-blue-600 block mb-1">Activity</span>
                        <span className="font-bold text-slate-900">{selectedActivity?.name}</span>
                      </div>
                      <div>
                        <span className="text-blue-600 block mb-1">Coach</span>
                        <span className="font-bold text-slate-900">{selectedCoach?.name}</span>
                      </div>
                      <div>
                        <span className="text-blue-600 block mb-1">Date</span>
                        <span className="font-bold text-slate-900">{formData.date}</span>
                      </div>
                      <div>
                        <span className="text-blue-600 block mb-1">Time</span>
                        <span className="font-bold text-slate-900">{formData.time}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !formData.name || !formData.email}
                      className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? 'Processing...' : 'Confirm Booking'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>
    </div>
  );
};
