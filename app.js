// Monaco Editor configuration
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
                // Log the user input to console output so it is visible in the console log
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
        // Update the run button content to show the icon and new text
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
}

// Execution Logic
async function runPythonCode() {
    if (!pyodideInstance || !editor) return;
    
    const runBtn = document.getElementById('run-btn');
    const code = editor.getValue();
    
    // Disable run button and show execution state
    runBtn.setAttribute('disabled', 'true');
    runBtn.querySelector('span').innerText = 'Executing...';
    
    appendConsoleOutput('>>> Running python script...', 'system');
    
    try {
        // Run code asynchronously and capture output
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
});
