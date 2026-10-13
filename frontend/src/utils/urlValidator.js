/**
 * Validates and parses public GitHub repository URLs.
 * Enforces rules defined in prd.md F-01 and architecture.md 12.1.
 */

export function validateGitHubUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return {
      isValid: false,
      error: 'Please enter a GitHub repository URL.',
      owner: null,
      repo: null,
    };
  }

  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return {
      isValid: false,
      error: 'Repository URL cannot be empty.',
      owner: null,
      repo: null,
    };
  }

  // Reject unsupported protocols
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
    return {
      isValid: false,
      error: 'URL must start with https:// (e.g. https://github.com/owner/repository).',
      owner: null,
      repo: null,
    };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      isValid: false,
      error: 'Malformed URL. Please enter a valid URL.',
      owner: null,
      repo: null,
    };
  }

  // Only github.com is supported in MVP
  const host = parsed.hostname.toLowerCase();
  if (host !== 'github.com' && host !== 'www.github.com') {
    return {
      isValid: false,
      error: 'Only public repositories hosted on github.com are supported in Version 1.0.',
      owner: null,
      repo: null,
    };
  }

  // Path must contain at least owner and repo: /owner/repo
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length < 2) {
    return {
      isValid: false,
      error: 'Invalid GitHub URL format. Expected: https://github.com/owner/repository',
      owner: null,
      repo: null,
    };
  }

  const owner = segments[0];
  let repo = segments[1];

  // Strip trailing .git if present
  if (repo.endsWith('.git')) {
    repo = repo.slice(0, -4);
  }

  if (!owner || !repo) {
    return {
      isValid: false,
      error: 'Could not extract repository owner or name.',
      owner: null,
      repo: null,
    };
  }

  return {
    isValid: true,
    error: null,
    owner,
    repo,
    cleanUrl: `https://github.com/${owner}/${repo}`,
  };
}
