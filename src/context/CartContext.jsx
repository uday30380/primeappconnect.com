import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, setDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { calcCouponDiscount } from '../lib/format';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'pac_cart_v1';
const COUPON_KEY = 'pac_coupon_v1';

function makeCartKey(productId, platform = '', govtFeeOptionId = '') {
  return [productId, platform || 'std', govtFeeOptionId || 'none'].join('__');
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { products, coupons } = useCatalog();

  const [rawItems, setRawItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [couponCode, setCouponCode] = useState(() => {
    try {
      return localStorage.getItem(COUPON_KEY) || '';
    } catch {
      return '';
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);

  // Sync localStorage always
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawItems));
    } catch {
      // ignore storage quota errors
    }
  }, [rawItems]);

  useEffect(() => {
    try {
      localStorage.setItem(COUPON_KEY, couponCode || '');
    } catch {
      // ignore
    }
  }, [couponCode]);

  // Sync to Firestore cart subcollection when signed in
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) return;
    const cartCol = collection(db, 'users', user.uid, 'cart');
    const unsub = onSnapshot(
      cartCol,
      (snap) => {
        if (!snap.empty) {
          setRawItems(snap.docs.map((d) => ({ key: d.id, ...d.data() })));
        }
      },
      () => {}
    );
    return () => unsub();
  }, [user]);

  async function persistItem(item) {
    if (!isFirebaseConfigured || !db || !user) return;
    try {
      await setDoc(doc(db, 'users', user.uid, 'cart', item.key), item, { merge: true });
    } catch (err) {
      console.warn('Could not sync cart item to Firestore:', err.message);
    }
  }

  async function deletePersistedItem(key) {
    if (!isFirebaseConfigured || !db || !user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'cart', key));
    } catch {
      // ignore
    }
  }

  function addItem(product, options = {}, openDrawer = true) {
    const platform = options.platform || (product.platformOptions?.[0] ?? '');
    const govtFeeOptionId = options.govtFeeOptionId || (product.govtFeeOptions?.[0]?.id ?? '');
    const key = makeCartKey(product.id, platform, govtFeeOptionId);

    setRawItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      let next;
      if (existing) {
        const updated = {
          ...existing,
          qty: existing.qty + (options.qty || 1),
          requirements: options.requirements ?? existing.requirements ?? '',
          businessName: options.businessName ?? existing.businessName ?? '',
        };
        persistItem(updated);
        next = prev.map((i) => (i.key === key ? updated : i));
      } else {
        const created = {
          key,
          productId: product.id,
          qty: options.qty || 1,
          platform,
          govtFeeOptionId,
          requirements: options.requirements || '',
          businessName: options.businessName || '',
        };
        persistItem(created);
        next = [...prev, created];
      }
      return next;
    });

    if (openDrawer) setDrawerOpen(true);
  }

  function updateQty(key, qty) {
    const nextQty = Math.max(1, Math.min(50, Number(qty) || 1));
    setRawItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const updated = { ...item, qty: nextQty };
        persistItem(updated);
        return updated;
      })
    );
  }

  function updateItemMeta(key, meta) {
    setRawItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const updated = { ...item, ...meta };
        persistItem(updated);
        return updated;
      })
    );
  }

  function removeItem(key) {
    setRawItems((prev) => prev.filter((item) => item.key !== key));
    deletePersistedItem(key);
  }

  async function clearCart() {
    setRawItems([]);
    setCouponCode('');
    if (isFirebaseConfigured && db && user) {
      try {
        const snap = await getDocs(collection(db, 'users', user.uid, 'cart'));
        await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      } catch {
        // ignore
      }
    }
  }

  // Always hydrate prices LIVE from the CatalogContext so Admin edits immediately reflect everywhere!
  const items = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return rawItems
      .map((raw) => {
        const product = byId.get(raw.productId);
        if (!product) return null;
        const govtOpt = product.govtFeeOptions?.find((o) => o.id === raw.govtFeeOptionId);
        const govtFeeAmount = govtOpt ? Number(govtOpt.amount || 0) : 0;
        const unitPrice = Number(product.price || 0);
        return {
          ...raw,
          product,
          name: product.name,
          category: product.category,
          categoryLabel: product.categoryLabel,
          image: product.image,
          unitPrice,
          unit: product.unit || '',
          govtFeeAmount,
          govtFeeLabel: govtOpt?.label || '',
          lineSubtotal: unitPrice * raw.qty,
          lineGovtFee: govtFeeAmount * raw.qty,
          lineTotal: (unitPrice + govtFeeAmount) * raw.qty,
        };
      })
      .filter(Boolean);
  }, [rawItems, products]);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.lineSubtotal, 0),
    [items]
  );

  const govtFeesTotal = useMemo(
    () => items.reduce((sum, i) => sum + i.lineGovtFee, 0),
    [items]
  );

  const appliedCoupon = useMemo(() => {
    if (!couponCode) return null;
    const match = coupons.find(
      (c) => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.active
    );
    return match || null;
  }, [couponCode, coupons]);

  const discount = useMemo(
    () => calcCouponDiscount(subtotal, appliedCoupon),
    [subtotal, appliedCoupon]
  );

  const total = Math.max(0, subtotal + govtFeesTotal - discount);

  function applyCoupon(code) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) {
      setCouponCode('');
      return { ok: false, message: 'Enter a coupon code.' };
    }
    const found = coupons.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) {
      return { ok: false, message: 'Invalid or expired coupon code.' };
    }
    if (found.minOrder && subtotal < Number(found.minOrder)) {
      return {
        ok: false,
        message: `Minimum order of ₹${Number(found.minOrder).toLocaleString('en-IN')} required for ${clean}.`,
      };
    }
    setCouponCode(found.code);
    return { ok: true, message: `Coupon ${found.code} applied! (${found.description})` };
  }

  function removeCoupon() {
    setCouponCode('');
  }

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        govtFeesTotal,
        discount,
        total,
        couponCode,
        appliedCoupon,
        drawerOpen,
        setDrawerOpen,
        addItem,
        updateQty,
        updateItemMeta,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
