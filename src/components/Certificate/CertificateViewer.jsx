'use client';

import React, { useRef, useState } from 'react';
import { FiX, FiDownload, FiImage, FiLoader } from 'react-icons/fi';

const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatDateShort = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function CertificateViewer({ certificate, onClose }) {
    const certRef = useRef(null);
    const [downloading, setDownloading] = useState(null);

    if (!certificate) return null;

    const handleDownloadPNG = async () => {
        setDownloading('png');
        try {
            const html2canvas = (await import('html2canvas')).default;
            const canvas = await html2canvas(certRef.current, {
                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff',
                width: 1120,
                height: 790,
            });
            const link = document.createElement('a');
            link.download = `${certificate.id || 'certificate'}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (e) { console.error(e); alert('Download failed'); }
        setDownloading(null);
    };

    const handleDownloadPDF = async () => {
        setDownloading('pdf');
        try {
            const html2canvas = (await import('html2canvas')).default;
            const { jsPDF } = await import('jspdf');
            const canvas = await html2canvas(certRef.current, {
                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff',
                width: 1120,
                height: 790,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [1120, 790] });
            pdf.addImage(imgData, 'PNG', 0, 0, 1120, 790);
            pdf.save(`${certificate.id || 'certificate'}.pdf`);
        } catch (e) { console.error(e); alert('PDF download failed'); }
        setDownloading(null);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl max-w-[1200px] w-full max-h-[95vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur-sm z-10 rounded-t-2xl">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Certificate Viewer</h3>
                        <p className="text-xs text-slate-400">{certificate.id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleDownloadPNG} disabled={downloading === 'png'}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-violet-600 bg-violet-50 border border-violet-200 rounded-lg hover:bg-violet-100 transition disabled:opacity-50">
                            {downloading === 'png' ? <FiLoader className="animate-spin" size={12} /> : <FiImage size={12} />} PNG
                        </button>
                        <button onClick={handleDownloadPDF} disabled={downloading === 'pdf'}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition shadow-sm disabled:opacity-50">
                            {downloading === 'pdf' ? <FiLoader className="animate-spin" size={12} /> : <FiDownload size={12} />} PDF
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition">
                            <FiX size={18} />
                        </button>
                    </div>
                </div>

                {/* Certificate Canvas */}
                <div className="p-6 flex justify-center bg-slate-50/50">
                    <div
                        ref={certRef}
                        style={{
                            width: '1120px',
                            height: '790px',
                            background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 30%, #f0fdfa 60%, #f0f9ff 100%)',
                            position: 'relative',
                            fontFamily: "'Poppins', 'Segoe UI', sans-serif",
                            overflow: 'hidden',
                        }}
                    >
                        {/* Border Decoration */}
                        <div style={{
                            position: 'absolute', top: '12px', left: '12px', right: '12px', bottom: '12px',
                            border: '3px solid #0d9488', borderRadius: '12px',
                        }} />
                        <div style={{
                            position: 'absolute', top: '20px', left: '20px', right: '20px', bottom: '20px',
                            border: '1px solid #99f6e4', borderRadius: '8px',
                        }} />

                        {/* Corner Decorations */}
                        {[
                            { top: '25px', left: '25px' },
                            { top: '25px', right: '25px' },
                            { bottom: '25px', left: '25px' },
                            { bottom: '25px', right: '25px' },
                        ].map((pos, i) => (
                            <div key={i} style={{
                                position: 'absolute', ...pos,
                                width: '60px', height: '60px',
                                borderTop: i < 2 ? '3px solid #14b8a6' : 'none',
                                borderBottom: i >= 2 ? '3px solid #14b8a6' : 'none',
                                borderLeft: i % 2 === 0 ? '3px solid #14b8a6' : 'none',
                                borderRight: i % 2 === 1 ? '3px solid #14b8a6' : 'none',
                            }} />
                        ))}

                        {/* Top Ribbon */}
                        <div style={{
                            position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)',
                            width: '300px', height: '6px',
                            background: 'linear-gradient(90deg, transparent, #0d9488, #14b8a6, #0d9488, transparent)',
                            borderRadius: '0 0 4px 4px',
                        }} />

                        {/* Content */}
                        <div style={{
                            position: 'relative', padding: '50px 80px', textAlign: 'center',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%',
                            justifyContent: 'space-between',
                        }}>
                            {/* Header Section */}
                            <div>
                                {/* Logo + Academy Name */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
                                    <div style={{
                                        width: '48px', height: '48px', borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: '#fff', fontWeight: '900', fontSize: '16px',
                                        boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
                                    }}>EX</div>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.5px' }}>Extrain Skills</div>
                                        <div style={{ fontSize: '10px', fontWeight: '500', color: '#94a3b8', letterSpacing: '2px', textTransform: 'uppercase' }}>Professional Training Institute</div>
                                    </div>
                                </div>

                                {/* Certificate Title */}
                                <div style={{ marginTop: '20px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: '600', color: '#0d9488', letterSpacing: '5px', textTransform: 'uppercase', marginBottom: '6px' }}>
                                        CERTIFICATE OF COMPLETION
                                    </div>
                                    <div style={{
                                        fontSize: '14px', fontWeight: '400', color: '#64748b', margin: '6px 0 20px',
                                    }}>
                                        This is to certify that
                                    </div>
                                </div>

                                {/* Student Name */}
                                <div style={{
                                    fontSize: '42px', fontWeight: '700', color: '#0f172a',
                                    borderBottom: '3px solid #0d9488', display: 'inline-block',
                                    padding: '0 40px 8px', marginBottom: '20px',
                                    lineHeight: '1.1', letterSpacing: '-0.5px',
                                }}>
                                    {certificate.studentName}
                                </div>

                                {/* Course Description */}
                                <div style={{ fontSize: '14px', color: '#64748b', marginTop: '16px', lineHeight: '1.6' }}>
                                    has successfully completed the course
                                </div>

                                {/* Course Name */}
                                <div style={{
                                    fontSize: '26px', fontWeight: '700', color: '#0d9488',
                                    margin: '10px 0', lineHeight: '1.3',
                                }}>
                                    {certificate.courseName}
                                </div>

                                {/* Batch Info */}
                                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                                    Batch: <span style={{ fontWeight: '600', color: '#64748b' }}>{certificate.batchNumber || certificate.batchId}</span>
                                    <span style={{ margin: '0 12px', color: '#e2e8f0' }}>|</span>
                                    Duration: <span style={{ fontWeight: '600', color: '#64748b' }}>
                                        {formatDateShort(certificate.startDate)} — {formatDateShort(certificate.endDate)}
                                    </span>
                                </div>
                            </div>

                            {/* Footer Section */}
                            <div style={{ width: '100%' }}>
                                {/* Signatures */}
                                <div style={{
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
                                    margin: '0 40px',
                                }}>
                                    {/* Left: Issue Date */}
                                    <div style={{ textAlign: 'center', minWidth: '200px' }}>
                                        <div style={{ borderTop: '2px solid #cbd5e1', paddingTop: '8px' }}>
                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>{formatDate(certificate.issueDate)}</div>
                                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '500', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '2px' }}>Date of Issue</div>
                                        </div>
                                    </div>

                                    {/* Center: Seal */}
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{
                                            width: '80px', height: '80px', borderRadius: '50%',
                                            border: '3px solid #14b8a6',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            margin: '0 auto 4px',
                                            background: 'linear-gradient(135deg, #f0fdfa, #ccfbf1)',
                                        }}>
                                            <div style={{
                                                width: '60px', height: '60px', borderRadius: '50%',
                                                border: '2px solid #0d9488',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                flexDirection: 'column',
                                            }}>
                                                <div style={{ fontSize: '10px', fontWeight: '800', color: '#0d9488' }}>EX</div>
                                                <div style={{ fontSize: '6px', fontWeight: '600', color: '#0d9488', letterSpacing: '0.5px' }}>ACADEMY</div>
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '8px', color: '#94a3b8', fontWeight: '500' }}>OFFICIAL SEAL</div>
                                    </div>

                                    {/* Right: Authority */}
                                    <div style={{ textAlign: 'center', minWidth: '200px' }}>
                                        <div style={{ borderTop: '2px solid #cbd5e1', paddingTop: '8px' }}>
                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>Authorized Signatory</div>
                                            <div style={{ fontSize: '10px', color: '#94a3b8', fontWeight: '500', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '2px' }}>Extrain Skills</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Certificate ID */}
                                <div style={{
                                    marginTop: '16px', fontSize: '10px', color: '#94a3b8',
                                    display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px',
                                }}>
                                    <span>Certificate ID: <span style={{ fontWeight: '600', fontFamily: 'monospace', color: '#64748b' }}>{certificate.id}</span></span>
                                    <span style={{ color: '#e2e8f0' }}>|</span>
                                    <span>Verify at: <span style={{ fontWeight: '600', color: '#0d9488' }}>extrainskills.com/verify-certificate</span></span>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Ribbon */}
                        <div style={{
                            position: 'absolute', bottom: '0', left: '50%', transform: 'translateX(-50%)',
                            width: '300px', height: '6px',
                            background: 'linear-gradient(90deg, transparent, #0d9488, #14b8a6, #0d9488, transparent)',
                            borderRadius: '4px 4px 0 0',
                        }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
