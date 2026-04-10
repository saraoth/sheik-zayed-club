import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  onSnapshot,
  DocumentData,
  QuerySnapshot,
  getDocFromServer,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Coach, Activity, NewsItem, Booking, Club, UserProfile } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: any, operationType: OperationType, path: string | null) {
  let errorMessage = 'Unknown error';
  try {
    if (error && typeof error.message === 'string') {
      errorMessage = error.message;
    } else {
      errorMessage = String(error);
    }
  } catch (e) {
    errorMessage = 'Error could not be stringified';
  }
  
  const errInfo = {
    error: errorMessage,
    operationType: String(operationType),
    path: path ? String(path) : null,
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || false,
      isAnonymous: auth.currentUser?.isAnonymous || false,
    }
  };

  let jsonString = '';
  try {
    jsonString = JSON.stringify(errInfo);
  } catch (e) {
    // Ultimate fallback if stringify fails for any reason
    jsonString = JSON.stringify({
      error: 'Circular structure detected in error info',
      operationType: String(operationType),
      path: path ? String(path) : null,
      userId: auth.currentUser?.uid || null
    });
  }

  console.error('Firestore Error:', jsonString);
  throw new Error(jsonString);
}

// Test connection
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}

// Clubs
export const getClub = async (id: string) => {
  const path = `clubs/${id}`;
  try {
    const docSnap = await getDoc(doc(db, 'clubs', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Club;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const createClub = async (club: Omit<Club, 'id' | 'created_at'>) => {
  const path = 'clubs';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...club,
      created_at: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

// Coaches
export const getCoaches = (callback: (coaches: Coach[]) => void, clubId?: string) => {
  const path = 'coaches';
  const q = clubId 
    ? query(collection(db, path), where('clubId', '==', clubId))
    : collection(db, path);
    
  return onSnapshot(q, (snapshot) => {
    const coaches = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coach));
    callback(coaches);
  }, (error) => handleFirestoreError(error, OperationType.GET, path));
};

export const addCoach = async (coach: Omit<Coach, 'id'>, clubId?: string) => {
  const path = 'coaches';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...coach,
      clubId
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateCoach = async (id: string, coach: Partial<Coach>, clubId?: string) => {
  const path = `coaches/${id}`;
  try {
    await updateDoc(doc(db, 'coaches', id), {
      ...coach,
      ...(clubId ? { clubId } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteCoach = async (id: string) => {
  const path = `coaches/${id}`;
  try {
    await deleteDoc(doc(db, 'coaches', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// Activities
export const getActivities = (callback: (activities: Activity[]) => void, clubId?: string) => {
  const path = 'activities';
  const q = clubId 
    ? query(collection(db, path), where('clubId', '==', clubId))
    : collection(db, path);

  return onSnapshot(q, (snapshot) => {
    const activities = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Activity));
    callback(activities);
  }, (error) => handleFirestoreError(error, OperationType.GET, path));
};

export const addActivity = async (activity: Omit<Activity, 'id'>, clubId?: string) => {
  const path = 'activities';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...activity,
      clubId
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateActivity = async (id: string, activity: Partial<Activity>, clubId?: string) => {
  const path = `activities/${id}`;
  try {
    await updateDoc(doc(db, 'activities', id), {
      ...activity,
      ...(clubId ? { clubId } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteActivity = async (id: string) => {
  const path = `activities/${id}`;
  try {
    await deleteDoc(doc(db, 'activities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

// News
export const getNews = (callback: (news: NewsItem[]) => void, clubId?: string) => {
  const path = 'news';
  const q = clubId 
    ? query(collection(db, path), where('clubId', '==', clubId))
    : collection(db, path);

  return onSnapshot(q, (snapshot) => {
    const news = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NewsItem));
    callback(news);
  }, (error) => handleFirestoreError(error, OperationType.GET, path));
};

export const addNewsItem = async (item: Omit<NewsItem, 'id'>, clubId?: string) => {
  const path = 'news';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...item,
      clubId
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateNewsItem = async (id: string, item: Partial<NewsItem>, clubId?: string) => {
  const path = `news/${id}`;
  try {
    await updateDoc(doc(db, 'news', id), {
      ...item,
      ...(clubId ? { clubId } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const deleteNewsItem = async (id: string) => {
  const path = `news/${id}`;
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
};

export const togglePublished = async (collectionName: 'coaches' | 'activities' | 'news', id: string, currentStatus: boolean, clubId?: string) => {
  const path = `${collectionName}/${id}`;
  try {
    await updateDoc(doc(db, collectionName, id), {
      published: !currentStatus,
      ...(clubId ? { clubId } : {})
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

// Get single items
export const getCoachById = async (id: string) => {
  const path = `coaches/${id}`;
  try {
    const docSnap = await getDoc(doc(db, 'coaches', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Coach;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const getActivityById = async (id: string) => {
  const path = `activities/${id}`;
  try {
    const docSnap = await getDoc(doc(db, 'activities', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Activity;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const getNewsItemById = async (id: string) => {
  const path = `news/${id}`;
  try {
    const docSnap = await getDoc(doc(db, 'news', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as NewsItem;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

// Users
export const createUserProfile = async (profile: UserProfile) => {
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(db, 'users', profile.uid), {
      ...profile,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>) => {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};

export const addBooking = async (booking: Omit<Booking, 'id'>, clubId?: string) => {
  const path = 'bookings';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...booking,
      clubId
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const getUserBookings = (userId: string, callback: (bookings: Booking[]) => void) => {
  const path = 'bookings';
  const q = query(collection(db, path), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
    callback(bookings);
  }, (error) => handleFirestoreError(error, OperationType.GET, path));
};
