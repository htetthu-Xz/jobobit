/**
 * JobOrbit - Favorites Module
 * Save favorite jobs using localStorage
 */

const Favorites = {
  STORAGE_KEY: 'joborbit_favorites',

  getAll() {
    const favs = localStorage.getItem(this.STORAGE_KEY);
    return favs ? JSON.parse(favs) : [];
  },

  save(favorites) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
  },

  isFavorite(jobId) {
    return this.getAll().includes(parseInt(jobId));
  },

  add(jobId) {
    const favorites = this.getAll();
    const id = parseInt(jobId);
    if (!favorites.includes(id)) {
      favorites.push(id);
      this.save(favorites);
    }
    return true;
  },

  remove(jobId) {
    let favorites = this.getAll();
    favorites = favorites.filter(id => id !== parseInt(jobId));
    this.save(favorites);
    return false;
  },

  toggle(jobId) {
    if (this.isFavorite(jobId)) {
      this.remove(jobId);
      return false;
    }
    this.add(jobId);
    return true;
  },

  getFavoriteJobs(allJobs) {
    const favIds = this.getAll();
    return allJobs.filter(job => favIds.includes(job.id));
  },

  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
  }
};
