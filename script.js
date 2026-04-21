let history = [];

async function send() {
    const input = document.getElementById("input").value;

    addMessage("user", input);

    const res = await fetch("/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ message: input, history })
    });

    const data = await res.json();

    try {
        const questions = JSON.parse(data.reply);
        renderForm(questions);
    } catch {
        addMessage("ai", data.reply);
    }
}

function addMessage(type, text) {
    const chat = document.getElementById("chat");

    const div = document.createElement("div");
    div.className = `msg ${type}`;
    div.innerText = text;

    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

function renderForm(questions) {
    let html = "<h3>Fill Details:</h3>";

    questions.forEach((q, i) => {
        html += `
            <label>${q.question}</label><br>
            <input type="${q.type}" id="q${i}"><br><br>
        `;
    });

    html += `<button onclick="submitForm(${questions.length})">Submit</button>`;

    document.getElementById("formArea").innerHTML = html;
}

async function submitForm(count) {
    let answers = "User answers:\n";

    for (let i = 0; i < count; i++) {
        const val = document.getElementById(`q${i}`).value;
        answers += `Q${i}: ${val}\n`;
    }

    const res = await fetch("/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ message: answers, history })
    });

    const data = await res.json();

    addMessage("ai", data.reply);

    extractRisk(data.reply);
}

function extractRisk(text) {
    const match = text.match(/(\d{1,3})/);

    if (match) {
        const score = parseInt(match[0]);
        drawGraph(score);
        suggestHospital(score);
    }
}

function drawGraph(score) {
    const canvas = document.getElementById("chart");
    const ctx = canvas.getContext("2d");

    canvas.width = 300;
    canvas.height = 150;

    ctx.clearRect(0,0,300,150);

    ctx.fillRect(50, 150-score, 100, score);
    ctx.fillText("Risk Score", 50, 140);
}

function suggestHospital(score) {
    let msg = "";

    if (score > 70) msg = "🚑 Go to hospital immediately";
    else if (score > 40) msg = "🏥 Visit doctor soon";
    else msg = "✅ Home care is fine";

    document.getElementById("hospital").innerHTML = msg;
}