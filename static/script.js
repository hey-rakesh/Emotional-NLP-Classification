/* =========================================================
   EMOTION DETECTION AI - FRONTEND CONTROLLER
   Backend: FastAPI
   Endpoint: POST http://127.0.0.1:8000/predict
========================================================= */

// ---------- 1. CONFIGURATION ----------

const API_URL = "/predict";
const MAX_CHARS = 5000;


// ---------- 2. DOM ELEMENTS ----------

const textInput = document.getElementById("textInput");
const charCount = document.getElementById("charCount");

const clearBtn = document.getElementById("clearBtn");
const predictBtn = document.getElementById("predictBtn");

const resultSection = document.getElementById("resultSection");
const predictedEmotion = document.getElementById("predictedEmotion");
const confidence = document.getElementById("confidence");
const probabilityChart = document.getElementById("probabilityChart");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

// Optional child element inside errorMessage.
// If unavailable, errorMessage itself will display the error.
const errorText = document.getElementById("errorText");


// ---------- 3. INITIALIZATION ----------

document.addEventListener("DOMContentLoaded", initializeApp);

function initializeApp() {
    // Check that all required HTML elements exist.
    const requiredElements = [
        textInput,
        charCount,
        clearBtn,
        predictBtn,
        resultSection,
        predictedEmotion,
        confidence,
        probabilityChart,
        loading,
        errorMessage
    ];

    if (requiredElements.some(element => !element)) {
        console.error("Emotion AI: One or more required HTML elements are missing.");
        return;
    }

    textInput.maxLength = MAX_CHARS;

    updateCharacterCount();

    textInput.addEventListener("input", updateCharacterCount);
    clearBtn.addEventListener("click", clearInput);
    predictBtn.addEventListener("click", predictEmotion);

    // Optional keyboard shortcut: Ctrl + Enter to analyze.
    textInput.addEventListener("keydown", event => {
        if (event.ctrlKey && event.key === "Enter") {
            predictEmotion();
        }
    });
}


// ---------- 4. CHARACTER COUNTER ----------

function updateCharacterCount() {
    const currentLength = textInput.value.length;

    charCount.textContent = `${currentLength} / ${MAX_CHARS} characters`;

    // Optional visual warning near the character limit.
    charCount.classList.toggle(
        "limit-warning",
        currentLength >= MAX_CHARS * 0.9
    );
}


// ---------- 5. CLEAR INPUT ----------

function clearInput() {
    textInput.value = "";

    updateCharacterCount();

    hideResults();
    hideError();
    hideLoading();

    textInput.focus();
}


// ---------- 6. UI HELPER FUNCTIONS ----------

function showLoading() {
    loading.hidden = false;
}

function hideLoading() {
    loading.hidden = true;
}

function showError(message) {
    errorMessage.hidden = false;

    if (errorText) {
        errorText.textContent = message;
    } else {
        errorMessage.textContent = message;
    }
}

function hideError() {
    errorMessage.hidden = true;

    if (errorText) {
        errorText.textContent = "";
    }
}

function showResults() {
    resultSection.hidden = false;
}

function hideResults() {
    resultSection.hidden = true;

    predictedEmotion.textContent = "";
    confidence.textContent = "";

    probabilityChart.replaceChildren();
}


// ---------- 7. INPUT VALIDATION ----------

function validateInput(text) {
    if (!text || text.trim().length === 0) {
        showError("Please enter some text before analyzing.");
        return false;
    }

    if (text.length > MAX_CHARS) {
        showError(`Text cannot exceed ${MAX_CHARS} characters.`);
        return false;
    }

    return true;
}


// ---------- 8. MAIN PREDICTION FUNCTION ----------

async function predictEmotion() {

    // Read input from textarea.
    const text = textInput.value.trim();

    // Validate user input.
    if (!validateInput(text)) {
        return;
    }

    // Reset previous results and errors.
    hideResults();
    hideError();

    // Show loading state.
    showLoading();

    // Disable button during API request.
    predictBtn.disabled = true;

    try {

        // Send prediction request to FastAPI.
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },

            body: JSON.stringify({
                text: text
            })
        });

        // Parse API response.
        const data = await response.json();

        // Handle HTTP errors.
        if (!response.ok) {
            throw new Error(
                getAPIErrorMessage(data, response.status)
            );
        }

        // Validate successful API response.
        validateAPIResponse(data);

        // Display prediction results.
        displayResults(data);

    } catch (error) {

        console.error("Emotion prediction error:", error);

        if (error instanceof TypeError) {
            showError(
                "Unable to connect to the prediction server. " +
                "Make sure FastAPI is running and the API is accessible."
            );
        } else {
            showError(error.message || "Something went wrong. Please try again.");
        }

    } finally {

        // Always restore the interface.
        hideLoading();
        predictBtn.disabled = false;
    }
}


