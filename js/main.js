// Update navigation bar with login/signup or user dropdown
function updateNavigation() {
  const navAuth = document.getElementById("nav-auth");
  if (!navAuth) return;
  navAuth.innerHTML = "";
  if (userRole && userRole !== ROLES.GUEST) {
    // User dropdown with delayed menu appearance
    const dropdown = document.createElement("div");
    dropdown.className = "relative group";
    dropdown.innerHTML = `
      <button id="user-menu-btn" class="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold">
        <span class="gradient-text">${currentUser?.name || "User"}</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>
      </button>
      <div id="user-dropdown-menu" class="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 pointer-events-none transition-opacity z-50">
        <a href="profile.html" class="block px-4 py-2 hover:bg-indigo-50">Profile</a>
        <button id="logout-btn" class="w-full text-left px-4 py-2 hover:bg-indigo-50">Logout</button>
      </div>
    `;
    navAuth.appendChild(dropdown);
    setTimeout(() => {
      const logoutBtn = document.getElementById("logout-btn");
      if (logoutBtn) logoutBtn.onclick = logout;
      // Add delay for dropdown menu
      const userMenuBtn = document.getElementById("user-menu-btn");
      const userDropdownMenu = document.getElementById("user-dropdown-menu");
      let dropdownTimeout;
      if (userMenuBtn && userDropdownMenu) {
        let hideTimeout;
        userMenuBtn.addEventListener("mouseenter", () => {
          dropdownTimeout = setTimeout(() => {
            userDropdownMenu.classList.remove("opacity-0", "pointer-events-none");
            userDropdownMenu.classList.add("opacity-100", "pointer-events-auto");
          }, 700); // 700ms delay for easier access
        });
        userMenuBtn.addEventListener("mouseleave", () => {
          clearTimeout(dropdownTimeout);
          hideTimeout = setTimeout(() => {
            userDropdownMenu.classList.add("opacity-0", "pointer-events-none");
            userDropdownMenu.classList.remove("opacity-100", "pointer-events-auto");
          }, 800); // 800ms delay before hiding
        });
        userDropdownMenu.addEventListener("mouseenter", () => {
          clearTimeout(hideTimeout);
        });
        userDropdownMenu.addEventListener("mouseleave", () => {
          hideTimeout = setTimeout(() => {
            userDropdownMenu.classList.add("opacity-0", "pointer-events-none");
            userDropdownMenu.classList.remove("opacity-100", "pointer-events-auto");
          }, 800); // 800ms delay before hiding
        });
      }
    }, 0);
  } else {
    // Login/Signup buttons
    navAuth.innerHTML = `
      <button id="open-login-modal" class="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition">Login</button>
      <a href="signup.html" class="px-4 py-2 rounded-lg border border-indigo-600 text-indigo-600 font-semibold hover:bg-indigo-50 transition">Sign up</a>
    `;
    setTimeout(() => {
      const openLogin = document.getElementById("open-login-modal");
      if (openLogin) openLogin.onclick = () => showLoginModal();
    }, 0);
  }
}

function showLoginModal() {
  document.getElementById("login-modal").classList.remove("hidden");
}
function hideLoginModal() {
  document.getElementById("login-modal").classList.add("hidden");
}

function setupLoginModal() {
  const closeBtn = document.getElementById("close-login-modal");
  if (closeBtn) closeBtn.onclick = hideLoginModal;
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;
      const success = await login(email, password);
      if (success) {
        hideLoginModal();
        updateNavigation();
        location.reload();
      } else {
        alert("Invalid credentials. Please try again.");
      }
    };
  }
}
/* ================================
   Global State & Roles
================================= */
let currentUser = null;
let userRole = null;

const ROLES = {
  STUDENT: "student",
  FACULTY: "faculty",
  ADMIN: "admin",
  GUEST: "guest",
};

const PERMISSIONS = {
  [ROLES.GUEST]: ["view_home", "view_academics"],
  [ROLES.STUDENT]: ["view_home", "view_academics", "view_faculty_directory", "view_profile"],
  [ROLES.FACULTY]: ["view_home", "view_academics", "view_student_directory", "view_faculty_directory", "manage_attendance", "view_analytics", "view_profile"],
  [ROLES.ADMIN]: ["view_home", "view_academics", "view_student_directory", "view_faculty_directory", "manage_users", "manage_system", "view_analytics", "view_profile"],
};



/* ================================
   Authentication & Session
================================= */

