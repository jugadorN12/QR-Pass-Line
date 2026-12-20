import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'

export const APP_CLIENT_NAME = import.meta.env.VITE_APP_NAME || 'QR Pass Line'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCEBMURnLR9qHpCstt-E4xlsUNWMTpMYdU',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'qr-pass-line.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'qr-pass-line',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'qr-pass-line.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '812800113571',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:812800113571:web:5829b2e63e1d8d763eb816',
}

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)

let firestoreInstance
try {
  firestoreInstance = initializeFirestore(firebaseApp, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  })
} catch {
  firestoreInstance = getFirestore(firebaseApp)
}

export const db = firestoreInstance

export const secondaryApp = getApps().some((app) => app.name === 'member-creation')
  ? getApp('member-creation')
  : initializeApp(firebaseConfig, 'member-creation')
export const secondaryAuth = getAuth(secondaryApp)

