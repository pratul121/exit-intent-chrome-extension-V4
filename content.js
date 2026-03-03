let triggered = false;

async function getStorage(key) {
  return new Promise(resolve => {
    chrome.storage.local.get([key], result => {
      resolve(result[key] || []);
    });
  });
}

document.addEventListener("mouseout", async function (e) {
  if (triggered) return;
  if (e.clientY > 5) return;

  const domains = await getStorage("allowedDomains");
  const host = window.location.hostname;

  const allowed = domains.some(d => host.includes(d));
  if (!allowed) return;

  const forms = await getStorage("forms");
  if (!forms.length) return;

  triggered = true;
  renderSurvey(forms[0]);
});

function renderSurvey(form) {
  const overlay = document.createElement("div");
  overlay.id = "exit-survey-overlay";

  let html = `
    <div id="exit-survey-modal">
      <h2>${form.title}</h2>
      <form id="exitSurveyForm">
  `;

  form.questions.forEach(q => {
    html += `<div>
      <label>${q.question}</label>`;

    if (q.type === "radio") {
      q.options.forEach(opt => {
        html += `<div><input type="radio" name="${q.id}" value="${opt}"> ${opt}</div>`;
      });
    }

    if (q.type === "checkbox") {
      q.options.forEach(opt => {
        html += `<div><input type="checkbox" name="${q.id}" value="${opt}"> ${opt}</div>`;
      });
    }

    if (q.type === "dropdown") {
      html += `<select name="${q.id}">`;
      q.options.forEach(opt => {
        html += `<option value="${opt}">${opt}</option>`;
      });
      html += `</select>`;
    }

    html += `</div>`;
  });

  html += `
      <label>Email:</label>
      <input type="email" name="email" required>
      <br><br>
      <button type="submit">Submit</button>
      <button type="button" id="closeSurvey">Close</button>
      </form>
    </div>
  `;

  overlay.innerHTML = html;
  document.body.appendChild(overlay);

  document.getElementById("closeSurvey").onclick = () => overlay.remove();

  document.getElementById("exitSurveyForm").onsubmit = function (e) {
    e.preventDefault();

    const formData = new FormData(this);
    const response = {};

    for (let [key, value] of formData.entries()) {
      if (!response[key]) response[key] = value;
      else response[key] += ", " + value;
    }

    chrome.storage.local.get(["responses"], result => {
      const responses = result.responses || [];
      responses.push(response);
      chrome.storage.local.set({ responses }, () => {
        alert("Response saved!");
        overlay.remove();
      });
    });
  };
}