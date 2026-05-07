(function() {
    'use strict';

    // ===== LOADING RITUAL =====
    window.addEventListener('load', function() {
        setTimeout(function() {
            var loader = document.getElementById('loading-ritual');
            var nav = document.getElementById('main-nav');

            loader.classList.add('sealed');
            nav.classList.add('visible');

            // Trigger hero animations via GSAP
            if (typeof gsap !== 'undefined') {
                gsap.to('.hero-content h1', { opacity: 1, y: 0, duration: 1.5, delay: 0.5, ease: 'power3.out' });
                gsap.to('.hero-content .subtext', { opacity: 0.7, duration: 1.5, delay: 1, ease: 'power3.out' });
            }
        }, 4000);
    });

    // ===== CUSTOM CURSOR =====
    var cursor = document.querySelector('.cursor');
    var cursorTrail = document.querySelector('.cursor-trail');
    var mouseX = 0, mouseY = 0;
    var trailX = 0, trailY = 0;
    var isTouch = window.matchMedia('(pointer: coarse)').matches;

    if (!isTouch && cursor && cursorTrail) {
        document.addEventListener('mousemove', function(e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursor.style.left = (mouseX - 6) + 'px';
            cursor.style.top = (mouseY - 6) + 'px';
        });

        function animateTrail() {
            trailX += (mouseX - trailX) * 0.15;
            trailY += (mouseY - trailY) * 0.15;
            cursorTrail.style.left = (trailX - 20) + 'px';
            cursorTrail.style.top = (trailY - 20) + 'px';
            requestAnimationFrame(animateTrail);
        }
        animateTrail();

        var hoverElements = document.querySelectorAll('a, button, .luminary-card, .transmit-btn');
        hoverElements.forEach(function(el) {
            el.addEventListener('mouseenter', function() { cursor.classList.add('hover'); });
            el.addEventListener('mouseleave', function() { cursor.classList.remove('hover'); });
        });
    } else if (cursor && cursorTrail) {
        cursor.style.display = 'none';
        cursorTrail.style.display = 'none';
        document.body.style.cursor = 'auto';
    }

    // ===== THREE.JS STAR FIELD =====
    var starCanvas = document.getElementById('star-canvas');
    if (starCanvas && typeof THREE !== 'undefined') {
        var starScene = new THREE.Scene();
        var starCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        var starRenderer = new THREE.WebGLRenderer({ canvas: starCanvas, alpha: true, antialias: true });
        starRenderer.setSize(window.innerWidth, window.innerHeight);
        starRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        var starCount = 1500;
        var positions = new Float32Array(starCount * 3);
        var colors = new Float32Array(starCount * 3);

        for (var i = 0; i < starCount; i++) {
            var i3 = i * 3;
            var angle = (i / starCount) * Math.PI * 20;
            var radius = 3 + Math.sin(angle * 3) * 1.5 + Math.random() * 2;

            positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 3;
            positions[i3 + 1] = Math.sin(angle) * radius + (Math.random() - 0.5) * 3;
            positions[i3 + 2] = (Math.random() - 0.5) * 5;

            var isGold = Math.random() > 0.7;
            colors[i3] = isGold ? 0.79 : 0.54;
            colors[i3 + 1] = isGold ? 0.64 : 0.61;
            colors[i3 + 2] = isGold ? 0.15 : 0.66;
        }

        var starGeometry = new THREE.BufferGeometry();
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        var starMaterial = new THREE.PointsMaterial({
            size: 0.03,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending
        });

        var stars = new THREE.Points(starGeometry, starMaterial);
        starScene.add(stars);

        // Golden threads
        var linePositions = [];
        for (var j = 0; j < starCount; j += 15) {
            var j3 = j * 3;
            var next = ((j + 1) % starCount) * 3;
            linePositions.push(
                positions[j3], positions[j3 + 1], positions[j3 + 2],
                positions[next], positions[next + 1], positions[next + 2]
            );
        }
        var lineGeometry = new THREE.BufferGeometry();
        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        var lineMaterial = new THREE.LineBasicMaterial({ color: 0xC9A227, transparent: true, opacity: 0.15 });
        var lines = new THREE.LineSegments(lineGeometry, lineMaterial);
        starScene.add(lines);

        starCamera.position.z = 5;

        var mouseStarX = 0, mouseStarY = 0;
        document.addEventListener('mousemove', function(e) {
            mouseStarX = (e.clientX / window.innerWidth - 0.5) * 2;
            mouseStarY = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        var starFrameId;
        function animateStars() {
            starFrameId = requestAnimationFrame(animateStars);
            stars.rotation.y += 0.0005;
            stars.rotation.x += 0.0002;
            lines.rotation.y += 0.0005;
            lines.rotation.x += 0.0002;

            starCamera.position.x += (mouseStarX * 0.5 - starCamera.position.x) * 0.05;
            starCamera.position.y += (-mouseStarY * 0.5 - starCamera.position.y) * 0.05;
            starCamera.lookAt(0, 0, 0);

            starRenderer.render(starScene, starCamera);
        }
        animateStars();

        window.addEventListener('resize', function() {
            starCamera.aspect = window.innerWidth / window.innerHeight;
            starCamera.updateProjectionMatrix();
            starRenderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // ===== GLOBE CANVAS (Resonance Network) =====
    var globeCanvas = document.getElementById('globe-canvas');
    if (globeCanvas) {
        var globeCtx = globeCanvas.getContext('2d');
        var globeW, globeH;

        function resizeGlobe() {
            globeW = globeCanvas.width = window.innerWidth;
            globeH = globeCanvas.height = window.innerHeight;
        }
        resizeGlobe();

        var nodes = [];
        var nodeCount = 60;
        for (var n = 0; n < nodeCount; n++) {
            nodes.push({
                x: Math.random() * globeW,
                y: Math.random() * globeH,
                vx: (Math.random() - 0.5) * 0.3,
                vy: (Math.random() - 0.5) * 0.3,
                radius: Math.random() * 2 + 1,
                pulse: Math.random() * Math.PI * 2
            });
        }

        var globeFrameId;
        function animateGlobe() {
            globeFrameId = requestAnimationFrame(animateGlobe);
            globeCtx.fillStyle = 'rgba(5, 5, 8, 0.1)';
            globeCtx.fillRect(0, 0, globeW, globeH);

            for (var i = 0; i < nodeCount; i++) {
                var node = nodes[i];
                node.x += node.vx;
                node.y += node.vy;
                node.pulse += 0.02;

                if (node.x < 0 || node.x > globeW) node.vx *= -1;
                if (node.y < 0 || node.y > globeH) node.vy *= -1;

                var glow = Math.sin(node.pulse) * 0.5 + 0.5;

                globeCtx.beginPath();
                globeCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
                globeCtx.fillStyle = 'rgba(201, 162, 39, ' + (0.3 + glow * 0.4) + ')';
                globeCtx.fill();

                for (var k = i + 1; k < nodeCount; k++) {
                    var other = nodes[k];
                    var dx = node.x - other.x;
                    var dy = node.y - other.y;
                    var dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 200) {
                        globeCtx.beginPath();
                        globeCtx.moveTo(node.x, node.y);
                        var midX = (node.x + other.x) / 2;
                        var midY = (node.y + other.y) / 2 - dist * 0.2;
                        globeCtx.quadraticCurveTo(midX, midY, other.x, other.y);
                        globeCtx.strokeStyle = 'rgba(201, 162, 39, ' + (0.1 * (1 - dist / 200)) + ')';
                        globeCtx.lineWidth = 0.5;
                        globeCtx.stroke();
                    }
                }
            }
        }
        animateGlobe();

        window.addEventListener('resize', resizeGlobe);
    }

    // ===== HORIZONTAL GALLERY DRAG =====
    var track = document.getElementById('gallery-track');
    if (track) {
        var isDown = false;
        var startX;
        var scrollLeft;

        track.addEventListener('mousedown', function(e) {
            isDown = true;
            track.style.cursor = 'grabbing';
            startX = e.pageX - track.offsetLeft;
            scrollLeft = track.scrollLeft;
        });

        track.addEventListener('mouseleave', function() {
            isDown = false;
            track.style.cursor = 'grab';
        });

        track.addEventListener('mouseup', function() {
            isDown = false;
            track.style.cursor = 'grab';
        });

        track.addEventListener('mousemove', function(e) {
            if (!isDown) return;
            e.preventDefault();
            var x = e.pageX - track.offsetLeft;
            var walk = (x - startX) * 2;
            track.scrollLeft = scrollLeft - walk;
        });
    }

    // ===== SCROLL REVEALS (GSAP) =====
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        document.querySelectorAll('.reveal').forEach(function(el) {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 1,
                ease: 'power3.out'
            });
        });

        var truths = document.querySelectorAll('.truth');
        truths.forEach(function(truth, i) {
            gsap.to(truth, {
                scrollTrigger: {
                    trigger: truth,
                    start: 'top 85%'
                },
                opacity: 1,
                x: 0,
                duration: 1,
                delay: i * 0.2,
                ease: 'power3.out'
            });
        });
    }

    // ===== FORM TRANSMISSION =====
    var signalForm = document.getElementById('signal-form');
    if (signalForm) {
        signalForm.addEventListener('submit', function(e) {
            e.preventDefault();
            var btn = document.querySelector('.transmit-btn');
            var response = document.getElementById('response-message');

            btn.classList.add('transmitting');
            btn.textContent = 'Transmitting...';

            // Flash effect
            var flash = document.createElement('div');
            flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;z-index:99999;pointer-events:none;';
            document.body.appendChild(flash);

            if (typeof gsap !== 'undefined') {
                gsap.to(flash, {
                    opacity: 0,
                    duration: 0.5,
                    delay: 0.1,
                    onComplete: function() { flash.remove(); }
                });
            } else {
                setTimeout(function() { flash.remove(); }, 600);
            }

            setTimeout(function() {
                btn.textContent = 'Transmitted';
                if (response) response.classList.add('visible');
                btn.style.pointerEvents = 'none';
            }, 800);
        });
    }

    // ===== SMOOTH SCROLL FOR NAV =====
    if (typeof gsap !== 'undefined' && typeof ScrollToPlugin !== 'undefined') {
        document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                var target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    gsap.to(window, { duration: 1.5, scrollTo: { y: target, offsetY: 0 }, ease: 'power3.inOut' });
                }
            });
        });
    }

    // ===== VISIBILITY API (Pause animations when tab hidden) =====
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            // Animations pause naturally with rAF, but we can stop expensive ones if needed
        }
    });

})();
