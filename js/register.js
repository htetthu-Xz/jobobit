/**
 * JobOrbit - Register Page
 */

document.addEventListener('DOMContentLoaded', () => {
  if (Auth.isLoggedIn()) {
    window.location.href = 'profile.html';
    return;
  }

  const form = document.getElementById('registerForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (!name || !email || !password || !confirmPassword) {
      JobOrbit.showAlert('Please fill in all fields.', 'danger', 'registerAlert');
      return;
    }

    if (password !== confirmPassword) {
      JobOrbit.showAlert('Passwords do not match.', 'danger', 'registerAlert');
      return;
    }

    const result = Auth.register(name, email, password);

    if (result.success) {
      JobOrbit.showAlert(result.message, 'success', 'registerAlert');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1500);
    } else {
      JobOrbit.showAlert(result.message, 'danger', 'registerAlert');
    }
  });
});
