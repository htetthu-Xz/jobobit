/**
 * JobOrbit - Profile Page
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!Auth.requireAuth('login.html')) return;

  await JobOrbit.loadJobs();
  const user = Auth.getCurrentUser();
  renderProfile(user);
  renderSavedJobs();
});

function renderProfile(user) {
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  document.getElementById('profileAvatar').textContent = initials;
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileMemberSince').textContent =
    'Member since ' + (user.registeredAt
      ? new Date(user.registeredAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : 'recently');

  document.getElementById('editName').value = user.name;
  document.getElementById('editEmail').value = user.email;
  document.getElementById('editPhone').value = user.phone || '';
  document.getElementById('editLocation').value = user.location || '';
  document.getElementById('editBio').value = user.bio || '';
  document.getElementById('editSkills').value = user.skills || '';

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const data = {
      name: document.getElementById('editName').value.trim(),
      email: document.getElementById('editEmail').value.trim(),
      phone: document.getElementById('editPhone').value.trim(),
      location: document.getElementById('editLocation').value.trim(),
      bio: document.getElementById('editBio').value.trim(),
      skills: document.getElementById('editSkills').value.trim()
    };

    if (!data.name || !data.email) {
      JobOrbit.showAlert('Name and email are required.', 'danger', 'profileAlert');
      return;
    }

    const result = Auth.updateProfile(user.id, data);

    if (result.success) {
      JobOrbit.showAlert(result.message, 'success', 'profileAlert');
      const updatedUser = Auth.getCurrentUser();
      document.getElementById('profileName').textContent = updatedUser.name;
      document.getElementById('profileEmail').textContent = updatedUser.email;
      JobOrbit.updateAuthNav();
    } else {
      JobOrbit.showAlert(result.message, 'danger', 'profileAlert');
    }
  });
}

function renderSavedJobs() {
  const container = document.getElementById('savedJobsContainer');
  const favJobs = Favorites.getFavoriteJobs(JobOrbit.jobs);
  const countEl = document.getElementById('savedJobsCount');

  if (countEl) countEl.textContent = favJobs.length;
  const countEl2 = document.getElementById('savedJobsCount2');
  if (countEl2) countEl2.textContent = favJobs.length;

  if (favJobs.length === 0) {
    container.innerHTML = `
      <p class="text-muted">No saved jobs yet. <a href="jobs.html">Browse jobs</a> to find opportunities.</p>
    `;
    return;
  }

  container.innerHTML = favJobs.slice(0, 4).map(job => `
    <div class="d-flex align-items-center justify-content-between py-2 border-bottom border-secondary">
      <div>
        <a href="job-details.html?id=${job.id}" class="text-light fw-bold">${job.title}</a>
        <p class="text-muted mb-0 small">${job.company} &middot; ${job.location}</p>
      </div>
      <span class="job-type-badge">${job.jobType}</span>
    </div>
  `).join('');
}
