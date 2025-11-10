
import React, { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, checkRedirectResult } from './services/firebase';
import UserApp from './pages/UserApp';

const AdminApp = () => <div className="flex items-center justify-center h-screen"><h1 className="text-3xl font-bold">Admin Panel Placeholder</h1><p className="text-lg">Full admin panel would be built out here.</p></div>;

type AuthContextType = {
  currentUser: User | null;
  loading: boolean;
  drivePermissionGranted: boolean;
};

export const AuthContext = createContext<AuthContextType>({ currentUser: null, loading: true, drivePermissionGranted: false });

export const useAuth = () => useContext(AuthContext);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdminView, setIsAdminView] = useState(false);
  const [drivePermissionGranted, setDrivePermissionGranted] = useState<boolean>(
    () => sessionStorage.getItem('drivePermissionGranted') === 'true'
  );

  useEffect(() => {
    const handleDrivePermissionChange = (granted: boolean) => {
      sessionStorage.setItem('drivePermissionGranted', String(granted));
      setDrivePermissionGranted(granted);
    };

    const processAuth = async () => {
      try {
        const result = await checkRedirectResult();
        if (result) {
          handleDrivePermissionChange(true);
        }
      } catch (error) {
        console.error("Error handling redirect result:", error);
        handleDrivePermissionChange(false);
      }

      const unsubscribe = onAuthStateChanged(auth, user => {
        setCurrentUser(user);
        if (!user) {
          handleDrivePermissionChange(false);
        }
        setLoading(false);
      });
      
      return unsubscribe;
    };
    
    const unsubscribePromise = processAuth();

    return () => {
      unsubscribePromise.then(unsubscribe => unsubscribe && unsubscribe());
    };
  }, []);

  const authContextValue = { currentUser, loading, drivePermissionGranted };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      <div className="min-h-screen bg-gray-50 font-sans">
        <div className="absolute bottom-4 left-4 z-50">
           <button 
             onClick={() => setIsAdminView(!isAdminView)}
             className="bg-gray-700 text-white px-3 py-1 rounded-md text-xs hover:bg-gray-800 transition-colors"
           >
             Toggle Admin View
           </button>
        </div>
        {isAdminView ? <AdminApp /> : <UserApp />}
      </div>
    </AuthContext.Provider>
  );
};

export default App;
