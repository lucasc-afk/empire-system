import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, CheckCircle2, X } from 'lucide-react';
import { uploadToImgBB } from '../../utils/imgbb';

export default function ImageUploader({
  value = '',
  onChange,
  label = '上傳圖片（ImgBB 圖床）',
  compact = false,
  previewClass = 'w-20 h-20 rounded-xl object-cover',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadToImgBB(file);
      onChange?.(url);
    } catch (err) {
      setError(err.message || '圖片上傳失敗');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-medium text-slate-300">{label}</label>}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition text-sm text-slate-200 ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2'
          } disabled:opacity-50`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              <span>上傳 ImgBB 中...</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-4 h-4 text-amber-400" />
              <span>{value ? '更換圖片' : '選擇圖片上傳'}</span>
            </>
          )}
        </button>

        {value && !compact && (
          <div className="relative group">
            <img
              src={value}
              alt="preview"
              crossOrigin="anonymous"
              className={`${previewClass} border border-white/15 bg-slate-900`}
            />
            <button
              type="button"
              onClick={() => onChange?.('')}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 hover:opacity-100"
              title="清除圖片"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {value && compact && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            已上傳
          </span>
        )}
      </div>

      {!compact && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder="或直接貼上 ImgBB 圖片網址 (https://...)"
          className="w-full rounded-xl bg-slate-900/70 border border-white/10 px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-400/50"
        />
      )}

      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
