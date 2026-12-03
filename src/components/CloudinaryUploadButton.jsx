'use client';

import { useState } from 'react';
import { Upload, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CloudinaryUploadButton({ onUploaded, label = 'Upload Image' }) {
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatus(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ ok: false, msg: data.error || 'Upload failed' });
      } else {
        onUploaded(data.url);
        const providerLabel =
          data.provider === 'cloudinary'
            ? 'Uploaded to Cloudinary!'
            : data.provider === 'mongodb'
            ? 'Saved to MongoDB!'
            : 'Saved locally (MongoDB offline)';
        setStatus({ ok: true, msg: providerLabel });
      }
    } catch {
      setStatus({ ok: false, msg: 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-rose-200 bg-[#FDF0F2] px-4 py-2 text-xs font-bold text-[#F45D7E] transition hover:bg-[#F45D7E] hover:text-white">
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Upload className="h-3.5 w-3.5" />
        )}
        <span>{uploading ? 'Uploading...' : label}</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>
      {status && (
        <p
          className={`mt-1.5 flex items-center gap-1 text-[11px] font-medium ${
            status.ok ? 'text-emerald-700' : 'text-rose-600'
          }`}
        >
          {status.ok ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : (
            <AlertCircle className="h-3 w-3" />
          )}
          {status.msg}
        </p>
      )}
    </div>
  );
}
