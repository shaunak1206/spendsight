import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, Upload, BarChart3, Home, ChevronDown, Menu, X } from 'lucide-react';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white/90 backdrop-blur-xl border-b border-stripe-gray-200 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-8 h-8 stripe-gradient rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <span className="text-white font-bold text-lg">S</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-stripe-gray-900">SpendSight</span>
                <span className="px-2 py-1 bg-stripe-gradient text-white text-xs font-medium rounded-full">
                  AI
                </span>
              </div>
            </Link>
          </div>


          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* Mobile Menu Button */}
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="md:hidden p-2 text-stripe-gray-700 hover:text-stripe-gray-900 hover:bg-stripe-gray-100 rounded-lg transition-colors duration-200"
                >
                  {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>

                {/* Navigation Links - Desktop */}
                <div className="hidden md:flex items-center space-x-6">
                  <Link 
                    to="/" 
                    className="flex items-center space-x-2 text-stripe-gray-700 hover:text-stripe-gray-900 transition-colors duration-200"
                  >
                    <Home className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link 
                    to="/upload" 
                    className="flex items-center space-x-2 text-stripe-gray-700 hover:text-stripe-gray-900 transition-colors duration-200"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                  </Link>
                  <Link 
                    to="/insights" 
                    className="flex items-center space-x-2 text-stripe-gray-700 hover:text-stripe-gray-900 transition-colors duration-200"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Insights</span>
                  </Link>
                </div>

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 p-2 text-stripe-gray-700 hover:bg-stripe-gray-100 rounded-lg transition-colors duration-200"
                  >
                    <div className="w-8 h-8 bg-stripe-gradient rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <span className="hidden md:block text-sm font-medium">{user.full_name || user.email}</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-stripe-gray-200 py-2 z-50">
                      <div className="px-4 py-3 border-b border-stripe-gray-100">
                        <p className="text-sm font-medium text-stripe-gray-900">{user.full_name || 'User'}</p>
                        <p className="text-xs text-stripe-gray-500">{user.email}</p>
                      </div>
                      
                      <Link
                        to="/profile"
                        className="flex items-center space-x-2 px-4 py-2 text-sm text-stripe-gray-700 hover:bg-stripe-gray-50 transition-colors duration-200"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Profile</span>
                      </Link>
                      
                      <div className="border-t border-stripe-gray-100 mt-2 pt-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left transition-colors duration-200"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile Menu */}
                {showMobileMenu && (
                  <div className="absolute top-full left-0 right-0 bg-white border-t border-stripe-gray-200 shadow-lg md:hidden">
                    <div className="px-4 py-2 space-y-1">
                      <Link 
                        to="/" 
                        className="flex items-center space-x-2 px-3 py-2 text-stripe-gray-700 hover:bg-stripe-gray-50 rounded-lg transition-colors duration-200"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <Home className="w-4 h-4" />
                        <span>Dashboard</span>
                      </Link>
                      <Link 
                        to="/upload" 
                        className="flex items-center space-x-2 px-3 py-2 text-stripe-gray-700 hover:bg-stripe-gray-50 rounded-lg transition-colors duration-200"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload</span>
                      </Link>
                      <Link 
                        to="/insights" 
                        className="flex items-center space-x-2 px-3 py-2 text-stripe-gray-700 hover:bg-stripe-gray-50 rounded-lg transition-colors duration-200"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <BarChart3 className="w-4 h-4" />
                        <span>Insights</span>
                      </Link>
                      <Link 
                        to="/profile" 
                        className="flex items-center space-x-2 px-3 py-2 text-stripe-gray-700 hover:bg-stripe-gray-50 rounded-lg transition-colors duration-200"
                        onClick={() => setShowMobileMenu(false)}
                      >
                        <User className="w-4 h-4" />
                        <span>Profile</span>
                      </Link>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                  Log In
                </Link>
                <Link to="/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
