'use client';

/**
 * Shared image resize utility for OCR/VLM processing.
 *
 * PERF OPTIMIZATION: Reduces image payload size before sending to AI vision models.
 * A typical 5MB phone photo becomes ~200KB after resize (1280px JPEG q=0.8),
 * which dramatically reduces VLM processing time and prevents timeout errors.
 *
 * Used by:
 * - ai-features-view.tsx (Prescription OCR)
 * - stock-receiving-view.tsx (Delivery Scan Image)
 * - ai-agents-view.tsx (Invoice Parser image upload)
 * - bulk-import-view.tsx (Bulk Processor image upload)
 * - bulk-processor-view.tsx (Bulk Upload image)
 */

export function resizeImageForOCR(
  file: File | Blob,
  maxDim: number = 1280,
  quality: number = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // JPEG keeps the payload small. PNG originals get re-encoded as JPEG.
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
