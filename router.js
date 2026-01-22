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
// fetch("http://localhost:5000/data")
//   .then(res => res.json())
//   .then(data => {
//     const container = document.getElementById("homeTemplates");

//     data.slice(0, 6).forEach(template => {
//       const card = document.createElement("div");
//       card.className = "card";

//       card.innerHTML = `
//         <img src="${template.image}" style="width:100%;border-radius:8px">
//         <p style="margin-top:10px">${template.title}</p>
//         <button class="edit-btn">Edit</button>
//       `;

//       card.querySelector("button").addEventListener("click", () => {
//         window.location.href = "templates.html";
//       });

//       container.appendChild(card);
//     });
//   })
//   .catch(err => console.error(err));

const templates = [
  {
    title: "Poster Design",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
  },
  {
    title: "Resume Design",
    image: "https://website.cdn.novoresume.com/static/resume-templates/hybrid-resume-template.png?auto=format&fit=max&w=1920&q=80"
  },
  {
    title: "Instagram Post",
    image: "https://images.unsplash.com/photo-1492724441997-5dc865305da7"
  },
  {
    title: "Business Card",
    image: "https://images.unsplash.com/photo-1507209696998-3c532be9b2b5"
  },
  {
    title: "Flyer Design",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085"
  },
  {
    title: "YouTube Thumbnail",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d"
  }
];

async function loadTemplates() {
  const container = document.getElementById("homeTemplates");

  templates.forEach((template, index) => {
    const card = document.createElement("div");

    card.className = `card ${index < 3 ? "from-left" : "from-right"}`;

    card.innerHTML = `
      <img src="${template.image}">
      <p>${template.title}</p>
      <button class="edit-btn">Edit</button>
    `;

    card.querySelector("button").addEventListener("click", () => {
      window.location.href = "templates.html";
    });

    container.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", loadTemplates);
