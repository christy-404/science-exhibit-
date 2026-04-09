// Shared script for particles and common functionality

function createParticles() {
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 10 + 's';
            particle.style.width = particle.style.height = Math.random() * 5 + 2 + 'px';
            particlesContainer.appendChild(particle);
        }
    }
}

// Initialize particles on pages that have them
if (document.getElementById('particles')) {
    createParticles();
}