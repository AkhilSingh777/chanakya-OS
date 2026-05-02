// WebOS Pro - Professional Operating System
// Global Variables
let currentScreen = 'bootScreen';
let openWindows = [];
let activeWindow = null;
let startMenuVisible = false;
let wallpaperMenuVisible = false;
let notificationsVisible = false;

// Initialize WebOS
document.addEventListener('DOMContentLoaded', function() {
  initializeSystem();
});

// System Initialization
function initializeSystem() {
  // Start boot sequence
  setTimeout(() => {
    document.getElementById('progressFill').style.width = '100%';
  }, 500);

  // Transition to login screen
  setTimeout(() => {
    switchScreen('loginScreen');
  }, 3000);

  // Initialize clock
  updateClock();
  setInterval(updateClock, 1000);

  // Load saved wallpaper
  loadWallpaper();
}

// Screen Management
function switchScreen(screenId) {
  // Hide current screen
  const current = document.getElementById(currentScreen);
  if (current) {
    current.classList.remove('active');
  }

  // Show new screen
  const next = document.getElementById(screenId);
  if (next) {
    next.classList.add('active');
    currentScreen = screenId;
  }
}

// Login System
function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  // Simple authentication (admin/admin123)
  if (username === 'admin' && password === 'admin123') {
    switchScreen('desktopScreen');
    showNotification('Welcome back, Administrator!', 'You have successfully logged in.');
  } else {
    showNotification('Login Failed', 'Invalid username or password.', 'error');
  }
}

// Clock System
function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  });
  const date = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  const clockElement = document.getElementById('clock');
  const dateElement = document.getElementById('date');

  if (clockElement) clockElement.textContent = time;
  if (dateElement) dateElement.textContent = date;
}

// Window Management
function openApp(appName) {
  // Close start menu if open
  if (startMenuVisible) {
    toggleStartMenu();
  }

  // Check if app is already open
  const existingWindow = openWindows.find(w => w.app === appName);
  if (existingWindow) {
    focusWindow(existingWindow.id);
    return;
  }

  // Create new window
  const windowId = `window-${Date.now()}`;
  const window = createWindow(windowId, appName);
  openWindows.push({ id: windowId, app: appName, element: window });

  // Add to taskbar
  addToTaskbar(windowId, appName);

  // Focus the new window
  focusWindow(windowId);
}

function createWindow(windowId, appName) {
  const windowsContainer = document.getElementById('windowsContainer');
  const window = document.createElement('div');
  window.id = windowId;
  window.className = 'window';

  // Window content based on app
  const appData = getAppData(appName);
  window.innerHTML = `
    <div class="window-header" onmousedown="startDrag(event, '${windowId}')">
      <div class="window-controls">
        <div class="window-control minimize" onclick="minimizeWindow('${windowId}')"></div>
        <div class="window-control maximize" onclick="maximizeWindow('${windowId}')"></div>
        <div class="window-control close" onclick="closeWindow('${windowId}')"></div>
      </div>
      <div class="window-title">${appData.title}</div>
    </div>
    <div class="window-body">
      ${appData.content}
    </div>
  `;

  windowsContainer.appendChild(window);

  // Position window
  const windowCount = openWindows.length;
  window.style.left = `${100 + (windowCount * 30)}px`;
  window.style.top = `${80 + (windowCount * 30)}px`;

  return window;
}

