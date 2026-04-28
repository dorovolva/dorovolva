document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. CUSTOM CURSOR
     ========================================================= */
  const cursorRing = document.getElementById("cursor-ring");
  const cursorTrail = document.getElementById("cursor-trail");
  
  if (cursorRing && cursorTrail && window.matchMedia("(pointer: fine)").matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    
    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Instant for trail
      cursorTrail.style.left = mouseX + "px";
      cursorTrail.style.top = mouseY + "px";
    });
    
    // Smooth follow for ring
    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.left = ringX + "px";
      cursorRing.style.top = ringY + "px";
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);
    
    // Hover states
    const interactables = document.querySelectorAll("a, button, input, textarea, .service-card, .why-card");
    interactables.forEach(el => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("active"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("active"));
    });
  }

  /* =========================================================
     2. MOBILE MENU & NAVBAR
     ========================================================= */
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("nav-hamburger");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      mobileMenu.classList.toggle("open");
    });
    
    mobileLinks.forEach(link => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("open");
        mobileMenu.classList.remove("open");
      });
    });
  }

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  /* =========================================================
     3. 1-SECOND NEON INTRO
     ========================================================= */
  const introOverlay = document.getElementById("intro-overlay");
  if (introOverlay) {
    setTimeout(() => {
      introOverlay.style.opacity = '0';
      setTimeout(() => {
        introOverlay.style.display = 'none';
      }, 500);
    }, 1000);
  }

  /* =========================================================
     3B. HERO INTERACTIVE BG (Canvas)
     ========================================================= */
  const initHeroCanvas = () => {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;
    
    let particles = [];
    const properties = {
      particleColor: 'rgba(162, 89, 255, 0.4)',
      particleRadius: 2,
      particleCount: window.innerWidth < 768 ? 30 : 60,
      particleMaxVelocity: 0.5,
      lineLength: 150,
    };
    
    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    let mouse = { x: -1000, y: -1000 };
    document.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    
    document.addEventListener("mouseleave", () => {
      mouse.x = -1000;
      mouse.y = -1000;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.velocityX = Math.random() * (properties.particleMaxVelocity * 2) - properties.particleMaxVelocity;
        this.velocityY = Math.random() * (properties.particleMaxVelocity * 2) - properties.particleMaxVelocity;
      }
      position() {
        this.x + this.velocityX > width && this.velocityX > 0 || this.x + this.velocityX < 0 && this.velocityX < 0 ? this.velocityX *= -1 : this.velocityX;
        this.y + this.velocityY > height && this.velocityY > 0 || this.y + this.velocityY < 0 && this.velocityY < 0 ? this.velocityY *= -1 : this.velocityY;
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
           this.x -= dx * 0.02;
           this.y -= dy * 0.02;
        }
      }
      reDraw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, properties.particleRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = properties.particleColor;
        ctx.fill();
      }
    }

    const drawLines = () => {
      let x1, y1, x2, y2, length, opacity;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          x1 = particles[i].x;
          y1 = particles[i].y;
          x2 = particles[j].x;
          y2 = particles[j].y;
          length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
          if (length < properties.lineLength) {
            opacity = 1 - length / properties.lineLength;
            ctx.lineWidth = '0.5';
            ctx.strokeStyle = `rgba(123, 35, 220, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.closePath();
            ctx.stroke();
          }
        }
      }
    };

    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].position();
        particles[i].reDraw();
      }
      drawLines();
      requestAnimationFrame(loop);
    };

    const init = () => {
      for (let i = 0 ; i < properties.particleCount ; i++) {
        particles.push(new Particle);
      }
      loop();
    };

    init();
  };
  
  initHeroCanvas();

  /* =========================================================
     4. GSAP SCROLLTRIGGER ANIMATIONS
     ========================================================= */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Fade Up Elements
    gsap.utils.toArray(".reveal-up").forEach(elem => {
      gsap.to(elem, {
        scrollTrigger: {
          trigger: elem,
          start: "top 85%",
          toggleActions: "play none none reverse"
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1
      });
    });

    // Reveal Left
    gsap.utils.toArray(".reveal-left").forEach(elem => {
      gsap.to(elem, {
        scrollTrigger: {
          trigger: elem,
          start: "top 80%",
          toggleActions: "play none none reverse"
        },
        x: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
      });
    });

    // Reveal Right
    gsap.utils.toArray(".reveal-right").forEach(elem => {
      gsap.to(elem, {
        scrollTrigger: {
          trigger: elem,
          start: "top 80%",
          toggleActions: "play none none reverse"
        },
        x: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out"
      });
    });

    // Services Grid Stagger
    gsap.from(".service-card", {
      scrollTrigger: {
        trigger: ".services-grid",
        start: "top 80%",
      },
      y: 30,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: "back.out(1.7)"
    });

    // Process Nodes Stagger & Flow Line
    gsap.from(".process-node", {
      scrollTrigger: {
        trigger: ".process-diagram",
        start: "top 75%",
      },
      scale: 0.8,
      opacity: 0,
      duration: 0.8,
      stagger: 0.3,
      ease: "back.out(1.5)"
    });

    // Diagram Pinning
    ScrollTrigger.create({
      trigger: ".process-section",
      start: "top top",
      end: "+=50%",
      pin: true,
      pinSpacing: true,
      animation: gsap.to(".particle-canvas", { opacity: 0.8, duration: 1 })
    });
  }

  /* =========================================================
     5. FORM SUBMISSION
     ========================================================= */
  const contactForm = document.getElementById("contact-form");
  const successModal = document.getElementById("success-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const hiddenIframe = document.getElementById("hidden_iframe");
  
  if (contactForm && successModal && hiddenIframe) {
    let isSubmitting = false;
    const submitBtn = document.getElementById("form-submit");

    contactForm.addEventListener("submit", (e) => {
      if(!contactForm.checkValidity()) return;
      isSubmitting = true;
      submitBtn.textContent = "Sending...";
      submitBtn.style.opacity = "0.7";
      submitBtn.style.pointerEvents = "none";
    });

    hiddenIframe.addEventListener("load", () => {
      if (isSubmitting) {
        successModal.classList.add("active");
        contactForm.reset();
        
        submitBtn.textContent = "Send Message";
        submitBtn.style.opacity = "1";
        submitBtn.style.pointerEvents = "auto";
        isSubmitting = false;
      }
    });

    const closeModal = () => successModal.classList.remove("active");
    if(closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    successModal.addEventListener("click", (e) => {
      if(e.target === successModal) closeModal();
    });
  }

  /* =========================================================
     6. FOOTER YEAR
     ========================================================= */
  const yearSpan = document.getElementById("year");
  if(yearSpan) yearSpan.textContent = new Date().getFullYear();

});
