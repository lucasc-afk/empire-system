import { toPng } from 'html-to-image';

/**
 * Export a DOM element as high-resolution PNG and trigger download.
 */
export async function exportElementAsPng(element, filename = 'empire-document.png') {
  if (!element) {
    throw new Error('找不到要匯出的證件或圖卡元素');
  }

  const dataUrl = await toPng(element, {
    quality: 1,
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: '#060B16',
  });

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}
