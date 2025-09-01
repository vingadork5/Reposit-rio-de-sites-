/**
 * Coralytics Website JavaScript
 * Enhanced with performance optimizations, accessibility, and modern features
 */

class CoralyticsApp {
  constructor() {
    this.isLoaded = false;
    this.observers = new Map();
    this.debounceTimers = new Map();
    this.init();
  }

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
    } else {
      this.onDOMReady();
    }
  }

  onDOMReady() {
    this.setupNavigation();
    this.setupMobileMenu();
    this.setupSmoothScrolling();
    this.setupIntersectionObservers();
    this.setupFormValidation();
    this.setupAnimations();
    this.setupPerformanceOptimizations();
    this.isLoaded = true;
    
    // Dispatch custom event for other scripts
    document.dispatchEvent(new CustomEvent('coralyticsLoaded'));
  }

  // ===== NAVIGATION =====
  setupNavigation() {
    const dropdowns = document.querySelectorAll('.dropdown');
    
    dropdowns.forEach(dropdown => {
      const link = dropdown.querySelector('a[aria-haspopup="true"]');
      const menu = dropdown.querySelector('.dropdown-menu');
      
      if (!link || !menu) return;

      // Mouse events
      dropdown.addEventListener('mouseenter', () => {
        this.openDropdown(dropdown, link, menu);
      });

      dropdown.addEventListener('mouseleave', () => {
        this.closeDropdown(dropdown, link, menu);
      });

      // Keyboard events
      link.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleDropdown(dropdown, link, menu);
        } else if (e.key === 'Escape') {
          this.closeDropdown(dropdown, link, menu);
        }
      });

      // Focus management
      menu.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeDropdown(dropdown, link, menu);
          link.focus();
        }
      });
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown')) {
        this.closeAllDropdowns();
      }
    });
  }

  openDropdown(dropdown, link, menu) {
    dropdown.classList.add('active');
    link.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
  }

  closeDropdown(dropdown, link, menu) {
    dropdown.classList.remove('active');
    link.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
  }

  toggleDropdown(dropdown, link, menu) {
    const isOpen = dropdown.classList.contains('active');
    if (isOpen) {
      this.closeDropdown(dropdown, link, menu);
    } else {
      this.closeAllDropdowns();
      this.openDropdown(dropdown, link, menu);
    }
  }

  closeAllDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown.active');
    dropdowns.forEach(dropdown => {
      const link = dropdown.querySelector('a[aria-haspopup="true"]');
      const menu = dropdown.querySelector('.dropdown-menu');
      this.closeDropdown(dropdown, link, menu);
    });
  }

  // ===== MOBILE MENU =====
  setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const menu = document.querySelector('.menu');
    
    if (!menuToggle || !menu) return;

    menuToggle.addEventListener('click', () => {
      this.toggleMobileMenu(menuToggle, menu);
    });

    // Close mobile menu when clicking on links
    const menuLinks = menu.querySelectorAll('a[href^="#"]');
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.closeMobileMenu(menuToggle, menu);
      });
    });

    // Close mobile menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('active')) {
        this.closeMobileMenu(menuToggle, menu);
        menuToggle.focus();
      }
    });

    // Handle mobile dropdown toggles
    const mobileDropdowns = menu.querySelectorAll('.dropdown > a');
    mobileDropdowns.forEach(link => {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          const dropdown = link.closest('.dropdown');
          dropdown.classList.toggle('active');
        }
      });
    });
  }

  toggleMobileMenu(toggle, menu) {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    
    toggle.setAttribute('aria-expanded', !isOpen);
    menu.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? '' : 'hidden';
    
    // Focus management
    if (!isOpen) {
      const firstLink = menu.querySelector('a');
      if (firstLink) {
        setTimeout(() => firstLink.focus(), 100);
      }
    }
  }

  closeMobileMenu(toggle, menu) {
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('active');
    document.body.style.overflow = '';
  }

  // ===== SMOOTH SCROLLING =====
  setupSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        
        if (target) {
          this.smoothScrollTo(target);
          
          // Update URL without triggering scroll
          if (history.pushState) {
            history.pushState(null, null, href);
          }
          
          // Focus management for accessibility
          target.setAttribute('tabindex', '-1');
          target.focus();
          target.addEventListener('blur', () => {
            target.removeAttribute('tabindex');
          }, { once: true });
        }
      });
    });
  }

  smoothScrollTo(target) {
    const headerHeight = document.querySelector('.navbar')?.offsetHeight || 0;
    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
    
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }

  // ===== INTERSECTION OBSERVERS =====
  setupIntersectionObservers() {
    // Animate stats when visible
    this.setupStatsAnimation();
    
    // Animate sections on scroll
    this.setupScrollAnimations();
    
    // Lazy load images
    this.setupLazyLoading();
  }

  setupStatsAnimation() {
    const statsSection = document.querySelector('.hero-stats');
    if (!statsSection) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animateStats();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
    this.observers.set('stats', observer);
  }

  animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'));
      if (isNaN(target)) return;
      
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;
      
      const updateStat = () => {
        current += increment;
        if (current >= target) {
          current = target;
          stat.textContent = Math.floor(current);
          return;
        }
        
        stat.textContent = Math.floor(current);
        requestAnimationFrame(updateStat);
      };
      
      requestAnimationFrame(updateStat);
    });
  }

  setupScrollAnimations() {
    const animatedElements = document.querySelectorAll('.service-card, .feature-item, .value-item');
    
    if (animatedElements.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { 
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });

    this.observers.set('scroll', observer);
  }

  setupLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if (images.length === 0) return;

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach(img => imageObserver.observe(img));
    this.observers.set('images', imageObserver);
  }

  // ===== FORM VALIDATION =====
  setupFormValidation() {
    const form = document.querySelector('.contact-form');
    if (!form) return;

    const inputs = form.querySelectorAll('input, textarea, select');
    const submitBtn = form.querySelector('.btn-submit');

    // Real-time validation
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.debounce(() => this.validateField(input), 300, input.name));
    });

    // Form submission
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleFormSubmit(form, submitBtn);
    });
  }

  validateField(field) {
    const value = field.value.trim();
    const type = field.type;
    const required = field.hasAttribute('required');
    const errorElement = document.getElementById(`${field.name}-error`);
    
    let isValid = true;
    let errorMessage = '';

    // Required field validation
    if (required && !value) {
      isValid = false;
      errorMessage = 'Este campo é obrigatório.';
    }
    // Email validation
    else if (type === 'email' && value && !this.isValidEmail(value)) {
      isValid = false;
      errorMessage = 'Por favor, insira um e-mail válido.';
    }
    // Phone validation
    else if (type === 'tel' && value && !this.isValidPhone(value)) {
      isValid = false;
      errorMessage = 'Por favor, insira um telefone válido.';
    }

    // Update UI
    field.classList.toggle('error', !isValid);
    if (errorElement) {
      errorElement.textContent = errorMessage;
      errorElement.setAttribute('aria-live', 'polite');
    }

    return isValid;
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  async handleFormSubmit(form, submitBtn) {
    const formData = new FormData(form);
    const inputs = form.querySelectorAll('input, textarea, select');
    
    // Validate all fields
    let isFormValid = true;
    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      const firstError = form.querySelector('.error');
      if (firstError) {
        firstError.focus();
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Show loading state
    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';

    try {
      // Simulate API call (replace with actual endpoint)
      await this.simulateFormSubmission(formData);
      
      // Success feedback
      this.showFormSuccess(form);
      form.reset();
      
    } catch (error) {
      console.error('Form submission error:', error);
      this.showFormError('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      // Reset button
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  }

  async simulateFormSubmission(formData) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Log form data (replace with actual API call)
    console.log('Form submitted:', Object.fromEntries(formData));
    
    // Simulate success (90% success rate)
    if (Math.random() > 0.1) {
      return { success: true };
    } else {
      throw new Error('Simulated network error');
    }
  }

  showFormSuccess(form) {
    const successMessage = document.createElement('div');
    successMessage.className = 'form-success';
    successMessage.innerHTML = `
      <div style="background: #d4edda; color: #155724; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; border: 1px solid #c3e6cb;">
        <i class="fas fa-check-circle"></i> Mensagem enviada com sucesso! Entraremos em contato em breve.
      </div>
    `;
    
    form.insertBefore(successMessage, form.firstChild);
    
    // Remove success message after 5 seconds
    setTimeout(() => {
      successMessage.remove();
    }, 5000);
    
    // Scroll to success message
    successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  showFormError(message) {
    const errorMessage = document.createElement('div');
    errorMessage.className = 'form-error';
    errorMessage.innerHTML = `
      <div style="background: #f8d7da; color: #721c24; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem; border: 1px solid #f5c6cb;">
        <i class="fas fa-exclamation-triangle"></i> ${message}
      </div>
    `;
    
    const form = document.querySelector('.contact-form');
    form.insertBefore(errorMessage, form.firstChild);
    
    // Remove error message after 5 seconds
    setTimeout(() => {
      errorMessage.remove();
    }, 5000);
  }

  // ===== ANIMATIONS =====
  setupAnimations() {
    // Chart animations
    this.animateCharts();
    
    // Floating elements
    this.setupFloatingAnimations();
  }

  animateCharts() {
    const bars = document.querySelectorAll('.bar');
    bars.forEach((bar, index) => {
      bar.style.animationDelay = `${index * 0.1}s`;
    });
  }

  setupFloatingAnimations() {
    const floatingElements = document.querySelectorAll('.dashboard-preview, .floating-badge');
    
    floatingElements.forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.style.animationPlayState = 'paused';
      });
      
      element.addEventListener('mouseleave', () => {
        element.style.animationPlayState = 'running';
      });
    });
  }

  // ===== PERFORMANCE OPTIMIZATIONS =====
  setupPerformanceOptimizations() {
    // Debounce scroll events
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
      scrollTimeout = setTimeout(() => {
        this.handleScroll();
      }, 16); // ~60fps
    }, { passive: true });

    // Preload critical resources
    this.preloadResources();
    
    // Setup service worker for caching (if available)
    this.setupServiceWorker();
  }

  handleScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const scrolled = window.pageYOffset > 50;
    navbar.classList.toggle('scrolled', scrolled);
  }

  preloadResources() {
    const criticalResources = [
      'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = resource;
      document.head.appendChild(link);
    });
  }

  setupServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then(registration => {
            console.log('SW registered: ', registration);
          })
          .catch(registrationError => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }
  }

  // ===== UTILITY METHODS =====
  debounce(func, wait, key = 'default') {
    if (this.debounceTimers.has(key)) {
      clearTimeout(this.debounceTimers.get(key));
    }
    
    const timeout = setTimeout(() => {
      func();
      this.debounceTimers.delete(key);
    }, wait);
    
    this.debounceTimers.set(key, timeout);
  }

  // ===== PUBLIC API =====
  scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
      this.smoothScrollTo(section);
    }
  }

  openContactForm() {
    const contactSection = document.getElementById('contato');
    if (contactSection) {
      this.smoothScrollTo(contactSection);
      
      // Focus on first form field
      setTimeout(() => {
        const firstInput = contactSection.querySelector('input, textarea');
        if (firstInput) {
          firstInput.focus();
        }
      }, 500);
    }
  }

  // ===== CLEANUP =====
  destroy() {
    // Clean up observers
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    
    // Clear timers
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
    
    // Remove event listeners
    document.removeEventListener('click', this.closeAllDropdowns);
    
    this.isLoaded = false;
  }
}

