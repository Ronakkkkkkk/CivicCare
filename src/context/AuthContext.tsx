import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  doc, 
  setDoc, 
  getDoc,
  FirebaseUser
} from "../firebase";
import { LeaderboardEntry } from "../types";

interface AuthContextType {
  user: FirebaseUser | null;
  userStats: LeaderboardEntry | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  loginAsGuest: (name?: string) => Promise<void>;
  updateKarma: (points: number, isReport?: boolean, isVerification?: boolean, isVolunteer?: boolean) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userStats, setUserStats] = useState<LeaderboardEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load userStats from Firestore when the user changes
  const fetchUserStats = async (uid: string, defaultName: string) => {
    try {
      const userDocRef = doc(db, "users", uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const data = userDoc.data() as LeaderboardEntry;
        setUserStats({
          ...data,
          userId: uid,
          isCurrentUser: true
        });
      } else {
        // If profile doesn't exist, create it (e.g., if signed up or guest)
        const initialStats: LeaderboardEntry = {
          userId: uid,
          name: defaultName || "Anonymous Guardian",
          karmaPoints: 120,
          level: "Active Citizen",
          badges: ["Problem Solver"],
          reportsCount: 0,
          verificationsCount: 0,
          isCurrentUser: true
        };
        await setDoc(userDocRef, initialStats);
        setUserStats(initialStats);
      }
    } catch (err: any) {
      console.error("Error fetching user stats:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      setError(null);
      if (currentUser) {
        setUser(currentUser);
        await fetchUserStats(currentUser.uid, currentUser.displayName || currentUser.email || "Active Citizen");
      } else {
        // Check if there is a guest login stored in localStorage
        const cachedGuest = localStorage.getItem("community_hero_guest");
        if (cachedGuest) {
          try {
            const guestStats = JSON.parse(cachedGuest) as LeaderboardEntry;
            setUserStats(guestStats);
            setUser({
              uid: guestStats.userId,
              email: "guest@metroville.gov",
              displayName: guestStats.name,
              emailVerified: false
            } as any);
          } catch {
            setUser(null);
            setUserStats(null);
          }
        } else {
          setUser(null);
          setUserStats(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      // Clear guest local info
      localStorage.removeItem("community_hero_guest");
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "Failed to log in. Please check your credentials.");
      setLoading(false);
      throw err;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      localStorage.removeItem("community_hero_guest");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      
      // Update display name in Firebase Auth
      await updateProfile(newUser, { displayName: name });

      // Create initial Firestore user profile
      const initialStats: LeaderboardEntry = {
        userId: newUser.uid,
        name: name,
        karmaPoints: 120, // Start with 120 Karma to match design
        level: "Active Citizen",
        badges: ["Problem Solver"],
        reportsCount: 0,
        verificationsCount: 0,
        isCurrentUser: true
      };

      await setDoc(doc(db, "users", newUser.uid), initialStats);
      setUserStats(initialStats);
      setUser(newUser);
    } catch (err: any) {
      console.error("Signup error:", err);
      setError(err.message || "Failed to sign up. Email might already be in use.");
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("community_hero_guest");
      await signOut(auth);
      setUser(null);
      setUserStats(null);
    } catch (err: any) {
      console.error("Logout error:", err);
    } finally {
      setLoading(false);
    }
  };

  const loginAsGuest = async (name?: string) => {
    setLoading(true);
    setError(null);
    try {
      const finalName = name || `Guest Solver #${Math.floor(100 + Math.random() * 900)}`;
      const guestUid = `guest_${Math.floor(100000 + Math.random() * 900000)}`;
      
      const guestStats: LeaderboardEntry = {
        userId: guestUid,
        name: finalName,
        karmaPoints: 120,
        level: "Active Citizen",
        badges: ["Problem Solver"],
        reportsCount: 1,
        verificationsCount: 8,
        isCurrentUser: true
      };

      // We cache the guest stats locally
      localStorage.setItem("community_hero_guest", JSON.stringify(guestStats));
      
      // Also try to register this guest in Firestore if database is accessible so they participate in global leaderboard!
      try {
        await setDoc(doc(db, "users", guestUid), guestStats);
      } catch (e) {
        console.warn("Could not save guest to remote Firestore. Running client-only guest state.", e);
      }

      setUser({
        uid: guestUid,
        email: "guest@metroville.gov",
        displayName: finalName,
        emailVerified: false
      } as any);
      setUserStats(guestStats);
    } catch (err: any) {
      setError(err.message || "Failed to enter as guest.");
    } finally {
      setLoading(false);
    }
  };

  const updateKarma = async (points: number, isReport?: boolean, isVerification?: boolean, isVolunteer?: boolean) => {
    if (!userStats || !user) return;

    const newKarma = userStats.karmaPoints + points;
    let newLevel = userStats.level;
    const newBadges = [...userStats.badges];

    // Badge / Level progression logic
    if (newKarma >= 300) {
      newLevel = "Civic Champion";
      if (!newBadges.includes("Civic Champion")) newBadges.push("Civic Champion");
    } else if (newKarma >= 200) {
      newLevel = "Neighborhood Guardian";
      if (!newBadges.includes("First Responder")) newBadges.push("First Responder");
    }

    if (isReport && !newBadges.includes("Pothole Patrol")) {
      newBadges.push("Pothole Patrol");
    }
    if (isVerification && !newBadges.includes("Eagle Eye")) {
      newBadges.push("Eagle Eye");
    }
    if (isVolunteer && !newBadges.includes("Good Neighbor")) {
      newBadges.push("Good Neighbor");
    }

    const updatedStats: LeaderboardEntry = {
      ...userStats,
      karmaPoints: newKarma,
      level: newLevel,
      badges: newBadges,
      reportsCount: userStats.reportsCount + (isReport ? 1 : 0),
      verificationsCount: userStats.verificationsCount + (isVerification ? 1 : 0),
    };

    setUserStats(updatedStats);

    // Persist to local cache if guest
    if (user.uid.startsWith("guest_")) {
      localStorage.setItem("community_hero_guest", JSON.stringify(updatedStats));
    }

    // Persist to Firestore
    try {
      await setDoc(doc(db, "users", user.uid), updatedStats);
    } catch (e) {
      console.warn("Could not save updated karma points to remote Firestore.", e);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider value={{
      user,
      userStats,
      loading,
      error,
      login,
      signup,
      logout,
      loginAsGuest,
      updateKarma,
      clearError
    }}>
      {children}
    </AuthContext.Provider>
  );
};
