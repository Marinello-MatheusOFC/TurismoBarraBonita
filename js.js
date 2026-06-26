/**
 * ==========================================================
 * PORTAL TURÍSTICO DE BARRA BONITA
 * JavaScript Moderno (ES6+) - Refatorado e Corrigido
 * ==========================================================
 */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    document.body.classList.add("js-enabled");

    /* =====================================================
       ELEMENTOS
    ===================================================== */
    const navbar = document.querySelector(".navbar");
    const navMenu = document.querySelector(".nav-menu");
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const sections = [...document.querySelectorAll("section")];

    /* =====================================================
       NAVBAR & LINK ATIVO (SCROLL LOGIC)
    ===================================================== */
    function updateNavbar() {
        if (window.scrollY > 60) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
    }

    function updateActiveLink() {
        const scrollPosition = window.scrollY + 180;

        sections.forEach(section => {
            const top = section.offsetTop;
            const bottom = top + section.offsetHeight;

            if (scrollPosition >= top && scrollPosition < bottom) {
                navLinks.forEach(link => {
                    link.classList.remove("active");
                    if (link.getAttribute("href") === "#" + section.id) {
                        link.classList.add("active");
                    }
                });
            }
        });
    }

    // Otimização do evento de scroll usando requestAnimationFrame
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateNavbar();
                updateActiveLink();
                ticking = false;
            });
            ticking = true;
        }
    });

    // Chamada inicial para definir o estado correto logo ao carregar a página
    updateNavbar();
    updateActiveLink();

    /* =====================================================
       SCROLL SUAVE
    ===================================================== */
    navLinks.forEach(link => {
        link.addEventListener("click", e => {
            const target = document.querySelector(link.getAttribute("href"));
            if (!target) return;

            e.preventDefault();

            target.scrollIntoView({
                behavior: "smooth"
            });

            navMenu?.classList.remove("open");
            menuToggle?.classList.remove("active");
            document.body.style.overflow = "";
        });
    });

    /* =====================================================
       MENU MOBILE
    ===================================================== */
    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", () => {
            navMenu.classList.toggle("open");
            menuToggle.classList.toggle("active");
            document.body.style.overflow = navMenu.classList.contains("open") ? "hidden" : "";
        });
    }

    /* =====================================================
       FECHAR MENU AO CLICAR FORA
    ===================================================== */
    document.addEventListener("click", (e) => {
        if (!navMenu || !menuToggle) return;

        if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
            navMenu.classList.remove("open");
            menuToggle.classList.remove("active");
            document.body.style.overflow = "";
        }
    });

    /* =====================================================
       SCROLL REVEAL (INTERSECTION OBSERVER)
    ===================================================== */
    const revealItems = document.querySelectorAll("[data-reveal]");

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const element = entry.target;
            const delay = Number(element.dataset.delay) || 0;

            setTimeout(() => {
                element.classList.add("revealed");

                if (element.classList.contains("stat-item")) {
                    const counter = element.querySelector(".stat-number");
                    if (counter && !counter.dataset.started) {
                        counter.dataset.started = "true";
                        animateCounter(counter);
                    }
                }
            }, delay);

            revealObserver.unobserve(element);
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -80px 0px"
    });

    revealItems.forEach(item => revealObserver.observe(item));

    /* =====================================================
       CONTADORES ANIMADOS
    ===================================================== */
    function animateCounter(counter) {
        const target = Number(counter.dataset.target);
        let start = null;
        const duration = 1800;

        function step(timestamp) {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            const value = Math.floor(progress * target);

            if (target === 100) {
                counter.textContent = value + "%";
            } else {
                counter.textContent = value.toLocaleString("pt-BR");
            }

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                if (target >= 100000) {
                    counter.textContent = "+" + (target / 1000).toFixed(0) + " mil";
                } else {
                    counter.textContent = target.toLocaleString("pt-BR");
                }
            }
        }

        requestAnimationFrame(step);
    }

    /* =====================================================
       GALERIA - MOSTRAR MAIS
    ===================================================== */
    const loadMoreBtn = document.getElementById("btn-load-more");

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", () => {
            const hiddenItems = document.querySelectorAll(".gallery-item.hidden");

            hiddenItems.forEach((item, index) => {
                item.classList.remove("hidden");
                item.style.opacity = "0";
                item.style.transform = "translateY(30px)";

                setTimeout(() => {
                    item.style.transition = ".5s ease";
                    item.style.opacity = "1";
                    item.style.transform = "translateY(0)";
                }, index * 120);
            });

            loadMoreBtn.remove();
        });
    }

    /* =====================================================
       LIGHTBOX
    ===================================================== */
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxClose = document.querySelector(".lightbox-close");

    document.querySelectorAll(".gallery-item").forEach(card => {
        card.addEventListener("click", () => {
            const image = card.querySelector("img");
            if (!image || !lightbox || !lightboxImg || !lightboxCaption) return;

            lightbox.classList.add("open");
            lightboxImg.src = image.src;
            lightboxCaption.textContent = image.alt || "";
            document.body.style.overflow = "hidden";
        });
    });

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove("open");
        document.body.style.overflow = "";
    }

    lightboxClose?.addEventListener("click", closeLightbox);

    lightbox?.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeLightbox();
    });

    /* =====================================================
       FORMULÁRIO DE CONTATO
    ===================================================== */
    const form = document.getElementById("contactForm");

    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const button = form.querySelector("button");
            if (!button) return;

            const originalText = button.innerHTML;
            button.disabled = true;
            button.innerHTML = "Enviando...";

            setTimeout(() => {
                button.innerHTML = "✓ Mensagem enviada";
                button.style.background = "#22c55e";
                form.reset();
            }, 1500);

            setTimeout(() => {
                button.disabled = false;
                button.innerHTML = originalText;
                button.style.background = "";
            }, 4000);
        });
    }
});