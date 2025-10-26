import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import { Upload, FileImage, X, CheckCircle, AlertCircle, Camera, FileText, Sparkles } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function ReceiptUpload() {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [error, setError] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadedFile(file);
    setUploading(true);
    setError('');
    setUploadStatus(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(
        `${API_BASE_URL}/api/parse-receipt`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setUploadStatus('success');
      setTimeout(() => {
        navigate(`/receipts/${response.data.id}`);
      }, 2000);
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.detail || 'Failed to process receipt');
      setUploadStatus('error');
    } finally {
      setUploading(false);
    }
  }, [navigate]);

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp']
    },
    maxFiles: 1,
    disabled: uploading
  });

  const removeFile = () => {
    setUploadedFile(null);
    setError('');
    setUploadStatus(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 stripe-gradient rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Upload className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-stripe-gray-900 mb-2">Upload Receipt</h1>
        <p className="text-stripe-gray-600 max-w-2xl mx-auto">
          Upload a receipt image and let our AI extract all the details automatically. 
          Get instant insights into your spending patterns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Area */}
        <div className="lg:col-span-2">
          <div className="stripe-card">
            {!uploadedFile ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-stripe-blue bg-stripe-blue bg-opacity-5'
                    : 'border-stripe-gray-300 hover:border-stripe-blue hover:bg-stripe-gray-50'
                } ${uploading ? 'pointer-events-none opacity-50' : ''}`}
              >
                <input {...getInputProps()} />
                
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-stripe-gradient rounded-2xl flex items-center justify-center mx-auto">
                    {uploading ? (
                      <div className="spinner"></div>
                    ) : (
                      <Camera className="w-8 h-8 text-white" />
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-stripe-gray-900 mb-2">
                      {uploading ? 'Processing...' : 'Drop your receipt here'}
                    </h3>
                    <p className="text-stripe-gray-600 mb-4">
                      {uploading 
                        ? 'Our AI is analyzing your receipt...' 
                        : 'Drag and drop an image, or click to browse'
                      }
                    </p>
                    
                    {!uploading && (
                      <div className="flex items-center justify-center space-x-6 text-sm text-stripe-gray-500">
                        <div className="flex items-center space-x-1">
                          <FileImage className="w-4 h-4" />
                          <span>JPG, PNG, GIF</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FileText className="w-4 h-4" />
                          <span>Max 10MB</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* File Preview */}
                <div className="flex items-center space-x-4 p-4 bg-stripe-gray-50 rounded-lg">
                  <div className="w-12 h-12 bg-stripe-gradient rounded-lg flex items-center justify-center">
                    <FileImage className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-stripe-gray-900">{uploadedFile.name}</h4>
                    <p className="text-sm text-stripe-gray-500">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={removeFile}
                    className="p-2 text-stripe-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Status */}
                {uploadStatus === 'success' && (
                  <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-green-800">Receipt processed successfully!</p>
                      <p className="text-sm text-green-700">Redirecting to receipt details...</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-800">Processing failed</p>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Features Sidebar */}
        <div className="space-y-6">
          {/* AI Features */}
          <div className="stripe-card">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-stripe-gradient rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-stripe-gray-900">AI Features</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-stripe-blue rounded-full"></div>
                <span className="text-sm text-stripe-gray-700">Automatic text extraction</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-stripe-blue rounded-full"></div>
                <span className="text-sm text-stripe-gray-700">Smart categorization</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-stripe-blue rounded-full"></div>
                <span className="text-sm text-stripe-gray-700">Amount detection</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-stripe-blue rounded-full"></div>
                <span className="text-sm text-stripe-gray-700">Merchant recognition</span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="stripe-card">
            <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Tips for best results</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">1</span>
                </div>
                <p className="text-sm text-stripe-gray-700">Ensure good lighting and clear text</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">2</span>
                </div>
                <p className="text-sm text-stripe-gray-700">Keep the receipt flat and unfolded</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">3</span>
                </div>
                <p className="text-sm text-stripe-gray-700">Avoid shadows and reflections</p>
              </div>
            </div>
          </div>

          {/* Supported Formats */}
          <div className="stripe-card">
            <h3 className="text-lg font-semibold text-stripe-gray-900 mb-4">Supported formats</h3>
            <div className="grid grid-cols-2 gap-2">
              {['JPG', 'PNG', 'GIF', 'BMP', 'WEBP'].map((format) => (
                <div key={format} className="flex items-center justify-center p-2 bg-stripe-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-stripe-gray-700">{format}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReceiptUpload;