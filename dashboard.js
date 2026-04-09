// Dashboard simulation variables
let dashboardTime = 0;
let dashboardSunAzimuth = 0;
let dashboardSunElevation = 0;
let dashboardPanelAzimuth = 0;
let dashboardPanelTilt = 0;
let dashboardTrackingMode = 'auto';

// DOM elements
const energyOutput = document.getElementById('energy-output');
const efficiencyValue = document.getElementById('efficiency-value');
const alignmentValue = document.getElementById('alignment-value');
const intensityValue = document.getElementById('intensity-value');
const energyBar = document.getElementById('energy-bar');
const efficiencyBar = document.getElementById('efficiency-bar');
const alignmentBar = document.getElementById('alignment-bar');
const intensityBar = document.getElementById('intensity-bar');
const calcBtn = document.getElementById('calc-btn');
const calcResult = document.getElementById('calc-result');

function initDashboard() {
    if (calcBtn) {
        calcBtn.addEventListener('click', calculateEfficiency);
    }
    animateDashboard();
}

function moveSunDashboard() {
    dashboardTime += 0.01;
    dashboardSunAzimuth = (dashboardTime * 180 / Math.PI) % 360;
    dashboardSunElevation = Math.max(0, 45 + 45 * Math.sin(dashboardTime));
}

function updatePanelRotationDashboard() {
    if (dashboardTrackingMode === 'auto') {
        dashboardPanelAzimuth = dashboardSunAzimuth - 180;
        dashboardPanelTilt = dashboardSunElevation - 45;
    }
}

function updateDashboardValues() {
    const azimuthDiff = Math.abs(dashboardSunAzimuth - (dashboardPanelAzimuth + 180));
    const tiltDiff = Math.abs(dashboardSunElevation - (dashboardPanelTilt + 45));
    const alignment = Math.max(0, 100 - (azimuthDiff + tiltDiff) / 2);
    const intensity = dashboardSunElevation / 90 * 100;
    const eff = alignment * intensity / 100;
    const energy = eff * 1000;

    energyOutput.textContent = energy.toFixed(0) + ' W';
    efficiencyValue.textContent = eff.toFixed(1) + '%';
    alignmentValue.textContent = alignment.toFixed(1) + '%';
    intensityValue.textContent = intensity.toFixed(1) + '%';

    energyBar.style.width = (energy / 1000 * 100) + '%';
    efficiencyBar.style.width = eff + '%';
    alignmentBar.style.width = alignment + '%';
    intensityBar.style.width = intensity + '%';
}

function calculateEfficiency() {
    const sunAngle = parseFloat(document.getElementById('sun-angle').value);
    const panelTiltAngle = parseFloat(document.getElementById('panel-tilt').value);
    const diff = Math.abs(sunAngle - panelTiltAngle);
    const eff = Math.max(0, Math.cos(diff * Math.PI / 180)) * 100;
    calcResult.textContent = eff.toFixed(1) + '%';
}

function animateDashboard() {
    moveSunDashboard();
    updatePanelRotationDashboard();
    updateDashboardValues();
    requestAnimationFrame(animateDashboard);
}

// Start dashboard if on dashboard page
if (document.getElementById('dashboard')) {
    initDashboard();
}