// Multi-Page Logic with Dynamic Data

document.addEventListener('DOMContentLoaded', () => {
    const pageId = document.body.id;
    const data = window.portfolioData || {};

    // 0. Personal Info Loading (Global)
    if (data.personalInfo) {
        const profilePic = document.querySelector('.profile-pic');
        if (profilePic && data.personalInfo.profileImage) {
            profilePic.src = `assets/images/${data.personalInfo.profileImage}`;
        }
    }

    // 1. Route Logic
    if (pageId === 'vet-page') {
        renderGrid('vet-grid', data.vet, 'image');
    }
    else if (pageId === 'creative-page') {
        renderGrid('visuals-grid', data.creative, 'image');
        renderGrid('videos-grid', data.videos, 'video');
    }
    else if (pageId === 'business-page') {
        renderDocs('ppt-list', data.business, 'PPT');
        renderDocs('doc-list', data.business, 'PDF'); // CVs & PDFs
    }

    // 2. Lightbox Logic
    const lightbox = document.getElementById('lightbox');
    const close = document.querySelector('.close-lb');
    if (lightbox && close) {
        close.onclick = closeLightbox;
        lightbox.onclick = (e) => {
            if (e.target === lightbox) closeLightbox();
        };
    }

    // 3. Contact Form Logic
    setupContactForm();
});

// --- LIGHTBOX VARIABLES ---
let player;
let isPlyrInit = false;
let panzoomInstance = null;

