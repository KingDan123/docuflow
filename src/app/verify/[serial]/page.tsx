'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { formatDateTime } from '@/lib/utils';

export default function VerifyPage() {
  const params = useParams();
  const serial = params?.serial as string;
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (serial) {
      verifyDocument();
    }
  }, [serial]);

  const verifyDocument = async () => {
    try {
      const response = await fetch(`/api/copies/verify/${serial}`);
      const data = await response.json();
      setResult(data.data);
    } catch (error) {
      setResult({ isValid: false, reason: 'ERROR' });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Verifying document...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Document Verification</h1>
          <p className="text-gray-600 mt-2">Serial Number: {serial}</p>
        </div>

        <div className="card p-8">
          {result?.isValid ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Valid Document</h2>
              <p className="text-gray-600 mb-6">This is an authentic certified copy</p>

              <div className="bg-gray-50 rounded-lg p-6 text-left space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Document Title</p>
                  <p className="font-semibold text-gray-900">{result.copy.document.title}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Authenticated By</p>
                  <p className="font-semibold text-gray-900">
                    {result.copy.document.authenticator?.firstName} {result.copy.document.authenticator?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{result.copy.document.authenticator?.role}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Authentication Date</p>
                  <p className="font-semibold text-gray-900">
                    {result.copy.document.authenticatedAt
                      ? formatDateTime(result.copy.document.authenticatedAt)
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Issued To</p>
                  <p className="font-semibold text-gray-900">
                    {result.copy.issuedTo.firstName} {result.copy.issuedTo.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{result.copy.issuedTo.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Issue Date</p>
                  <p className="font-semibold text-gray-900">{formatDateTime(result.copy.createdAt)}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-red-600 mb-2">Invalid Document</h2>
              <p className="text-gray-600">
                {result?.reason === 'NOT_FOUND' && 'Document not found in our system'}
                {result?.reason === 'EXPIRED' && 'This document has expired'}
                {result?.reason === 'INVALIDATED' && 'This document has been invalidated'}
                {result?.reason === 'ERROR' && 'An error occurred during verification'}
              </p>
            </div>
          )}
        </div>

        <div className="text-center mt-8">
          <a href="/" className="text-blue-600 hover:underline">
            Return to Home
          </a>
        </div>
      </div>
    </div>
  );
}
