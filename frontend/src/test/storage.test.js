import { describe, it, expect, beforeEach } from 'vitest';
import {
  getRecentRepositories,
  saveRecentRepository,
  clearRecentRepositories,
} from '../utils/storage';

describe('LocalStorage repository history manager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns empty array when storage is empty', () => {
    expect(getRecentRepositories()).toEqual([]);
  });

  it('saves repository and retrieves it', () => {
    const saved = saveRecentRepository({
      repository_url: 'https://github.com/octocat/hello-python',
      repository_name: 'octocat/hello-python',
      description: 'A sample repo',
    });

    expect(saved.length).toBe(1);
    expect(saved[0].repository_name).toBe('octocat/hello-python');

    const retrieved = getRecentRepositories();
    expect(retrieved.length).toBe(1);
    expect(retrieved[0].repository_url).toBe('https://github.com/octocat/hello-python');
  });

  it('deduplicates repositories and keeps the newest at the top', () => {
    saveRecentRepository({
      repository_url: 'https://github.com/pallets/flask',
      repository_name: 'pallets/flask',
    });
    saveRecentRepository({
      repository_url: 'https://github.com/fastapi/fastapi',
      repository_name: 'fastapi/fastapi',
    });
    // Re-save flask
    const updated = saveRecentRepository({
      repository_url: 'https://github.com/pallets/flask',
      repository_name: 'pallets/flask',
    });

    expect(updated.length).toBe(2);
    expect(updated[0].repository_name).toBe('pallets/flask');
    expect(updated[1].repository_name).toBe('fastapi/fastapi');
  });

  it('clears repositories from storage', () => {
    saveRecentRepository({
      repository_url: 'https://github.com/pallets/flask',
      repository_name: 'pallets/flask',
    });
    const result = clearRecentRepositories();
    expect(result).toEqual([]);
    expect(getRecentRepositories()).toEqual([]);
  });
});
