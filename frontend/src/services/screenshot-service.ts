import { apiClient } from '@/lib/api-client';
import type { ScreenshotAnalysisResponse } from '@/types';

export const screenshotService = {
  /**
   * Upload error screenshot terminal details to correlate with active incidents using Gemini Vision.
   */
  analyzeScreenshot: async (file: File, context?: string): Promise<ScreenshotAnalysisResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    if (context) {
      formData.append('context', context);
    }

    const response = await apiClient.post<ScreenshotAnalysisResponse>('/analyze/screenshot', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
