
document.addEventListener("DOMContentLoaded", () => {

  /* ================= BASIC SETUP ================= */
  const canvas = document.getElementById("canvas");
  const imageInput = document.getElementById("imageInput");

  const fontSizeInput = document.getElementById("fontSize");
  const fontColorInput = document.getElementById("fontColor");
  const fontFamilySelect = document.getElementById("fontFamily");
  const shapeSelect = document.getElementById("shapeSelect");
  const scaleInput = document.getElementById("canvasScale");

  let selectedElement = null;
  let isDragging = false;
  let isResizing = false;
  let isRotating = false;

  let offsetX = 0, offsetY = 0;
  let startX = 0, startY = 0;
  let startAngle = 0;

firebase.auth().onAuthStateChanged(user => {
  if (!user) {
    localStorage.setItem("redirectAfterLogin", "editor.html");
    window.location.href = "login.html";
    return;
  }

  // user logged in → load template
  loadTemplateFromStorage();
});

/* ================= BEGINNER / PRO MODE ================= */

const beginnerBtn = document.getElementById("beginnerModeBtn");
const proBtn = document.getElementById("proModeBtn");
const advancedItems = document.querySelectorAll(".advanced");

// Default: Beginner mode
advancedItems.forEach(el => el.style.display = "none");

beginnerBtn?.addEventListener("click", () => {
  beginnerBtn.classList.add("active");
  proBtn.classList.remove("active");

  advancedItems.forEach(el => el.style.display = "none");
});

proBtn?.addEventListener("click", () => {
  proBtn.classList.add("active");
  beginnerBtn.classList.remove("active");

  advancedItems.forEach(el => el.style.display = "block");
});



function loadTemplateFromStorage() {
  const canvas = document.getElementById("canvas");
  const templateImage = localStorage.getItem("PENDING_TEMPLATE");

  if (!templateImage) return;

  const img = document.createElement("img");
  img.src = templateImage;
  img.className = "element";
  img.style.left = "0px";
  img.style.top = "0px";
  img.style.width = "100%";
  img.style.height = "100%";

  makeSelectable(img);
  canvas.appendChild(img);

  // important
  localStorage.removeItem("PENDING_TEMPLATE");
}


  /* ================= ELEMENT SELECTION ================= */
  function selectElement(el) {
    if (selectedElement) {
      selectedElement.classList.remove("selected");
      removeHandles(selectedElement);
    }
    selectedElement = el;
    el.classList.add("selected");
    addHandles(el);
  }

  function makeSelectable(el) {
    el.dataset.scaleX = 1;
    el.dataset.scaleY = 1;
    el.dataset.rotation = 0;

    el.addEventListener("mousedown", e => {
      if (e.target.classList.contains("resize-handle") ||
          e.target.classList.contains("rotate-handle")) return;

      selectElement(el);
      isDragging = true;

      const rect = el.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      e.preventDefault();
    });
  }

  /* ================= HANDLES ================= */
  function addHandles(el) {

    // Resize handle
    const resize = document.createElement("div");
    resize.className = "resize-handle";
    el.appendChild(resize);

    resize.onmousedown = e => {
      e.stopPropagation();
      isResizing = true;
      startX = e.clientX;
      startY = e.clientY;
    };

    // Rotate handle
    const rotate = document.createElement("div");
    rotate.className = "rotate-handle";
    el.appendChild(rotate);

    rotate.onmousedown = e => {
      e.stopPropagation();
      isRotating = true;

      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      startAngle =
        Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
    };
  }

  function removeHandles(el) {
    el.querySelectorAll(".resize-handle,.rotate-handle").forEach(h => h.remove());
  }

  function applyTransform(el) {
    el.style.transform =
      `rotate(${el.dataset.rotation}deg) scale(${el.dataset.scaleX}, ${el.dataset.scaleY})`;
  }

  /* ================= MOUSE MOVE ================= */
  document.addEventListener("mousemove", e => {
    if (!selectedElement) return;

    const canvasRect = canvas.getBoundingClientRect();

    // Drag
    if (isDragging) {
      selectedElement.style.left =
        e.clientX - canvasRect.left - offsetX + "px";
      selectedElement.style.top =
        e.clientY - canvasRect.top - offsetY + "px";
    }

    // Resize
    if (isResizing) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      selectedElement.dataset.scaleX =
        Math.max(0.1, parseFloat(selectedElement.dataset.scaleX) + dx / 200);
      selectedElement.dataset.scaleY =
        Math.max(0.1, parseFloat(selectedElement.dataset.scaleY) + dy / 200);

      startX = e.clientX;
      startY = e.clientY;
      applyTransform(selectedElement);
    }

    // Rotate
    if (isRotating) {
      const r = selectedElement.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;

      const angle =
        Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);

      selectedElement.dataset.rotation =
        parseFloat(selectedElement.dataset.rotation) + (angle - startAngle);

      startAngle = angle;
      applyTransform(selectedElement);
    }
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
    isResizing = false;
    isRotating = false;
  });

  /* ================= ELEMENTS ================= */
  function addText() {
    const el = document.createElement("div");
    el.className = "element text";
    el.textContent = "Double click to edit";
    el.style.left = "120px";
    el.style.top = "120px";

    el.ondblclick = () => {
      el.contentEditable = true;
      el.focus();
    };
    el.onblur = () => (el.contentEditable = false);

    makeSelectable(el);
    canvas.appendChild(el);
  }

  function addImage() {
    imageInput.click();
  }

  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (!file) return;

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.className = "element";
    img.style.width = "200px";
    img.style.left = "120px";
    img.style.top = "120px";

    makeSelectable(img);
    canvas.appendChild(img);
  });

  function addShape(type) {
    if (!type) return;
    const el = document.createElement("div");
    el.className = "element shape";
    el.style.left = "120px";
    el.style.top = "120px";

    if (type === "rectangle") el.style.cssText += "width:160px;height:100px;background:#7c3aed";
    if (type === "circle") el.style.cssText += "width:120px;height:120px;border-radius:50%;background:#22c55e";
    if (type === "line") el.style.cssText += "width:180px;height:4px;background:black";
    if (type === "rounded") el.style.cssText += "width:160px;height:100px;border-radius:20px;background:#0ea5e9";

    makeSelectable(el);
    canvas.appendChild(el);
  }

  /* ================= UI BUTTONS ================= */
  document.getElementById("addTextBtn").onclick = addText;
  document.getElementById("addImageBtn").onclick = addImage;
  shapeSelect.onchange = e => addShape(e.target.value);

  document.getElementById("deleteBtn").onclick = () => {
    selectedElement?.remove();
    selectedElement = null;
  };

  document.addEventListener("keydown", e => {
    if (e.key === "Delete") selectedElement?.remove();
  });

  document.getElementById("blankCanvasBtn").onclick = () => {
    canvas.innerHTML = "";
    localStorage.removeItem("selectedTemplateImage");
  };

  document.getElementById("saveBtn").onclick = () => {
    localStorage.setItem("savedCanvas", canvas.innerHTML);
    alert("Design saved!");
  };

  document.getElementById("loadBtn").onclick = () => {
    const saved = localStorage.getItem("savedCanvas");
    if (saved) canvas.innerHTML = saved;
  };

  document.getElementById("logoutBtn").onclick = () => firebase.auth().signOut();

  /* ================= TEXT CONTROLS ================= */
  fontSizeInput.oninput = () => {
    if (selectedElement?.classList.contains("text"))
      selectedElement.style.fontSize = fontSizeInput.value + "px";
  };

  fontColorInput.oninput = () => {
    if (selectedElement?.classList.contains("text"))
      selectedElement.style.color = fontColorInput.value;
  };

  fontFamilySelect.onchange = () => {
    if (selectedElement?.classList.contains("text"))
      selectedElement.style.fontFamily = fontFamilySelect.value;
  };

  /* ================= CANVAS ZOOM ================= */
  scaleInput.oninput = () => {
    canvas.style.transform = `scale(${scaleInput.value / 100})`;
  };

  /* ================= EXPORT ================= */
  function exportDesign(type) {
    html2canvas(canvas, { scale: 2, useCORS: true }).then(img => {
      const imgData = img.toDataURL("image/png");

      if (type === "png") {
        const link = document.createElement("a");
        link.href = imgData;
        link.download = "pixelforge-design.png";
        link.click();
      }

      if (type === "pdf") {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
          unit: "px",
          format: [canvas.offsetWidth, canvas.offsetHeight]
        });
        pdf.addImage(imgData, "PNG", 0, 0);
        pdf.save("pixelforge-design.pdf");
      }
    });
  }

  document.getElementById("exportPngBtn").onclick = () => exportDesign("png");
  document.getElementById("exportPdfBtn").onclick = () => exportDesign("pdf");

  /* ================= LOAD TEMPLATE ================= */
  const templateImage = localStorage.getItem("selectedTemplateImage");
  if (templateImage) {
    const bg = document.createElement("img");
    bg.src = templateImage;
    bg.className = "bg-image";
    canvas.prepend(bg);
  }

});
/* ================= MOBILE UI CONTROLS ================= */
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const toolbar = document.getElementById("toolbar");

  const overlay = document.createElement("div");
  overlay.className = "overlay";
  document.body.appendChild(overlay);

  function openMenu() {
    toolbar.classList.add("show");
    overlay.classList.add("show");
  }

  function closeMenu() {
    toolbar.classList.remove("show");
    overlay.classList.remove("show");
  }

  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toolbar.classList.contains("show") ? closeMenu() : openMenu();
  });

  overlay.addEventListener("click", closeMenu);

  /* Swipe to close */
  let startX = 0;
  toolbar.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
  });

  toolbar.addEventListener("touchmove", e => {
    if (e.touches[0].clientX < startX - 50) closeMenu();
  });
});



/* ================= LOGOUT ================= */
// function logout() {
//   localStorage.removeItem("loggedIn");
//   window.location.href = "index.html";
// }


