'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiArrowLeft, FiSave, FiLoader, FiCheckCircle } from 'react-icons/fi';
import Link from 'next/link';

const CreateCategory = () => {
  const [formData, setFormData] = useState({ id: '', name: '' });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api/categories/create-category', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
        body: JSON.stringify({
          id: Number(formData.id), // ????????? ???? ???????? ??????? ???
          name: formData.name
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert('Category created successfully! ?');
        router.push('/dashboard/admin/category'); // ????? ???? ????? ????
      } else {
        alert(result.message || 'Failed to create category');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Network error! Please check your server.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] outline-none text-sm transition-all bg-white font-medium";
  const labelClass = "block text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-widest";

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-poppins">
      <div className="max-w-xl mx-auto">

        {/* Navigation */}
        <Link href="/dashboard/admin/category" className="flex items-center gap-2 text-slate-500 hover:text-[#EA580C] text-xs mb-6 transition-colors font-semibold">
          <FiArrowLeft /> Back to Categories
        </Link>

        {/* Card */}
        <div className="bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="h-2 w-full bg-[#EA580C]"></div>

          <div className="p-8 md:p-10">
            <div className="mb-8">
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Create <span className="text-[#41bfb8]">Category</span></h1>
              <p className="text-slate-400 text-xs mt-1">Add a new segment for your course organization.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category ID */}
              <div>
                <label className={labelClass}>Unique Numeric ID</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  className={inputClass}
                />
                <p className="text-[10px] text-slate-400 mt-2 italic">* This should be a unique number for the category.</p>
              </div>

              {/* Category Name */}
              <div>
                <label className={labelClass}>Category Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Graphic Design"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-4 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${loading ? 'bg-slate-300' : 'bg-[#41bfb8] hover:bg-[#36a39d] shadow-teal-100 active:scale-95'}`}
              >
                {loading ? (
                  <FiLoader className="animate-spin" />
                ) : (
                  <><FiCheckCircle size={18} /> Initialize Category</>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Summary Info */}
        <div className="mt-8 p-4 bg-[#EA580C]/5 rounded-2xl border border-[#EA580C]/10">
          <p className="text-[11px] text-[#EA580C] font-bold text-center uppercase tracking-tighter">
            Note: Categories are used as references in the Course Creation process.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreateCategory;
