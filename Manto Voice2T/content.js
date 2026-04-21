/**
 * Titan Voice PRO - Live Feedback Edition
 */

let recognition = null;
let isListening = false;
let activeElement = null;
let shadowRoot = null;
let micIcon = null;
let livePreview = null; // New UI element for live text

// ==========================================
// 1. ADVANCED UI INJECTION
// ==========================================
function createUI() {
  if (document.getElementById('titan-voice-host')) return;

  const host = document.createElement('div');
  host.id = 'titan-voice-host';
  host.style.cssText = "position:fixed; top:0; left:0; z-index:2147483647; pointer-events:none;";
  document.body.appendChild(host);

  shadowRoot = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = `
    .mic-container {
      position: fixed; top: 20px; right: 20px;
      width: 50px; height: 50px;
      background: #222; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      cursor: pointer; pointer-events: auto;
      transition: all 0.3s ease; opacity: 0; transform: scale(0.8);
      border: 2px solid #333;
    }
    .mic-container.active {
      opacity: 1; transform: scale(1);
      background: #ff4b4b; border-color: #ff4b4b;
    }
    .live-preview {
      position: fixed; top: 80px; right: 20px;
      max-width: 250px; background: rgba(0,0,0,0.85);
      color: white; padding: 10px 15px; border-radius: 12px;
      font-family: sans-serif; font-size: 14px;
      display: none; box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      border-left: 4px solid #ff4b4b;
      backdrop-filter: blur(4px);
    }
    .live-preview.visible { display: block; }
    .interim { color: #aaa; font-style: italic; }
  `;
  shadowRoot.appendChild(style);

  // Mic Button
  micIcon = document.createElement('div');
  micIcon.className = 'mic-container';
  micIcon.innerHTML = '<span style="font-size:24px; color:white;">🎙️</span>';
  micIcon.onclick = stopRecognition;
  shadowRoot.appendChild(micIcon);

  // Live Preview Bubble
  livePreview = document.createElement('div');
  livePreview.className = 'live-preview';
  shadowRoot.appendChild(livePreview);
}

// ==========================================
// 2. SPEECH ENGINE WITH LIVE PREVIEW
// ==========================================
function initSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true; // CRITICAL for "Live" feel
  recognition.lang = 'en-US';

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    // Update the "Live" UI
    if (interimTranscript || finalTranscript) {
      livePreview.classList.add('visible');
      livePreview.innerHTML = `<span>${finalTranscript}</span><span class="interim">${interimTranscript}</span>`;
    }

    if (finalTranscript) {
      const correctedText = applySpellingCorrection(finalTranscript);
      handleTextInsertion(correctedText);
      // Clear preview slightly after final text is inserted
      setTimeout(() => { if(!isListening) livePreview.classList.remove('visible'); }, 2000);
    }
  };

  recognition.onstart = () => {
    isListening = true;
    micIcon.classList.add('active');
    livePreview.innerHTML = "Listening...";
    livePreview.classList.add('visible');
  };

  recognition.onend = () => {
    if (isListening) recognition.start();
    else {
      micIcon.classList.remove('active');
      livePreview.classList.remove('visible');
    }
  };
}

// ==========================================
// 3. SMART CORRECTION LAYER
// ==========================================
function applySpellingCorrection(text) {
  let result = text.trim();

  // Basic Auto-Capitalization
  result = result.charAt(0).toUpperCase() + result.slice(1);

  // Voice In Style Dictionary Corrections
  const corrections = {
    " i ": " I ",
    " i'm": " I'm",
    " dont": " don't",
    " cant": " can't",
    "id ": "I'd ",
    "new line": "\n",
    "period": ".",
    "comma": ",",
    "question mark": "?"
  };

  Object.keys(corrections).forEach(key => {
    const regex = new RegExp(key, "gi");
    result = result.replace(regex, corrections[key]);
  });

  return result;
}

// ==========================================
// 4. INSERTION LOGIC
// ==========================================
function handleTextInsertion(text) {
  const el = document.activeElement;
  if (!el || el === document.body) return;

  if (el.isContentEditable) {
    el.focus();
    document.execCommand('insertText', false, text + " ");
  } else {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.value = el.value.substring(0, start) + text + " " + el.value.substring(end);
    el.selectionStart = el.selectionEnd = start + text.length + 1;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function startRecognition() {
  if (!recognition) initSpeech();
  createUI();
  isListening = true;
  recognition.start();
}

function stopRecognition() {
  isListening = false;
  if (recognition) recognition.stop();
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggle") isListening ? stopRecognition() : startRecognition();
});

createUI();