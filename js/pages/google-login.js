// Login with Google, using Firebase Authentication. This file is a module, so it can import Firebase from Google's server.
// Modules load last, so a slow connection never blocks the normal login form.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { firebaseConfig } from "../firebase-config.js";

const auth = getAuth(initializeApp(firebaseConfig));

const ERRORS = {
  "auth/popup-closed-by-user": t("The Google window was closed before you finished."),
  "auth/popup-blocked": t("Your browser blocked the Google window. Allow pop-ups for this site and try again."),
};

// Replaces the "isn't ready" message from account.js.
googleButton.onclick = async () => {
  googleError.textContent = "";
  try {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
    logIn({ name: user.displayName || user.email, email: user.email, photo: user.photoURL, provider: "Google" });
  } catch (error) {
    console.error(error);
    googleError.textContent = ERRORS[error.code] ?? t("Google login failed ({code}). Please try again.", error);
  }
};

// "Log out" (in main.js) works on every page and ends here, so this is where Firebase logs out too.
if (!load("currentUser")) signOut(auth);
