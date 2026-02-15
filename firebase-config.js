
const firebaseConfig = {
  apiKey: "AIzaSyCNTJkUBWRJJGRy57Z5z_RfJSPeIWhu1c4",
  authDomain: "ecopulse-goa.firebaseapp.com",
  databaseURL: "https://ecopulse-goa-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ecopulse-goa",
  storageBucket: "ecopulse-goa.appspot.com",  // corrected .appspot.com here
  messagingSenderId: "225910754234",
  appId: "1:225910754234:web:821ff21beed37b8f8c6b83"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
