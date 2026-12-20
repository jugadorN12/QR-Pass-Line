import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut, type Auth } from 'firebase/auth'
import { collection, doc, getDocs, getFirestore, updateDoc, type Firestore } from 'firebase/firestore'
import type { Venue } from '../types'

export type RemoteClientConfig = {
  slug: string
  label: string
  hostingUrl: string
  firebaseConfig: FirebaseOptions
}

/**
 * Registro de clientes con proyecto Firebase independiente.
 * Solo contiene la configuración web pública de Firebase (nunca contraseñas ni claves privadas).
 * La seguridad la aplican las reglas de Firestore (isMasterAdmin).
 */
export const REMOTE_CLIENTS: RemoteClientConfig[] = [
  {
    slug: 'joseo',
    label: 'Joseo',
    hostingUrl: 'https://joseo-qr-pass-line.web.app',
    firebaseConfig: {
      apiKey: 'AIzaSyAcI_fIpHG9e1MKC9e8c7uOpGUko2N61bw',
      authDomain: 'joseo-qr-pass-line.firebaseapp.com',
      projectId: 'joseo-qr-pass-line',
      storageBucket: 'joseo-qr-pass-line.firebasestorage.app',
      messagingSenderId: '473005049604',
      appId: '1:473005049604:web:d953cd92aa2540ab727251',
    },
  },
]

export function getRemoteClientHandles(client: RemoteClientConfig): {
  app: FirebaseApp
  auth: Auth
  db: Firestore
} {
  const appName = `remote-client-${client.slug}`
  const app = getApps().some((a) => a.name === appName)
    ? getApp(appName)
    : initializeApp(client.firebaseConfig, appName)
  return {
    app,
    auth: getAuth(app),
    db: getFirestore(app),
  }
}

export async function connectRemoteClient(client: RemoteClientConfig, email: string, password: string) {
  const { auth } = getRemoteClientHandles(client)
  return signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password)
}

export async function disconnectRemoteClient(client: RemoteClientConfig) {
  const { auth } = getRemoteClientHandles(client)
  await signOut(auth)
}

export async function fetchRemoteVenues(client: RemoteClientConfig): Promise<Venue[]> {
  const { db } = getRemoteClientHandles(client)
  const snap = await getDocs(collection(db, 'venues'))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Venue))
}

export async function updateRemoteVenue(
  client: RemoteClientConfig,
  venueId: string,
  updates: Partial<Venue>
): Promise<void> {
  const { db } = getRemoteClientHandles(client)
  await updateDoc(doc(db, 'venues', venueId), updates)
}
