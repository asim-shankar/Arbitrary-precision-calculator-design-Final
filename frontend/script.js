const display = document.getElementById("display");
const buttons = document.querySelectorAll("button");
const resultDiv = document.getElementById("result");
const clear = document.getElementById("clear");
const clearEntry = document.getElementById("clear-entry");
const equals = document.getElementById("equals");
const b2g = document.getElementById("b2g");
const g2b = document.getElementById("g2b");
const charCount = document.getElementById("char-count");
const modeIndicator = document.getElementById("mode-indicator");

// Update character count
function updateCharCount() {
    const length = display.value.length;
    charCount.textContent = `${length} chars`;
}

// Add button click handlers
buttons.forEach(btn => {
    if (btn.id !== "clear" && btn.id !== "clear-entry" && btn.id !== "equals" && 
        btn.id !== "b2g" && btn.id !== "g2b") {
        btn.addEventListener("click", () => {
            display.value += btn.innerText;
            updateCharCount();
        });
    }
});

clear.addEventListener("click", () => {
    display.value = "";
    resultDiv.innerText = "";
    modeIndicator.textContent = "Standard Mode";
    updateCharCount();
});

clearEntry.addEventListener("click", () => {
    display.value = display.value.slice(0, -1);
    updateCharCount();
});

// Binary to Gray conversion
b2g.addEventListener("click", async () => {
    const value = display.value.trim();
    if (value) {
        modeIndicator.textContent = "Binary → Gray Mode";
        await calculate(`b2g(${value})`);
    }
});

// Gray to Binary conversion
g2b.addEventListener("click", async () => {
    const value = display.value.trim();
    if (value) {
        modeIndicator.textContent = "Gray → Binary Mode";
        await calculate(`g2b(${value})`);
    }
});

equals.addEventListener("click", async () => {
    modeIndicator.textContent = "Calculation Mode";
    await calculate(display.value);
});

async function calculate(expression) {
    try {
        const response = await fetch("http://127.0.0.1:5000/calculate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expression: expression })
        });
        const data = await response.json();
        if (data.result) {
            let displayResult = data.result;
            resultDiv.classList.add('success');
            resultDiv.classList.remove('error');
            if (displayResult.length > 50) {
                resultDiv.innerHTML = `<strong>Result:</strong> ${displayResult.substring(0, 50)}... <em>(${displayResult.length} chars total)</em>`;
            } else {
                resultDiv.innerHTML = `<strong>Result:</strong> ${displayResult}`;
            }
        } else {
            resultDiv.classList.add('error');
            resultDiv.classList.remove('success');
            resultDiv.innerHTML = `<strong>❌ Error:</strong> ${data.error}`;
        }
    } catch (err) {
        resultDiv.classList.add('error');
        resultDiv.classList.remove('success');
        resultDiv.innerHTML = `<strong>❌ Connection Error:</strong> Make sure Flask server is running!`;
    }
}

// Initialize
updateCharCount();

// Add keyboard support
display.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        equals.click();
    }
    updateCharCount();
});
