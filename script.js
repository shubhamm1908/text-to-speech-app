let synth = window.speechSynthesis;
let voices = [];

let textInput;
let charCount;
let speakBtn;
let stopBtn;
let speedSlider;
let pitchSlider;
let status;
let statusText;
let themeSelect;

function changeTheme() {
  const selectedTheme = themeSelect.value;
  document.body.className = selectedTheme;
  localStorage.setItem('theme', selectedTheme);
}

function loadVoices() {
  voices = synth.getVoices();

  if (voices.length === 0) {
    return;
  }

  const voiceSelect = document.getElementById("voice-select");
  voiceSelect.innerHTML = "";

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });

  console.log(`Loaded ${voices.length} voices`);
}

function updateCharCount() {
  const count = textInput.value.length;
  charCount.textContent = count;
}

function speak() {
  if (synth.speaking) {
    synth.cancel();
  }

  const text = textInput.value.trim();
  if (!text) {
    alert("Please enter some text to speak");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);

  const selectedVoiceIndex = document.getElementById("voice-select").value;
  if (selectedVoiceIndex !== "") {
    utterance.voice = voices[selectedVoiceIndex];
  }

  utterance.rate = parseFloat(speedSlider.value);
  utterance.pitch = parseFloat(pitchSlider.value);
  utterance.volume = 1.0;

  utterance.onstart = () => {
    status.classList.add("speaking");
    statusText.textContent = "Speaking...";
    speakBtn.disabled = true;
    stopBtn.disabled = false;
  };

  utterance.onend = () => {
    status.classList.remove("speaking");
    statusText.textContent = "Ready";
    speakBtn.disabled = false;
    stopBtn.disabled = true;
  };

  utterance.onerror = (event) => {
    console.error("Speech synthesis error:", event);
    statusText.textContent = "Error occurred";
    speakBtn.disabled = false;
    stopBtn.disabled = true;
  };

  synth.speak(utterance);
}

function stop() {
  synth.cancel();
  status.classList.remove("speaking");
  statusText.textContent = "Stopped";
  speakBtn.disabled = false;
  stopBtn.disabled = true;
}

function updateSpeedValue() {
  speedValue.textContent = speedSlider.value;
}

function updatePitchValue() {
  pitchValue.textContent = pitchSlider.value;
}

function init() {
  textInput = document.getElementById("text-input");
  charCount = document.getElementById("char-count");
  speakBtn = document.getElementById("speak-btn");
  stopBtn = document.getElementById("stop-btn");
  speedSlider = document.getElementById("speed-slider");
  pitchSlider = document.getElementById("pitch-slider");
  status = document.getElementById("status");
  statusText = document.getElementById("status-text");
  themeSelect = document.getElementById("theme-select");
  speedValue = document.getElementById("speed-value");
  pitchValue = document.getElementById("pitch-value");
  const voiceSelect = document.getElementById("voice-select");

  loadVoices();
  synth.addEventListener("voiceschanged", loadVoices);
  textInput.addEventListener("input", updateCharCount);
  speedSlider.addEventListener("input", updateSpeedValue);
  pitchSlider.addEventListener("input", updatePitchValue);
  themeSelect.addEventListener("change", changeTheme);
  voiceSelect.addEventListener("change", () => {
    if (synth.speaking) {
      synth.cancel();
      setTimeout(() => {
        if (textInput.value.trim()) {
          speak();
        }
      }, 100);
    }
  });

  speakBtn.addEventListener("click", speak);
  stopBtn.addEventListener("click", stop);

  updateCharCount();
  updateSpeedValue();
  updatePitchValue();
  stopBtn.disabled = true;

  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  themeSelect.value = savedTheme;
  changeTheme();
}

document.addEventListener("DOMContentLoaded", init);
