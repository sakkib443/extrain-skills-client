/**
 * Renders certificate HTML as a string for quick download without opening the viewer.
 * This is used by the quick-download-PDF feature on the student page.
 */

const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatDateShort = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export function renderCertificateHTML(cert) {
    return `
    <div style="
        width: 1120px; height: 790px;
        background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 30%, #f0fdfa 60%, #f0f9ff 100%);
        position: relative;
        font-family: 'Poppins', 'Segoe UI', sans-serif;
        overflow: hidden;
    ">
        <!-- Border -->
        <div style="position:absolute;top:12px;left:12px;right:12px;bottom:12px;border:3px solid #0d9488;border-radius:12px;"></div>
        <div style="position:absolute;top:20px;left:20px;right:20px;bottom:20px;border:1px solid #99f6e4;border-radius:8px;"></div>

        <!-- Corner Decorations -->
        <div style="position:absolute;top:25px;left:25px;width:60px;height:60px;border-top:3px solid #14b8a6;border-left:3px solid #14b8a6;"></div>
        <div style="position:absolute;top:25px;right:25px;width:60px;height:60px;border-top:3px solid #14b8a6;border-right:3px solid #14b8a6;"></div>
        <div style="position:absolute;bottom:25px;left:25px;width:60px;height:60px;border-bottom:3px solid #14b8a6;border-left:3px solid #14b8a6;"></div>
        <div style="position:absolute;bottom:25px;right:25px;width:60px;height:60px;border-bottom:3px solid #14b8a6;border-right:3px solid #14b8a6;"></div>

        <!-- Top Ribbon -->
        <div style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:300px;height:6px;background:linear-gradient(90deg,transparent,#0d9488,#14b8a6,#0d9488,transparent);border-radius:0 0 4px 4px;"></div>

        <!-- Content -->
        <div style="position:relative;padding:50px 80px;text-align:center;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:space-between;">
            <!-- Header -->
            <div>
                <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:8px;">
                    <div style="width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#0d9488,#14b8a6);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:16px;box-shadow:0 4px 12px rgba(13,148,136,0.3);">EX</div>
                    <div style="text-align:left;">
                        <div style="font-size:22px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">Extrain Skills</div>
                        <div style="font-size:10px;font-weight:500;color:#94a3b8;letter-spacing:2px;text-transform:uppercase;">Professional Training Institute</div>
                    </div>
                </div>

                <div style="margin-top:20px;">
                    <div style="font-size:11px;font-weight:600;color:#0d9488;letter-spacing:5px;text-transform:uppercase;margin-bottom:6px;">CERTIFICATE OF COMPLETION</div>
                    <div style="font-size:14px;font-weight:400;color:#64748b;margin:6px 0 20px;">This is to certify that</div>
                </div>

                <div style="font-size:42px;font-weight:700;color:#0f172a;border-bottom:3px solid #0d9488;display:inline-block;padding:0 40px 8px;margin-bottom:20px;line-height:1.1;letter-spacing:-0.5px;">
                    ${cert.studentName || 'Student'}
                </div>

                <div style="font-size:14px;color:#64748b;margin-top:16px;line-height:1.6;">has successfully completed the course</div>

                <div style="font-size:26px;font-weight:700;color:#0d9488;margin:10px 0;line-height:1.3;">
                    ${cert.courseName || 'Course'}
                </div>

                <div style="font-size:13px;color:#94a3b8;margin-top:4px;">
                    Batch: <span style="font-weight:600;color:#64748b;">${cert.batchNumber || cert.batchId || '—'}</span>
                    <span style="margin:0 12px;color:#e2e8f0;">|</span>
                    Duration: <span style="font-weight:600;color:#64748b;">${formatDateShort(cert.startDate)} — ${formatDateShort(cert.endDate)}</span>
                </div>
            </div>

            <!-- Footer -->
            <div style="width:100%;">
                <div style="display:flex;justify-content:space-between;align-items:flex-end;margin:0 40px;">
                    <div style="text-align:center;min-width:200px;">
                        <div style="border-top:2px solid #cbd5e1;padding-top:8px;">
                            <div style="font-size:14px;font-weight:600;color:#334155;">${formatDate(cert.issueDate)}</div>
                            <div style="font-size:10px;color:#94a3b8;font-weight:500;letter-spacing:1px;text-transform:uppercase;margin-top:2px;">Date of Issue</div>
                        </div>
                    </div>
                    <div style="text-align:center;">
                        <div style="width:80px;height:80px;border-radius:50%;border:3px solid #14b8a6;display:flex;align-items:center;justify-content:center;margin:0 auto 4px;background:linear-gradient(135deg,#f0fdfa,#ccfbf1);">
                            <div style="width:60px;height:60px;border-radius:50%;border:2px solid #0d9488;display:flex;align-items:center;justify-content:center;flex-direction:column;">
                                <div style="font-size:10px;font-weight:800;color:#0d9488;">EX</div>
                                <div style="font-size:6px;font-weight:600;color:#0d9488;letter-spacing:0.5px;">ACADEMY</div>
                            </div>
                        </div>
                        <div style="font-size:8px;color:#94a3b8;font-weight:500;">OFFICIAL SEAL</div>
                    </div>
                    <div style="text-align:center;min-width:200px;">
                        <div style="border-top:2px solid #cbd5e1;padding-top:8px;">
                            <div style="font-size:14px;font-weight:600;color:#334155;">Authorized Signatory</div>
                            <div style="font-size:10px;color:#94a3b8;font-weight:500;letter-spacing:1px;text-transform:uppercase;margin-top:2px;">Extrain Skills</div>
                        </div>
                    </div>
                </div>
                <div style="margin-top:16px;font-size:10px;color:#94a3b8;display:flex;justify-content:center;align-items:center;gap:16px;">
                    <span>Certificate ID: <span style="font-weight:600;font-family:monospace;color:#64748b;">${cert.id || '—'}</span></span>
                    <span style="color:#e2e8f0;">|</span>
                    <span>Verify at: <span style="font-weight:600;color:#0d9488;">extrainskills.com/verify-certificate</span></span>
                </div>
            </div>
        </div>

        <!-- Bottom Ribbon -->
        <div style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:300px;height:6px;background:linear-gradient(90deg,transparent,#0d9488,#14b8a6,#0d9488,transparent);border-radius:4px 4px 0 0;"></div>
    </div>`;
}
