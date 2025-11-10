import React, { useState } from 'react';
import { useAuth } from '../App';
import { signInWithGoogle, logOut } from '../services/firebase';
import { User, LogOut, ChevronDown, CheckCircle, AlertCircle } from 'lucide-react';

interface HeaderProps {
    drivePermissionGranted: boolean;
    setDrivePermissionGranted: (granted: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ drivePermissionGranted, setDrivePermissionGranted }) => {
  const { currentUser } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      setDrivePermissionGranted(true);
    } catch (error) {
      console.error("Sign in failed:", error);
      setDrivePermissionGranted(false);
      alert("Sign in failed. This can happen if pop-ups are blocked or third-party cookies are disabled. Please check your browser settings and the console for details.");
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setIsDropdownOpen(false);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <h1 className="text-2xl font-bold text-gray-900">ViebAssest</h1>
          </div>
          <div className="flex items-center">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-full hover:bg-gray-100"
                >
                  <img
                    src={currentUser.photoURL || `https://picsum.photos/seed/${currentUser.uid}/40/40`}
                    alt="User profile"
                    className="w-8 h-8 rounded-full"
                  />
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </button>
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                    <div className="px-4 py-2 border-b">
                        <p className="text-sm font-medium text-gray-900 truncate">{currentUser.displayName}</p>
                        <p className="text-sm text-gray-500 truncate">{currentUser.email}</p>
                    </div>
                    <div className="px-4 py-3 border-b">
                        {drivePermissionGranted ? (
                            <div className="flex items-center text-green-600">
                                <CheckCircle className="w-5 h-5 mr-2" />
                                <span className="text-sm">Drive Permission Granted</span>
                            </div>
                        ) : (
                             <div className="flex flex-col items-start">
                                <div className="flex items-center text-yellow-600 mb-2">
                                  <AlertCircle className="w-5 h-5 mr-2" />
                                  <span className="text-sm font-semibold">Drive Permission Needed</span>
                                </div>
                                <p className="text-xs text-gray-500 mb-2">Grant permission to save your project history to your Google Drive.</p>
                                <button onClick={handleSignIn} className="text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-md w-full">
                                    Grant Permission
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-x-2">
                <button
                  onClick={handleSignIn}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Sign In with Google
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;