document.addEventListener('DOMContentLoaded', () => {
    // Check Performance Mode First
    const isPerformance = localStorage.getItem('performance-mode') === 'true';
    if (isPerformance) document.body.classList.add('performance-mode');

    // Background Engines
    if (window.ParticleEngine) {
        window.ParticleEngine.init('particles-canvas');
        if (isPerformance) window.ParticleEngine.stop();
    }
    if (window.CircuitEngine) {
        window.CircuitEngine.init();
        if (isPerformance) window.CircuitEngine.stop();
    }

    // Initialize all UI modules
    initPerformanceMode();
    initTheme();
    initTyped();
    initScrollProgress();
    initScrollReveal();
    initSkillBars();
    initLightbox();
    initNavbar();
    initCounters();
    initTilt();
    initDownloadCV();
    initBackToTop();
    initContactForm();
});

function initTheme() {
    const themeToggle = document.getElementById('logo-r');
    const themePanel = document.getElementById('theme-panel');
    const themeBtns = document.querySelectorAll('.theme-btn');
    const body = document.body;
    
    if (!themeToggle || !themePanel) return;

    // Load saved theme
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
    applyTheme(savedTheme);

    // Toggle Panel from Logo 'R'
    themeToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        themePanel.classList.toggle('active');
    });

    // Close panel on click outside
    document.addEventListener('click', (e) => {
        if (!themePanel.contains(e.target) && !themeToggle.contains(e.target)) {
            themePanel.classList.remove('active');
        }
    });

    // Theme Selection
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme');
            applyTheme(theme);
            themePanel.classList.remove('active');
        });
    });

    function applyTheme(theme) {
        // Remove all theme classes
        body.classList.remove(
            'theme-ocean', 'theme-sunset', 'theme-forest', 
            'theme-rose', 'theme-cyber', 'theme-midnight', 'theme-lavender'
        );
        
        // Add selected theme class if not dark
        if (theme !== 'dark') {
            body.classList.add(theme);
        }

        // Save selection
        localStorage.setItem('portfolio-theme', theme);

        // Update active button state
        themeBtns.forEach(btn => {
            if (btn.getAttribute('data-theme') === theme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update Engines
        const engineMode = theme === 'dark' ? 'dark' : 'light';
        if (window.ParticleEngine) window.ParticleEngine.setMode(engineMode);
        if (window.CircuitEngine) window.CircuitEngine.setMode(engineMode);
    }
}

function initPerformanceMode() {
    const btn = document.getElementById('logo-a');
    const body = document.body;
    
    // Initial State
    const isPerformance = localStorage.getItem('performance-mode') === 'true';
    if (isPerformance) {
        body.classList.add('performance-mode');
        if (btn) btn.classList.add('active');
    }

    if (!btn) return;

    btn.addEventListener('click', () => {
        const active = body.classList.toggle('performance-mode');
        btn.classList.toggle('active');
        localStorage.setItem('performance-mode', active);

        // Notify Engines
        if (active) {
            if (window.ParticleEngine) window.ParticleEngine.stop();
            if (window.CircuitEngine) window.CircuitEngine.stop();
            showToast("Performance Mode Enabled");
        } else {
            if (window.ParticleEngine) window.ParticleEngine.start();
            if (window.CircuitEngine) window.CircuitEngine.start();
            showToast("Full Experience Enabled");
        }

        // Handle typing if enabling
        if (active) {
            const span = document.getElementById('typed-text');
            if (span) span.textContent = "EnTC Engineering Student"; // Show first phrase
        }
    });
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'performance-toast';
    toast.innerText = message;
    document.body.appendChild(toast);
    
    // Style toast on the fly or in CSS
    Object.assign(toast.style, {
        position: 'fixed',
        bottom: '80px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'var(--accent-color)',
        color: '#000',
        padding: '10px 20px',
        borderRadius: '50px',
        fontWeight: '700',
        zIndex: '9999',
        boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
        transition: 'opacity 0.3s, transform 0.3s'
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

function initTyped() {
    const span = document.getElementById('typed-text');
    if (!span) return;
    
    const phrases = ["EnTC Engineering Student", "PCB Designer", "Python Developer", "AI Enthusiast", "Creative Photographer"];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        if (document.body.classList.contains('performance-mode')) return;

        const currentPhrase = phrases[phraseIndex];
        
        if (isDeleting) {
            span.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            span.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 80;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 1500;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 500;
        }

        setTimeout(type, speed);
    }
    
    if (!document.body.classList.contains('performance-mode')) {
        type();
    } else {
        span.textContent = phrases[0];
    }
}

function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
                const scrolled = (window.scrollY / scrollHeight) * 100;
                bar.style.width = scrolled + '%';
                ticking = false;
            });
            ticking = true;
        }
    });
}