function getAppData(appName) {
  const apps = {
    fileManager: {
      title: 'File Manager',
      content: `
        <div class="file-manager">
          <div class="file-toolbar">
            <button onclick="createFile('${appName}')">New File</button>
            <button onclick="createFolder('${appName}')">New Folder</button>
          </div>
          <div class="file-list" id="fileList-${appName}">
            <div class="file-item" ondblclick="openFile('Documents')">
              <div class="file-icon">📁</div>
              <div class="file-name">Documents</div>
            </div>
            <div class="file-item" ondblclick="openFile('Pictures')">
              <div class="file-icon">📁</div>
              <div class="file-name">Pictures</div>
            </div>
            <div class="file-item" ondblclick="openFile('Downloads')">
              <div class="file-icon">📁</div>
              <div class="file-name">Downloads</div>
            </div>
          </div>
        </div>
      `
    },
    browser: {
      title: 'Web Browser',
      content: `
        <div class="browser">
          <div class="browser-toolbar">
            <button onclick="goBack()">←</button>
            <button onclick="goForward()">→</button>
            <button onclick="refreshPage()">↻</button>
            <input type="text" id="urlBar" placeholder="Enter URL or search" value="google.com">
            <button onclick="navigate()">Go</button>
          </div>
          <div class="browser-content">
            <iframe id="browserFrame" src="https://www.bing.com" frameborder="0"></iframe>
          </div>
        </div>
      `
    },
    terminal: {
      title: 'Terminal',
      content: `
        <div class="terminal">
          <div class="terminal-output" id="terminalOutput">
            <div class="terminal-line">WebOS Terminal v1.0</div>
            <div class="terminal-line">Type 'help' for available commands.</div>
            <div class="terminal-line">$ <span class="cursor">_</span></div>
          </div>
          <div class="terminal-input">
            <input type="text" id="terminalInput" placeholder="Enter command..." onkeypress="handleTerminalKey(event)">
          </div>
        </div>
      `
    },
    calculator: {
      title: 'Calculator',
      content: `
        <div class="calculator">
          <div class="calc-display" id="calcDisplay">0</div>
          <div class="calc-buttons">
            <button onclick="calcInput('C')">C</button>
            <button onclick="calcInput('⌫')">⌫</button>
            <button onclick="calcInput('%')">%</button>
            <button onclick="calcInput('/')">/</button>
            <button onclick="calcInput('7')">7</button>
            <button onclick="calcInput('8')">8</button>
            <button onclick="calcInput('9')">9</button>
            <button onclick="calcInput('*')">*</button>
            <button onclick="calcInput('4')">4</button>
            <button onclick="calcInput('5')">5</button>
            <button onclick="calcInput('6')">6</button>
            <button onclick="calcInput('-')">-</button>
            <button onclick="calcInput('1')">1</button>
            <button onclick="calcInput('2')">2</button>
            <button onclick="calcInput('3')">3</button>
            <button onclick="calcInput('+')">+</button>
            <button onclick="calcInput('0')">0</button>
            <button onclick="calcInput('.')">.</button>
            <button onclick="calcInput('=')" class="equals">=</button>
          </div>
        </div>
      `
    },
    notes: {
      title: 'Notes',
      content: `
        <div class="notes-app">
          <div class="notes-toolbar">
            <button onclick="saveNote()">Save</button>
            <button onclick="newNote()">New Note</button>
          </div>
          <div class="notes-list" id="notesList">
            <div class="note-item" onclick="loadNote(0)">
              <div class="note-title">Welcome Note</div>
              <div class="note-preview">Welcome to WebOS Notes...</div>
            </div>
          </div>
          <textarea id="noteEditor" placeholder="Start writing your note...">Welcome to WebOS Notes!

This is a simple note-taking application built into the operating system.

Features:
- Create and save notes
- Organize your thoughts
- Access from anywhere

Enjoy using WebOS Pro!</textarea>
        </div>
      `
    },
    weather: {
      title: 'Weather',
      content: `
        <div class="weather-app">
          <div class="weather-search">
            <input type="text" id="weatherLocation" placeholder="Enter city or town" value="London">
            <button onclick="fetchWeather()">Search</button>
            <button onclick="useCurrentLocation()">Use Current Location</button>
          </div>
          <div class="weather-card main-weather" id="weatherMain">
            <div class="weather-loading">Search for a location to see the weather forecast.</div>
          </div>
          <div class="weather-forecast" id="weatherForecast"></div>
        </div>
      `
    },
    settings: {
      title: 'Settings',
      content: `
        <div class="settings">
          <div class="settings-sidebar">
            <div class="settings-category active" onclick="showSettingsTab('appearance')">Appearance</div>
            <div class="settings-category" onclick="showSettingsTab('system')">System</div>
            <div class="settings-category" onclick="showSettingsTab('about')">About</div>
          </div>
          <div class="settings-content">
            <div class="settings-tab active" id="appearance-tab">
              <h3>Appearance Settings</h3>
              <div class="setting-group">
                <label>Wallpaper</label>
                <div class="wallpaper-thumbs">
                  <div class="wallpaper-thumb" onclick="setWallpaper('default')">Default</div>
                  <div class="wallpaper-thumb" onclick="setWallpaper('gradient1')">Ocean</div>
                  <div class="wallpaper-thumb" onclick="setWallpaper('gradient2')">Sunset</div>
                  <div class="wallpaper-thumb" onclick="setWallpaper('gradient3')">Forest</div>
                </div>
              </div>
            </div>
            <div class="settings-tab" id="system-tab">
              <h3>System Settings</h3>
              <div class="setting-group">
                <label>System Information</label>
                <div class="system-info">
                  <div>WebOS Pro v1.0</div>
                  <div>Built with HTML, CSS, JS</div>
                  <div>Professional Interface</div>
                </div>
              </div>
            </div>
            <div class="settings-tab" id="about-tab">
              <h3>About WebOS Pro</h3>
              <div class="about-content">
                <p>WebOS Pro is a professional web-based operating system interface built with modern web technologies.</p>
                <p>Features include window management, app launching, wallpaper customization, and more.</p>
              </div>
            </div>
          </div>
        </div>
      `
    }
  };

  return apps[appName] || { title: 'Unknown App', content: '<p>App not found</p>' };
}

