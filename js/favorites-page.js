/**
 * JobOrbit - Favorites Page
 */

document.addEventListener('DOMContentLoaded', async () => {
  await JobOrbit.loadJobs();
  renderFavorites();
});

function renderFavorites() {
  const container = document.getElementById('favoritesContainer');
  const favJobs = Favorites.getFavoriteJobs(JobOrbit.jobs);

  if (favJobs.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <i class="fas fa-star"></i>
          <h3>No Favorite Jobs Yet</h3>
          <p>Start exploring jobs and save the ones you like by clicking the star icon.</p>
          <a href="jobs.html" class="btn btn-accent">Browse Jobs</a>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = favJobs.map(job => JobOrbit.createJobCard(job)).join('');
  JobOrbit.initFavoriteButtons();
}
