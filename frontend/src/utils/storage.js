/**
 * Local storage manager for recent repositories.
 * Follows architecture.md 11.3 (bounded size, safe failure, clear action).
 */

const STORAGE_KEY = 'repoquest_recent_repos';
const MAX_HISTORY_ITEMS = 10;

export function getRecentRepositories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.repositories)) {
      return parsed.repositories;
    }
    return [];
  } catch (err) {
    console.warn('LocalStorage unavailable or corrupt:', err);
    return [];
  }
}

export function saveRecentRepository(repo) {
  try {
    const current = getRecentRepositories();
    // Deduplicate by repository_url
    const filtered = current.filter(
      (item) => item.repository_url.toLowerCase() !== repo.repository_url.toLowerCase()
    );

    const updated = [
      {
        repository_url: repo.repository_url,
        repository_name: repo.repository_name || `${repo.owner}/${repo.name}`,
        description: repo.description || 'Public Python repository',
        last_opened_at: new Date().toISOString(),
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS);

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        repositories: updated,
      })
    );
    return updated;
  } catch (err) {
    console.warn('Could not save to LocalStorage:', err);
    return [];
  }
}

export function clearRecentRepositories() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  } catch (err) {
    console.warn('Could not clear LocalStorage:', err);
    return [];
  }
}
