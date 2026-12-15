import { ENV } from '../config/env';

/**
 * Upload an image File to ImgBB API and return the direct hosted URL.
 * Only the resulting URL is stored in Firebase Realtime Database.
 */
export async function uploadToImgBB(file) {
  if (!file) {
    throw new Error('請選擇要上傳的圖片檔案');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('僅支援上傳圖片格式檔案（PNG / JPG / WEBP / GIF / SVG）');
  }
  if (file.size > 16 * 1024 * 1024) {
    throw new Error('圖片大小不可超過 16MB');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(ENV.IMGBB_API_KEY)}`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const result = await response.json();
  if (!response.ok || !result?.success) {
    const errMsg = result?.error?.message || 'ImgBB 圖床回應錯誤';
    throw new Error(`圖片上傳失敗：${errMsg}`);
  }

  const imageUrl = result?.data?.display_url || result?.data?.url;
  if (!imageUrl) {
    throw new Error('ImgBB 未回傳有效的圖片網址');
  }

  return imageUrl;
}
