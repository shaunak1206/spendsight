import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Calendar, CreditCard, Settings, Shield, Bell, Download, Upload, BarChart3, TrendingUp, DollarSign } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function Profile() {
  const { user } = useAuth();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchUserInsights();
  }, []);

  const fetchUserInsights = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/insights`);
      setInsights(response.data);
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'account', label: 'Account', icon: User },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-16 h-16 bg-stripe-gradient rounded-2xl flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-stripe-gray-900">{user?.full_name || 'User'}</h1>
            <p className="text-stripe-gray-600">{user?.email}</p>
            <p className="text-sm text-stripe-gray-500">Member since {formatDate(user?.created_at)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="stripe-card">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 ${
                      activeTab === tab.id
                        ? 'bg-stripe-blue text-white'
                        : 'text-stripe-gray-600 hover:bg-stripe-gray-50 hover:text-stripe-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="stripe-card hover-lift">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stripe-gray-600">Total Spending</p>
                      <p className="text-2xl font-bold text-stripe-gray-900">
                        {insights ? formatCurrency(insights.total_spending) : '$0.00'}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="stripe-card hover-lift">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stripe-gray-600">Receipts Processed</p>
                      <p className="text-2xl font-bold text-stripe-gray-900">
                        {insights?.total_receipts || 0}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Upload className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="stripe-card hover-lift">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-stripe-gray-600">Growth Rate</p>
                      <p className={`text-2xl font-bold ${
                        insights?.spending_growth_rate >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {insights?.spending_growth_rate >= 0 ? '+' : ''}{insights?.spending_growth_rate || 0}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="stripe-card">
                <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-stripe-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <Upload className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-stripe-gray-900">Receipt processed</p>
                      <p className="text-xs text-stripe-gray-500">2 minutes ago</p>
                    </div>
                    <span className="text-sm font-medium text-green-600">+$24.50</span>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 bg-stripe-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-stripe-gray-900">Insights updated</p>
                      <p className="text-xs text-stripe-gray-500">1 hour ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-3 bg-stripe-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Download className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-stripe-gray-900">Data exported</p>
                      <p className="text-xs text-stripe-gray-500">3 hours ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-6">
              <div className="stripe-card">
                <h3 className="text-lg font-semibold text-stripe-gray-900 mb-6">Account Information</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stripe-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={user?.full_name || ''}
                      className="stripe-input"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stripe-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      className="stripe-input"
                      readOnly
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stripe-gray-700 mb-2">Member Since</label>
                    <input
                      type="text"
                      value={formatDate(user?.created_at)}
                      className="stripe-input"
                      readOnly
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div className="stripe-card">
                <h3 className="text-lg font-semibold text-stripe-gray-900 mb-6">Billing & Subscription</h3>
                <div className="bg-stripe-gray-50 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-medium text-stripe-gray-900">SpendSight AI Pro</h4>
                      <p className="text-sm text-stripe-gray-600">Advanced receipt processing and analytics</p>
                    </div>
                    <span className="status-success">Active</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-stripe-gray-600">Monthly Price</p>
                      <p className="font-medium text-stripe-gray-900">$29.99</p>
                    </div>
                    <div>
                      <p className="text-stripe-gray-600">Next Billing</p>
                      <p className="font-medium text-stripe-gray-900">Dec 1, 2024</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="stripe-card">
                <h3 className="text-lg font-semibold text-stripe-gray-900 mb-6">Security Settings</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-stripe-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-stripe-gray-900">Two-Factor Authentication</h4>
                      <p className="text-sm text-stripe-gray-600">Add an extra layer of security to your account</p>
                    </div>
                    <button className="stripe-button-secondary">Enable</button>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border border-stripe-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-stripe-gray-900">Password</h4>
                      <p className="text-sm text-stripe-gray-600">Last changed 30 days ago</p>
                    </div>
                    <button className="stripe-button-secondary">Change</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="stripe-card">
                <h3 className="text-lg font-semibold text-stripe-gray-900 mb-6">Notification Preferences</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-stripe-gray-900">Email Notifications</h4>
                      <p className="text-sm text-stripe-gray-600">Receive updates about your spending insights</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-stripe-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-stripe-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stripe-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stripe-blue"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-stripe-gray-900">Spending Alerts</h4>
                      <p className="text-sm text-stripe-gray-600">Get notified about unusual spending patterns</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-stripe-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-stripe-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stripe-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-stripe-blue"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
