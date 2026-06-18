/**
 * JobOrbit - Utility Functions
 * Shared helpers used across all pages
 */

const JobOrbit = {
  jobs: [],

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },

  async loadJobs() {
    if (this.jobs.length > 0) return this.jobs;
    try {
      const response = await fetch('data/jobs.json');
      this.jobs = await response.json();
      return this.jobs;
    } catch (error) {
      console.error('Failed to load jobs:', error);
      return [];
    }
  },

  getJobById(id) {
    return this.jobs.find(job => job.id === parseInt(id));
  },

  getCategories() {
    const categories = [...new Set(this.jobs.map(job => job.category))];
    return categories.sort();
  },

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  getJobTypeClass(jobType) {
    const types = {
      'Full-time': 'bg-success',
      'Part-time': 'bg-warning text-dark',
      'Contract': 'bg-info text-dark',
      'Remote': 'bg-primary'
    };
    return types[jobType] || 'bg-secondary';
  },

  getCategoryIcon(category) {
    const icons = {
      'Technology': 'fa-laptop-code',
      'Design': 'fa-palette',
      'Marketing': 'fa-bullhorn',
      'Data Science': 'fa-chart-line',
      'Management': 'fa-tasks',
      'Human Resources': 'fa-users',
      'Sales': 'fa-handshake',
      'Finance': 'fa-calculator',
      'Customer Service': 'fa-headset',
      'Legal': 'fa-gavel'
    };
    return icons[category] || 'fa-briefcase';
  },

  searchJobs(title, location, category) {
    return this.jobs.filter(job => {
      const matchTitle = !title || job.title.toLowerCase().includes(title.toLowerCase()) ||
                         job.company.toLowerCase().includes(title.toLowerCase());
      const matchLocation = !location || job.location.toLowerCase().includes(location.toLowerCase());
      const matchCategory = !category || job.category === category;
      return matchTitle && matchLocation && matchCategory;
    });
  },

  createJobCard(job) {
    const isFav = Favorites.isFavorite(job.id);
    const title = this.escapeHtml(job.title);
    const company = this.escapeHtml(job.company);
    const location = this.escapeHtml(job.location);
    const salary = this.escapeHtml(job.salary);
    const jobType = this.escapeHtml(job.jobType);
    return `
      <div class="col-md-6 col-lg-4 mb-4 fade-in">
        <div class="job-card">
          <div class="job-card-header">
            <div class="job-logo">
              <i class="fas ${job.logo}"></i>
            </div>
            <button class="fav-btn ${isFav ? 'active' : ''}" data-id="${job.id}" title="Save to favorites">
              <i class="fas fa-star"></i>
            </button>
          </div>
          <h5><a href="job-details.html?id=${job.id}">${title}</a></h5>
          <p class="job-company">${company}</p>
          <div class="job-meta">
            <span><i class="fas fa-map-marker-alt"></i> ${location}</span>
            <span><i class="fas fa-dollar-sign"></i> ${salary}</span>
          </div>
          <span class="job-type-badge">${jobType}</span>
          <div class="job-card-footer">
            <span class="job-posted">${this.formatDate(job.postedDate)}</span>
            <a href="job-details.html?id=${job.id}" class="btn btn-sm btn-primary">View Details</a>
          </div>
        </div>
      </div>
    `;
  },

  showAlert(message, type, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const alertClass = type === 'success' ? 'alert-success-custom' : 'alert-danger-custom';
    container.innerHTML = `
      <div class="alert alert-custom ${alertClass} alert-dismissible fade show" role="alert">
        ${message}
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
      </div>
    `;

    setTimeout(() => {
      const alert = container.querySelector('.alert');
      if (alert) {
        const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
        bsAlert.close();
      }
    }, 4000);
  },

  getUrlParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  },

  setActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-nav .nav-link[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('http')) return;
      const linkPage = href.split('?')[0];
      if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
        link.classList.add('active');
      }
    });
  },

  updateFavBadge() {
    const badge = document.getElementById('favCount');
    if (badge) {
      const count = Favorites.getAll().length;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline' : 'none';
    }
  },

  updateAuthNav() {
    const authNav = document.getElementById('authNav');
    if (!authNav) return;

    const user = Auth.getCurrentUser();
    if (user) {
      authNav.innerHTML = `
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
            <i class="fas fa-user-circle"></i> ${user.name.split(' ')[0]}
          </a>
          <ul class="dropdown-menu dropdown-menu-dark dropdown-menu-end">
            <li><a class="dropdown-item" href="profile.html"><i class="fas fa-user me-2"></i>Profile</a></li>
            <li><a class="dropdown-item" href="favorites.html"><i class="fas fa-star me-2"></i>Favorites</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="#" id="logoutBtn"><i class="fas fa-sign-out-alt me-2"></i>Logout</a></li>
          </ul>
        </li>
      `;
      document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
        window.location.href = 'index.html';
      });
    } else {
      authNav.innerHTML = `
        <li class="nav-item">
          <a class="nav-link" href="login.html"><i class="fas fa-sign-in-alt"></i> Login</a>
        </li>
        <li class="nav-item">
          <a class="nav-link btn btn-primary btn-sm ms-2 px-3" href="register.html">Register</a>
        </li>
      `;
    }
  },

  initFavoriteButtons() {
    document.querySelectorAll('.fav-btn:not([data-bound])').forEach(btn => {
      btn.setAttribute('data-bound', 'true');
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const jobId = parseInt(btn.dataset.id);
        const isFav = Favorites.toggle(jobId);
        btn.classList.toggle('active', isFav);
        this.updateFavBadge();
      });
    });
  }
};
