import { describe, it, expect } from 'vitest';
import { validateGitHubUrl } from '../utils/urlValidator';

describe('validateGitHubUrl', () => {
  it('validates a standard https github repository url', () => {
    const res = validateGitHubUrl('https://github.com/octocat/hello-python');
    expect(res.isValid).toBe(true);
    expect(res.error).toBeNull();
    expect(res.owner).toBe('octocat');
    expect(res.repo).toBe('hello-python');
    expect(res.cleanUrl).toBe('https://github.com/octocat/hello-python');
  });

  it('validates www.github.com domain and strips .git suffix', () => {
    const res = validateGitHubUrl('https://www.github.com/pallets/flask.git');
    expect(res.isValid).toBe(true);
    expect(res.owner).toBe('pallets');
    expect(res.repo).toBe('flask');
    expect(res.cleanUrl).toBe('https://github.com/pallets/flask');
  });

  it('handles trailing slashes cleanly', () => {
    const res = validateGitHubUrl('https://github.com/fastapi/fastapi/');
    expect(res.isValid).toBe(true);
    expect(res.owner).toBe('fastapi');
    expect(res.repo).toBe('fastapi');
    expect(res.cleanUrl).toBe('https://github.com/fastapi/fastapi');
  });

  it('rejects empty and whitespace-only strings', () => {
    const emptyRes = validateGitHubUrl('');
    expect(emptyRes.isValid).toBe(false);
    expect(emptyRes.error).toContain('enter a GitHub');

    const spaceRes = validateGitHubUrl('   ');
    expect(spaceRes.isValid).toBe(false);
    expect(spaceRes.error).toContain('cannot be empty');
  });

  it('rejects non-https protocols', () => {
    const sshRes = validateGitHubUrl('git@github.com:octocat/hello-python.git');
    expect(sshRes.isValid).toBe(false);
    expect(sshRes.error).toContain('must start with https://');
  });

  it('rejects non-github domains', () => {
    const gitlabRes = validateGitHubUrl('https://gitlab.com/octocat/hello-python');
    expect(gitlabRes.isValid).toBe(false);
    expect(gitlabRes.error).toContain('Only public repositories hosted on github.com');
  });

  it('rejects incomplete repository paths', () => {
    const userOnlyRes = validateGitHubUrl('https://github.com/octocat');
    expect(userOnlyRes.isValid).toBe(false);
    expect(userOnlyRes.error).toContain('Invalid GitHub URL format');
  });

  it('rejects malformed URLs', () => {
    const malformedRes = validateGitHubUrl('https://');
    expect(malformedRes.isValid).toBe(false);
  });
});
