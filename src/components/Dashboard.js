import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Upload, Receipt, TrendingUp, AlertTriangle, Plus, DollarSign, 
  BarChart3, PieChart, Calendar, CreditCard, ArrowUpRight, 
  ArrowDownRight, Eye, Download, Filter, Search, Bell, Settings
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function Dashboard() {
  const { user } = useAuth();
  const [receipts, setReceipts] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [receiptsResponse, insightsResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/receipts?limit=10`),
        axios.get(`${API_BASE_URL}/api/insights`)
      ]);
      
      setReceipts(receiptsResponse.data);
      setInsights(insightsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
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
      month: 'short',
      day: 'numeric'
    });
  };

  const exportData = () => {
    const data = {
      receipts: receipts,
      insights: insights,
      export_date: new Date().toISOString(),
      user: user?.email
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spendsight-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Food & Drink': 'bg-orange-100 text-orange-800',
      'Shopping': 'bg-blue-100 text-blue-800',
      'Travel': 'bg-green-100 text-green-800',
      'Entertainment': 'bg-purple-100 text-purple-800',
      'Healthcare': 'bg-red-100 text-red-800',
      'Utilities': 'bg-yellow-100 text-yellow-800',
      'Other': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors['Other'];
  };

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
            <p className="text-stripe-gray-600 mt-1">Welcome back, {user?.full_name || 'User'}! Here's your spending overview.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={exportData}
              className="stripe-button-secondary"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </button>
            <Link to="/upload" className="stripe-button-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Receipt
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stripe-card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stripe-gray-600">Total Spending</p>
              <p className="text-2xl font-bold text-stripe-gray-900">
                {insights ? formatCurrency(insights.total_spending) : '$0.00'}
              </p>
              <p className="text-xs text-green-600 flex items-center mt-1">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                +12.5% from last month
              </p>
            </div>
            <div className="w-12 h-12 bg-stripe-blue bg-opacity-10 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-stripe-blue" />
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
              <p className="text-xs text-stripe-gray-500 mt-1">
                {insights?.this_month_receipts || 0} this month
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Receipt className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="stripe-card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stripe-gray-600">Average Receipt</p>
              <p className="text-2xl font-bold text-stripe-gray-900">
                {insights ? formatCurrency(insights.average_receipt_amount) : '$0.00'}
              </p>
              <p className="text-xs text-stripe-gray-500 mt-1">
                Per transaction
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="stripe-card hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stripe-gray-600">Top Category</p>
              <p className="text-lg font-bold text-stripe-gray-900">
                {insights?.top_category || 'N/A'}
              </p>
              <p className="text-xs text-stripe-gray-500 mt-1">
                {insights ? formatCurrency(insights.top_category_amount) : '$0.00'} spent
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <PieChart className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Receipts */}
        <div className="lg:col-span-2">
          <div className="stripe-card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-stripe-gray-900">Recent Receipts</h2>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-stripe-gray-400 hover:text-stripe-gray-600 hover:bg-stripe-gray-100 rounded-lg">
                  <Search className="w-4 h-4" />
                </button>
                <button className="p-2 text-stripe-gray-400 hover:text-stripe-gray-600 hover:bg-stripe-gray-100 rounded-lg">
                  <Filter className="w-4 h-4" />
                </button>
              </div>
            </div>

            {receipts.length === 0 ? (
              <div className="text-center py-12">
                <Receipt className="w-12 h-12 text-stripe-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-stripe-gray-900 mb-2">No receipts yet</h3>
                <p className="text-stripe-gray-600 mb-6">Upload your first receipt to get started with AI-powered insights.</p>
                <Link to="/upload" className="stripe-button-primary">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Receipt
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {receipts.map((receipt) => (
                  <div key={receipt.id} className="flex items-center justify-between p-4 border border-stripe-gray-200 rounded-lg hover:bg-stripe-gray-50 transition-colors duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-stripe-gradient rounded-lg flex items-center justify-center">
                        <Receipt className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-medium text-stripe-gray-900">{receipt.merchant}</h3>
                        <p className="text-sm text-stripe-gray-500">{formatDate(receipt.timestamp)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(receipt.category)}`}>
                        {receipt.category}
                      </span>
                      <span className="font-semibold text-stripe-gray-900">
                        {formatCurrency(receipt.total_amount)}
                      </span>
                      <Link
                        to={`/receipt/${receipt.id}`}
                        className="p-2 text-stripe-gray-400 hover:text-stripe-blue hover:bg-stripe-blue hover:bg-opacity-10 rounded-lg transition-colors duration-200"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="stripe-card">
            <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/upload" className="flex items-center space-x-3 p-3 bg-stripe-gray-50 hover:bg-stripe-gray-100 rounded-lg transition-colors duration-200">
                <Upload className="w-5 h-5 text-stripe-blue" />
                <span className="font-medium text-stripe-gray-900">Upload Receipt</span>
              </Link>
              <Link to="/insights" className="flex items-center space-x-3 p-3 bg-stripe-gray-50 hover:bg-stripe-gray-100 rounded-lg transition-colors duration-200">
                <BarChart3 className="w-5 h-5 text-stripe-blue" />
                <span className="font-medium text-stripe-gray-900">View Insights</span>
              </Link>
              <button 
                onClick={exportData}
                className="flex items-center space-x-3 p-3 bg-stripe-gray-50 hover:bg-stripe-gray-100 rounded-lg transition-colors duration-200 w-full text-left"
              >
                <Download className="w-5 h-5 text-stripe-blue" />
                <span className="font-medium text-stripe-gray-900">Export Data</span>
              </button>
            </div>
          </div>

          {/* Spending by Category */}
          <div className="stripe-card">
            <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Spending by Category</h3>
            <div className="space-y-3">
              {insights?.category_breakdown?.map((category, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      index === 0 ? 'bg-stripe-blue' :
                      index === 1 ? 'bg-green-500' :
                      index === 2 ? 'bg-orange-500' :
                      index === 3 ? 'bg-purple-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="text-sm font-medium text-stripe-gray-900">{category.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-stripe-gray-900">
                    {formatCurrency(category.amount)}
                  </span>
                </div>
              )) || (
                <p className="text-stripe-gray-500 text-sm">No data available</p>
              )}
            </div>
          </div>

          {/* Alerts */}
          <div className="stripe-card">
            <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Unusual Spending</p>
                  <p className="text-xs text-yellow-700">Your spending increased by 25% this week</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-800">Great Progress</p>
                  <p className="text-xs text-green-700">You're 15% under budget this month</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;