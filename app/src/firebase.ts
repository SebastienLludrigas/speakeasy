/** Firebase for the app: the deployed project, or the emulators when the app is served from this machine. */
import { initializeApp, type FirebaseOptions } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectFunctionsEmulator, getFunctions } from "firebase/functions";
import firebaseJson from "../../firebase.json";
import { region } from "../../shared/region";

const host = location.hostname;

/** True on the emulators, which only ever run on this machine. */
export const onEmulators = host === "localhost" || host === "127.0.0.1";

/** The web app registered in the Firebase project. Not secret. */
const deployedConfig: FirebaseOptions = {
  apiKey: "AIzaSyAQ9Lu-2P21KNhXMbGqsjOh2NI-0ZFqvYg",
  appId: "1:580931033954:web:9fab032af9a66fb4cb2a3b",
  projectId: "speakeasy-48056",
  storageBucket: "speakeasy-48056.firebasestorage.app",
  // The app's own domain, so that the redirect sign-in stays on one origin.
  authDomain: location.host,
};

/** A `demo-` project never reaches a real Firebase service. */
const emulatorConfig: FirebaseOptions = {
  apiKey: "demo-key",
  projectId: "demo-speakeasy",
  storageBucket: "demo-speakeasy.appspot.com",
  authDomain: location.host,
};

const app = initializeApp(onEmulators ? emulatorConfig : deployedConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, region);

if (onEmulators) {
  const ports = firebaseJson.emulators;
  connectAuthEmulator(auth, `http://${host}:${ports.auth.port}`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, ports.firestore.port);
  connectFunctionsEmulator(functions, host, ports.functions.port);
}
