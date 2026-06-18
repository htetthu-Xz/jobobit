/**
 * JobOrbit - Job Details Page
 */

document.addEventListener('DOMContentLoaded', async () => {
  await JobOrbit.loadJobs();

  const jobId = JobOrbit.getUrlParam('id');
  if (!jobId) {
    window.location.href = 'jobs.html';
    return;
  }

  const job = JobOrbit.getJobById(jobId);
  if (!job) {
    const relatedSection = document.getElementById('relatedSection');
    if (relatedSection) relatedSection.style.display = 'none';
    document.getElementById('jobDetailContainer').innerHTML = `
      <div class="empty-state">
        <i class="fas fa-exclamation-circle"></i>
        <h3>Job Not Found</h3>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <a href="jobs.html" class="btn btn-accent">Browse Jobs</a>
      </div>
    `;
    return;
  }

  renderJobDetails(job);
  renderRelatedJobs(job);
});

function renderJobDetails(job) {
  const container = document.getElementById('jobDetailContainer');
  const isFav = Favorites.isFavorite(job.id);
  const title = JobOrbit.escapeHtml(job.title);
  const company = JobOrbit.escapeHtml(job.company);
  const location = JobOrbit.escapeHtml(job.location);
  const salary = JobOrbit.escapeHtml(job.salary);
  const jobType = JobOrbit.escapeHtml(job.jobType);
  const category = JobOrbit.escapeHtml(job.category);
  const description = JobOrbit.escapeHtml(job.description);

  container.innerHTML = `
    <div class="job-detail-card fade-in">
      <div class="job-detail-header">
        <div class="d-flex align-items-center gap-3">
          <div class="job-detail-logo">
            <i class="fas ${job.logo}"></i>
          </div>
          <div class="job-detail-info">
            <h2>${title}</h2>
            <p class="text-secondary mb-0">${company}</p>
          </div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-light fav-btn-detail ${isFav ? 'active' : ''}" id="favBtnDetail" data-id="${job.id}">
            <i class="fas fa-star me-1"></i> ${isFav ? 'Saved' : 'Save Job'}
          </button>
          <a href="jobs.html" class="btn btn-outline-light">
            <i class="fas fa-arrow-left me-1"></i> Back
          </a>
        </div>
      </div>

      <div class="job-detail-meta">
        <div><i class="fas fa-map-marker-alt"></i> ${location}</div>
        <div><i class="fas fa-dollar-sign"></i> ${salary}</div>
        <div><i class="fas fa-briefcase"></i> ${jobType}</div>
        <div><i class="fas fa-tag"></i> ${category}</div>
        <div><i class="fas fa-clock"></i> Posted ${JobOrbit.formatDate(job.postedDate)}</div>
      </div>

      <div class="job-detail-section">
        <h4><i class="fas fa-info-circle me-2"></i>Job Description</h4>
        <p>${description}</p>
      </div>

      <div class="job-detail-section">
        <h4><i class="fas fa-clipboard-list me-2"></i>Requirements</h4>
        <ul class="requirements-list">
          ${job.requirements.map(req => `<li><i class="fas fa-check-circle"></i> ${JobOrbit.escapeHtml(req)}</li>`).join('')}
        </ul>
      </div>

      <div class="d-flex gap-3 mt-4">
        <button class="btn btn-accent btn-lg" id="applyBtn">
          <i class="fas fa-paper-plane me-2"></i>Apply Now
        </button>
        <button class="btn btn-outline-light btn-lg fav-btn-detail ${isFav ? 'active' : ''}" data-id="${job.id}">
          <i class="fas fa-star me-2"></i>${isFav ? 'Saved to Favorites' : 'Save to Favorites'}
        </button>
      </div>
    </div>
  `;

  document.title = `${job.title} - JobOrbit`;

  document.querySelectorAll('.fav-btn-detail').forEach(btn => {
    btn.addEventListener('click', () => {
      const isNowFav = Favorites.toggle(job.id);
      document.querySelectorAll('.fav-btn-detail').forEach(b => {
        b.classList.toggle('active', isNowFav);
        if (b.id === 'favBtnDetail') {
          b.innerHTML = `<i class="fas fa-star me-1"></i> ${isNowFav ? 'Saved' : 'Save Job'}`;
        } else {
          b.innerHTML = `<i class="fas fa-star me-2"></i>${isNowFav ? 'Saved to Favorites' : 'Save to Favorites'}`;
        }
      });
      JobOrbit.updateFavBadge();
    });
  });

  document.getElementById('applyBtn').addEventListener('click', () => {
    if (!Auth.isLoggedIn()) {
      JobOrbit.showAlert('Please login to apply for this job.', 'danger', 'applyAlert');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);
      return;
    }
    JobOrbit.showAlert('Application submitted successfully! The company will contact you soon.', 'success', 'applyAlert');
  });
}

function renderRelatedJobs(currentJob) {
  const container = document.getElementById('relatedJobsContainer');
  if (!container) return;

  const related = JobOrbit.jobs
    .filter(j => j.category === currentJob.category && j.id !== currentJob.id)
    .slice(0, 3);

  if (related.length === 0) {
    document.getElementById('relatedSection').style.display = 'none';
    return;
  }

  container.innerHTML = related.map(job => JobOrbit.createJobCard(job)).join('');
  JobOrbit.initFavoriteButtons();
}
