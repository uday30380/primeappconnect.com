/**
 * Seed Firestore with the 5 PRIMEAPPCONNECT categories, 36 products, default coupons, and settings.
 * Usage:
 *   - Against local emulator: FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 node scripts/seedFirestore.mjs
 *   - Against production:     GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/seedFirestore.mjs
 */
import admin from 'firebase-admin';
import {
  CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_COUPONS,
  DEFAULT_SETTINGS,
} from '../src/data/catalog.js';

const projectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'primeappconnect-local';

if (!admin.apps.length) {
  admin.initializeApp({ projectId });
}

const db = admin.firestore();

async function seed() {
  console.log(`Seeding Firestore project "${projectId}"...`);
  const batch = db.batch();

  CATEGORIES.forEach((cat) => {
    batch.set(db.collection('categories').doc(cat.id), {
      ...cat,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  DEFAULT_PRODUCTS.forEach((prod) => {
    batch.set(db.collection('products').doc(prod.id), {
      ...prod,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  DEFAULT_COUPONS.forEach((coupon) => {
    batch.set(db.collection('coupons').doc(coupon.code), {
      ...coupon,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });

  batch.set(db.collection('settings').doc('site'), {
    ...DEFAULT_SETTINGS,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await batch.commit();
  console.log(
    `Done! Seeded ${CATEGORIES.length} categories, ${DEFAULT_PRODUCTS.length} products, ${DEFAULT_COUPONS.length} coupons, and site settings.`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
