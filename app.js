// Save original AMD loaders to prevent conflicts with browser extensions/instrumentation
const _originalRequire = window.require;
const _originalDefine = window.define;

let editor;
require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.39.0/min/vs' } });

const DEFAULT_CODE = `# Type your Python code here
print("Hello, world!")
`;

// Initialize Monaco Editor
require(['vs/editor/editor.main'], function() {
    editor = monaco.editor.create(document.getElementById('editor-container'), {
        value: DEFAULT_CODE,
        language: 'python',
        theme: 'vs-dark',
        automaticLayout: true,
        fontFamily: "'Fira Code', monospace",
        fontSize: 14,
        minimap: { enabled: false },
        lineHeight: 22,
        padding: { top: 16 }
    });

    // Restore original loaders to keep global namespace clean
    if (_originalRequire !== undefined) {
        window.require = _originalRequire;
    } else {
        delete window.require;
    }
    
    if (_originalDefine !== undefined) {
        window.define = _originalDefine;
    } else {
        delete window.define;
    }
});

// App State & Pyodide initialization
let pyodideInstance = null;

async function initPyodide() {
    const runBtn = document.getElementById('run-btn');
    const statusText = document.getElementById('status-text');
    const statusIndicator = document.getElementById('status-indicator');
    
    try {
        pyodideInstance = await loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/",
            stdin: () => {
                const userInput = prompt("Python script requests input:");
                if (userInput !== null) {
                    appendConsoleOutput(userInput);
                    return userInput;
                }
                return "";
            },
            stdout: (text) => {
                appendConsoleOutput(text);
            },
            stderr: (text) => {
                appendConsoleOutput(text, 'error');
            }
        });
        
        // Hide loading spinner and update status
        statusIndicator.style.display = 'none';
        runBtn.removeAttribute('disabled');
        runBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            <span>Run Code</span>
        `;
        appendConsoleOutput('Pyodide engine successfully loaded. Ready to run python scripts.', 'success');
    } catch (error) {
        console.error("Pyodide failed to load: ", error);
        statusText.innerText = "Error loading compiler";
        statusText.style.color = '#ef4444';
        appendConsoleOutput('Failed to load Pyodide runtime. Check network/console.', 'error');
    }
}

// Console helper functions
function appendConsoleOutput(text, type = '') {
    const consoleEl = document.getElementById('output-console');
    const lineEl = document.createElement('div');
    lineEl.classList.add('output-line');
    if (type) {
        lineEl.classList.add(type);
    }
    lineEl.textContent = text;
    consoleEl.appendChild(lineEl);
    consoleEl.scrollTop = consoleEl.scrollHeight;

    // Show indicator on Console tab if console is currently hidden
    if (window.innerWidth <= 768) {
        const consoleTab = document.getElementById('tab-console');
        if (consoleTab && !consoleTab.classList.contains('active')) {
            const badge = document.getElementById('console-badge');
            if (badge) badge.style.display = 'inline-block';
        }
    }
}

// Global switch tab function
function switchTab(target) {
    const tabEditor = document.getElementById('tab-editor');
    const tabConsole = document.getElementById('tab-console');
    const editorSection = document.querySelector('.editor-section');
    const outputSection = document.querySelector('.output-section');
    const consoleBadge = document.getElementById('console-badge');

    if (target === 'editor') {
        tabEditor.classList.add('active');
        tabConsole.classList.remove('active');
        editorSection.classList.add('active');
        outputSection.classList.remove('active');
    } else {
        tabEditor.classList.remove('active');
        tabConsole.classList.add('active');
        editorSection.classList.remove('active');
        outputSection.classList.add('active');
        if (consoleBadge) consoleBadge.style.display = 'none';
    }
}

// Execution Logic
async function runPythonCode() {
    if (!pyodideInstance || !editor) return;
    
    // Auto-switch to console tab on mobile when running code
    if (window.innerWidth <= 768) {
        switchTab('console');
    }

    const runBtn = document.getElementById('run-btn');
    const code = editor.getValue();
    
    // Disable run button and show execution state
    runBtn.setAttribute('disabled', 'true');
    runBtn.querySelector('span').innerText = 'Executing...';
    
    appendConsoleOutput('>>> Running python script...', 'system');
    
    try {
        await pyodideInstance.runPythonAsync(code);
    } catch (err) {
        appendConsoleOutput(err.toString(), 'error');
    } finally {
        runBtn.removeAttribute('disabled');
        runBtn.querySelector('span').innerText = 'Run Code';
    }
}

// Event Listeners setup
document.addEventListener('DOMContentLoaded', () => {
    // Start pyodide initialization
    initPyodide();
    
    // Run button
    const runBtn = document.getElementById('run-btn');
    runBtn.addEventListener('click', runPythonCode);
    
    // Clear button
    const clearBtn = document.getElementById('clear-btn');
    clearBtn.addEventListener('click', () => {
        const consoleEl = document.getElementById('output-console');
        consoleEl.innerHTML = '';
        appendConsoleOutput('Console cleared.', 'system');
    });

    // Mobile Tabs Switching Click handlers
    const tabEditor = document.getElementById('tab-editor');
    const tabConsole = document.getElementById('tab-console');
    
    tabEditor.addEventListener('click', () => switchTab('editor'));
    tabConsole.addEventListener('click', () => switchTab('console'));
});
