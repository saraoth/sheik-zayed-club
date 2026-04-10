import React from 'react';
import { Plus, Edit2, Trash2, LayoutDashboard, Users, Target, Newspaper, Search, X, LogIn, Upload, Loader2, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { Coach, Activity, NewsItem } from '@/src/types';
import { Modal } from '@/src/components/Modal';
import { useFirebase } from '@/src/context/FirebaseContext';
import { uploadImage } from '@/src/services/storageService';
import { 
  getCoaches, 
  getActivities, 
  getNews, 
  addCoach, 
  updateCoach, 
  deleteCoach, 
  addActivity, 
  updateActivity, 
  deleteActivity, 
  addNewsItem, 
  updateNewsItem, 
  deleteNewsItem,
  togglePublished
} from '@/src/services/firestoreService';

const Toggle = ({ enabled, onChange, disabled = false, label }: { enabled: boolean; onChange: () => void; disabled?: boolean; label: string }) => (
  <button
    type="button"
    onClick={(e) => { e.stopPropagation(); onChange(); }}
    disabled={disabled}
    aria-pressed={enabled}
    aria-label={label}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
      enabled ? 'bg-green-600' : 'bg-slate-300'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        enabled ? 'translate-x-5' : 'translate-x-0'
      }`}
    />
  </button>
);

export const AdminPage = () => {
  const { user, profile, club, signIn } = useFirebase();
  const [activeTab, setActiveTab] = React.useState<'coaches' | 'activities' | 'news'>('coaches');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterValue, setFilterValue] = React.useState('all');
  
  // State for data
  const [coaches, setCoaches] = React.useState<Coach[]>([]);
  const [activities, setActivities] = React.useState<Activity[]>([]);
  const [news, setNews] = React.useState<NewsItem[]>([]);

  // Modal states
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<any>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = React.useState<string | null>(null);
  const [showPreview, setShowPreview] = React.useState(false);
  const [previewData, setPreviewData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);

  // Fetch data from Firestore
  React.useEffect(() => {
    if (!club?.id) return;
    const unsubCoaches = getCoaches(setCoaches, club.id);
    const unsubActivities = getActivities(setActivities, club.id);
    const unsubNews = getNews(setNews, club.id);

    return () => {
      unsubCoaches();
      unsubActivities();
      unsubNews();
    };
  }, [club?.id]);

  // Reset filters when tab changes
  React.useEffect(() => {
    setSearchQuery('');
    setFilterValue('all');
  }, [activeTab]);

  React.useEffect(() => {
    if (!isModalOpen) {
      setShowPreview(false);
      setPreviewData(null);
    }
  }, [isModalOpen]);

  const isAdmin = profile?.role === 'admin';

  if (!user) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md p-12 bg-white rounded-[40px] shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto mb-8">
            <LogIn className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">Admin Access</h2>
          <p className="text-slate-500 mb-10">Please sign in with your administrator account to manage Sheikh Zayed Sports Club.</p>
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

  if (!isAdmin) {
    return (
      <div className="pt-32 pb-24 min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center max-w-md p-12 bg-white rounded-[40px] shadow-xl border border-slate-100">
          <h2 className="text-3xl font-black text-slate-900 mb-4">Access Denied</h2>
          <p className="text-slate-500 mb-10">You do not have administrative privileges to access this page.</p>
          <button
            onClick={() => window.location.href = '/'}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total Coaches', value: coaches.length, icon: Users, color: 'bg-blue-500' },
    { label: 'Active Programs', value: activities.length, icon: Target, color: 'bg-green-500' },
    { label: 'News Articles', value: news.length, icon: Newspaper, color: 'bg-blue-600' },
  ];

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      if (activeTab === 'coaches') await deleteCoach(id);
      if (activeTab === 'activities') await deleteActivity(id);
      if (activeTab === 'news') await deleteNewsItem(id);
      setError(null);
    } catch (error) {
      console.error('Error deleting item:', error);
      setError('Failed to delete item. Please try again.');
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setUploadedImageUrl(item.image || null);
    setIsModalOpen(true);
  };

  const handleTogglePublished = async (id: string, currentStatus: boolean) => {
    try {
      await togglePublished(activeTab, id, currentStatus, club?.id);
      setError(null);
    } catch (error) {
      console.error('Error updating status:', error);
      setError('Failed to update publication status.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file, activeTab);
      setUploadedImageUrl(url);
    } catch (error) {
      console.error('Error uploading image:', error);
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    const isPublished = formData.get('published') === 'on';

    try {
      if (activeTab === 'coaches') {
        const coachData = {
          name: data.name as string,
          sport: data.sport as string,
          experience: Number(data.experience),
          rating: Number(data.rating) || 5.0,
          image: uploadedImageUrl || 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=400&h=500&auto=format&fit=crop',
          bio: data.bio as string,
          schedule: editingItem?.schedule || ['Mon 10:00 AM', 'Wed 2:00 PM'],
          reviews: editingItem?.reviews || [],
          published: isPublished,
        };
        if (editingItem) {
          await updateCoach(editingItem.id, coachData, club?.id);
        } else {
          await addCoach(coachData, club?.id);
        }
      } else if (activeTab === 'activities') {
        const activityData = {
          name: data.name as string,
          category: data.category as string,
          coachName: data.coachName as string,
          schedule: data.schedule as string,
          price: Number(data.price),
          image: uploadedImageUrl || 'https://images.unsplash.com/photo-1595435066219-408138972630?q=80&w=800&h=500&auto=format&fit=crop',
          description: data.description as string,
          coachId: data.coachId as string || '1',
          published: isPublished,
        };
        if (editingItem) {
          await updateActivity(editingItem.id, activityData, club?.id);
        } else {
          await addActivity(activityData, club?.id);
        }
      } else if (activeTab === 'news') {
        const newsDate = data.date ? new Date(data.date as string).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
        const newsData = {
          title: data.title as string,
          type: data.type as string,
          category: data.category as string,
          date: newsDate,
          description: data.description as string,
          content: data.content as string,
          image: uploadedImageUrl || 'https://images.unsplash.com/photo-1461896756984-7fd2f5b15726?q=80&w=800&h=500&auto=format&fit=crop',
          published: isPublished,
        };
        if (editingItem) {
          await updateNewsItem(editingItem.id, newsData, club?.id);
        } else {
          await addNewsItem(newsData, club?.id);
        }
      }
      setIsModalOpen(false);
      setEditingItem(null);
      setUploadedImageUrl(null);
      setError(null);
    } catch (error) {
      console.error('Error saving item:', error);
      setError('Failed to save item. Please check all fields and try again.');
    }
  };

  const getFilterOptions = () => {
    if (activeTab === 'coaches') return Array.from(new Set(coaches.map(c => c.sport))).filter(Boolean).sort();
    if (activeTab === 'activities') return Array.from(new Set(activities.map(a => a.category))).filter(Boolean).sort();
    if (activeTab === 'news') return Array.from(new Set(news.map(n => n.type))).filter(Boolean).sort();
    return [];
  };

  const handlePreview = () => {
    if (formRef.current) {
      const formData = new FormData(formRef.current);
      const data = Object.fromEntries(formData.entries());
      const newsDate = data.date ? new Date(data.date as string).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      
      setPreviewData({
        ...data,
        date: newsDate,
        image: uploadedImageUrl || editingItem?.image || 'https://images.unsplash.com/photo-1461896756984-7fd2f5b15726?q=80&w=800&h=500&auto=format&fit=crop',
      });
      setShowPreview(true);
    }
  };

  const filteredItems = () => {
    const query = searchQuery.toLowerCase();
    let items: any[] = [];
    
    if (activeTab === 'coaches') {
      items = coaches.filter(c => 
        (
          c.name.toLowerCase().includes(query) || 
          c.sport.toLowerCase().includes(query) ||
          c.bio.toLowerCase().includes(query) ||
          c.schedule.some(s => s.toLowerCase().includes(query))
        ) &&
        (filterValue === 'all' || c.sport === filterValue)
      );
    } else if (activeTab === 'activities') {
      items = activities.filter(a => 
        (
          a.name.toLowerCase().includes(query) || 
          a.coachName.toLowerCase().includes(query) || 
          a.category?.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.schedule.toLowerCase().includes(query)
        ) &&
        (filterValue === 'all' || a.category === filterValue)
      );
    } else if (activeTab === 'news') {
      items = news.filter(n => 
        (
          n.title.toLowerCase().includes(query) || 
          n.type?.toLowerCase().includes(query) || 
          n.category?.toLowerCase().includes(query) ||
          n.description.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query)
        ) &&
        (filterValue === 'all' || n.type === filterValue)
      );
    }
    
    return items;
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <LayoutDashboard className="w-8 h-8 text-primary" />
              ADMIN PANEL
            </h1>
            <p className="text-slate-500">Manage Sheikh Zayed Sports Club content and operations.</p>
          </div>
          <button 
            onClick={() => { setEditingItem(null); setUploadedImageUrl(null); setIsModalOpen(true); }}
            className="px-6 py-3 bg-primary text-white rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-5 h-5" />
            Add New {activeTab.slice(0, -1)}
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6">
              <div className={`p-4 rounded-2xl ${stat.color} text-white`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
                <div className="text-3xl font-black text-slate-900">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search and Tabs */}
        <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex flex-col md:flex-row border-b border-slate-100" role="tablist" aria-label="Admin sections">
            <div className="flex flex-1">
              {(['coaches', 'activities', 'news'] as const).map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  aria-controls={`${tab}-panel`}
                  id={`${tab}-tab`}
                  onClick={() => { setActiveTab(tab); }}
                  className={`flex-1 py-6 text-sm font-bold uppercase tracking-wider transition-all ${
                    activeTab === tab
                      ? 'text-primary border-b-2 border-primary bg-blue-50/30'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="p-4 md:border-l border-slate-100 flex flex-wrap items-center gap-4 bg-slate-50/50">
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm flex-1 min-w-[200px]">
                <Search className="w-5 h-5 text-slate-500" aria-hidden="true" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  aria-label={`Search ${activeTab}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent outline-none text-sm font-medium text-slate-900 w-full"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')} 
                    className="text-slate-500 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <select
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
                aria-label={`Filter ${activeTab} by ${activeTab === 'coaches' ? 'sport' : activeTab === 'activities' ? 'category' : 'type'}`}
                className="bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm text-sm font-bold text-slate-600 outline-none focus:ring-2 focus:ring-primary min-w-[150px]"
              >
                <option value="all">All {activeTab === 'coaches' ? 'Sports' : activeTab === 'activities' ? 'Categories' : 'Types'}</option>
                {getFilterOptions().map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-8" role="tabpanel" id={`${activeTab}-panel`} aria-labelledby={`${activeTab}-tab`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                    <th className="pb-4 px-4">Name / Title</th>
                    <th className="pb-4 px-4">Category / Sport</th>
                    {activeTab === 'news' && <th className="pb-4 px-4">Date</th>}
                    <th className="pb-4 px-4">Status</th>
                    <th className="pb-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredItems().map((item: any) => (
                    <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="py-6 px-4">
                        <div className="flex items-center gap-4">
                          {item.image && (
                            <img src={item.image} className="w-10 h-10 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" alt="" />
                          )}
                          <span className="font-bold text-slate-900 line-clamp-1">{item.name || item.title}</span>
                        </div>
                      </td>
                      <td className="py-6 px-4 text-slate-600">{item.sport || item.category || item.type}</td>
                      {activeTab === 'news' && (
                        <td className="py-6 px-4 text-slate-500 text-sm">{item.date}</td>
                      )}
                      <td className="py-6 px-4">
                        <div className="flex items-center gap-3">
                          <Toggle 
                            enabled={!!item.published} 
                            onChange={() => handleTogglePublished(item.id, !!item.published)} 
                            label={`Toggle published status for ${item.name || item.title}`}
                          />
                          <span className={`text-xs font-bold ${
                            item.published 
                              ? "text-green-700" 
                              : "text-slate-500"
                          }`}>
                            {item.published ? 'Published' : 'Draft'}
                          </span>
                        </div>
                      </td>
                      <td className="py-6 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleEdit(item)}
                            className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
                            aria-label={`Edit ${item.name || item.title}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-slate-500 hover:text-red-600 transition-colors"
                            aria-label={`Delete ${item.name || item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredItems().length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400 font-medium">
                        No {activeTab} found matching your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={showPreview ? "News Preview" : `${editingItem ? 'Edit' : 'Add New'} ${activeTab.slice(0, -1)}`}
      >
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium flex items-center gap-2">
            <X className="w-4 h-4" />
            {error}
          </div>
        )}
        {showPreview && previewData ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="relative h-64 rounded-3xl overflow-hidden shadow-lg">
              <img 
                src={previewData.image} 
                alt={previewData.title} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-4 py-1.5 bg-primary/90 backdrop-blur-md text-white text-xs font-bold rounded-full uppercase tracking-wider">
                  {previewData.type}
                </span>
                <span className="px-4 py-1.5 bg-secondary/90 backdrop-blur-md text-white text-xs font-bold rounded-full uppercase tracking-wider">
                  {previewData.category}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <Newspaper className="w-4 h-4" />
                <span>{previewData.date}</span>
              </div>
              <h2 className="text-3xl font-black text-slate-900 leading-tight">
                {previewData.title}
              </h2>
              <p className="text-lg font-bold text-slate-600 leading-relaxed italic border-l-4 border-secondary pl-4">
                {previewData.description}
              </p>
              <div className="prose prose-slate max-w-none">
                <div className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {previewData.content}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="w-full py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
            >
              <EyeOff className="w-5 h-5" />
              Back to Editor
            </button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSave} className="space-y-6">
          {activeTab === 'coaches' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="coach-name" className="text-xs font-bold text-slate-500 uppercase">Name</label>
                  <input id="coach-name" name="name" defaultValue={editingItem?.name} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="coach-sport" className="text-xs font-bold text-slate-500 uppercase">Sport</label>
                  <input id="coach-sport" name="sport" defaultValue={editingItem?.sport} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="coach-exp" className="text-xs font-bold text-slate-500 uppercase">Experience (Years)</label>
                  <input id="coach-exp" name="experience" type="number" defaultValue={editingItem?.experience} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="coach-rating" className="text-xs font-bold text-slate-500 uppercase">Rating</label>
                  <input id="coach-rating" name="rating" type="number" step="0.1" min="0" max="5" defaultValue={editingItem?.rating} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Coach Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                    {uploadedImageUrl ? (
                      <img src={uploadedImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" alt="Coach preview" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Users className="w-8 h-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/*" 
                      className="hidden" 
                      id="coach-image-upload"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                      aria-label="Upload coach image"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      {uploadedImageUrl ? 'Change Image' : 'Upload Image'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="coach-bio" className="text-xs font-bold text-slate-500 uppercase">Bio</label>
                <textarea id="coach-bio" name="bio" defaultValue={editingItem?.bio} rows={3} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary resize-none" />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-700">Publish on website</span>
                  <span className="text-xs text-slate-600">Make this coach visible to all visitors</span>
                </div>
                <input type="hidden" name="published" value={(editingItem ? !!editingItem.published : true) ? 'on' : 'off'} />
                <Toggle 
                  enabled={editingItem ? !!editingItem.published : true} 
                  onChange={() => setEditingItem({ ...editingItem, published: editingItem ? !editingItem.published : false })} 
                  label="Publish coach on website"
                />
              </div>
            </>
          )}

          {activeTab === 'activities' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="activity-name" className="text-xs font-bold text-slate-500 uppercase">Activity Name</label>
                  <input id="activity-name" name="name" defaultValue={editingItem?.name} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="activity-category" className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <input id="activity-category" name="category" defaultValue={editingItem?.category} placeholder="e.g. Fitness, Team Sports" required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Activity Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-20 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                    {uploadedImageUrl ? (
                      <img src={uploadedImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" alt="Activity preview" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Target className="w-8 h-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/*" 
                      className="hidden" 
                      id="activity-image-upload"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                      aria-label="Upload activity image"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      {uploadedImageUrl ? 'Change Image' : 'Upload Image'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="activity-coach" className="text-xs font-bold text-slate-500 uppercase">Coach Name</label>
                  <input id="activity-coach" name="coachName" defaultValue={editingItem?.coachName} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="activity-price" className="text-xs font-bold text-slate-500 uppercase">Price ($)</label>
                  <input id="activity-price" name="price" type="number" defaultValue={editingItem?.price} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="activity-schedule" className="text-xs font-bold text-slate-500 uppercase">Schedule</label>
                <input id="activity-schedule" name="schedule" defaultValue={editingItem?.schedule} placeholder="e.g. Mon, Wed, Fri" required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
              </div>
              <div className="space-y-2">
                <label htmlFor="activity-desc" className="text-xs font-bold text-slate-500 uppercase">Description</label>
                <textarea id="activity-desc" name="description" defaultValue={editingItem?.description} rows={3} className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary resize-none" />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-700">Publish on website</span>
                  <span className="text-xs text-slate-600">Make this activity visible to all visitors</span>
                </div>
                <input type="hidden" name="published" value={(editingItem ? !!editingItem.published : true) ? 'on' : 'off'} />
                <Toggle 
                  enabled={editingItem ? !!editingItem.published : true} 
                  onChange={() => setEditingItem({ ...editingItem, published: editingItem ? !editingItem.published : false })} 
                  label="Publish activity on website"
                />
              </div>
            </>
          )}

          {activeTab === 'news' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 col-span-1">
                  <label htmlFor="news-title" className="text-xs font-bold text-slate-500 uppercase">Title</label>
                  <input id="news-title" name="title" defaultValue={editingItem?.title} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2 col-span-1">
                  <label htmlFor="news-type" className="text-xs font-bold text-slate-500 uppercase">Type</label>
                  <input id="news-type" name="type" defaultValue={editingItem?.type} placeholder="e.g. Announcement, Event" required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2 col-span-1">
                  <label htmlFor="news-category" className="text-xs font-bold text-slate-500 uppercase">Category</label>
                  <input id="news-category" name="category" defaultValue={editingItem?.category} placeholder="e.g. Football, Swimming" required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="news-date" className="text-xs font-bold text-slate-500 uppercase">Publish Date</label>
                  <input 
                    id="news-date" 
                    name="date" 
                    type="date" 
                    defaultValue={editingItem?.date ? new Date(editingItem.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]} 
                    required 
                    className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" 
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="news-desc" className="text-xs font-bold text-slate-500 uppercase">Short Description</label>
                  <input id="news-desc" name="description" defaultValue={editingItem?.description} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="news-content" className="text-xs font-bold text-slate-500 uppercase">Full Content</label>
                <textarea id="news-content" name="content" defaultValue={editingItem?.content} rows={5} required className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary resize-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">Article Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-20 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                    {uploadedImageUrl ? (
                      <img src={uploadedImageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" alt="Article preview" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <Newspaper className="w-8 h-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/*" 
                      className="hidden" 
                      id="news-image-upload"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                      aria-label="Upload article image"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      {uploadedImageUrl ? 'Change Image' : 'Upload Image'}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-slate-700">Publish on website</span>
                  <span className="text-xs text-slate-600">Make this news article visible to all visitors</span>
                </div>
                <input type="hidden" name="published" value={(editingItem ? !!editingItem.published : true) ? 'on' : 'off'} />
                <Toggle 
                  enabled={editingItem ? !!editingItem.published : true} 
                  onChange={() => setEditingItem({ ...editingItem, published: editingItem ? !editingItem.published : false })} 
                  label="Publish news article on website"
                />
              </div>
              
              <button
                type="button"
                onClick={handlePreview}
                className="w-full py-3 px-4 bg-blue-50 text-primary border border-blue-100 rounded-xl text-sm font-bold hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Preview Article
              </button>
            </>
          )}

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 py-4 bg-slate-100 text-slate-900 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20"
            >
              {editingItem ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      )}
    </Modal>
    </div>
  );
};
