// Firebase behind a small interface (tools/fake-cloud.mjs has the same one for testing). The SDK is loaded only when someone
// uses an account, so the game itself still needs nothing from outside.
import { FIREBASE, SDK } from './config.js';

const err = code => Object.assign(new Error(code), { code });
export async function firebaseBackend() {
  const [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore-lite'].map(m => import(`${SDK}firebase-${m}.js`)));
  const app = initializeApp(FIREBASE), auth = A.getAuth(app), db = F.getFirestore(app), farm = uid => F.doc(db, 'farms', uid);
  auth.useDeviceLanguage();
  const pub = u => u && { uid: u.uid, email: u.email || '', google: u.providerData.some(p => p.providerId === 'google.com') };
  return {
    google: !window.Capacitor, // Google refuses its login page inside an app's web view
    onUser: cb => A.onAuthStateChanged(auth, u => cb(pub(u))),
    async signUp(email, pw) { const c = await A.createUserWithEmailAndPassword(auth, email, pw); A.sendEmailVerification(c.user).catch(() => {}); },
    async signIn(email, pw) { await A.signInWithEmailAndPassword(auth, email, pw); },
    async signInGoogle() { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); },
    resetPassword: email => A.sendPasswordResetEmail(auth, email),
    signOut: () => A.signOut(auth),
    /** The stored farm { code, level, rev }, or null. */
    async load(uid) { const d = await F.getDoc(farm(uid)); return d.exists() ? d.data() : null; },
    /** Stores the farm if nobody stored another one since `base`. Returns the new number. */
    save: (uid, { code, level }, base) => F.runTransaction(db, async tx => {
      const d = await tx.get(farm(uid)), rev = d.exists() ? d.data().rev : 0;
      if (rev !== base) throw err('conflict');
      tx.set(farm(uid), { code, level, rev: rev + 1, at: F.serverTimestamp() }); return rev + 1;
    }),
    /** Deletes the farm and the account. Asks for the login again first, as Firebase wants for this. */
    async remove(pw) {
      const u = auth.currentUser;
      if (pw) await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, pw)); else await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
      await F.deleteDoc(farm(u.uid)); await A.deleteUser(u);
    },
  };
}
