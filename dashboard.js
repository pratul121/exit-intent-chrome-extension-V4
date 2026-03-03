document.addEventListener("DOMContentLoaded", function () {
  console.log("Dashboard JS loaded");

  var addDomainBtn = document.getElementById("addDomainBtn");
  var createFormBtn = document.getElementById("createFormBtn");
  var addQuestionBtn = document.getElementById("addQuestionBtn");

  var currentForm = null;

  // Load existing domains
  chrome.storage.local.get("allowedDomains", function (result) {
    var domains = result.allowedDomains || [];
    var list = document.getElementById("domainList");
    list.innerHTML = "";
    domains.forEach(function (d) {
      var li = document.createElement("li");
      li.textContent = d;
      list.appendChild(li);
    });
  });

  // Add Domain
  addDomainBtn.addEventListener("click", function () {
    var domain = document.getElementById("domainInput").value.trim();
    if (!domain) { alert("Enter domain"); return; }

    chrome.storage.local.get("allowedDomains", function (result) {
      var domains = result.allowedDomains || [];
      domains.push(domain);
      chrome.storage.local.set({ allowedDomains: domains }, function () {
        alert("Domain Saved");
        var li = document.createElement("li");
        li.textContent = domain;
        document.getElementById("domainList").appendChild(li);
        document.getElementById("domainInput").value = "";
      });
    });
  });

  // Create Form
  createFormBtn.addEventListener("click", function () {
    var title = document.getElementById("formTitle").value.trim();
    if (!title) { alert("Enter form title"); return; }

    chrome.storage.local.get("forms", function (result) {
      var forms = result.forms || [];
      if (forms.length >= 1) { alert("Free version: only 1 form"); return; }

      var form = { id: Date.now().toString(), title: title, questions: [] };
      forms.push(form);
      currentForm = form;

      chrome.storage.local.set({ forms: forms }, function () {
        alert("Form Created");
        document.getElementById("formStatus").innerText = "Form Created";
      });
    });
  });

  // Add Question
  addQuestionBtn.addEventListener("click", function () {
    if (!currentForm) { alert("Create form first"); return; }

    var qText = document.getElementById("questionText").value.trim();
    var qType = document.getElementById("questionType").value;
    var qOptions = document.getElementById("questionOptions").value.split(",").map(function(o){ return o.trim(); }).filter(Boolean);

    if (!qText || qOptions.length === 0) { alert("Enter question & options"); return; }

    currentForm.questions.push({ id: "q" + Date.now(), question: qText, type: qType, options: qOptions });

    chrome.storage.local.get("forms", function (result) {
      var forms = result.forms || [];
      forms[0] = currentForm;
      chrome.storage.local.set({ forms: forms }, function () {
        alert("Question Added");
        document.getElementById("questionText").value = "";
        document.getElementById("questionOptions").value = "";
      });
    });
  });

});