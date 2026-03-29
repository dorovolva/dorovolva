/**
 * DOROVOLVA Premium Interaction Logic
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Custom Cursor Ripple Effect ---
    // Check if the device supports hover (to disable custom cursor on touch devices)
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    
    if (!isTouchDevice) {
        let lastX = 0;
        let lastY = 0;
        
        const cursorDot = document.createElement('div');
        cursorDot.className = 'cursor-dot';
        document.body.appendChild(cursorDot);

        // Update mouse position on move
        window.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX;
            const mouseY = e.clientY;
            
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
            
            if (cursorDot.classList.contains('hide')) {
                cursorDot.classList.remove('hide');
            }

            // Spawn Ripple based on distance moved
            const dist = Math.hypot(mouseX - lastX, mouseY - lastY);
            if (dist > 50) {
                createRipple(mouseX, mouseY);
                lastX = mouseX;
                lastY = mouseY;
            }
        });
        
        // Hide cursor when leaving window
        window.addEventListener('mouseout', (e) => {
            if (e.relatedTarget === null) {
                cursorDot.classList.add('hide');
            }
        });

        function createRipple(x, y) {
            const ripple = document.createElement('div');
            ripple.className = 'cursor-ripple';
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            document.body.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 500);
        }

        // Hover effect for interactive elements
        const interactiveSelectors = 'a, button, input, textarea, .interactive-card, .portfolio-item, .client-tag';
        const interactiveElements = document.querySelectorAll(interactiveSelectors);

        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorDot.classList.add('active');
            });
            el.addEventListener('mouseleave', () => {
                cursorDot.classList.remove('active');
            });
        });
    }

    // --- Scroll Reveal Animations ---
    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px', // Trigger slightly before element comes into view
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add visible class
                entry.target.classList.add('visible');
            }
        });
    }, revealOptions);

    // Elements to observe
    const swishElements = document.querySelectorAll('.swish-reveal, .swish-reveal-right');
    swishElements.forEach(el => revealObserver.observe(el));


    // --- Stagger Reveal Animations (Lists/Layouts) ---
    
    const staggerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };

    const staggerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const children = entry.target.querySelectorAll('.stagger-reveal');
                children.forEach((child, index) => {
                    // Apply delay incrementally based on index
                    child.style.transitionDelay = `${index * 0.1}s`;
                    child.classList.add('visible');
                });
                
                // If the element itself is a stagger-reveal (not a container)
                if (entry.target.classList.contains('stagger-reveal')) {
                    entry.target.classList.add('visible');
                }
            }
        });
    }, staggerOptions);

    // Observe containers that have stagger children
    const staggerContainers = document.querySelectorAll('.services-grid, .why-grid, .portfolio-grid, .process-steps, .client-tags, .hero-content, .about-text');
    staggerContainers.forEach(container => staggerObserver.observe(container));
    
    // Fallback for independent stagger elements
    document.querySelectorAll('.stagger-reveal').forEach(el => {
        if (!el.parentElement.closest('.services-grid, .why-grid, .portfolio-grid, .diagonal-timeline, .client-tags, .hero-content, .about-text')) {
            staggerObserver.observe(el);
        }
    });

    // --- Canvas Scroll Animation (Who We Are) ---
    const aboutCanvas = document.getElementById('about-canvas');
    const aboutScrollContainer = document.querySelector('.about-scroll-container');
    
    if (aboutCanvas && aboutScrollContainer) {
        const ctx = aboutCanvas.getContext('2d');
        const frameCount = 24;
        const currentFrame = index => `public/images/scroll/ezgif-frame-${index.toString().padStart(3, '0')}.png`;
        
        const images = [];
        let imagesLoaded = 0;
        
        // Preload images
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === 1) {
                    // Draw first frame initially
                    requestAnimationFrame(() => drawImageScaled(images[0], ctx));
                }
            };
            images.push(img);
        }
        
        const resizeCanvas = () => {
            aboutCanvas.width = window.innerWidth;
            aboutCanvas.height = window.innerHeight;
            if (imagesLoaded > 0) updateCanvasAnimation();
        };
        
        function drawImageScaled(img, ctx) {
            const canvasWidth  = aboutCanvas.width;
            const canvasHeight = aboutCanvas.height;
            const imgWidth     = img.width;
            const imgHeight    = img.height;
            
            // Replicate 'object-fit: cover' behavior dynamically
            const ratio = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
            
            const newWidth  = imgWidth * ratio;
            const newHeight = imgHeight * ratio;
            const offsetX   = (canvasWidth - newWidth) / 2;
            const offsetY   = (canvasHeight - newHeight) / 2;
            
            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
            ctx.drawImage(img, 0, 0, imgWidth, imgHeight, offsetX, offsetY, newWidth, newHeight);
        }
        
        const updateCanvasAnimation = () => {
            // Bail if mobile fallback removes container locking behavior
            if (window.innerWidth <= 992) return;

            const rect = aboutScrollContainer.getBoundingClientRect();
            const totalScrollDist = aboutScrollContainer.offsetHeight - window.innerHeight;
            
            let progress = 0;
            if (rect.top <= 0 && rect.top >= -totalScrollDist) {
                progress = Math.abs(rect.top) / totalScrollDist;
            } else if (rect.top < -totalScrollDist) {
                progress = 1;
            }
            
            // Cap between 0 and 1, convert to frame index 0 - 23
            progress = Math.min(1, Math.max(0, progress));
            const frameIndex = Math.min(frameCount - 1, Math.floor(progress * frameCount));
            
            if (images[frameIndex] && images[frameIndex].complete) {
                requestAnimationFrame(() => drawImageScaled(images[frameIndex], ctx));
            }
        };

        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('scroll', updateCanvasAnimation);
        
        resizeCanvas();
    }

    // --- Aufbau Sticky Scroll Logic ---
    const aufbauSection = document.querySelector('.aufbau-section');
    const cards = document.querySelectorAll('.aufbau-card');
    
    if (aufbauSection && cards.length > 0) {
        window.addEventListener('scroll', () => {
            // Disable effect on mobile (where section height is auto and cards are stacked natively)
            if (window.innerWidth <= 992) return;
            
            const rect = aufbauSection.getBoundingClientRect();
            // Total scrollable distance inside the 200vh section is 100vh
            const totalScrollDist = aufbauSection.offsetHeight - window.innerHeight;
            let progress = 0;
            
            if (rect.top <= 0) {
                progress = Math.abs(rect.top) / totalScrollDist;
            }
            
            // Cap progress between 0 and 1
            progress = Math.max(0, Math.min(1, progress));
            
            // Trigger thresholds sequentially arrayed across the scroll depth
            cards.forEach((card, index) => {
                const threshold = 0.10 + (index * 0.22);
                if (progress > threshold) {
                    card.classList.add('fly-in');
                } else {
                    card.classList.remove('fly-in');
                }
            });
        });
    }

    // --- Google Form Silent Submission & Popup ---
    const contactForm = document.getElementById('contact-form');
    const hiddenIframe = document.getElementById('hidden_iframe');
    const successModal = document.getElementById('success-modal');
    
    if (contactForm && hiddenIframe && successModal) {
        let isSubmitting = false;
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const closeModalBtn = successModal.querySelector('.close-modal');

        contactForm.addEventListener('submit', () => {
            isSubmitting = true;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
        });

        hiddenIframe.addEventListener('load', () => {
            if (isSubmitting) {
                isSubmitting = false;
                
                // Show successfully sent modal popup
                successModal.classList.add('active');
                
                // Reset the form locally
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.textContent = 'Send Message';
            }
        });

        // Close Modal Logic
        const closeModal = () => successModal.classList.remove('active');
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) closeModal();
        });
    }

    // --- Dynamic Year for Footer ---
    const yearSpan = document.getElementById('year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
});