function initScrollReveal() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // If it's a staggered container, reveal children with delay
                if (entry.target.classList.contains('stagger-reveal')) {
                    const children = entry.target.children;
                    Array.from(children).forEach((child, index) => {
                        setTimeout(() => {
                            child.style.opacity = '1';
                            child.style.transform = 'translateY(0) scale(1)';
                        }, index * 150);
                    });
                }

                // Trigger circuit engine transition if hooked
                if (window.CircuitEngine && typeof window.CircuitEngine.triggerTransition === 'function' && entry.target.id) {
                    window.CircuitEngine.triggerTransition(entry.target.id);
                }
            }
        });
    }, observerOptions);

    // Observe all reveal elements
    document.querySelectorAll('.reveal, .stagger-reveal').forEach(el => revealObserver.observe(el));
}

function initSkillBars() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.progress-fill').forEach(bar => {
                    const target = bar.getAttribute('data-width');
                    bar.style.transition = 'width 800ms ease-out';
                    bar.style.width = target + '%';
                });
                observer.disconnect(); // Only animate once
            }
        });
    }, { threshold: 0.5 });
    
    const skillsSection = document.getElementById('skills');
    if (skillsSection) observer.observe(skillsSection);
}

function initCounters() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.stat-number').forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000;
                    const startTime = performance.now();
                    const isFloat = target % 1 !== 0;

                    function updateCount(currentTime) {
                        const elapsed = currentTime - startTime;
                        let progress = elapsed / duration;
                        if (progress > 1) progress = 1;

                        // easeOutQuad
                        const ease = progress * (2 - progress);
                        const current = target * ease;

                        counter.innerText = isFloat ? current.toFixed(1) : Math.floor(current);

                        if (progress < 1) {
                            requestAnimationFrame(updateCount);
                        } else {
                            counter.innerText = target;
                        }
                    }
                    requestAnimationFrame(updateCount);
                });
                observer.disconnect();
            }
        });
    }, { threshold: 0.5 });

    const aboutSection = document.getElementById('about');
    if (aboutSection) observer.observe(aboutSection);
}

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const closeBtn = lightbox.querySelector('.close-btn');
    const prevBtn = lightbox.querySelector('.prev-btn');
    const nextBtn = lightbox.querySelector('.next-btn');
    
    if (!lightbox || !lightboxImg) return;

    const certs = document.querySelectorAll('.cert-card');
    let currentIndex = 0;

    const openLightbox = (index) => {
        currentIndex = index;
        const img = certs[index].querySelector('img');
        const title = certs[index].querySelector('h4').innerText;
        
        lightboxImg.src = img.src;
        if (lightboxTitle) lightboxTitle.innerText = title;
        
        lightbox.style.display = 'flex';
        lightbox.style.opacity = '0';
        setTimeout(() => {
            lightbox.style.transition = 'opacity 300ms ease';
            lightbox.style.opacity = '1';
        }, 10);
    };

    certs.forEach((card, index) => {
        card.addEventListener('click', () => openLightbox(index));
    });

    const close = () => {
        lightbox.style.opacity = '0';
        setTimeout(() => lightbox.style.display = 'none', 300);
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) close();
    });

    const next = () => openLightbox((currentIndex + 1) % certs.length);
    const prev = () => openLightbox((currentIndex - 1 + certs.length) % certs.length);

    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); next(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prev(); });

    window.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') next();
            if (e.key === 'ArrowLeft') prev();
        }
    });
}

