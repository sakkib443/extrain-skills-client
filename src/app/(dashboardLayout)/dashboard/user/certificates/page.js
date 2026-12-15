'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiAward, FiDownload, FiEye, FiClock, FiLoader, FiCheckCircle, FiAlertCircle, FiImage } from 'react-icons/fi';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { PageTitle, Skeleton, StatStrip } from '@/components/User/ui';

const CertificateViewer = dynamic(() => import('@/components/Certificate/CertificateViewer'), { ssr: false });

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api';
const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';

export default function UserCertificatesPage() {
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewCert, setViewCert] = useState(null);
    const [quickDownloading, setQuickDownloading] = useState(null);

    useEffect(() => { loadCertificates(); }, []);

    const loadCertificates = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/certificate/my`, {
                headers: { Authorization: `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (data.success) {
                setCertificates(data.data || []);
            }
        } catch (e) { console.error('Failed to load certificates:', e); }
        finally { setLoading(false); }
    };

    const activeCerts = certificates.filter(c => c.status === 'active');
    const pendingCerts = certificates.filter(c => c.status === 'pending');
    const revokedCerts = certificates.filter(c => c.status === 'revoked');

    const formatDate = (d) => {
        if (!d) return '—';
        return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    // Quick download PDF from card
    const quickDownloadPDF = async (cert) => {
        setQuickDownloading(cert._id || cert.id);
        try {
            // Create a temporary hidden certificate element
            const tempDiv = document.createElement('div');
            tempDiv.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
            document.body.appendChild(tempDiv);

            // Import the viewer render function
            const { renderCertificateHTML } = await import('@/components/Certificate/CertificateRenderer');
            tempDiv.innerHTML = renderCertificateHTML(cert);

            const html2canvas = (await import('html2canvas')).default;
            const canvas = await html2canvas(tempDiv.firstChild, {
                scale: 3, useCORS: true, backgroundColor: '#ffffff',
                width: 1120, height: 790,
            });

            const { jsPDF } = await import('jspdf');
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [1120, 790] });
            pdf.addImage(imgData, 'PNG', 0, 0, 1120, 790);
            pdf.save(`${cert.id || 'certificate'}.pdf`);

            document.body.removeChild(tempDiv);
        } catch (e) {
            console.error(e);
            // Fallback: open the viewer
            setViewCert(cert);
        }
        setQuickDownloading(null);
    };

    return (
        <div className="w-full space-y-4">
            <PageTitle title="Certificates" note="Download and share the certificates you earn" />

            <StatStrip
                loading={loading}
                stats={[
                    { label: 'Earned', value: activeCerts.length, note: activeCerts.length ? 'Ready to download' : 'After you finish a course', Icon: FiAward, tint: 'bg-emerald-50 text-emerald-600' },
                    { label: 'Being prepared', value: pendingCerts.length, note: 'We tell you when it is ready', Icon: FiClock, tint: 'bg-amber-50 text-amber-600' },
                    { label: 'All certificates', value: certificates.length, note: 'Anyone can check them online', Icon: FiCheckCircle, tint: 'bg-teal-50 text-teal-600' },
                ]}
            />

            {/* Loading */}
            {loading ? (
                <Skeleton className="h-64" />
            ) : (
                <>
                    {/* Active Certificates */}
                    <div className="bg-white rounded-xl border border-slate-200/70 p-5 shadow-sm">
                        <h2 className="text-base font-semibold text-slate-800 outfit mb-4">Earned certificates</h2>

                        {activeCerts.length === 0 ? (
                            <div className="relative overflow-hidden rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center">
                                <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-amber-50/80 to-transparent" />
                                <div className="relative mx-auto h-16 w-16">
                                    <span className="absolute inset-0 rounded-2xl bg-amber-200/50 motion-safe:animate-[ping_3.5s_cubic-bezier(0,0,0.2,1)_infinite]" />
                                    <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-amber-500 shadow-md shadow-amber-900/5 ring-1 ring-slate-200/70">
                                        <FiAward size={26} aria-hidden="true" />
                                    </span>
                                </div>
                                <h3 className="relative mt-5 text-lg font-semibold text-slate-800 outfit">Your first certificate is on its way</h3>
                                <p className="relative mx-auto mt-1.5 max-w-md text-sm text-slate-500">
                                    Finish your course, and once your mentor approves it, the certificate shows here to download and share.
                                </p>
                                <Link href="/dashboard/user/courses"
                                    className="relative mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-teal-600/20 transition hover:bg-teal-700">
                                    Go to my courses
                                </Link>
                            </div>
                        ) : (
                            <div className="grid md:grid-cols-2 gap-4">
                                {activeCerts.map(cert => (
                                    <div key={cert._id || cert.id} className="bg-gradient-to-br from-emerald-50/80 to-teal-50/50 rounded-xl border border-emerald-200/60 p-5 hover:shadow-md transition-all group">
                                        {/* Certificate Header */}
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                                                    <FiAward size={22} />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-slate-800">{cert.courseName || 'Certificate'}</h3>
                                                    <p className="text-[11px] text-slate-500">Batch: {cert.batchNumber || cert.batchId || '—'}</p>
                                                </div>
                                            </div>
                                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                ✓ Active
                                            </span>
                                        </div>

                                        {/* Certificate Details */}
                                        <div className="bg-white/70 rounded-lg p-3 mb-3">
                                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                                                <div>
                                                    <p className="text-slate-400">Certificate ID</p>
                                                    <p className="text-slate-700 font-semibold font-mono">{cert.id}</p>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400">Issue Date</p>
                                                    <p className="text-slate-700 font-semibold">{formatDate(cert.issueDate)}</p>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400">Student</p>
                                                    <p className="text-slate-700 font-semibold">{cert.studentName || '—'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-slate-400">Duration</p>
                                                    <p className="text-slate-700 font-semibold">{formatDate(cert.startDate)} - {formatDate(cert.endDate)}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => setViewCert(cert)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-700 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition">
                                                <FiEye size={12} /> View Certificate
                                            </button>
                                            <button onClick={() => quickDownloadPDF(cert)} disabled={quickDownloading === (cert._id || cert.id)}
                                                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition shadow-sm disabled:opacity-50">
                                                {quickDownloading === (cert._id || cert.id) ? <FiLoader className="animate-spin" size={12} /> : <FiDownload size={12} />} Download PDF
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pending Certificates */}
                    {pendingCerts.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <FiClock className="text-amber-500" />
                                Pending Certificates
                            </h2>
                            <div className="space-y-3">
                                {pendingCerts.map(cert => (
                                    <div key={cert._id || cert.id} className="flex items-center justify-between p-4 bg-amber-50/50 rounded-xl border border-amber-200/60">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                                <FiClock className="text-amber-600" size={18} />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-slate-800">{cert.courseName || 'Certificate'}</h3>
                                                <p className="text-[11px] text-slate-500">ID: {cert.id} • Batch: {cert.batchNumber || '—'}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                                            ⏳ Pending
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Revoked */}
                    {revokedCerts.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <FiAlertCircle className="text-red-500" />
                                Revoked Certificates
                            </h2>
                            <div className="space-y-3">
                                {revokedCerts.map(cert => (
                                    <div key={cert._id || cert.id} className="flex items-center justify-between p-4 bg-red-50/50 rounded-xl border border-red-200/60">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                                                <FiAlertCircle className="text-red-500" size={18} />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-slate-800">{cert.courseName || 'Certificate'}</h3>
                                                <p className="text-[11px] text-slate-500">ID: {cert.id}</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600 border border-red-200">
                                            Revoked
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* How it works */}
                    {certificates.length === 0 && (
                        <ol className="grid gap-3 sm:grid-cols-3">
                            {[
                                [FiCheckCircle, 'Finish the course', 'Join the classes and complete the work.'],
                                [FiAward, 'Mentor approves', 'Your mentor checks and approves your certificate.'],
                                [FiDownload, 'Download and share', 'Get it as PDF or image. Anyone can check it online.'],
                            ].map(([Icon, title, text], i) => (
                                <li key={title} className="flex gap-3 rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm">
                                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600"><Icon size={15} aria-hidden="true" /></span>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800"><span className="text-slate-400">{i + 1}.</span> {title}</p>
                                        <p className="mt-0.5 text-xs text-slate-500">{text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </>
            )}

            {/* Certificate Viewer Modal */}
            {viewCert && (
                <CertificateViewer certificate={viewCert} onClose={() => setViewCert(null)} />
            )}
        </div>
    );
}