function closeWindow(windowId) {
  const windowElement = document.getElementById(windowId);
  if (windowElement) {
    windowElement.remove();
  }

  // Remove from open windows
  openWindows = openWindows.filter(w => w.id !== windowId);

  // Remove from taskbar
  removeFromTaskbar(windowId);

  // Clear active window if it was closed
  if (activeWindow === windowId) {
    activeWindow = null;
  }
}

function minimizeWindow(windowId) {
  const window = document.getElementById(windowId);
  if (window) {
    window.style.display = 'none';
  }
}

function maximizeWindow(windowId) {
  const window = document.getElementById(windowId);
  if (window) {
    if (window.classList.contains('maximized')) {
      window.classList.remove('maximized');
      window.style.width = '';
      window.style.height = '';
      window.style.left = '';
      window.style.top = '';
    } else {
      window.classList.add('maximized');
      window.style.left = '0';
      window.style.top = '0';
      window.style.width = '100%';
      window.style.height = 'calc(100vh - 60px)';
    }
  }
}

function focusWindow(windowId) {
  const window = document.getElementById(windowId);
  if (window) {
    // Bring to front
    window.style.zIndex = '101';
    window.classList.add('active');

    // Update active window
    activeWindow = windowId;

    // Update taskbar
    updateTaskbarActive(windowId);
  }
}

// Taskbar Management
function addToTaskbar(windowId, appName) {
  const taskbarApps = document.getElementById('taskbarApps');
  const appButton = document.createElement('div');
  appButton.className = 'taskbar-app';
  appButton.id = `taskbar-${windowId}`;
  appButton.onclick = () => focusWindow(windowId);

  // Get app icon
  const appData = getAppData(appName);
  appButton.innerHTML = getAppIcon(appName);

  taskbarApps.appendChild(appButton);
}

function removeFromTaskbar(windowId) {
  const taskbarApp = document.getElementById(`taskbar-${windowId}`);
  if (taskbarApp) {
    taskbarApp.remove();
  }
}

function updateTaskbarActive(windowId) {
  // Remove active class from all
  document.querySelectorAll('.taskbar-app').forEach(app => {
    app.classList.remove('active');
  });

  // Add active class to current
  const activeApp = document.getElementById(`taskbar-${windowId}`);
  if (activeApp) {
    activeApp.classList.add('active');
  }
}

function getAppIcon(appName) {
  const icons = {
    fileManager: '📁',
    browser: '🌐',
    terminal: '💻',
    calculator: '🧮',
    notes: '📝',
    weather: '☁️',
    settings: '⚙️'
  };
  return icons[appName] || '📱';
}

// Start Menu
function toggleStartMenu() {
  const startMenu = document.getElementById('startMenu');
  startMenuVisible = !startMenuVisible;

  if (startMenuVisible) {
    startMenu.classList.add('active');
  } else {
    startMenu.classList.remove('active');
  }
}

