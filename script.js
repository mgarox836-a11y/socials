/**
 * 🌌 CONSTELLATION PARTICLES BACKGROUND SYSTEM
 * Handles the high-performance network constellation canvas effect.
 * Colors: Pink (#ff69b4) and Gold (#ffe89c)
 */

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('constellation');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationFrameId;

    // Configuration
    const COLORS = {
        pink: 'rgba(255, 105, 180, ',   // prefix for opacity adjustment
        gold: 'rgba(255, 232, 156, ',   // prefix for opacity adjustment
        line: 'rgba(141, 14, 186, '     // purple line prefix
    };

    // Responsive Particle Count
    let maxParticles = 80;
    const connectionDistance = 110;

    // Mouse interaction particle
    const mouse = {
        x: null,
        y: null,
        radius: 200
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Particle Class Definition
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            // Slow, smooth movement speeds
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = Math.random() * 2 + 1; // 1px to 3px

            // 60% Pink, 40% Gold distribution
            const rand = Math.random();
            if (rand < 0.6) {
                this.colorName = 'pink';
                this.baseColor = COLORS.pink;
            } else {
                this.colorName = 'gold';
                this.baseColor = COLORS.gold;
            }

            this.alpha = Math.random() * 0.5 + 0.3; // 0.3 to 0.8 opacity
            this.alphaDirection = Math.random() > 0.5 ? 0.005 : -0.005; // for blinking effect
        }

        update() {
            // Move
            this.x += this.vx;
            this.y += this.vy;

            // Subtle twinkling (opacity oscillation)
            this.alpha += this.alphaDirection;
            if (this.alpha > 0.8 || this.alpha < 0.3) {
                this.alphaDirection = -this.alphaDirection;
            }

            // Screen wrap-around
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.baseColor + this.alpha + ')';
            ctx.fill();
        }
    }

    // Set canvas dimensions and scale density
    function initCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Density scale: fewer particles on mobile
        const area = canvas.width * canvas.height;
        maxParticles = Math.min(110, Math.floor(area / 15000));
        if (maxParticles < 30) maxParticles = 30; // Min cap for visual density

        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }

    // Connect particles with lines
    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            const p1 = particles[i];

            // Connect to other particles
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    // Calculate transparency based on distance (closer = more opaque)
                    const opacity = (1 - dist / connectionDistance) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);

                    // Gradient-like line colored by endpoints
                    ctx.strokeStyle = COLORS.line + opacity + ')';
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }

            // Interactive mouse connection
            if (mouse.x !== null && mouse.y !== null) {
                const mdx = p1.x - mouse.x;
                const mdy = p1.y - mouse.y;
                const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

                if (mdist < mouse.radius) {
                    const opacity = (1 - mdist / mouse.radius) * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(mouse.x, mouse.y);

                    // Match line color to particle endpoint color for a neat futuristic look
                    ctx.strokeStyle = p1.baseColor + opacity + ')';
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                }
            }
        }
    }

    // Main loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update and draw particles
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }

        // Draw network connections
        drawConnections();

        animationFrameId = requestAnimationFrame(animate);
    }

    // Handle social link navigation with fade transition
    const socialLinks = document.querySelectorAll('.social-btn');

    socialLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetUrl = link.getAttribute('href');

            // Add fade-out class to body
            document.body.classList.add('fade-out');

            // Wait for animation to finish before navigating
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 500);
        });
    });

    // Initialize and run
    initCanvas();
    animate();

    // Debounced window resize handler for performance
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            cancelAnimationFrame(animationFrameId);
            initCanvas();
            animate();
        }, 150);
    });
});