async function login(email, password) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok) {
      currentUser = data.user;
      userRole = data.user.role;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      localStorage.setItem("userRole", userRole);
      return true;
    } else {
      return false;
    }
  } catch (err) {
    return false;
  }
}

function logout() {
  currentUser = null;
  userRole = null;
  localStorage.clear();
  window.location.href = "index.html";
}

function initializeSession() {
  const savedUser = localStorage.getItem("currentUser");
  const savedRole = localStorage.getItem("userRole");

  if (savedUser && savedRole) {
    currentUser = JSON.parse(savedUser);
    userRole = savedRole;
  }
  updateNavigation();
}

/* ================================
   Permission & Access Control
================================= */

function isLoggedIn() {
  return currentUser !== null && userRole !== null;
}

function hasPermission(permission) {
  if (!isLoggedIn()) return false;
  const userPermissions = PERMISSIONS[userRole] || [];
  return userPermissions.includes(permission);
}

function checkAccess(requiredPermission, redirectUrl = 'index.html') {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  if (!hasPermission(requiredPermission)) {
    alert('Access denied. You do not have permission to access this page.');
    window.location.href = redirectUrl;
    return false;
  }
  return true;
}

function getRoleBasedContent() {
  if (!isLoggedIn()) return null;
  
  const roleContent = {
    [ROLES.STUDENT]: {
      dashboard: 'student-dashboard',
      projects: 'student-view',
      attendance: 'student-view',
      analytics: null // No access
    },
    [ROLES.FACULTY]: {
      dashboard: 'faculty-dashboard', 
      projects: 'faculty-view',
      attendance: 'faculty-view',
      analytics: 'faculty-card'
    },
    [ROLES.ADMIN]: {
      dashboard: 'faculty-dashboard', // Same as faculty
      projects: 'faculty-view',
      attendance: 'faculty-view', 
      analytics: 'admin-card'
    }
  };
  
  return roleContent[userRole] || null;
}

function showRoleBasedContent(pageType) {
  const roleContent = getRoleBasedContent();
  if (!roleContent) return;
  
  const contentId = roleContent[pageType];
  if (contentId) {
    // Hide all role-based content first
    document.querySelectorAll('[id$="-dashboard"], [id$="-view"], [id$="-card"]').forEach(el => {
      el.style.display = 'none';
    });
    
    // Show appropriate content
    const targetElement = document.getElementById(contentId);
    if (targetElement) {
      targetElement.style.display = 'block';
    }
  }
}

/* ================================
   UI Enhancements
================================= */
class AnimationManager {
  constructor() {
    this.observer = null;
    this.init();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupScrollProgress();
    this.typingEffect(".typing-effect");
    this.counterEffect(".counter");
  }

  setupIntersectionObserver() {
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
          this.observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll(".fade-in, .slide-in, .scale-in").forEach((el) => {
      this.observer.observe(el);
    });
  }

  setupScrollProgress() {
    const progressBar = document.querySelector(".scroll-progress");
    if (!progressBar) return;

    window.addEventListener("scroll", () => {
      const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
      progressBar.style.width = `${scrollPercent}%`;
    });
  }

  typingEffect(selector) {
    document.querySelectorAll(selector).forEach((el) => {
      const text = el.dataset.text || el.textContent;
      el.textContent = "";
      let i = 0;
      const interval = setInterval(() => {
        el.textContent += text[i];
        i++;
        if (i >= text.length) clearInterval(interval);
      }, 60);
    });
  }

  counterEffect(selector) {
    document.querySelectorAll(selector).forEach((el) => {
      const target = +el.dataset.target || 0;
      let count = 0;
      const step = target / 100;
      const interval = setInterval(() => {
        count += step;
        el.textContent = Math.floor(count);
        if (count >= target) {
          el.textContent = target;
          clearInterval(interval);
        }
      }, 20);
    });
  }
}

/* ================================
   Floating Action Button
================================= */
function initFAB() {
  const fab = document.createElement("button");
  fab.id = "fab-button";
  fab.textContent = "↑";
  fab.className = "fab";
  fab.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(fab);

  window.addEventListener("scroll", () => {
    fab.style.display = window.scrollY > 300 ? "block" : "none";
  });
}

/* ================================
   Init on DOM Load
================================= */
document.addEventListener("DOMContentLoaded", () => {
  initializeSession();
  new AnimationManager();
  initFAB();
  setupLoginModal();
});
