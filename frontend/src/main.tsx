import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

import { auth } from "./services/firebase";

// Extend Window type
declare global {
  interface Window {
    auth: typeof auth;
    getToken: () => Promise<string | null>;
  }
}

// Expose Firebase auth + helper globally
window.auth = auth;
window.getToken = async (): Promise<string | null> => {
  try {
    if (!auth.currentUser) {
      console.warn("No Firebase user signed in");
      return null;
    }
    const token = await auth.currentUser.getIdToken(true);
    console.log("Firebase ID Token:", token);
    return token ?? null;
  } catch (err) {
    console.error("Error getting token:", err);
    return null;
  }
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
