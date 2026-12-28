import { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../lib/firebase';
import {
  CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_COUPONS,
  DEFAULT_SETTINGS,
} from '../data/catalog';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [coupons, setCoupons] = useState(DEFAULT_COUPONS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [usingFirestore, setUsingFirestore] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }

    const unsubs = [];

    const prodQ = query(collection(db, 'products'), orderBy('sortOrder', 'asc'));
    unsubs.push(
      onSnapshot(
        prodQ,
        (snap) => {
          if (!snap.empty) {
            setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            setUsingFirestore(true);
          } else {
            // Keep default catalog readable until admin seeds Firestore
            setProducts(DEFAULT_PRODUCTS);
          }
          setLoading(false);
        },
        (err) => {
          console.warn('Products listener fallback to defaults:', err.message);
          setProducts(DEFAULT_PRODUCTS);
          setLoading(false);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'categories'),
        (snap) => {
          if (!snap.empty) {
            const byId = new Map(snap.docs.map((d) => [d.id, { id: d.id, ...d.data() }]));
            setCategories(CATEGORIES.map((c) => byId.get(c.id) || c));
          }
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'coupons'),
        (snap) => {
          if (!snap.empty) {
            setCoupons(snap.docs.map((d) => ({ code: d.id, ...d.data() })));
          }
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'site'),
        (snap) => {
          if (snap.exists()) {
            setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...snap.data() }));
          }
        },
        () => {}
      )
    );

    return () => unsubs.forEach((u) => u && u());
  }, []);

  async function saveProduct(product) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured. Configure .env.local to save products.');
    }
    const id = product.id;
    await setDoc(
      doc(db, 'products', id),
      {
        ...product,
        price: Number(product.price || 0),
        sortOrder: Number(product.sortOrder || 99),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async function removeProduct(productId) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    await deleteDoc(doc(db, 'products', productId));
  }

  async function uploadAsset(file, folder = 'products') {
    if (!isFirebaseConfigured || !storage) {
      throw new Error('Firebase Storage is not configured.');
    }
    const cleanName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storageRef = ref(storage, `${folder}/${cleanName}`);
    const snap = await uploadBytes(storageRef, file);
    return getDownloadURL(snap.ref);
  }

  async function saveCoupon(coupon) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    const code = String(coupon.code || '').trim().toUpperCase();
    await setDoc(
      doc(db, 'coupons', code),
      {
        ...coupon,
        code,
        value: Number(coupon.value || 0),
        minOrder: Number(coupon.minOrder || 0),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  async function removeCoupon(code) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    await deleteDoc(doc(db, 'coupons', code));
  }

  async function saveSettings(partial) {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    await setDoc(
      doc(db, 'settings', 'site'),
      { ...partial, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  async function seedCatalogToFirestore() {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase is not configured.');
    }
    await Promise.all([
      ...CATEGORIES.map((c) => setDoc(doc(db, 'categories', c.id), { ...c, updatedAt: serverTimestamp() })),
      ...DEFAULT_PRODUCTS.map((p) => setDoc(doc(db, 'products', p.id), { ...p, updatedAt: serverTimestamp() })),
      ...DEFAULT_COUPONS.map((c) => setDoc(doc(db, 'coupons', c.code), { ...c, updatedAt: serverTimestamp() })),
      setDoc(doc(db, 'settings', 'site'), { ...DEFAULT_SETTINGS, updatedAt: serverTimestamp() }, { merge: true }),
    ]);
  }

  const activeProducts = products.filter((p) => p.active !== false);

  return (
    <CatalogContext.Provider
      value={{
        products: activeProducts,
        allProducts: products,
        categories,
        coupons,
        settings,
        loading,
        usingFirestore,
        saveProduct,
        removeProduct,
        uploadAsset,
        saveCoupon,
        removeCoupon,
        saveSettings,
        seedCatalogToFirestore,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