// Wallpaper System
function setWallpaper(wallpaper) {
  const desktopBg = document.getElementById('desktopBg');
  if (desktopBg) {
    // Remove existing classes
    desktopBg.className = 'desktop-bg';

    // Add new wallpaper class
    if (wallpaper === 'default') {
      desktopBg.classList.add('default-bg');
    } else {
      desktopBg.classList.add(wallpaper);
    }

    // Save to localStorage
    localStorage.setItem('webos-wallpaper', wallpaper);

    // Close wallpaper menu if open
    if (wallpaperMenuVisible) {
      toggleWallpaperMenu();
    }
  }
}

function loadWallpaper() {
  const saved = localStorage.getItem('webos-wallpaper');
  if (saved) {
    setWallpaper(saved);
  } else {
    setWallpaper('cyberpunk');
  }
}

function toggleWallpaperMenu() {
  const menu = document.getElementById('wallpaperMenu');
  wallpaperMenuVisible = !wallpaperMenuVisible;

  if (wallpaperMenuVisible) {
    menu.classList.add('active');
  } else {
    menu.classList.remove('active');
  }
}

// Notifications
function toggleNotifications() {
  const panel = document.getElementById('notificationsPanel');
  notificationsVisible = !notificationsVisible;

  if (notificationsVisible) {
    panel.classList.add('active');
  } else {
    panel.classList.remove('active');
  }
}

function showNotification(title, message, type = 'info') {
  const notificationsList = document.getElementById('notificationsList');
  const notification = document.createElement('div');
  notification.className = 'notification-item';

  const icon = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';

  notification.innerHTML = `
    <div class="notification-icon">${icon}</div>
    <div class="notification-content">
      <div class="notification-title">${title}</div>
      <div class="notification-message">${message}</div>
      <div class="notification-time">Just now</div>
    </div>
  `;

  notificationsList.insertBefore(notification, notificationsList.firstChild);

  // Auto-hide after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.remove();
    }
  }, 5000);
}

function clearNotifications() {
  const notificationsList = document.getElementById('notificationsList');
  notificationsList.innerHTML = '';
}

// Window Dragging
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let draggedWindow = null;

function startDrag(event, windowId) {
  if (event.target.closest('.window-controls')) return;

  isDragging = true;
  draggedWindow = document.getElementById(windowId);

  const rect = draggedWindow.getBoundingClientRect();
  dragOffsetX = event.clientX - rect.left;
  dragOffsetY = event.clientY - rect.top;

  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', stopDrag);
}

function drag(event) {
  if (!isDragging || !draggedWindow) return;

  const x = event.clientX - dragOffsetX;
  const y = event.clientY - dragOffsetY;

  draggedWindow.style.left = x + 'px';
  draggedWindow.style.top = y + 'px';
}

function stopDrag() {
  isDragging = false;
  draggedWindow = null;
  document.removeEventListener('mousemove', drag);
  document.removeEventListener('mouseup', stopDrag);
}

// Power Functions
function shutdown() {
  showNotification('Shutting Down', 'WebOS Pro is shutting down...');
  setTimeout(() => {
    switchScreen('bootScreen');
    // Reset all state
    openWindows = [];
    document.getElementById('windowsContainer').innerHTML = '';
    document.getElementById('taskbarApps').innerHTML = '';
  }, 2000);
}

function restart() {
  showNotification('Restarting', 'WebOS Pro is restarting...');
  setTimeout(() => {
    location.reload();
  }, 2000);
}

function sleep() {
  showNotification('Sleep Mode', 'WebOS Pro is entering sleep mode...');
  // In a real OS, this would put the system to sleep
}

// Calculator Functions
let calcExpression = '';

function calcInput(value) {
  const display = document.querySelector('#calcDisplay');

  if (value === 'C') {
    calcExpression = '';
    display.textContent = '0';
  } else if (value === '⌫') {
    calcExpression = calcExpression.slice(0, -1);
    display.textContent = calcExpression || '0';
  } else if (value === '=') {
    try {
      const result = eval(calcExpression);
      display.textContent = result;
      calcExpression = result.toString();
    } catch {
      display.textContent = 'Error';
      calcExpression = '';
    }
  } else {
    calcExpression += value;
    display.textContent = calcExpression;
  }
}

// Notes Functions
let currentNoteIndex = 0;
let notes = [
  {
    title: 'Welcome Note',
    content: 'Welcome to WebOS Notes!\n\nThis is a simple note-taking application built into the operating system.\n\nFeatures:\n- Create and save notes\n- Organize your thoughts\n- Access from anywhere\n\nEnjoy using WebOS Pro!'
  }
];

