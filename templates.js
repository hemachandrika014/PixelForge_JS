const grid = document.getElementById("templatesGrid");

// Fetch templates
async function loadTemplates() {
  try {
    const res = await fetch("./templates.json");
    const data = await res.json();

    data.data.forEach(template => {
      const card = document.createElement("div");
      card.className = "template-card";

      card.innerHTML = `
        <img src="${template.image}" alt="${template.title}">
        <h4>${template.title}</h4>
        <button class="template-edit" data-id="${template.id}">
          Edit
        </button>
      `;

      grid.appendChild(card);
    });

  } catch (error) {
    console.error("Error loading templates:", error);
  }
}

loadTemplates();

// Edit button → Login check
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("template-edit")) {

    const isLoggedIn = localStorage.getItem("loggedIn");

    if (isLoggedIn === "true") {
      window.location.href = "editor.html";
    } else {
      window.location.href = "login.html";
    }
  }
});







