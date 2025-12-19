// Glowing Constellation with Canvas Texture

const container = document.getElementById('canvas-container');

if (container) {
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.z = 100;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // 1. Generate Glow Texture
    const getGlowTexture = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 32; canvas.height = 32;
        const ctx = canvas.getContext('2d');

        // Radial Gradient for Glow
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)'); // Center White
        grad.addColorStop(0.4, 'rgba(100, 200, 255, 0.5)'); // Blue/Cyan Mid
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)'); // Fade out

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);

        const texture = new THREE.Texture(canvas);
        texture.needsUpdate = true;
        return texture;
    };

    // Particles Data
    const particleCount = 150; // More particles
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = []; // Store vel objects

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 250;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 150;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

        velocities.push({
            x: (Math.random() - 0.5) * 0.1,
            y: (Math.random() - 0.5) * 0.1,
            z: (Math.random() - 0.5) * 0.1,
            baseX: (Math.random() - 0.5) * 0.1, // Remember original drift
            baseY: (Math.random() - 0.5) * 0.1
        });
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Material with Glow Texture
    const pMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 4, // Larger for glow visibility
        map: getGlowTexture(),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particleSystem = new THREE.Points(particles, pMaterial);
    scene.add(particleSystem);

    // Lines
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x38bdf8, // Light Blue connection
        transparent: true,
        opacity: 0.2, // Very faint
        blending: THREE.AdditiveBlending
    });
    const linesMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(linesMesh);

    // Mouse Interaction
    let mouse = new THREE.Vector3(9999, 9999, 0);
    document.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);

        const posArr = particleSystem.geometry.attributes.position.array;

        // Mouse in World Space
        const mousePos = new THREE.Vector3(mouse.x * 120, mouse.y * 70, 10);

        // Update Particles
        for (let i = 0; i < particleCount; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const iz = i * 3 + 2;

            // Current Pos
            const p = new THREE.Vector3(posArr[ix], posArr[iy], posArr[iz]);

            // Calc Distance to Mouse
            const dist = p.distanceTo(mousePos);
            const forceRange = 40;

            // Interactive Physics: gentle repulsion/spread when close
            if (dist < forceRange) {
                const force = new THREE.Vector3().subVectors(p, mousePos).normalize();
                const strength = (1 - dist / forceRange) * 0.5;

                // MUCH Slower reaction (was 0.1, now 0.02)
                velocities[i].x += force.x * strength * 0.02;
                velocities[i].y += force.y * strength * 0.02;
            } else {
                // Return to base velocity slowly (dampening) (was 0.05, now 0.01)
                velocities[i].x += (velocities[i].baseX - velocities[i].x) * 0.01;
                velocities[i].y += (velocities[i].baseY - velocities[i].y) * 0.01;
            }

            // Apply Velocity
            posArr[ix] += velocities[i].x;
            posArr[iy] += velocities[i].y;
            posArr[iz] += velocities[i].z; // Z drift

            // Bounds Wrap
            if (posArr[ix] < -150 || posArr[ix] > 150) posArr[ix] *= -0.9;
            if (posArr[iy] < -100 || posArr[iy] > 100) posArr[iy] *= -0.9;
            if (posArr[iz] < -80 || posArr[iz] > 80) velocities[i].z *= -1;
        }

        particleSystem.geometry.attributes.position.needsUpdate = true;

        // Build Lines
        const linePositions = [];
        const mouseConnectRange = 50;
        const particleConnectRange = 30;

        for (let i = 0; i < particleCount; i++) {
            const p1 = new THREE.Vector3(
                posArr[i * 3], posArr[i * 3 + 1], posArr[i * 3 + 2]
            );

            // Connect to Mouse
            if (p1.distanceTo(mousePos) < mouseConnectRange) {
                linePositions.push(p1.x, p1.y, p1.z);
                linePositions.push(mousePos.x, mousePos.y, mousePos.z);
            }

            // Connect Neighbors (limit to avoid too many lines)
            for (let j = i + 1; j < particleCount; j++) {
                const p2 = new THREE.Vector3(
                    posArr[j * 3], posArr[j * 3 + 1], posArr[j * 3 + 2]
                );

                if (p1.distanceTo(p2) < particleConnectRange) {
                    linePositions.push(p1.x, p1.y, p1.z);
                    linePositions.push(p2.x, p2.y, p2.z);
                }
            }
        }

        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
