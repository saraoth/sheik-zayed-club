import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Upload, Loader2, CheckCircle2, LayoutDashboard } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { createClub } from '../services/firestoreService';
import { uploadImage } from '../services/storageService';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const CreateClubPage = () => {
  const { user, refreshProfile } = useFirebase();
  const navigate = useNavigate();
  const [clubName, setClubName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Validate File Type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Please upload a PNG, JPG, or SVG image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // 2. Validate File Size (Max 2MB)
    const maxSize = 2 * 1024 * 1024; // 2MB in bytes
    if (file.size > maxSize) {
      setError('File is too large. Maximum size allowed is 2MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file, `club_logos/${Date.now()}_${file.name}`);
      setLogoUrl(url);
    } catch (err) {
      console.error('Error uploading logo:', err);
      setError('Failed to upload logo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !logoUrl) return;

    setIsSubmitting(true);
    setError(null);
    try {
      // 1. Create the club
      const clubId = await createClub({
        name: clubName,
        logo_url: logoUrl,
        primary_color: primaryColor,
      });

      if (clubId) {
        // 2. Update user profile with clubId and role=admin
        const userDocRef = doc(db, 'users', user.uid);
        await updateDoc(userDocRef, {
          clubId: clubId,
          role: 'admin'
        });

        // 3. Refresh profile and redirect
        await refreshProfile();
        navigate('/admin');
      }
    } catch (err) {
      console.error('Error creating club:', err);
      setError('Failed to create club. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black text-slate-900 mb-4 uppercase tracking-tight">CREATE YOUR CLUB</h1>
          <p className="text-slate-500 max-w-lg mx-auto">Set up your sports club identity and start managing your team today.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Form Section */}
          <div className="bg-white p-8 md:p-12 rounded-[40px] shadow-sm border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-8">
              {error && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <label htmlFor="club-name" className="text-sm font-bold text-slate-900 uppercase tracking-wider">Club Name</label>
                <input
                  id="club-name"
                  type="text"
                  required
                  placeholder="e.g. Sheikh Zayed Sports Club"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-slate-900 uppercase tracking-wider">Club Logo</label>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 flex items-center justify-center shrink-0">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Club Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Upload className="w-8 h-8 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                    >
                      {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      {logoUrl ? 'Change Logo' : 'Upload Logo'}
                    </button>
                    <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
                      Recommended: <span className="text-slate-500 font-medium">Square (512x512px)</span>, 
                      Max <span className="text-slate-500 font-medium">2MB</span>. 
                      Supports <span className="text-slate-500 font-medium">PNG, JPG, SVG</span>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label htmlFor="primary-color" className="text-sm font-bold text-slate-900 uppercase tracking-wider">Primary Branding Color</label>
                <div className="flex items-center gap-4">
                  <input
                    id="primary-color"
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-16 h-16 rounded-2xl border-none cursor-pointer overflow-hidden p-0"
                  />
                  <div className="flex-1">
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !logoUrl || !clubName}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                Create Club
              </button>
            </form>
          </div>

          {/* Preview Section */}
          <div className="space-y-8 sticky top-32">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest text-center">Live Preview</h2>
            
            {/* Navbar Preview */}
            <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
              <div className="h-16 px-6 flex items-center justify-between border-b border-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center">
                    {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : <div className="w-4 h-4 bg-slate-300 rounded-sm" />}
                  </div>
                  <span className="font-black text-slate-900 text-xs truncate max-w-[100px]">{clubName || 'CLUB NAME'}</span>
                </div>
                <div className="flex gap-2">
                  <div className="w-8 h-2 bg-slate-100 rounded-full" />
                  <div className="w-8 h-2 bg-slate-100 rounded-full" />
                </div>
              </div>
              <div className="p-8 space-y-4">
                <div className="h-4 w-2/3 bg-slate-100 rounded-full" />
                <div className="h-4 w-full bg-slate-100 rounded-full" />
                <div className="h-4 w-1/2 bg-slate-100 rounded-full" />
                <div 
                  className="h-12 w-full rounded-xl mt-6 flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: primaryColor }}
                >
                  Action Button
                </div>
              </div>
            </div>

            {/* Card Preview */}
            <div className="bg-white rounded-[40px] shadow-xl border border-slate-100 overflow-hidden group">
              <div className="relative h-48 bg-slate-100">
                <div className="absolute top-4 left-4">
                  <div 
                    className="px-4 py-1.5 text-white text-[10px] font-bold rounded-full uppercase tracking-wider"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Category
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="h-6 w-3/4 bg-slate-100 rounded-lg mb-2" />
                <div className="h-4 w-full bg-slate-100 rounded-lg mb-6" />
                <div className="flex justify-between items-center">
                  <div className="h-4 w-16 bg-slate-100 rounded-lg" />
                  <div className="font-bold text-sm" style={{ color: primaryColor }}>Learn More</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