// ===== GLOBAL FUNCTIONS (for onclick handlers) =====
function handleStartNow() {
  if (window.coralyticsApp) {
    window.coralyticsApp.openContactForm();
  }
}

function handleViewServices() {
  if (window.coralyticsApp) {
    window.coralyticsApp.scrollToSection('servicos');
  }
}

// ===== INITIALIZATION =====
window.coralyticsApp = new CoralyticsApp();

// ===== ERROR HANDLING =====
window.addEventListener('error', (e) => {
  console.error('JavaScript error:', e.error);
  
  // Optional: Send error to analytics
  if (typeof gtag !== 'undefined') {
    gtag('event', 'exception', {
      description: e.error.toString(),
      fatal: false
    });
  }
});

// ===== PERFORMANCE MONITORING =====
window.addEventListener('load', () => {
  // Log performance metrics
  if ('performance' in window) {
    const perfData = performance.getEntriesByType('navigation')[0];
    console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
  }
});

// ===== ACCESSIBILITY ENHANCEMENTS =====
document.addEventListener('keydown', (e) => {
  // Skip to main content with Alt+S
  if (e.altKey && e.key === 's') {
    e.preventDefault();
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      mainContent.scrollIntoView({ behavior: 'smooth' });
    }
  }
});

// ===== EXPORT FOR MODULE SYSTEMS =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CoralyticsApp;
}