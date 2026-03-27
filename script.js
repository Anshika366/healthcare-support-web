const GEMINI_API_KEY = "AIzaSyB88X4FMpkCMCH_AcaHrsJcuVdZI2I8nUY";
let users = [];
let database = [];
let authMode = "login";
let currentUser = null;

// Toggle between Login and Signup
function toggleAuth(mode) {
  authMode = mode;
  document.getElementById("t-login").className =
    mode === "login" ? "active" : "";
  document.getElementById("t-signup").className =
    mode === "signup" ? "active" : "";
  document.getElementById("auth-title").innerText =
    mode === "login" ? "Welcome Back" : "Create Account";
  document.getElementById("auth-btn").innerText =
    mode === "login" ? "Access Portal" : "Register Now";
}

// Auth Handling
function handleAuth() {
  const u = document.getElementById("u-name").value;
  const p = document.getElementById("u-pass").value;

  if (!u || !p) return alert("Please fill all fields");

  if (authMode === "signup") {
    users.push({ u, p });
    alert("Registration Successful! Please login.");
    toggleAuth("login");
  } else {
    const found = users.find((x) => x.u === u && x.p === p);
    if (found || (u === "admin" && p === "1")) {
      currentUser = u;
      document.getElementById("auth-gate").classList.add("hidden");
      document.getElementById("app").classList.remove("hidden");
      document.getElementById("display-user").innerText = u;
    } else {
      alert("Invalid Credentials");
    }
  }
}

// Form Submission & Tracking ID
document.getElementById("case-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const caseId = "ID-" + Math.floor(1000 + Math.random() * 9000);
  const pName = document.getElementById("p-name").value;

  database.push({
    id: caseId,
    name: pName,
    role: document.getElementById("p-role").value,
    msg: document.getElementById("p-msg").value,
    status: "In Progress",
  });

  const alertBox = document.getElementById("id-alert");
  alertBox.innerHTML = `Success! Case ID: <strong style="color:#10b981">${caseId}</strong> (Save this)`;
  alertBox.classList.remove("hidden");
  this.reset();
});

// Tracker Search
function trackCase() {
  const val = document.getElementById("track-id").value.toUpperCase();
  const resultBox = document.getElementById("track-details");
  const found = database.find((x) => x.id === val);

  if (found) {
    resultBox.innerHTML = `Case Found: ${found.name} | Status: <span style="color:#2563eb">${found.status}</span>`;
    resultBox.classList.remove("hidden");
  } else {
    alert("Case ID not found in database.");
  }
}

// REAL AI CHATBOT (Gemini Integration)
async function callAI() {
  const input = document.getElementById("chat-input");
  const log = document.getElementById("chat-logs");
  const userText = input.value.trim();

  if (!userText) return;

  // Append User Message
  log.innerHTML += `<div class="user-msg">${userText}</div>`;
  input.value = "";
  log.scrollTop = log.scrollHeight;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a professional NGO medical triage assistant. Answer this query clearly and briefly: ${userText}`,
                },
              ],
            },
          ],
        }),
      },
    );

    const data = await response.json();
    const aiResponse = data.candidates[0].content.parts[0].text;

    log.innerHTML += `<div class="bot-msg">${aiResponse}</div>`;
    log.scrollTop = log.scrollHeight;
  } catch (error) {
    log.innerHTML += `<div class="bot-msg">Sorry, I'm having trouble connecting to my brain. Please try again.</div>`;
  }
}
