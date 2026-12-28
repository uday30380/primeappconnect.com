import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        try {
          const tokenResult = await fbUser.getIdTokenResult();
          const claimAdmin = tokenResult?.claims?.admin === true;

          const userRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            setProfile(data);
            setIsAdmin(claimAdmin || data.role === 'admin');
          } else {
            const baseProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || '',
              email: fbUser.email || '',
              phone: '',
              businessName: '',
              role: 'customer',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, baseProfile, { merge: true });
            setProfile(baseProfile);
            setIsAdmin(claimAdmin);
          }
        } catch (err) {
          console.error('Failed to load user profile:', err);
          setProfile(null);
          setIsAdmin(false);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  function requireFirebase() {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.local (or enable the Firebase Emulator) to use authentication.'
      );
    }
  }

  async function loginWithEmail(email, password) {
    requireFirebase();
    return signInWithEmailAndPassword(auth, email.trim(), password);
  }

  async function registerWithEmail({ name, email, phone, businessName, password }) {
    requireFirebase();
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    const profileDoc = {
      uid: cred.user.uid,
      name: (name || '').trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      businessName: (businessName || '').trim(),
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), profileDoc, { merge: true });
    setProfile(profileDoc);
    return cred;
  }

  async function loginWithGoogle() {
    requireFirebase();
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  }

  async function resetPassword(email) {
    requireFirebase();
    return sendPasswordResetEmail(auth, email.trim());
  }

  async function updateUserProfile(updates) {
    requireFirebase();
    if (!user) throw new Error('You must be signed in.');
    const safeUpdates = {
      name: (updates.name || '').trim(),
      phone: (updates.phone || '').trim(),
      businessName: (updates.businessName || '').trim(),
      gstin: (updates.gstin || '').trim(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', user.uid), safeUpdates, { merge: true });
    if (safeUpdates.name && safeUpdates.name !== user.displayName) {
      await updateProfile(user, { displayName: safeUpdates.name });
    }
    setProfile((prev) => ({ ...(prev || {}), ...safeUpdates }));
  }

  async function logout() {
    if (!auth) return;
    await signOut(auth);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        isFirebaseConfigured,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        resetPassword,
        updateUserProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