// ---------- 9. API ERROR HANDLING ----------

function getAPIErrorMessage(data, statusCode) {

    if (data && typeof data.detail === "string") {
        return data.detail;
    }

    if (data && Array.isArray(data.detail)) {
        return data.detail
            .map(item => item.msg || "Invalid input")
            .join(", ");
    }

    return `API request failed with status code ${statusCode}.`;
}


// ---------- 10. RESPONSE VALIDATION ----------

function validateAPIResponse(data) {

    if (!data || typeof data !== "object") {
        throw new Error("Invalid response received from the server.");
    }

    if (data.status !== "success") {
        throw new Error("Prediction was not successful.");
    }

    if (
        typeof data.predicted_emotion !== "string" ||
        data.predicted_emotion.length === 0
    ) {
        throw new Error("Predicted emotion is missing from the API response.");
    }

    if (
        typeof data.confidence !== "number" ||
        !Number.isFinite(data.confidence) ||
        data.confidence < 0 ||
        data.confidence > 100
    ) {
        throw new Error("Invalid confidence value received from the API.");
    }

    if (
        !data.probabilities ||
        typeof data.probabilities !== "object" ||
        Array.isArray(data.probabilities)
    ) {
        throw new Error("Invalid probability data received from the API.");
    }

    for (const [emotion, probability] of Object.entries(data.probabilities)) {
        if (
            typeof emotion !== "string" ||
            typeof probability !== "number" ||
            !Number.isFinite(probability) ||
            probability < 0 ||
            probability > 100
        ) {
            throw new Error("Invalid emotion probability received from the API.");
        }
    }
}


// ---------- 11. DISPLAY RESULTS ----------

function displayResults(data) {

    // Display predicted emotion.
    predictedEmotion.textContent = formatEmotion(
        data.predicted_emotion
    );

    // Display confidence percentage.
    confidence.textContent = `${data.confidence.toFixed(2)}%`;

    // Generate probability bars.
    displayProbabilityBars(data.probabilities);

    // Show results only after successful processing.
    showResults();

    // Scroll smoothly to results.
    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ---------- 12. FORMAT EMOTION NAME ----------

function formatEmotion(emotion) {
    return emotion
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, character => character.toUpperCase());
}


// ---------- 13. GENERATE PROBABILITY BARS ----------

function displayProbabilityBars(probabilities) {

    // Clear previous probability bars.
    probabilityChart.replaceChildren();

    // Convert object into an array and sort highest to lowest.
    const sortedProbabilities = Object.entries(probabilities)
        .sort((a, b) => b[1] - a[1]);

    sortedProbabilities.forEach(([emotion, probability], index) => {

        // Create probability row.
        const row = document.createElement("div");
        row.className = "probability-row";

        // Emotion name.
        const label = document.createElement("span");
        label.className = "probability-label";
        label.textContent = formatEmotion(emotion);

        // Progress bar container.
        const track = document.createElement("div");
        track.className = "probability-track";

        // Actual progress bar.
        const fill = document.createElement("div");
        fill.className = "probability-fill";

        // Keep width within valid percentage range.
        const safePercentage = Math.min(
            100,
            Math.max(0, probability)
        );

        // Start at zero, then animate to the probability value.
        fill.style.width = "0%";

        track.appendChild(fill);

        // Percentage value.
        const value = document.createElement("span");
        value.className = "probability-value";
        value.textContent = `${probability.toFixed(2)}%`;

        // Assemble row.
        row.append(label, track, value);
        probabilityChart.appendChild(row);

        // Trigger smooth CSS animation.
        requestAnimationFrame(() => {
            fill.style.width = `${safePercentage}%`;
        });

        // Small stagger between bars.
        fill.style.animationDelay = `${index * 100}ms`;
    });
}


// ---------- 14. INITIAL UI STATE ----------

// Keep results, errors and loading hidden on initial load.
if (resultSection) resultSection.hidden = true;
if (loading) loading.hidden = true;
if (errorMessage) errorMessage.hidden = true;