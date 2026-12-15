const FALLBACK_ENV = {
  VITE_FIREBASE_API_KEY: 'AIzaSyCxuNmbxuNZMD_xtzVYk-Oy6hhwDqzWvMg',
  VITE_FIREBASE_AUTH_DOMAIN: 'empire-super-system.firebaseapp.com',
  VITE_FIREBASE_DATABASE_URL: 'https://empire-super-system-default-rtdb.asia-southeast1.firebasedatabase.app',
  VITE_FIREBASE_PROJECT_ID: 'empire-super-system',
  VITE_FIREBASE_STORAGE_BUCKET: 'empire-super-system.firebasestorage.app',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '828777728409',
  VITE_FIREBASE_APP_ID: '1:828777728409:web:5f2dce2c338438bc70ab08',
  VITE_SUPER_ADMIN_UID: 'QI53z2K8OiaIi5MaU8JyiWebbTS2',
  VITE_IMGBB_API_KEY: '4d156870a3cc044eeadc5cf844013600',
};

const getEnv = (key) => {
  const val = import.meta.env?.[key];
  if (typeof val === 'string' && val.trim().length > 0) {
    return val.trim();
  }
  return FALLBACK_ENV[key];
};

export const ENV = {
  FIREBASE_API_KEY: getEnv('VITE_FIREBASE_API_KEY'),
  FIREBASE_AUTH_DOMAIN: getEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  FIREBASE_DATABASE_URL: getEnv('VITE_FIREBASE_DATABASE_URL'),
  FIREBASE_PROJECT_ID: getEnv('VITE_FIREBASE_PROJECT_ID'),
  FIREBASE_STORAGE_BUCKET: getEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  FIREBASE_MESSAGING_SENDER_ID: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  FIREBASE_APP_ID: getEnv('VITE_FIREBASE_APP_ID'),
  SUPER_ADMIN_UID: getEnv('VITE_SUPER_ADMIN_UID'),
  IMGBB_API_KEY: getEnv('VITE_IMGBB_API_KEY'),
};
