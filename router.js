//My first step  accessing templates i.e navigationg to the templates using the edit btn and start button
document.getElementById("startBtn").addEventListener("click", () => {
  window.location.href = "templates.html";
});

// let editButtons = document.querySelectorAll(".edit-btn");

// editButtons.forEach(btn => {
//   btn.addEventListener("click", () => {
//     window.location.href = "templates.html";
//   });
// });
fetch("http://localhost:5000/data")
  .then(res => res.json())
  .then(data => {
    const container = document.getElementById("homeTemplates");

    data.slice(0, 6).forEach(template => {
      const card = document.createElement("div");
      card.className = "card";

      card.innerHTML = `
        <img src="${template.image}" style="width:100%;border-radius:8px">
        <p style="margin-top:10px">${template.title}</p>
        <button class="edit-btn">Edit</button>
      `;

      card.querySelector("button").addEventListener("click", () => {
        window.location.href = "templates.html";
      });

      container.appendChild(card);
    });
  })
  .catch(err => console.error(err));