function saveNote() {
  const editor = document.getElementById('noteEditor');
  if (editor) {
    notes[currentNoteIndex].content = editor.value;
    showNotification('Note Saved', 'Your note has been saved successfully.');
  }
}

function newNote() {
  const newNoteObj = {
    title: 'New Note',
    content: ''
  };
  notes.push(newNoteObj);
  currentNoteIndex = notes.length - 1;
  updateNotesList();
  loadNote(currentNoteIndex);
}

function loadNote(index) {
  currentNoteIndex = index;
  const editor = document.getElementById('noteEditor');
  if (editor) {
    editor.value = notes[index].content;
  }
}

function updateNotesList() {
  const notesList = document.getElementById('notesList');
  if (notesList) {
    notesList.innerHTML = notes.map((note, index) => `
      <div class="note-item" onclick="loadNote(${index})">
        <div class="note-title">${note.title}</div>
        <div class="note-preview">${note.content.substring(0, 50)}...</div>
      </div>
    `).join('');
  }
}

function weatherCodeToIcon(code) {
  const map = {
    0: '☀️',
    1: '🌤️',
    2: '⛅',
    3: '☁️',
    45: '🌫️',
    48: '🌫️',
    51: '🌦️',
    53: '🌦️',
    55: '🌧️',
    56: '🌧️',
    57: '🌧️',
    61: '🌧️',
    63: '🌧️',
    65: '🌧️',
    66: '🌧️',
    67: '🌧️',
    71: '❄️',
    73: '❄️',
    75: '❄️',
    77: '❄️',
    80: '🌦️',
    81: '🌧️',
    82: '🌧️',
    85: '❄️',
    86: '❄️',
    95: '⛈️',
    96: '⛈️',
    99: '⛈️'
  };
  return map[code] || '🌤️';
}

function weatherCodeToDescription(code) {
  const descriptions = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Rain showers',
    81: 'Heavy rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Thunderstorm with hail'
  };
  return descriptions[code] || 'Partly cloudy';
}

