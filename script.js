// QR Code Scanner and Nutrition Tracker
let totalCalories = 0;
let totalProtein = 0;

function onScanSuccess(decodedText) {
  const parts = decodedText.split(",");
  if (parts.length === 3) {
    const food = parts[0];
    const calories = parseFloat(parts[1]) || 0;
    const protein = parseFloat(parts[2]) || 0;

    totalCalories += calories;
    totalProtein += protein;

    document.getElementById("qr-result").innerText = 
      `Scanned: ${food} (+${calories} kcal, +${protein} g protein)`;

    document.getElementById("totalCaloriesIntake").innerText = totalCalories;
    document.getElementById("totalProtein").innerText = totalProtein;
  } else {
    document.getElementById("qr-result").innerText = 
      "Invalid QR format. Use: Food,Calories,Protein";
  }
}

function onScanError(errorMessage) {
  console.warn("QR Scan Error:", errorMessage);
}

const qrCodeScanner = new Html5QrcodeScanner(
  "qr-reader",
  { fps: 10, qrbox: 250 }
);
qrCodeScanner.render(onScanSuccess, onScanError);


// Chatbot Widget
const chatbotToggle = document.getElementById("chatbotToggle");
const chatWindow = document.getElementById("chatWindow");
const closeChat = document.getElementById("closeChat");
const sendBtn = document.getElementById("sendBtn");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const imageInput = document.getElementById("imageInput");
const uploadBtn = document.getElementById("uploadBtn");

// Toggle chat window
chatbotToggle.addEventListener("click", () => {
  chatWindow.classList.toggle("hidden");
});
closeChat.addEventListener("click", () => {
  chatWindow.classList.add("hidden");
});

// Add message to chat
function addMessage(text, sender = "bot") {
  const msg = document.createElement("div");
  msg.className = sender === "user"
    ? "bg-blue-100 p-2 rounded-lg ml-auto text-right w-fit"
    : "bg-gray-200 p-2 rounded-lg w-fit";

  msg.textContent = text;
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return msg;
}

// Handle sending messages and calling the Gemini API
async function sendMessage(prompt) {
  const msg = prompt || chatInput.value.trim();
  if (msg === "") return;

  // Add user message to chat
  addMessage(msg, "user");
  chatInput.value = "";

  // Add a loading message for the chatbot response
  const loadingMsg = addMessage("...");
  
  try {
    const apiKey = "AIzaSyBudqU6TMoMepigRmai3yFuPw3rQq97w-I"; // Canvas will provide this
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const payload = {
      contents: [{ parts: [{ text: msg }] }],
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    const botText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    // Replace loading message with the actual response
    if (botText) {
      loadingMsg.textContent = botText;
    } else {
      loadingMsg.textContent = "...Sorry, I couldn't get a response. Please try again.";
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    loadingMsg.textContent = "An error occurred. Please check the console.";
  }
}

sendBtn.addEventListener("click", () => sendMessage());
chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

// Image upload and processing
uploadBtn.addEventListener("click", () => {
  imageInput.click();
});

imageInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    const base64Data = event.target.result.split(',')[1];
    
    // Display the image in the chat
    const img = document.createElement("img");
    img.src = event.target.result;
    img.className = "max-w-[150px] rounded-lg border";
    const msg = document.createElement("div");
    msg.className = "ml-auto text-right";
    msg.appendChild(img);
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Add a loading message
    const loadingMsg = addMessage("Analyzing image...");

    // Send image and prompt to the model
    sendImageToModel(base64Data, loadingMsg);
  };
  reader.readAsDataURL(file);
});

async function sendImageToModel(base64Data, loadingMsg) {
  try {
    const apiKey = "AIzaSyBudqU6TMoMepigRmai3yFuPw3rQq97w-I";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    const prompt = "Analyze the image of this food and provide a brief nutritional summary, including estimated calories and protein content. If you cannot identify it, say so. it should be in short";

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg", // Assuming a standard image type
                data: base64Data
              }
            }
          ]
        }
      ],
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    const botText = result?.candidates?.[0]?.content?.parts?.[0]?.text;;

    if (botText) {
      loadingMsg.textContent = botText;
    } else {
      loadingMsg.textContent = "Sorry, I couldn't analyze the image.";
    }

  } catch (error) {
    console.error("Error analyzing image with Gemini API:", error);
    loadingMsg.textContent = "An error occurred during image analysis.";
  }
}

// Workout Generator
function generateWorkout() {
  const level = document.getElementById('fitnessLevel').value;
  const type = document.getElementById('workoutType').value;
  const duration = parseInt(document.getElementById('duration').value);

  const title = `Your ${level} ${type} Workout (${duration} min)`;
  document.getElementById('workoutTitle').innerText = title;

  const workouts = {
    Cardio: ["Swimming", "Light Jogging", "Jumping Jacks"],
    "Strength Training": ["Push-ups", "Squats", "Lunges"],
    Flexibility: ["Yoga", "Hamstring Stretch", "Toe Touches"],
    Mixed: ["Burpees", "Plank", "Mountain Climbers"]
  };

  const selectedExercises = workouts[type] || [];
  const eachTime = Math.floor(duration / selectedExercises.length);

  const list = document.getElementById('exerciseList');
  list.innerHTML = "";

  selectedExercises.forEach(name => {
    const div = document.createElement("div");
    div.className = "bg-white rounded-lg border border-gray-100 shadow-md px-4 py-3";
    div.innerHTML = `<strong>${name}</strong><br><span class="text-sm text-gray-600">1 set × ${eachTime} minutes</span>`;
    list.appendChild(div);
  });

  document.getElementById('workoutResult').classList.remove("hidden");
}

// Health Calculators
function calculateBMI() {
  const h = parseFloat(document.getElementById("bmiHeight").value);
  const w = parseFloat(document.getElementById("bmiWeight").value);
  if (h > 0 && w > 0) {
    const bmi = (w / ((h / 100) ** 2)).toFixed(2);
    let status = "";
    if (bmi < 18.5) status = "Underweight";
    else if (bmi < 24.9) status = "Normal weight";
    else if (bmi < 29.9) status = "Overweight";
    else status = "Obese";
    document.getElementById("bmiResult").innerHTML = `Your BMI: ${bmi} (${status})`;
  }
}

function calculateBMR() {
  const age = parseFloat(document.getElementById("bmrAge").value);
  const gender = document.getElementById("bmrGender").value;
  const h = parseFloat(document.getElementById("bmrHeight").value);
  const w = parseFloat(document.getElementById("bmrWeight").value);
  if (age > 0 && h > 0 && w > 0) {
    let bmr;
    if (gender === "male") {
      bmr = 88.362 + (13.397 * w) + (4.799 * h) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * w) + (3.098 * h) - (4.330 * age);
    }
    document.getElementById("bmrResult").innerHTML = `Your BMR: ${bmr.toFixed(2)} kcal/day`;
  }
}

function calculateBodyFat() {
  const age = parseFloat(document.getElementById("bfAge").value);
  const gender = document.getElementById("bfGender").value;
  const bmi = parseFloat(document.getElementById("bfBmi").value);
  if (age > 0 && bmi > 0) {
    let fat;
    if (gender === "male") {
      fat = 1.20 * bmi + 0.23 * age - 16.2;
    } else {
      fat = 1.20 * bmi + 0.23 * age - 5.4;
    }
    document.getElementById("bfResult").innerHTML = `Your Body Fat %: ${fat.toFixed(2)}%`;
  }
}
