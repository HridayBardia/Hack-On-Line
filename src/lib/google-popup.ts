import { getApps, initializeApp } from "@firebase/app";
import { getAuth, GoogleAuthProvider, inMemoryPersistence, setPersistence, signInWithPopup, signOut } from "@firebase/auth";
import { firebaseConfig } from "./firebase-config";

const auth = () => getAuth(getApps()[0] ?? initializeApp(firebaseConfig));

// Set up front: Safari only allows the window to open directly from the click
const ready = typeof window === "undefined" ? undefined : setPersistence(auth(), inMemoryPersistence);

/** Opens Google's window and returns proof of who signed in. Firebase keeps nothing in the browser. */
export async function googleIdToken(): Promise<string> {
  await ready;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const { user } = await signInWithPopup(auth(), provider);
  const token = await user.getIdToken();
  await signOut(auth());
  return token;
}
