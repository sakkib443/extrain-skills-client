'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FiSearch, FiCheckCircle, FiXCircle, FiAward, FiLoader } from 'react-icons/fi';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';

// The page reads ?id= from the address, which Next.js only allows inside a Suspense boundary
export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <VerifyCertificate />
    </Suspense>
  );
}

function VerifyCertificate() {
  const searchParams = useSearchParams();
  const [certId, setCertId] = useState(searchParams?.get('id') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (searchParams?.get('id')) verify(searchParams.get('id'));
  }, []);

  const verify = async (id) => {
    if (!id) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`${API}/certificates/verify/${id}`);
      const data = await res.json();
      setResult(data);
    } catch { setResult({ valid: false, message: 'Error verifying' }); }
    finally { setLoading(false); }
  };

  const handleSubmit = (e) => { e.preventDefault(); verify(certId); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#41bfb8] to-[#38a89d] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <FiAward className="text-white" size={36} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 outfit">Verify Certificate</h1>
          <p className="text-slate-500 mt-2">Enter the certificate ID to verify its authenticity</p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 mb-6">
          <div className="flex gap-3">
            <input
              value={certId}
              onChange={e => setCertId(e.target.value)}
              placeholder="Enter Certificate ID (e.g. EXS-CERT-0001)"
              className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:border-[#41bfb8] focus:ring-2 focus:ring-[#41bfb8]/20"
            />
            <button type="submit" disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-[#41bfb8] to-[#38a89d] text-white rounded-xl font-bold text-sm hover:shadow-lg disabled:opacity-50">
              {loading ? <FiLoader className="animate-spin" size={18} /> : <FiSearch size={18} />}
            </button>
          </div>
        </form>

        {/* Result */}
        {searched && !loading && result && (
          <div className={`rounded-2xl border-2 shadow-lg p-8 text-center ${
            result.valid
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}>
            {result.valid ? (
              <>
                <FiCheckCircle className="mx-auto text-emerald-500 mb-4" size={60} />
                <h2 className="text-2xl font-bold text-emerald-700 mb-2">✅ Valid Certificate</h2>
                <p className="text-emerald-600 mb-6">{result.message}</p>
              </>
            ) : (
              <>
                <FiXCircle className="mx-auto text-red-400 mb-4" size={60} />
                <h2 className="text-2xl font-bold text-red-700 mb-2">❌ Invalid</h2>
                <p className="text-red-600 mb-6">{result.message}</p>
              </>
            )}

            {result.certificate && (
              <div className="bg-white rounded-xl p-6 text-left space-y-3 border">
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-xs text-slate-500">Certificate ID</span>
                  <span className="font-bold text-slate-800">{result.certificate.id}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-xs text-slate-500">Student Name</span>
                  <span className="font-bold text-slate-800">{result.certificate.studentName}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-xs text-slate-500">Course</span>
                  <span className="font-bold text-slate-800">{result.certificate.courseName}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-xs text-slate-500">Batch</span>
                  <span className="font-bold text-slate-800">{result.certificate.batchNumber}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="text-xs text-slate-500">Duration</span>
                  <span className="text-sm text-slate-700">
                    {new Date(result.certificate.startDate).toLocaleDateString()} — {new Date(result.certificate.endDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">Issue Date</span>
                  <span className="text-sm text-slate-700">{new Date(result.certificate.issueDate).toLocaleDateString()}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-slate-400">Extrain Skills • Certificate Verification System</p>
        </div>
      </div>
    </div>
  );
}
