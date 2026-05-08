// Text-to-Speech App using Web Speech API

(function () {

    // Browser Support Check
    if (!("speechSynthesis" in window)) {
        alert("Your browser does not support Speech Synthesis.");
        return;
    }

    // Elements
    const textEl = document.getElementById("text");
    const sel = document.getElementById("voiceSelect");

    const rateEl = document.getElementById("rate");
    const pitchEl = document.getElementById("pitch");

    const speakBtn = document.getElementById("speak");
    const pauseBtn = document.getElementById("pause");
    const resumeBtn = document.getElementById("resume");
    const stopBtn = document.getElementById("stop");

    // Speech Object
    const utter = new SpeechSynthesisUtterance();

    let voices = [];

    const LS_KEY = "tts_selected_voice_key";

    // Create Unique Voice Key
    const voiceKey = (v) => `${v.name}__${v.lang}`;

    // Remove Duplicate Voices
    function uniqueBy(arr, keyFn) {

        const map = new Map();

        arr.forEach((item) => {
            map.set(keyFn(item), item);
        });

        return [...map.values()];
    }

    // Load Voices
    function populateVoices() {

        const rawVoices = window.speechSynthesis.getVoices();

        voices = uniqueBy(rawVoices, voiceKey).sort((a, b) => {

            return (
                a.lang.localeCompare(b.lang) ||
                a.name.localeCompare(b.name)
            );

        });

        // Clear Old Options
        sel.innerHTML = "";

        // Add Voice Options
        voices.forEach((voice, index) => {

            const option = document.createElement("option");

            option.value = index;

            option.textContent =
                `${voice.name} — ${voice.lang}` +
                (voice.default ? " (default)" : "");

            sel.appendChild(option);

        });

        // Restore Saved Voice
        let chosen = null;

        const saved = localStorage.getItem(LS_KEY);

        if (saved) {
            chosen = voices.find(
                (v) => voiceKey(v) === saved
            );
        }

        // Match Browser Language
        if (!chosen) {

            const lang = (navigator.language || "").toLowerCase();

            chosen = voices.find((v) =>
                v.lang.toLowerCase().startsWith(lang)
            );
        }

        // Fallback First Voice
        if (!chosen && voices.length > 0) {
            chosen = voices[0];
        }

        // Apply Voice
        if (chosen) {

            utter.voice = chosen;

            sel.value = String(
                voices.indexOf(chosen)
            );
        }
    }

    // Initial Voice Load
    populateVoices();

    // Voice Change Event
    window.speechSynthesis.onvoiceschanged = populateVoices;

    // Voice Select Change
    sel.addEventListener("change", (e) => {

        const selectedVoice =
            voices[parseInt(e.target.value, 10)];

        if (selectedVoice) {

            utter.voice = selectedVoice;

            localStorage.setItem(
                LS_KEY,
                voiceKey(selectedVoice)
            );
        }
    });

    // Rate Change
    rateEl.addEventListener("input", () => {

        utter.rate = parseFloat(rateEl.value);

    });

    // Pitch Change
    pitchEl.addEventListener("input", () => {

        utter.pitch = parseFloat(pitchEl.value);

    });

    // Speak Button
    speakBtn.addEventListener("click", () => {

        const message = textEl.value.trim();

        if (!message) {
            alert("Please write something.");
            return;
        }

        // Stop Previous Speech
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }

        utter.text = message;

        speechSynthesis.speak(utter);

    });

    // Pause Button
    pauseBtn.addEventListener("click", () => {

        if (
            speechSynthesis.speaking &&
            !speechSynthesis.paused
        ) {
            speechSynthesis.pause();
        }

    });

    // Resume Button
    resumeBtn.addEventListener("click", () => {

        if (speechSynthesis.paused) {
            speechSynthesis.resume();
        }

    });

    // Stop Button
    stopBtn.addEventListener("click", () => {

        speechSynthesis.cancel();

    });

})();