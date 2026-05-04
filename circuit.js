(function() {
    class Trace {
        constructor(x1, y1, x2, y2) {
            this.x1 = x1;
            this.y1 = y1;
            this.x2 = x2;
            this.y2 = y2;
            this.length = Math.abs(x2 - x1) + Math.abs(y2 - y1);
            this.isHorizontal = y1 === y2;
        }
    }

    class Electron {
        constructor(engine) {
            this.engine = engine;
            this.reset();
        }

        reset() {
            if (this.engine.traces.length === 0) return;
            this.trace = this.engine.traces[Math.floor(Math.random() * this.engine.traces.length)];
            this.progress = 0;
            this.speed = (Math.random() * 0.5 + 0.5); // slow propagation
            this.direction = Math.random() > 0.5 ? 1 : -1;
            if (this.direction === -1) this.progress = this.trace.length;
        }

        update() {
            if (!this.trace) return;
            this.progress += this.speed * this.direction;

            if (this.progress > this.trace.length || this.progress < 0) {
                // Try to find a connecting trace
                const currentX = this.direction === 1 ? this.trace.x2 : this.trace.x1;
                const currentY = this.direction === 1 ? this.trace.y2 : this.trace.y1;
                
                const connected = this.engine.traces.filter(t => 
                    (t.x1 === currentX && t.y1 === currentY) || 
                    (t.x2 === currentX && t.y2 === currentY)
                );

                if (connected.length > 1) {
                    const next = connected[Math.floor(Math.random() * connected.length)];
                    this.trace = next;
                    if (this.trace.x1 === currentX && this.trace.y1 === currentY) {
                        this.direction = 1;
                        this.progress = 0;
                    } else {
                        this.direction = -1;
                        this.progress = this.trace.length;
                    }
                } else {
                    this.reset();
                }
            }
        }

        draw(ctx, color) {
            if (!this.trace) return;
            let currentX, currentY;
            if (this.trace.isHorizontal) {
                const startX = Math.min(this.trace.x1, this.trace.x2);
                currentX = this.trace.x1 < this.trace.x2 ? startX + this.progress : this.trace.x1 - this.progress;
                currentY = this.trace.y1;
            } else {
                const startY = Math.min(this.trace.y1, this.trace.y2);
                currentX = this.trace.x1;
                currentY = this.trace.y1 < this.trace.y2 ? startY + this.progress : this.trace.y1 - this.progress;
            }

            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = color;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(currentX, currentY, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    const CircuitEngine = {
        canvas: null,
        ctx: null,
        mode: 'dark',
        gridSize: 40,
        traces: [],
        nodes: [],
        components: [],
        electrons: [],
        flashOpacity: 0,
        
        get theme() {
            return {
                color: this.mode === 'dark' ? '#00f5ff' : '#7c3aed',
                opacity: this.mode === 'dark' ? 0.15 : 0.12,
                electronGlow: this.mode === 'dark' ? '#00f5ff' : '#7c3aed'
            };
        },

        init() {
            this.canvas = document.getElementById('circuit-canvas');
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');
            this.setMode(localStorage.getItem('portfolio-theme') || 'dark');
            this.resize();
            window.addEventListener('resize', () => this.resize());
            
            this.electrons = [];
            for (let i = 0; i < 3; i++) {
                this.electrons.push(new Electron(this));
            }

            this.generatePCB();
            this.animate();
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

        setMode(mode) {
            this.mode = mode;
        },

        resize() {
            if (!this.canvas) return;
            const parent = this.canvas.parentElement;
            this.canvas.width = parent ? parent.offsetWidth : window.innerWidth;
            this.canvas.height = parent ? parent.offsetHeight : window.innerHeight;
            this.generatePCB();
        },

        generatePCB() {
            this.traces = [];
            this.nodes = [];
            this.components = [];
            const cols = Math.floor(this.canvas.width / this.gridSize);
            const rows = Math.floor(this.canvas.height / this.gridSize);

            // Generate random grid paths
            for (let i = 0; i < 20; i++) {
                let startX = Math.floor(Math.random() * cols) * this.gridSize;
                let startY = Math.floor(Math.random() * rows) * this.gridSize;
                
                let currentX = startX;
                let currentY = startY;
                this.nodes.push({x: currentX, y: currentY});

                const segments = Math.floor(Math.random() * 5) + 3;
                
                for (let j = 0; j < segments; j++) {
                    const isHorizontal = Math.random() > 0.5;
                    const length = (Math.floor(Math.random() * 4) + 2) * this.gridSize;
                    const dir = Math.random() > 0.5 ? 1 : -1;
                    
                    let nextX = currentX;
                    let nextY = currentY;

                    if (isHorizontal) {
                        nextX += length * dir;
                        if (nextX < 0 || nextX > this.canvas.width) continue;
                    } else {
                        nextY += length * dir;
                        if (nextY < 0 || nextY > this.canvas.height) continue;
                    }

                    this.traces.push(new Trace(currentX, currentY, nextX, nextY));
                    
                    // Components removed as per request

                    currentX = nextX;
                    currentY = nextY;
                    this.nodes.push({x: currentX, y: currentY});
                }
            }

            this.electrons.forEach(e => e.reset());
        },

        drawComponent(ctx, comp) {
            // Logic removed as per request
        },

        animate() {
            if (!this.canvas) return;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            const t = this.theme;
            
            // Apply flash if transitioning
            if (this.flashOpacity > 0) {
                this.flashOpacity -= 0.05;
            }

            this.ctx.globalAlpha = Math.max(t.opacity, this.flashOpacity);
            this.ctx.strokeStyle = t.color;
            this.ctx.lineWidth = 1.5;

            // Draw Traces
            this.ctx.beginPath();
            this.traces.forEach(trace => {
                this.ctx.moveTo(trace.x1, trace.y1);
                this.ctx.lineTo(trace.x2, trace.y2);
            });
            this.ctx.stroke();

            // Draw Nodes
            this.nodes.forEach(node => {
                this.ctx.beginPath();
                this.ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
                this.ctx.fillStyle = t.color;
                this.ctx.fill();
            });

            // Draw Components
            this.components.forEach(comp => this.drawComponent(this.ctx, comp));

            // Draw Electrons
            this.ctx.globalAlpha = 1;
            this.electrons.forEach(e => {
                e.update();
                e.draw(this.ctx, t.electronGlow);
            });

            this.animationId = requestAnimationFrame(() => this.animate());
        },

        triggerTransition(sectionId) {
            this.flashOpacity = 0.5;
            // Optionally spawn a fast electron along a specific path
        },

        // PRELOADER LOGIC
        initPreloader(canvasId) {
            const canvas = document.getElementById(canvasId);
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            let progress = 0;
            const t = this.theme;

            // 'R' and 'A' schematic points relative to center
            const cx = canvas.width / 2;
            const cy = canvas.height / 2;
            
            const scale = 40;
            const paths = [
                // Letter R
                [{x: -4, y: -2}, {x: -4, y: 2}], // Spine
                [{x: -4, y: -2}, {x: -2, y: -2}, {x: -1, y: -1}, {x: -1, y: 0}, {x: -2, y: 1}, {x: -4, y: 1}], // Loop
                [{x: -2, y: 1}, {x: -1, y: 2}], // Leg
                // Letter A
                [{x: 1, y: 2}, {x: 2, y: -2}, {x: 3, y: 2}], // Triangle
                [{x: 1.5, y: 0}, {x: 2.5, y: 0}] // Crossbar
            ];

            const drawPreloader = () => {
                if (progress >= 1 && document.getElementById('preloader').style.display === 'none') return;
                
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                ctx.strokeStyle = t.color;
                ctx.lineWidth = 3;
                ctx.shadowBlur = 15;
                ctx.shadowColor = t.color;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';

                paths.forEach((path, pathIdx) => {
                    if (progress < pathIdx * 0.2) return; // Stagger drawing
                    
                    ctx.beginPath();
                    path.forEach((pt, i) => {
                        const px = cx + pt.x * scale;
                        const py = cy + pt.y * scale;
                        if (i === 0) ctx.moveTo(px, py);
                        else {
                            // Calculate partial distance for animation
                            const segmentProgress = Math.min(1, Math.max(0, (progress - (pathIdx * 0.2)) * 5));
                            if (segmentProgress > 0) {
                                ctx.lineTo(px, py); // Simplified drawing for now
                            }
                        }
                    });
                    ctx.stroke();
                });

                progress += 0.01;
                requestAnimationFrame(drawPreloader);
            };

            drawPreloader();
        }
    };

    window.CircuitEngine = CircuitEngine;
})();
