/**
 * JobOrbit - Jobs Listing Page
 */

let currentPage = 1;
const jobsPerPage = 9;

document.addEventListener('DOMContentLoaded', async () => {
  await JobOrbit.loadJobs();

  const titleParam = JobOrbit.getUrlParam('title') || '';
  const locationParam = JobOrbit.getUrlParam('location') || '';
  const categoryParam = JobOrbit.getUrlParam('category') || '';

  if (titleParam) document.getElementById('searchTitle').value = titleParam;
  if (locationParam) document.getElementById('searchLocation').value = locationParam;

  renderCategoryFilters(categoryParam);
  filterAndRenderJobs(titleParam, locationParam, categoryParam);

  document.getElementById('jobSearchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    currentPage = 1;
    const title = document.getElementById('searchTitle').value.trim();
    const location = document.getElementById('searchLocation').value.trim();
    const category = getSelectedCategory();
    filterAndRenderJobs(title, location, category);
  });

  document.getElementById('clearFilters').addEventListener('click', () => {
    document.getElementById('searchTitle').value = '';
    document.getElementById('searchLocation').value = '';
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = false);
    currentPage = 1;
    filterAndRenderJobs('', '', '');
  });
});

function renderCategoryFilters(selectedCategory) {
  const container = document.getElementById('categoryFilters');
  if (!container) return;

  const categories = JobOrbit.getCategories();
  container.innerHTML = categories.map(cat => `
    <div class="form-check mb-2">
      <input class="form-check-input category-filter" type="radio" name="category"
             id="cat-${cat.replace(/\s/g, '')}" value="${cat}"
             ${cat === selectedCategory ? 'checked' : ''}>
      <label class="form-check-label" for="cat-${cat.replace(/\s/g, '')}">${cat}</label>
    </div>
  `).join('');

  container.querySelectorAll('.category-filter').forEach(cb => {
    cb.addEventListener('change', () => {
      currentPage = 1;
      const title = document.getElementById('searchTitle').value.trim();
      const location = document.getElementById('searchLocation').value.trim();
      filterAndRenderJobs(title, location, getSelectedCategory());
    });
  });
}

function getSelectedCategory() {
  const checked = document.querySelector('.category-filter:checked');
  return checked ? checked.value : '';
}

function filterAndRenderJobs(title, location, category) {
  const filtered = JobOrbit.searchJobs(title, location, category);
  const resultsCount = document.getElementById('resultsCount');
  if (resultsCount) {
    resultsCount.textContent = `Showing ${filtered.length} job${filtered.length !== 1 ? 's' : ''}`;
  }

  renderJobsPaginated(filtered);
}

function renderJobsPaginated(jobs) {
  const container = document.getElementById('jobsContainer');
  const pagination = document.getElementById('pagination');
  if (!container) return;

  if (jobs.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <i class="fas fa-search"></i>
          <h3>No jobs found</h3>
          <p>Try adjusting your search filters or browse all jobs.</p>
          <a href="jobs.html" class="btn btn-accent">View All Jobs</a>
        </div>
      </div>
    `;
    if (pagination) pagination.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(jobs.length / jobsPerPage) || 1;
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  const start = (currentPage - 1) * jobsPerPage;
  const pageJobs = jobs.slice(start, start + jobsPerPage);

  container.innerHTML = pageJobs.map(job => JobOrbit.createJobCard(job)).join('');
  JobOrbit.initFavoriteButtons();

  if (pagination) {
    pagination.innerHTML = '';
    if (totalPages > 1) {
      let paginationHTML = '';

      paginationHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
          <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
        </li>
      `;

      for (let i = 1; i <= totalPages; i++) {
        paginationHTML += `
          <li class="page-item ${i === currentPage ? 'active' : ''}">
            <a class="page-link" href="#" data-page="${i}">${i}</a>
          </li>
        `;
      }

      paginationHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
          <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
        </li>
      `;

      pagination.innerHTML = paginationHTML;

      pagination.querySelectorAll('.page-link').forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const page = parseInt(link.dataset.page);
          if (page >= 1 && page <= totalPages) {
            currentPage = page;
            const title = document.getElementById('searchTitle').value.trim();
            const location = document.getElementById('searchLocation').value.trim();
            const category = getSelectedCategory();
            filterAndRenderJobs(title, location, category);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      });
    }
  }
}
