const state = {
    timeMinutes: 720,
    sunAzimuth: 0,
    sunElevation: 0,
    panelAzimuth: 0,
    panelTilt: 0,
    manualAzimuth: 0,
    manualTilt: 0,
    trackingMode: 'auto',
    running: true
};

let scene, camera, renderer, sunLight, sunMesh, pivotGroup, tiltGroup;

const elements = {
    timeControl: document.getElementById('time-control'),
    timeDisplay: document.getElementById('time-display'),
    sunAzDisplay: document.getElementById('display-sun-az'),
    sunElDisplay: document.getElementById('display-sun-el'),
    displayMode: document.getElementById('display-mode'),
    panelHoriz: document.getElementById('panel-horiz'),
    panelVert: document.getElementById('panel-vert'),
    telemetryEfficiency: document.getElementById('telemetry-efficiency'),
    telemetryVoltage: document.getElementById('telemetry-voltage'),
    telemetryCurrent: document.getElementById('telemetry-current'),
    telemetryPower: document.getElementById('telemetry-power'),
    telemetryTemperature: document.getElementById('telemetry-temperature'),
    telemetrySunAngle: document.getElementById('telemetry-sun-angle'),
    sunDirection: document.getElementById('sun-direction'),
    autoBtn: document.getElementById('auto-btn'),
    manualBtn: document.getElementById('manual-btn'),
    startBtn: document.getElementById('start-btn'),
    stopBtn: document.getElementById('stop-btn'),
    resetBtn: document.getElementById('reset-btn'),
    horizSlider: document.getElementById('horiz-slider'),
    vertSlider: document.getElementById('vert-slider'),
    manualAzimuth: document.getElementById('manual-azimuth'),
    manualTilt: document.getElementById('manual-tilt'),
    manualAzDisplay: document.getElementById('manual-az-display'),
    manualTiltDisplay: document.getElementById('manual-tilt-display'),
    sensorNorth: document.getElementById('sensor-north'),
    sensorEast: document.getElementById('sensor-east'),
    sensorSouth: document.getElementById('sensor-south'),
    sensorWest: document.getElementById('sensor-west')
};

function init() {
    initThreeJS();
    setupEventListeners();
    updateTimeDisplay(state.timeMinutes);
    setMode('auto');
    resizeRenderer();
    animate();
}

function initThreeJS() {
    const canvas = document.getElementById('threejs-canvas');
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08111f);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 200);
    camera.position.set(8, 6, 12);
    camera.lookAt(0, 1.2, 0);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const grid = new THREE.GridHelper(20, 20, 0x3c6eb1, 0x10203a);
    (grid.material).opacity = 0.28;
    grid.material.transparent = true;
    scene.add(grid);

    const ambient = new THREE.HemisphereLight(0x6f8db7, 0x081220, 0.65);
    scene.add(ambient);

    sunLight = new THREE.DirectionalLight(0x96d7ff, 1.1);
    sunLight.castShadow = true;
    sunLight.shadow.camera.left = -15;
    sunLight.shadow.camera.right = 15;
    sunLight.shadow.camera.top = 15;
    sunLight.shadow.camera.bottom = -15;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const sunGeometry = new THREE.SphereGeometry(0.35, 24, 24);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffd166, emissive: 0xffb33f, emissiveIntensity: 1 });
    sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sunMesh);

    pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 2.4, 20),
        new THREE.MeshStandardMaterial({ color: 0x22334c, metalness: 0.7, roughness: 0.25 })
    );
    column.position.y = 1.2;
    pivotGroup.add(column);

    tiltGroup = new THREE.Group();
    tiltGroup.position.y = 1.2;
    pivotGroup.add(tiltGroup);

    const panelMesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.12, 2.1),
        new THREE.MeshStandardMaterial({ color: 0x223a56, metalness: 0.6, roughness: 0.22 })
    );
    panelMesh.position.y = 0.08;
    panelMesh.castShadow = true;
    panelMesh.receiveShadow = true;
    tiltGroup.add(panelMesh);

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.18, 2.3),
        new THREE.MeshStandardMaterial({ color: 0x1c2a37, metalness: 0.8, roughness: 0.3 })
    );
    frame.position.y = 0.06;
    tiltGroup.add(frame);

    const axisHelper = new THREE.AxesHelper(4.2);
    axisHelper.material.depthTest = false;
    axisHelper.renderOrder = 1;
    scene.add(axisHelper);

    window.addEventListener('resize', resizeRenderer);
}

function setupEventListeners() {
    elements.autoBtn.addEventListener('click', () => setMode('auto'));
    elements.manualBtn.addEventListener('click', () => setMode('manual'));
    elements.startBtn.addEventListener('click', () => state.running = true);
    elements.stopBtn.addEventListener('click', () => state.running = false);
    elements.resetBtn.addEventListener('click', resetSystem);
    elements.horizSlider.addEventListener('input', event => {
        state.manualAzimuth = Number(event.target.value);
        elements.manualAzDisplay.textContent = `${state.manualAzimuth}°`;
    });
    elements.vertSlider.addEventListener('input', event => {
        state.manualTilt = Number(event.target.value);
        elements.manualTiltDisplay.textContent = `${state.manualTilt}°`;
    });
    elements.manualAzimuth.addEventListener('input', event => {
        state.manualAzimuth = Number(event.target.value);
        elements.manualAzDisplay.textContent = `${state.manualAzimuth}°`;
    });
    elements.manualTilt.addEventListener('input', event => {
        state.manualTilt = Number(event.target.value);
        elements.manualTiltDisplay.textContent = `${state.manualTilt}°`;
    });
    elements.timeControl.addEventListener('input', event => {
        state.timeMinutes = Number(event.target.value);
        updateTimeDisplay(state.timeMinutes);
    });
}

