/**
 * JobOrbit - Homepage
 */

document.addEventListener('DOMContentLoaded', async () => {
  await JobOrbit.loadJobs();

  renderCategories();
  renderLatestJobs();
  setupHeroSearch();
  renderStats();
});

function renderCategories() {
  const container = document.getElementById('categoriesContainer');
  if (!container) return;

  const categories = JobOrbit.getCategories();
  const categoryCounts = {};

  JobOrbit.jobs.forEach(job => {
    categoryCounts[job.category] = (categoryCounts[job.category] || 0) + 1;
  });

  container.innerHTML = categories.map((cat, index) => `
    <div class="col-6 col-md-4 col-lg-3 mb-4 fade-in fade-in-delay-${(index % 4) + 1}">
      <div class="category-card" data-category="${cat}">
        <div class="category-icon">
          <i class="fas ${JobOrbit.getCategoryIcon(cat)}"></i>
        </div>
        <h5>${cat}</h5>
        <p>${categoryCounts[cat]} jobs available</p>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const category = card.dataset.category;
      window.location.href = `jobs.html?category=${encodeURIComponent(category)}`;
    });
  });
}

function renderLatestJobs() {
  const container = document.getElementById('latestJobsContainer');
  if (!container) return;

  const latestJobs = [...JobOrbit.jobs]
    .sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate))
    .slice(0, 6);

  container.innerHTML = latestJobs.map(job => JobOrbit.createJobCard(job)).join('');
  JobOrbit.initFavoriteButtons();
}

function setupHeroSearch() {
  const form = document.getElementById('heroSearchForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('heroSearchTitle').value.trim();
    const location = document.getElementById('heroSearchLocation').value.trim();

    const params = [];
    if (title) params.push(`title=${encodeURIComponent(title)}`);
    if (location) params.push(`location=${encodeURIComponent(location)}`);

    if (params.length > 0) {
      window.location.href = 'jobs.html?' + params.join('&');
    } else {
      window.location.href = 'jobs.html';
    }
  });
}

function renderStats() {
  const totalJobs = document.getElementById('statJobs');
  const totalCompanies = document.getElementById('statCompanies');
  const totalCategories = document.getElementById('statCategories');

  if (totalJobs) totalJobs.textContent = JobOrbit.jobs.length + '+';

  if (totalCompanies) {
    const companies = new Set(JobOrbit.jobs.map(j => j.company));
    totalCompanies.textContent = companies.size + '+';
  }

  if (totalCategories) {
    totalCategories.textContent = JobOrbit.getCategories().length + '+';
  }
}
