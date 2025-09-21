export {};

declare global {
  interface Window {
    firebaseAuth?: unknown;  // or better: import { Auth } from "firebase/auth"; and use Auth
  }
}
