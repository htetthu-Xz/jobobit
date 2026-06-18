/**
 * JobOrbit - Login Page
 */

document.addEventListener('DOMContentLoaded', () => {
  if (Auth.isLoggedIn()) {
    window.location.href = 'profile.html';
    return;
  }

  const form = document.getElementById('loginForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
      JobOrbit.showAlert('Please fill in all fields.', 'danger', 'loginAlert');
      return;
    }

    const result = Auth.login(email, password);

    if (result.success) {
      JobOrbit.showAlert(result.message, 'success', 'loginAlert');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } else {
      JobOrbit.showAlert(result.message, 'danger', 'loginAlert');
    }
  });
});
