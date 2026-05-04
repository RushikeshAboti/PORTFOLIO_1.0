(function() {
    // Prevent scrolling while preloader runs
    document.documentElement.style.overflow = 'hidden';

    const Preloader = {
        init() {
            // Check session storage to only show once per session
            if (sessionStorage.getItem('portfolio_preloader_shown')) {
                this.skip();
                return;
            }

            // Check for reduced motion preference
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (prefersReducedMotion) {
                this.skip();
                return;
            }

            this.createDOM();
            this.runSequence();
        },

        skip() {
            document.documentElement.style.overflow = '';
            // If skipped, ensure we still initialize the background circuit if it exists
            window.addEventListener('load', () => {
                if (window.CircuitEngine) window.CircuitEngine.init();
            });
        },

        createDOM() {
            const html = `
                <div id="preloader" style="
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: #0a0a0f; z-index: 9999; display: flex;
                    flex-direction: column; justify-content: center; align-items: center;
                    transition: opacity 0.5s ease;
                ">
                    <!-- Placeholder for CircuitEngine to draw 'R A' -->
                    <canvas id="preloader-circuit-canvas" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1;"></canvas>
                    
                    <div id="preloader-text-container" style="position: relative; z-index: 2; text-align: center;">
                        <h1 id="preloader-name" style="
                            font-family: 'Orbitron', sans-serif;
                            font-size: clamp(2rem, 5vw, 4rem);
                            color: #00f5ff;
                            text-shadow: 0 0 20px rgba(0, 245, 255, 0.6);
                            margin-bottom: 10px;
                            letter-spacing: 3px;
                            min-height: 1.2em;
                        "></h1>
                        <p id="preloader-subtitle" style="
                            font-family: 'Inter', sans-serif;
                            font-size: clamp(1rem, 2vw, 1.2rem);
                            color: #a0a0c0;
                            opacity: 0;
                            transition: opacity 0.5s ease;
                            letter-spacing: 2px;
                            text-transform: uppercase;
                        ">EnTC Engineer · PCB Designer · Developer</p>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('afterbegin', html);
        },

        runSequence() {
            const preloader = document.getElementById('preloader');
            const nameEl = document.getElementById('preloader-name');
            const subtitleEl = document.getElementById('preloader-subtitle');

            // 1. (0s) Start Circuit Traces
            if (window.CircuitEngine && typeof window.CircuitEngine.initPreloader === 'function') {
                window.CircuitEngine.initPreloader('preloader-circuit-canvas');
            } else if (window.CircuitEngine) {
                window.CircuitEngine.init();
            }

            // 3. (1.5s) Typewriter Name Reveal
            setTimeout(() => {
                const text = "RUSHIKESH P. ABOTI";
                let charIndex = 0;
                const typeSpeed = 700 / text.length; // Complete in ~0.7s (between 1.5s and 2.2s)
                
                const typeInterval = setInterval(() => {
                    if (charIndex < text.length) {
                        nameEl.textContent += text.charAt(charIndex);
                        charIndex++;
                    } else {
                        clearInterval(typeInterval);
                    }
                }, typeSpeed);
            }, 1500);

            // 4. (2.2s) Subtitle fades in
            setTimeout(() => {
                subtitleEl.style.opacity = '1';
            }, 2200);

            // 5. (2.7s) Preloader fades out
            setTimeout(() => {
                preloader.style.opacity = '0';
                sessionStorage.setItem('portfolio_preloader_shown', 'true');
            }, 2700);

            // 6. (3.2s) Remove from flow and restore scrolling
            setTimeout(() => {
                preloader.style.display = 'none';
                document.documentElement.style.overflow = '';
                
                // Transition to main background circuit if needed
                if (window.CircuitEngine && typeof window.CircuitEngine.transitionToMain === 'function') {
                    window.CircuitEngine.transitionToMain();
                }
            }, 3200);
        }
    };

    window.Preloader = Preloader;

    // Auto-init since it's the preloader and needs to run immediately
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => Preloader.init());
    } else {
        Preloader.init();
    }
})();
