(function() {
    class Particle {
        constructor(canvas, colors, isStar = false) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.isStar = isStar;
            this.size = Math.random() * 1 + 1.5; // 1.5-2.5px
            this.baseX = this.x;
            this.baseY = this.y;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            
            this.speedX = (Math.random() - 0.5) * 0.3; // Max 0.3 drift
            this.speedY = (Math.random() - 0.5) * 0.3;

            this.alpha = Math.random();
            this.alphaChange = (Math.random() * 0.02) + 0.005;
        }

        draw() {
            this.ctx.save();
            this.ctx.globalAlpha = Math.random() * 0.15 + 0.35; // 0.35-0.5
            this.ctx.fillStyle = this.color;
            this.ctx.beginPath();
            this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            this.ctx.fill();
            if (this.isStar) {
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = this.color;
                this.ctx.fill();
            }
            this.ctx.restore();
        }

        update(mouse) {
            // Drift motion
            this.x += this.speedX;
            this.y += this.speedY;

            // Blinking for stars
            if (this.isStar) {
                this.alpha += this.alphaChange;
                if (this.alpha > 1 || this.alpha < 0.2) this.alphaChange *= -1;
            }

            // Boundary check
            if (this.x > this.canvas.width || this.x < 0) this.speedX *= -1;
            if (this.y > this.canvas.height || this.y < 0) this.speedY *= -1;

            // Mouse interaction (gentle attraction)
            if (mouse.x != null && mouse.y != null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    const force = (100 - distance) / 2000; // gentle attraction
                    this.x += dx * force;
                    this.y += dy * force;
                }
            }
        }
    }

    const ParticleEngine = {
        canvas: null,
        ctx: null,
        particles: [],
        mouse: { x: null, y: null },
        animationId: null,
        mode: 'dark',
        colors: {
            dark: ['#00f5ff', '#ffffff'],
            light: ['#7c3aed', '#e6e6fa']
        },

        init(canvasId, mode = 'dark') {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');
            this.mode = mode;
            this.resize();

            // Set canvas styling to cover viewport behind content
            this.canvas.style.position = 'absolute';
            this.canvas.style.top = '0';
            this.canvas.style.left = '0';
            this.canvas.style.width = '100%';
            this.canvas.style.height = '100%';
            this.canvas.style.zIndex = '-1';

            window.addEventListener('resize', () => this.resize());
            window.addEventListener('mousemove', (e) => {
                this.mouse.x = e.clientX;
                this.mouse.y = e.clientY + window.scrollY; // adjust for scroll if canvas is relative to document, but it's typically within a section.
                // For a hero section that might be scrolled past, we handle offset:
                const rect = this.canvas.getBoundingClientRect();
                this.mouse.x = e.clientX - rect.left;
                this.mouse.y = e.clientY - rect.top;
            });
            window.addEventListener('mouseout', () => {
                this.mouse.x = null;
                this.mouse.y = null;
            });

            this.createParticles();
            this.animate();
        },

        setMode(mode) {
            this.mode = mode;
            this.createParticles(); 
        },

        stop() {
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
                if (this.ctx && this.canvas) {
                    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                }
            }
        },

        start() {
            if (!this.animationId) {
                this.animate();
            }
        },

        resize() {
            if (!this.canvas) return;
            const parent = this.canvas.parentElement;
            this.canvas.width = parent ? parent.offsetWidth : window.innerWidth;
            this.canvas.height = parent ? parent.offsetHeight : window.innerHeight;
            this.createParticles();
        },

        createParticles() {
            this.particles = [];
            const particleCount = 60;
            const currentColors = this.colors[this.mode];
            for (let i = 0; i < particleCount; i++) {
                const isStar = Math.random() < 0.15; // 15% are stars
                this.particles.push(new Particle(this.canvas, currentColors, isStar));
            }
        },

        animate() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            for (let i = 0; i < this.particles.length; i++) {
                this.particles[i].update(this.mouse);
                this.particles[i].draw();
                
                // Draw lines connecting particles
                for (let j = i + 1; j < this.particles.length; j++) {
                    let dx = this.particles[i].x - this.particles[j].x;
                    let dy = this.particles[i].y - this.particles[j].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        this.ctx.beginPath();
                        const alpha = (1 - (distance / 120)) * 0.15; // line opacity 0.15
                        this.ctx.strokeStyle = this.mode === 'dark' ? 
                            `rgba(0, 245, 255, ${alpha})` : 
                            `rgba(124, 58, 237, ${alpha})`;
                        this.ctx.lineWidth = 0.5;
                        this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                        this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                        this.ctx.stroke();
                    }
                }
            }
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    };

    window.ParticleEngine = ParticleEngine;
})();
