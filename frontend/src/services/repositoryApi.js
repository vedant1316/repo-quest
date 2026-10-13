/**
 * Repository analysis service.
 * In Phase 1, supports both live backend calls and demonstrable test fixture states.
 */

import { SAMPLE_ANALYSIS, PARTIAL_SAMPLE_ANALYSIS } from '../fixtures/sampleAnalysis';
import { request } from './api';

export const repositoryApi = {
  /**
   * Request repository analysis.
   * If in development/test fixture mode or backend is absent, provides realistic demonstration.
   */
  async analyze(repositoryUrl, revision = null, forceState = 'ready') {
    // Check if live backend URL is explicitly configured
    if (import.meta.env.VITE_USE_LIVE_BACKEND === 'true') {
      return await request('/repositories/analyze', {
        method: 'POST',
        body: JSON.stringify({ repository_url: repositoryUrl, revision }),
      });
    }

    // Phase 1 Prototype Demonstration: Simulate network processing stages
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (forceState === 'failed') {
      throw new Error(
        'Failed to retrieve repository: The repository does not exist, is private, or exceeded the 100-file analysis limit.'
      );
    }

    if (forceState === 'partial') {
      return {
        ...PARTIAL_SAMPLE_ANALYSIS,
        repository: {
          ...PARTIAL_SAMPLE_ANALYSIS.repository,
          html_url: repositoryUrl,
        },
      };
    }

    // Default 'ready' response with user's requested URL reflected
    return {
      ...SAMPLE_ANALYSIS,
      repository: {
        ...SAMPLE_ANALYSIS.repository,
        html_url: repositoryUrl,
      },
    };
  },

  /**
   * Fetch specific file source.
   */
  async getFile(analysisId, filePath) {
    if (import.meta.env.VITE_USE_LIVE_BACKEND === 'true') {
      return await request(`/analyses/${analysisId}/files/${encodeURIComponent(filePath)}`);
    }
    const found = SAMPLE_ANALYSIS.files.find((f) => f.path === filePath);
    if (!found) {
      throw new Error(`File ${filePath} not found in analysis.`);
    }
    return found;
  },
};