function initPlyr() {
    if (isPlyrInit) return;
    try {
        if (typeof Plyr !== 'undefined') {
            player = new Plyr('#lb-vid', {
                controls: ['play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'fullscreen'],
                autoplay: true
            });
            isPlyrInit = true;
        } else {
            console.warn('Plyr not found');
        }
    } catch (e) {
        console.error('Plyr init failed', e);
    }
}

function initPanzoom() {
    const lbImg = document.getElementById('lb-img');
    if (!lbImg || panzoomInstance) return;

    try {
        if (typeof Panzoom !== 'undefined') {
            panzoomInstance = Panzoom(lbImg, {
                maxScale: 100,          // "Infinite" zoom (100x)
                minScale: 0.1,          // Allow shrinking
                startScale: 1,
                contain: null,          // NO boundaries - move anywhere
                cursor: 'move',         // Move cursor to indicate free roam
                panOnlyWhenZoomed: false // Pan even when not zoomed
            });

            // Enable mouse wheel zoom
            lbImg.parentElement.addEventListener('wheel', (e) => {
                if (panzoomInstance) {
                    e.preventDefault();
                    panzoomInstance.zoomWithWheel(e);
                }
            }, { passive: false });

            // Double click to reset zoom
            lbImg.addEventListener('dblclick', () => {
                if (panzoomInstance) {
                    panzoomInstance.reset();
                }
            });
        }
    } catch (e) {
        console.error('Panzoom init failed', e);
    }
}

function resetPanzoom() {
    if (panzoomInstance) {
        panzoomInstance.reset({ animate: false });
    }
}

// Global function for onclick events
function openLightbox(type, src) {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbVid = document.getElementById('lb-vid');

    if (!lightbox) return;

    lightbox.classList.add('active');

    if (type === 'image') {
        lightbox.classList.remove('video-mode');
        if (lbImg) lbImg.src = src;

        // Initialize and reset Panzoom for the new image
        setTimeout(() => {
            initPanzoom();
            resetPanzoom();
        }, 50);

        // Stop video if running
        if (player) player.stop();
        else if (lbVid) lbVid.pause();

    } else if (type === 'video') {
        lightbox.classList.add('video-mode');

        // Ensure element is technically visible for Plyr calc
        if (lbVid) lbVid.style.display = 'block';

        // Ensure Player is Init
        initPlyr();

        if (player) {
            player.source = {
                type: 'video',
                sources: [{ src: src, type: 'video/mp4' }]
            };
            // Try to play
            setTimeout(() => player.play(), 100);
        } else if (lbVid) {
            // Fallback
            lbVid.src = src;
            lbVid.play();
        }
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbVid = document.getElementById('lb-vid');

    if (lightbox) {
        lightbox.classList.remove('active');
        lightbox.classList.remove('video-mode'); // Reset
    }

    // Reset zoom
    resetPanzoom();

    if (player) {
        player.stop();
    } else if (lbVid) {
        lbVid.pause();
        lbVid.currentTime = 0;
    }

    setTimeout(() => {
        if (lbImg) lbImg.src = '';
    }, 300);
}

// --- HELPER FUNCTIONS ---

function setupContactForm() {
    // Override the Email Icon Link (Targeting ID now)
    const contactBtns = document.querySelectorAll('#contact-btn');
    contactBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault(); // Stop default # behavior
            openContactForm();
        });
    });

    // Close Button
    const closeBtn = document.querySelector('.close-contact');
    const modal = document.getElementById('contact-modal');
    if (closeBtn && modal) {
        closeBtn.onclick = closeContactForm;
        modal.onclick = (e) => { if (e.target === modal) closeContactForm(); };
    }

    // Form Submit
    const form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = form.querySelector('.submit-btn');
            const originalText = btn.innerText;
            btn.innerText = 'Sending...';

            const name = form.querySelector('input[type="text"]').value;
            const email = form.querySelector('input[type="email"]').value;
            const msg = form.querySelector('textarea').value;

            const formId = 'xwveebwa'; // Provided by User

            try {
                const response = await fetch(`https://formspree.io/f/${formId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message: msg })
                });

                if (response.ok) {
                    alert('Message sent successfully! Thank you.');
                    form.reset();
                    closeContactForm();
                } else {
                    throw new Error('Service unavailable');
                }
            } catch (err) {
                alert('Could not send directly. Please email me manually.');
                closeContactForm();
            }
            btn.innerText = originalText;
        });
    }
}

function openContactForm() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => modal.classList.add('active'), 10);
    }
}

function closeContactForm() {
    const modal = document.getElementById('contact-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.style.display = 'none', 300);
    }
}

// --- RENDER FUNCTIONS ---

// Helper to check for Arabic
function isArabic(text) {
    if (!text) return false;
    const arabicPattern = /[\u0600-\u06FF\u0750-\u077F]/;
    return arabicPattern.test(text);
}

function renderGrid(containerId, items, mediaType) {
    const container = document.getElementById(containerId);
    if (!container || !items) return;
    container.innerHTML = ''; // Prevent duplicates

    items.forEach(item => {
        const card = document.createElement('div');
        // Add 'video-card-short' class if it's a short video
        card.className = `glass-card ${item.isShort ? 'video-card-short' : ''}`;

        let media = '';

        if (mediaType === 'image') {
            // Standard Image Logic (unchanged)
            media = `<img src="assets/images/portfolio/${item.file}" class="card-media" 
                     onclick="openLightbox('image', this.src)" style="cursor:pointer"
                     onerror="this.src='https://placehold.co/400x300'">`;
        } else {
            // --- HYBRID VIDEO LOGIC ---
            let isYouTube = item.file.includes('http') || item.file.includes('youtube') || item.file.includes('youtu.be');

            // Wrapper class based on format
            let wrapperClass = item.isShort ? 'video-wrapper-short' : 'video-wrapper';

            if (isYouTube) {
                // Extract Video ID
                let videoId = '';
                if (item.file.includes('/shorts/')) {
                    videoId = item.file.split('/shorts/')[1].split('?')[0];
                } else if (item.file.includes('v=')) {
                    videoId = item.file.split('v=')[1].split('&')[0];
                } else if (item.file.includes('youtu.be/')) {
                    videoId = item.file.split('youtu.be/')[1].split('?')[0];
                }

                media = `<div class="${wrapperClass}">
                            <iframe src="https://www.youtube.com/embed/${videoId}" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowfullscreen>
                            </iframe>
                         </div>`;
            } else {
                // Local File
                media = `<div class="${wrapperClass}">
                            <video controls playsinline>
                                <source src="assets/videos/${item.file}" type="video/mp4">
                                Your browser does not support the video tag.
                            </video>
                         </div>`;
            }
        }

        // Determine Text Direction
        const titleClass = isArabic(item.title) ? 'card-title rtl' : 'card-title';
        const descClass = isArabic(item.desc || '') ? 'card-desc rtl' : 'card-desc';

        card.innerHTML = `
            ${media}
            <div class="${titleClass}">${item.title}</div>
            <div class="${descClass}">${item.desc || ''}</div>
        `;
        container.appendChild(card);
    });
}

function renderDocs(containerId, items, typeFilter) {
    const container = document.getElementById(containerId);
    if (!container || !items) return;

    items.forEach(item => {
        // Filter logic
        if (typeFilter === 'PPT' && item.type !== 'PPT') return;
        if (typeFilter === 'PDF' && item.type === 'PPT') return;

        const div = document.createElement('div');
        div.className = 'glass-card doc-item'; // Reuse glass card style but flex row

        // Icon
        let icon = 'fa-file-alt';
        if (item.type === 'PPT') icon = 'fa-file-powerpoint';
        if (item.type === 'CV') icon = 'fa-user-tie';

        // Folder logic
        let folder = 'pdf';
        if (item.type === 'PPT') folder = 'ppt';
        if (item.type === 'CV') folder = 'cvs';

        // Check language for title
        const rtlStyle = isArabic(item.title) ? ' style="direction: rtl; text-align: right;"' : '';

        div.innerHTML = `
            <i class="fas ${icon} doc-icon"></i>
            <div class="doc-info"${rtlStyle}>
                <h4>${item.title}</h4>
                <span>${item.type}</span>
            </div>
            <a href="assets/docs/${folder}/${item.file}" download class="download-link">
                <i class="fas fa-download"></i>
            </a>
        `;
        container.appendChild(div);
    });
}
