/**
 * JobOrbit - Authentication Module
 * Fake login/register using localStorage
 */

const Auth = {
  STORAGE_KEY: 'joborbit_users',
  SESSION_KEY: 'joborbit_current_user',

  getUsers() {
    const users = localStorage.getItem(this.STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  },

  saveUsers(users) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  },

  register(name, email, password) {
    const users = this.getUsers();

    if (users.find(u => u.email === email)) {
      return { success: false, message: 'Email already registered. Please login instead.' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters.' };
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      phone: '',
      location: '',
      bio: '',
      skills: '',
      registeredAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);
    this.setCurrentUser(newUser);

    return { success: true, message: 'Registration successful! Welcome to JobOrbit.' };
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, message: 'Invalid email or password.' };
    }

    this.setCurrentUser(user);
    return { success: true, message: 'Login successful! Welcome back.' };
  },

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
  },

  setCurrentUser(user) {
    const sessionUser = { ...user };
    delete sessionUser.password;
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(sessionUser));
  },

  getCurrentUser() {
    const user = localStorage.getItem(this.SESSION_KEY);
    return user ? JSON.parse(user) : null;
  },

  isLoggedIn() {
    return this.getCurrentUser() !== null;
  },

  updateProfile(userId, data) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      return { success: false, message: 'User not found.' };
    }

    if (data.email && data.email !== users[index].email) {
      const emailTaken = users.find(u => u.email === data.email && u.id !== userId);
      if (emailTaken) {
        return { success: false, message: 'Email already in use by another account.' };
      }
    }

    users[index] = { ...users[index], ...data };
    this.saveUsers(users);
    this.setCurrentUser(users[index]);

    return { success: true, message: 'Profile updated successfully!' };
  },

  requireAuth(redirectUrl) {
    if (!this.isLoggedIn()) {
      window.location.href = redirectUrl || 'login.html';
      return false;
    }
    return true;
  }
};
