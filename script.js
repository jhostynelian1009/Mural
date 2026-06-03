document.addEventListener('DOMContentLoaded', () => {
    /* ==================== 1. TEMA OSCURO / CLARO ==================== */
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const html = document.documentElement;
    
    // Verificar preferencia guardada
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        if (theme === 'dark') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    }

    /* ==================== 2. MENÚ MÓVIL Y NAVBAR STICKY ==================== */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Cerrar menú al hacer clic en un enlace
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));

    // Navbar Sticky y Botón Volver Arriba
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
            backToTop.classList.add('visible');
        } else {
            navbar.classList.remove('scrolled');
            backToTop.classList.remove('visible');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    /* ==================== 3. ANIMACIONES AL HACER SCROLL (REVEAL) ==================== */
    const revealElements = document.querySelectorAll('.reveal');
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            
            entry.target.classList.add('active');
            
            // Si es un contenedor de estadísticas, iniciar contadores
            if (entry.target.classList.contains('stats-grid')) {
                startCounters();
            }
            
            // Si es un contenedor de ODS Relacionados, animar barras de progreso
            if (entry.target.classList.contains('ods-rel-grid')) {
                animateProgressBars();
            }

            observer.unobserve(entry.target);
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    /* ==================== 4. ANIMACIÓN DE CONTADORES ==================== */
    function startCounters() {
        const counters = document.querySelectorAll('.stat-number');
        const speed = 200; // Cuanto menor, más lento

        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 10);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    }

    /* ==================== 5. ANIMACIÓN BARRAS PROGRESO ODS ==================== */
    function animateProgressBars() {
        const progressBars = document.querySelectorAll('.ods-progress span');
        progressBars.forEach(bar => {
            const targetWidth = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = targetWidth;
            }, 100);
        });
    }

    /* ==================== 5.5. SLIDER DE PRESENTACIÓN ==================== */
    function initPresentationSlider() {
        const slider = document.getElementById('presentationSlider');
        if (!slider) return;

        const slides = slider.querySelectorAll('.slide');
        const dots = slider.querySelectorAll('.slider-dot');
        const prevBtn = slider.querySelector('.slider-btn.prev');
        const nextBtn = slider.querySelector('.slider-btn.next');
        const slidesContainer = slider.querySelector('.slides');
        let currentIndex = 0;
        let isAnimating = false;

        function updateSlider(index) {
            if (isAnimating) return;
            isAnimating = true;

            const newIndex = (index + slides.length) % slides.length;
            const direction = newIndex > currentIndex ? 1 : -1;
            
            // Remove active class from all slides and add prev class
            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (direction > 0) {
                    slide.classList.remove('prev');
                } else {
                    if (i === currentIndex) slide.classList.add('prev');
                }
            });

            // Update current index
            currentIndex = newIndex;

            // Add active class to new current slide
            slides[currentIndex].classList.add('active');

            // Update dots
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });

            setTimeout(() => {
                isAnimating = false;
            }, 700);
        }

        // Event listeners
        prevBtn.addEventListener('click', () => {
            updateSlider(currentIndex - 1);
        });
        
        nextBtn.addEventListener('click', () => {
            updateSlider(currentIndex + 1);
        });

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const target = Number(dot.getAttribute('data-slide-to'));
                updateSlider(target);
            });
        });

        // Keyboard navigation
        slider.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowRight') nextBtn.click();
            if (event.key === 'ArrowLeft') prevBtn.click();
        });

        // Touch support
        let touchStartX = 0;
        slider.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        });
        slider.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            if (touchStartX - touchEndX > 50) nextBtn.click();
            if (touchEndX - touchStartX > 50) prevBtn.click();
        });

        slider.setAttribute('tabindex', '0');
        slides[0].classList.add('active');
    }

    initPresentationSlider();

    /* ==================== 6. FONDO DE PARTÍCULAS (CANVAS) ==================== */
    const canvas = document.getElementById('particulasCanvas');
    const ctx = canvas.getContext('2d');
    let particlesArray = [];

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initParticles();
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 1 - 0.5;
            this.speedY = Math.random() * 1 - 0.5;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.5)'; // Color verde primario
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particlesArray = [];
        let numberOfParticles = (canvas.height * canvas.width) / 15000;
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
        }
        requestAnimationFrame(animateParticles);
    }

    initParticles();
    animateParticles();
});
