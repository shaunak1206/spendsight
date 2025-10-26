import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share2, Download, AlertTriangle, CheckCircle } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function ReceiptDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [splitting, setSplitting] = useState(false);
  const [splitLinks, setSplitLinks] = useState(null);

  useEffect(() => {
    fetchReceipt();
  }, [id]);

  const fetchReceipt = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/receipts/${id}`);
      setReceipt(response.data);
    } catch (error) {
      console.error('Error fetching receipt:', error);
      setError('Failed to load receipt details');
    } finally {
      setLoading(false);
    }
  };

  const handleSplitBill = async () => {
    try {
      setSplitting(true);
      const response = await axios.post(`${API_BASE_URL}/api/receipts/${id}/split`);
      setSplitLinks(response.data.payment_links);
    } catch (error) {
      console.error('Error creating split links:', error);
      setError('Failed to create split payment links');
    } finally {
      setSplitting(false);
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const exportReceipt = () => {
    if (!receipt) return;
    
    const data = {
      id: receipt.id,
      merchant: receipt.merchant,
      total: receipt.total_amount,
      category: receipt.category,
      timestamp: receipt.timestamp,
      items: receipt.items,
      created_at: receipt.created_at
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${receipt.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  if (!receipt) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Receipt not found</h1>
          <p className="mt-2 text-gray-600">The receipt you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back
        </button>
        
        <div className="flex space-x-3">
          <button
            onClick={exportReceipt}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
          
          <button
            onClick={handleSplitBill}
            disabled={splitting}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <Share2 className="h-4 w-4 mr-2" />
            {splitting ? 'Creating...' : 'Split Bill'}
          </button>
        </div>
      </div>

      {/* Receipt Card */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Receipt Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{receipt.merchant}</h1>
              <p className="text-gray-600">
                {receipt.timestamp ? formatDate(receipt.timestamp) : 'Date not available'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">
                {formatCurrency(receipt.total_amount)}
              </p>
              {receipt.category && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 mt-2">
                  {receipt.category}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Square Integration Status */}
        {receipt.square_merchant_id && (
          <div className="px-6 py-3 bg-green-50 border-b border-green-200">
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">
                Enriched with Square merchant data
              </span>
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="px-6 py-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Items</h3>
          <div className="space-y-3">
            {receipt.items && receipt.items.length > 0 ? (
              receipt.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    {item.quantity > 1 && (
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    )}
                    {item.square_catalog_id && (
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800 mt-1">
                        Square Catalog Item
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(item.price)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No items found</p>
            )}
          </div>
        </div>

        {/* Split Bill Links */}
        {splitLinks && (
          <div className="px-6 py-4 bg-blue-50 border-t border-blue-200">
            <h3 className="text-lg font-medium text-blue-900 mb-3">Split Payment Links</h3>
            <div className="space-y-2">
              {splitLinks.map((link, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Person {link.person}
                    </p>
                    <p className="text-sm text-gray-500">
                      Amount: {formatCurrency(link.amount)}
                    </p>
                  </div>
                  <a
                    href={link.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
                  >
                    Pay Now
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Raw Text (for debugging) */}
        {receipt.raw_text && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <details className="group">
              <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                Raw OCR Text
              </summary>
              <div className="mt-2 p-3 bg-white rounded border text-xs text-gray-600 font-mono whitespace-pre-wrap">
                {receipt.raw_text}
              </div>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReceiptDetails;
