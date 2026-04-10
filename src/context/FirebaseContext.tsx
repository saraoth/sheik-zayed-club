import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, signInWithGoogle, logout } from '../firebase';
import { Club, UserProfile } from '../types';
import { getClub, createUserProfile, updateUserProfile } from '../services/firestoreService';

interface FirebaseContextType {
  user: User | null;
  profile: UserProfile | null;
  club: Club | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (uid: string, data: Partial<UserProfile>) => Promise<void>;
  createProfile: (profile: UserProfile) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [club, setClub] = useState<Club | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const profileData = userDoc.data() as UserProfile;
      setProfile(profileData);
      if (profileData.clubId) {
        const clubData = await getClub(profileData.clubId);
        setClub(clubData);
      } else {
        setClub(null);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch or create user profile in Firestore
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          await fetchProfile(user.uid);
        } else {
          // Create new profile
          const admins = ['teachersarahothman2411@gmail.com', 'mr.amirahmed2015@gmail.com'];
          const isBootstrapAdmin = user.email && admins.includes(user.email);
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email,
            role: isBootstrapAdmin ? 'admin' : 'member',
            name: user.displayName,
            clubId: '',
          };
          await createUserProfile(newProfile);
          setProfile(newProfile);
          setClub(null);
        }
      } else {
        setProfile(null);
        setClub(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const signOutUser = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const updateProfile = async (uid: string, data: Partial<UserProfile>) => {
    try {
      await updateUserProfile(uid, data);
      if (uid === user?.uid) {
        await fetchProfile(uid);
      }
    } catch (error) {
      console.error("Update profile error:", error);
      throw error;
    }
  };

  const createProfile = async (profileData: UserProfile) => {
    try {
      await createUserProfile(profileData);
      if (profileData.uid === user?.uid) {
        await fetchProfile(profileData.uid);
      }
    } catch (error) {
      console.error("Create profile error:", error);
      throw error;
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.uid);
    }
  };

  return (
    <FirebaseContext.Provider value={{ 
      user, 
      profile, 
      club, 
      loading, 
      signIn, 
      signOut: signOutUser, 
      refreshProfile, 
      updateProfile,
      createProfile
    }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