function setMode(mode) {
    state.trackingMode = mode;
    elements.autoBtn.classList.toggle('active', mode === 'auto');
    elements.manualBtn.classList.toggle('active', mode === 'manual');
    elements.displayMode.textContent = mode === 'auto' ? 'Auto' : 'Manual';
}

function resetSystem() {
    state.running = true;
    state.timeMinutes = 720;
    state.panelAzimuth = 0;
    state.panelTilt = 0;
    state.manualAzimuth = 0;
    state.manualTilt = 0;
    elements.timeControl.value = state.timeMinutes;
    elements.horizSlider.value = 0;
    elements.vertSlider.value = 0;
    elements.manualAzimuth.value = 0;
    elements.manualTilt.value = 0;
    elements.manualAzDisplay.textContent = '0°';
    elements.manualTiltDisplay.textContent = '0°';
    updateTimeDisplay(state.timeMinutes);
}

function updateTimeDisplay(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    elements.timeDisplay.textContent = `${displayHours}:${String(mins).padStart(2, '0')} ${period}`;
}

function updateSunPosition() {
    if (state.running) {
        state.timeMinutes = (state.timeMinutes + 0.2) % 1440;
        elements.timeControl.value = Math.round(state.timeMinutes);
        updateTimeDisplay(Math.round(state.timeMinutes));
    }
    const dayAngle = (state.timeMinutes / 1440) * Math.PI * 2;
    state.sunAzimuth = (state.timeMinutes / 4) % 360;
    state.sunElevation = Math.max(2, Math.sin(dayAngle) * 60 + 20);
    const sunX = 12 * Math.cos(dayAngle);
    const sunY = 8 + 6 * Math.sin(dayAngle);
    const sunZ = 8 * Math.sin(dayAngle * 0.7);
    sunMesh.position.set(sunX, sunY, sunZ);
    sunLight.position.copy(sunMesh.position);
    elements.sunAzDisplay.textContent = `${state.sunAzimuth.toFixed(1)}°`;
    elements.sunElDisplay.textContent = `${state.sunElevation.toFixed(1)}°`;
}

function updateTracker() {
    if (state.trackingMode === 'auto') {
        const desiredAz = state.sunAzimuth - 180;
        state.panelAzimuth = Math.max(-90, Math.min(90, desiredAz));
        state.panelTilt = Math.max(-25, Math.min(80, state.sunElevation - 20));
    } else {
        state.panelAzimuth = state.manualAzimuth;
        state.panelTilt = state.manualTilt;
    }
    pivotGroup.rotation.y = state.panelAzimuth * Math.PI / 180;
    tiltGroup.rotation.x = -state.panelTilt * Math.PI / 180;
    elements.panelHoriz.textContent = `${state.panelAzimuth.toFixed(1)}°`;
    elements.panelVert.textContent = `${state.panelTilt.toFixed(1)}°`;
}

function updateTelemetry() {
    const azDiff = Math.min(180, Math.abs((state.panelAzimuth + 180) - state.sunAzimuth));
    const tiltTarget = state.sunElevation - 20;
    const tiltDiff = Math.abs(state.panelTilt - tiltTarget);
    const alignment = Math.max(0, 100 - (azDiff * 0.7 + tiltDiff * 0.5));
    const solarIntensity = Math.max(0, Math.sin((state.sunElevation / 90) * Math.PI) * 100);
    const efficiency = Math.max(0, Math.min(100, alignment * solarIntensity / 100));
    const power = Math.max(0, Math.round(750 * efficiency / 100));
    const voltage = Math.max(18, Math.round(18 + efficiency * 1.2));
    const current = voltage > 0 ? Math.round((power / voltage) * 100) / 100 : 0;
    const temperature = Math.round(14 + solarIntensity * 0.25 + efficiency * 0.1);

    elements.telemetryEfficiency.textContent = `${efficiency.toFixed(1)}%`;
    elements.telemetryVoltage.textContent = `${voltage} V`;
    elements.telemetryCurrent.textContent = `${current.toFixed(2)} A`;
    elements.telemetryPower.textContent = `${power} W`;
    elements.telemetryTemperature.textContent = `${temperature}°C`;
    elements.telemetrySunAngle.textContent = `${state.sunAzimuth.toFixed(0)}°`;
}

function updateSensors() {
    const rad = degrees => degrees * Math.PI / 180;
    const north = Math.max(0, Math.cos(rad(state.sunAzimuth))) * 100;
    const east = Math.max(0, Math.cos(rad(state.sunAzimuth - 90))) * 100;
    const south = Math.max(0, Math.cos(rad(state.sunAzimuth - 180))) * 100;
    const west = Math.max(0, Math.cos(rad(state.sunAzimuth - 270))) * 100;
    elements.sensorNorth.style.width = `${north.toFixed(0)}%`;
    elements.sensorEast.style.width = `${east.toFixed(0)}%`;
    elements.sensorSouth.style.width = `${south.toFixed(0)}%`;
    elements.sensorWest.style.width = `${west.toFixed(0)}%`;
    const strengths = [
        { label: 'North', value: north },
        { label: 'East', value: east },
        { label: 'South', value: south },
        { label: 'West', value: west }
    ];
    const strongest = strengths.reduce((best, current) => current.value > best.value ? current : best, strengths[0]);
    elements.sunDirection.textContent = strongest.label;
}

function resizeRenderer() {
    const canvas = document.getElementById('threejs-canvas');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!renderer || !camera) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
}

function animate() {
    updateSunPosition();
    updateTracker();
    updateTelemetry();
    updateSensors();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

if (document.getElementById('threejs-canvas')) {
    init();
}
