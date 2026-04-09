// Control center variables
let controlPanelAzimuth = 0;
let controlPanelTilt = 0;
let controlTrackingMode = 'auto';

// DOM elements
const controlAutoBtn = document.getElementById('auto-btn');
const controlManualBtn = document.getElementById('manual-btn');
const controlManualControls = document.getElementById('manual-controls');
const controlCurrentMode = document.getElementById('current-mode');
const controlPanelPos = document.getElementById('panel-pos');

function initControl() {
    if (controlAutoBtn) {
        controlAutoBtn.addEventListener('click', () => setControlMode('auto'));
        controlManualBtn.addEventListener('click', () => setControlMode('manual'));
        document.getElementById('left-btn').addEventListener('click', () => adjustControlPanel(-5, 0));
        document.getElementById('right-btn').addEventListener('click', () => adjustControlPanel(5, 0));
        document.getElementById('up-btn').addEventListener('click', () => adjustControlPanel(0, -5));
        document.getElementById('down-btn').addEventListener('click', () => adjustControlPanel(0, 5));
        document.getElementById('center-btn').addEventListener('click', () => { controlPanelAzimuth = 0; controlPanelTilt = 0; updateControlDisplay(); });
    }
}

function setControlMode(mode) {
    controlTrackingMode = mode;
    controlAutoBtn.classList.toggle('active', mode === 'auto');
    controlManualBtn.classList.toggle('active', mode === 'manual');
    controlManualControls.style.display = mode === 'manual' ? 'block' : 'none';
    controlCurrentMode.textContent = mode === 'auto' ? 'Auto Tracking' : 'Manual Control';
}

function adjustControlPanel(deltaAz, deltaTilt) {
    if (controlTrackingMode === 'manual') {
        controlPanelAzimuth = Math.max(-90, Math.min(90, controlPanelAzimuth + deltaAz));
        controlPanelTilt = Math.max(-90, Math.min(90, controlPanelTilt + deltaTilt));
        updateControlDisplay();
    }
}

function updateControlDisplay() {
    controlPanelPos.textContent = `H: ${controlPanelAzimuth.toFixed(1)}°, V: ${controlPanelTilt.toFixed(1)}°`;
}

// Start control if on control page
if (document.getElementById('control-center')) {
    initControl();
}