function initNavbar() {
    const nav = document.querySelector('nav');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                if (window.scrollY > 50) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }

                let current = '';
                sections.forEach(section => {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.clientHeight;
                    if (window.scrollY >= (sectionTop - sectionHeight / 3)) {
                        current = section.getAttribute('id');
                    }
                });

                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${current}`) {
                        link.classList.add('active');
                    }
                });
                ticking = false;
            });
            ticking = true;
        }
    });

    // Mobile Hamburger
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-links');
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
}


function initTilt() {
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (document.body.classList.contains('performance-mode')) return;
            
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // Max 15 deg tilt
            const rotateX = ((y - centerY) / centerY) * -15;
            const rotateY = ((x - centerX) / centerX) * 15;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            if (document.body.classList.contains('performance-mode')) {
                card.style.transform = 'none';
                return;
            }
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            card.style.transition = 'transform 0.5s ease';
            setTimeout(() => card.style.transition = '', 500);
        });
    });
}


function initBackToTop() {
    const btt = document.getElementById('back-to-top');
    if (!btt) return;
    
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                if (window.scrollY > 300) {
                    btt.classList.add('visible');
                } else {
                    btt.classList.remove('visible');
                }
                ticking = false;
            });
            ticking = true;
        }
    });

    btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function initDownloadCV() {
    const downloadBtn = document.getElementById('download-cv');
    if (!downloadBtn) return;
    
    downloadBtn.addEventListener('click', (e) => {
        // The HTML already has download attribute, but we can log or track here if needed
        console.log("Downloading CV: Rushikesh_Aboti_CV.pdf");
    });
}

function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const inputs = form.querySelectorAll('input, textarea');
    const successMsg = document.getElementById('form-success');
    const btn = form.querySelector('.btn-send');

    // Handle Floating Label & Clear Error on Input
    inputs.forEach(input => {
        // Initial check for prefilled values
        if (input.value.trim() !== '') {
            input.parentElement.classList.add('has-value');
        }

        input.addEventListener('input', () => {
            if (input.value.trim() !== '') {
                input.parentElement.classList.add('has-value');
            } else {
                input.parentElement.classList.remove('has-value');
            }
            // Clear error when user starts typing
            input.parentElement.classList.remove('error');
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        const name = document.getElementById('name');
        const email = document.getElementById('email');
        const message = document.getElementById('message');

        // Validation Logic
        if (name.value.trim().length < 3) {
            showError(name, "Name must be at least 3 characters");
            isValid = false;
        }

        if (!validateEmail(email.value)) {
            showError(email, "Please enter a valid email address");
            isValid = false;
        }

        if (message.value.trim().length < 10) {
            showError(message, "Message must be at least 10 characters");
            isValid = false;
        }

        if (!isValid) return;

        // Loading State
        btn.classList.add('loading');
        
        setTimeout(() => {
            // Construct mailto link
            const recipient = "rushikesha2007@gmail.com";
            const subject = encodeURIComponent(`Portfolio Inquiry - ${name.value}`);
            const body = encodeURIComponent(
                `Name: ${name.value}\n` +
                `Email: ${email.value}\n\n` +
                `Message:\n${message.value}`
            );

            const mailtoLink = `mailto:${recipient}?subject=${subject}&body=${body}`;

            // Show Success
            btn.classList.remove('loading');
            successMsg.style.display = 'block';
            
            // Launch mailto
            window.location.href = mailtoLink;

            // Reset after delay
            setTimeout(() => {
                form.reset();
                inputs.forEach(input => input.parentElement.classList.remove('has-value'));
                successMsg.style.display = 'none';
            }, 5000);
            
        }, 1500); // Simulated processing time
    });

    function showError(input, msg) {
        const group = input.parentElement;
        const errorDisplay = group.querySelector('.error-msg');
        group.classList.add('error');
        if (errorDisplay) errorDisplay.innerText = msg;
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }
}