async function fetchWeather() {
  const input = document.getElementById('weatherLocation');
  if (!input) return;
  const location = input.value.trim();
  if (!location) {
    showNotification('Weather', 'Please enter a location.', 'error');
    return;
  }

  try {
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`);
    const data = await response.json();
    if (!data.results || !data.results.length) {
      showNotification('Weather', 'Location not found.', 'error');
      return;
    }

    const place = data.results[0];
    await loadWeatherFor(place.latitude, place.longitude, `${place.name}, ${place.country}`);
  } catch (error) {
    showNotification('Weather', 'Unable to fetch location data.', 'error');
  }
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    showNotification('Weather', 'Geolocation is not supported by your browser.', 'error');
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    await loadWeatherFor(position.coords.latitude, position.coords.longitude, 'Current Location');
  }, () => {
    showNotification('Weather', 'Unable to access current location.', 'error');
  });
}

async function loadWeatherFor(lat, lon, locationLabel = 'Current Location') {
  const weatherMain = document.getElementById('weatherMain');
  const weatherForecast = document.getElementById('weatherForecast');

  if (!weatherMain || !weatherForecast) return;

  weatherMain.innerHTML = '<div class="weather-loading">Loading weather...</div>';
  weatherForecast.innerHTML = '';

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
    const data = await response.json();
    if (!data.current_weather || !data.daily) {
      throw new Error('Incomplete weather data');
    }

    const current = data.current_weather;
    const weatherIcon = weatherCodeToIcon(current.weathercode);
    const weatherDesc = weatherCodeToDescription(current.weathercode);

    weatherMain.innerHTML = `
      <div class="weather-title">${locationLabel}</div>
      <div class="weather-temp">${Math.round(current.temperature)}°C</div>
      <div class="weather-desc">${weatherDesc}</div>
      <div class="weather-info-grid">
        <div class="weather-info"><strong>Wind</strong>${Math.round(current.windspeed)} km/h</div>
        <div class="weather-info"><strong>Condition</strong>${weatherIcon}</div>
        <div class="weather-info"><strong>Time</strong>${new Date(current.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
      </div>
    `;

    const days = data.daily.time.slice(0, 5).map((date, index) => {
      const maxTemp = Math.round(data.daily.temperature_2m_max[index]);
      const minTemp = Math.round(data.daily.temperature_2m_min[index]);
      const icon = weatherCodeToIcon(data.daily.weathercode[index]);
      const dayName = new Date(date).toLocaleDateString([], { weekday: 'short' });
      return `
        <div class="weather-day">
          <div>
            <div class="day-text">${dayName}</div>
            <div>${date}</div>
          </div>
          <div class="day-info">
            <div class="day-icon">${icon}</div>
            <div>${maxTemp}° / ${minTemp}°</div>
          </div>
        </div>
      `;
    }).join('');

    weatherForecast.innerHTML = `
      <div class="weather-info-grid">
        ${days}
      </div>
    `;
  } catch (error) {
    weatherMain.innerHTML = '<div class="weather-loading">Unable to load weather data.</div>';
    showNotification('Weather', 'Unable to fetch weather details.', 'error');
  }
}

// Settings Functions
function showSettingsTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.settings-tab').forEach(tab => {
    tab.classList.remove('active');
  });

  // Remove active class from categories
  document.querySelectorAll('.settings-category').forEach(cat => {
    cat.classList.remove('active');
  });

  // Show selected tab
  const tab = document.getElementById(`${tabName}-tab`);
  if (tab) {
    tab.classList.add('active');
  }

  // Highlight category
  const category = document.querySelector(`[onclick="showSettingsTab('${tabName}')"]`);
  if (category) {
    category.classList.add('active');
  }
}

// Browser Functions
function navigate() {
  const urlBar = document.getElementById('urlBar');
  const frame = document.getElementById('browserFrame');

  if (!urlBar || !frame) return;

  let url = urlBar.value.trim();
  if (!url) return;

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  frame.src = url;
  urlBar.value = url;
}

function goBack() {
  const frame = document.getElementById('browserFrame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.history.back();
  }
}

function goForward() {
  const frame = document.getElementById('browserFrame');
  if (frame && frame.contentWindow) {
    frame.contentWindow.history.forward();
  }
}

function refreshPage() {
  const frame = document.getElementById('browserFrame');
  if (frame) {
    frame.src = frame.src;
  }
}

// Terminal Functions
function handleTerminalKey(event) {
  if (event.key === 'Enter') {
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('terminalOutput');

    if (input && output) {
      const command = input.value.trim();
      processCommand(command, output);
      input.value = '';
    }
  }
}

function processCommand(command, output) {
  const response = executeCommand(command);
  output.innerHTML += `<div class="terminal-line">$ ${command}</div>`;
  output.innerHTML += `<div class="terminal-line">${response}</div>`;
  output.innerHTML += `<div class="terminal-line">$ <span class="cursor">_</span></div>`;
  output.scrollTop = output.scrollHeight;
}

function executeCommand(cmd) {
  const commands = {
    'help': 'Available commands: help, clear, ls, pwd, date, whoami, echo [text]',
    'clear': '',
    'ls': 'Documents/  Pictures/  Downloads/  Desktop/',
    'pwd': '/home/admin',
    'date': new Date().toString(),
    'whoami': 'administrator',
    'echo': (args) => args.join(' ') || ''
  };

  const parts = cmd.split(' ');
  const command = parts[0].toLowerCase();
  const args = parts.slice(1);

  if (commands[command]) {
    if (typeof commands[command] === 'function') {
      return commands[command](args);
    }
    return commands[command];
  }

  return `Command not found: ${command}. Type 'help' for available commands.`;
}

// Click outside to close menus
document.addEventListener('click', function(event) {
  // Close start menu
  if (!event.target.closest('.start-menu-btn') && !event.target.closest('.start-menu')) {
    if (startMenuVisible) {
      toggleStartMenu();
    }
  }

  // Close wallpaper menu
  if (!event.target.closest('.tray-icon') && !event.target.closest('.wallpaper-menu')) {
    if (wallpaperMenuVisible) {
      toggleWallpaperMenu();
    }
  }

  // Close notifications
  if (!event.target.closest('.tray-icon') && !event.target.closest('.notifications-panel')) {
    if (notificationsVisible) {
      toggleNotifications();
    }
  }
});