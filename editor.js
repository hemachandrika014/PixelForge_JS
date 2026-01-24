document.addEventListener("DOMContentLoaded", () => {

  /* ================= BASIC SETUP ================= */
  const canvas = document.getElementById("canvas");
  const imageInput = document.getElementById("imageInput");

  const fontSizeInput = document.getElementById("fontSize");
  const fontColorInput = document.getElementById("fontColor");
  const fontFamilySelect = document.getElementById("fontFamily");
  const shapeSelect = document.getElementById("shapeSelect");
  const scaleInput = document.getElementById("canvasScale");

  const userInfo = document.getElementById("userInfo");

  let selectedElement = null;
  let isDragging = false;
  let isResizing = false;
  let isRotating = false;

  let offsetX = 0, offsetY = 0;
  let startX = 0, startY = 0;
  let startAngle = 0;

  /* ================= AUTH CHECK ================= */
  firebase.auth().onAuthStateChanged(user => {

    if (!user) {
      localStorage.setItem("redirectAfterLogin", "editor.html");
      window.location.href = "login.html";
      return;
    }

    // User info (top right)
    if (user.isAnonymous) {
      userInfo.innerText = "👤Guest User";

      if (!document.querySelector(".guest-watermark")) {
        const watermark = document.createElement("div");
        watermark.className = "guest-watermark";
        watermark.innerText = "PixelForge • Guest Mode";
        canvas.appendChild(watermark);
      }

      disableGuestExport();
    } else {
      userInfo.innerText = user.displayName || user.email;
    }

    loadTemplateFromStorage();
  });

  /* ================= BEGINNER / PRO MODE ================= */
  const beginnerBtn = document.getElementById("beginnerModeBtn");
  const proBtn = document.getElementById("proModeBtn");
  const advancedItems = document.querySelectorAll(".advanced");

  advancedItems.forEach(el => el.style.display = "none");

  beginnerBtn.onclick = () => {
    beginnerBtn.classList.add("active");
    proBtn.classList.remove("active");
    advancedItems.forEach(el => el.style.display = "none");
  };

  proBtn.onclick = () => {
    proBtn.classList.add("active");
    beginnerBtn.classList.remove("active");
    advancedItems.forEach(el => el.style.display = "block");
  };

  /* ================= TEMPLATE LOAD ================= */
  function loadTemplateFromStorage() {
    const templateImage = localStorage.getItem("PENDING_TEMPLATE");
    if (!templateImage) return;

    const img = document.createElement("img");
    img.src = templateImage;
    img.className = "element";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.left = "0";
    img.style.top = "0";

    makeSelectable(img);
    canvas.appendChild(img);
    localStorage.removeItem("PENDING_TEMPLATE");
  }

  /* ================= ELEMENT SELECTION ================= */
  function makeSelectable(el) {
    el.dataset.scaleX = 1;
    el.dataset.scaleY = 1;
    el.dataset.rotation = 0;

    el.onmousedown = e => {
      if (e.target.classList.contains("resize-handle") ||
          e.target.classList.contains("rotate-handle")) return;

      selectElement(el);
      isDragging = true;

      const rect = el.getBoundingClientRect();
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      e.preventDefault();
    };
  }

  function selectElement(el) {
    if (selectedElement) {
      selectedElement.classList.remove("selected");
      removeHandles(selectedElement);
    }
    selectedElement = el;
    el.classList.add("selected");
    addHandles(el);
  }

  /* ================= HANDLES ================= */
  function addHandles(el) {
    const resize = document.createElement("div");
    resize.className = "resize-handle";
    el.appendChild(resize);

    resize.onmousedown = e => {
      e.stopPropagation();
      isResizing = true;
      startX = e.clientX;
      startY = e.clientY;
    };

    const rotate = document.createElement("div");
    rotate.className = "rotate-handle";
    el.appendChild(rotate);

    rotate.onmousedown = e => {
      e.stopPropagation();
      isRotating = true;

      const r = el.getBoundingClientRect();
      startAngle = Math.atan2(
        e.clientY - (r.top + r.height / 2),
        e.clientX - (r.left + r.width / 2)
      ) * (180 / Math.PI);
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
  document.onmousemove = e => {
    if (!selectedElement) return;
    const canvasRect = canvas.getBoundingClientRect();

    if (isDragging) {
      selectedElement.style.left =
        e.clientX - canvasRect.left - offsetX + "px";
      selectedElement.style.top =
        e.clientY - canvasRect.top - offsetY + "px";
    }

    if (isResizing) {
      selectedElement.dataset.scaleX =
        Math.max(0.1, +selectedElement.dataset.scaleX + (e.clientX - startX) / 200);
      selectedElement.dataset.scaleY =
        Math.max(0.1, +selectedElement.dataset.scaleY + (e.clientY - startY) / 200);

      startX = e.clientX;
      startY = e.clientY;
      applyTransform(selectedElement);
    }

    if (isRotating) {
      const r = selectedElement.getBoundingClientRect();
      const angle = Math.atan2(
        e.clientY - (r.top + r.height / 2),
        e.clientX - (r.left + r.width / 2)
      ) * (180 / Math.PI);

      selectedElement.dataset.rotation =
        +selectedElement.dataset.rotation + (angle - startAngle);

      startAngle = angle;
      applyTransform(selectedElement);
    }
  };

  document.onmouseup = () => {
    isDragging = isResizing = isRotating = false;
  };

  /* ================= ADD ELEMENTS ================= */
  document.getElementById("addTextBtn").onclick = () => {
    const el = document.createElement("div");
    el.className = "element text";
    el.innerText = "Double click to edit";
    el.style.left = "120px";
    el.style.top = "120px";
    el.ondblclick = () => el.contentEditable = true;
    el.onblur = () => el.contentEditable = false;
    makeSelectable(el);
    canvas.appendChild(el);
  };

  document.getElementById("addImageBtn").onclick = () => imageInput.click();

  imageInput.onchange = () => {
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
  };

  shapeSelect.onchange = e => {
    const el = document.createElement("div");
    el.className = "element shape";
    el.style.left = "120px";
    el.style.top = "120px";

    if (e.target.value === "rectangle")
      el.style.cssText += "width:160px;height:100px;background:#6366f1";
    if (e.target.value === "circle")
      el.style.cssText += "width:120px;height:120px;border-radius:50%;background:#22c55e";
    if (e.target.value === "line")
      el.style.cssText += "width:180px;height:4px;background:black";
    if (e.target.value === "rounded")
      el.style.cssText += "width:160px;height:100px;border-radius:20px;background:#0ea5e9";

    makeSelectable(el);
    canvas.appendChild(el);
  };

  /* ================= EXPORT ================= */
  function exportDesign(type) {
    html2canvas(canvas, { scale: 2 }).then(img => {
      const imgData = img.toDataURL("image/png");
      if (type === "png") {
        const a = document.createElement("a");
        a.href = imgData;
        a.download = "pixelforge.png";
        a.click();
      }
      if (type === "pdf") {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ unit: "px", format: [canvas.offsetWidth, canvas.offsetHeight] });
        pdf.addImage(imgData, "PNG", 0, 0);
        pdf.save("pixelforge.pdf");
      }
    });
  }

  document.getElementById("exportPngBtn").onclick = () => {
    if (firebase.auth().currentUser.isAnonymous) return alert("Login required");
    exportDesign("png");
  };

  document.getElementById("exportPdfBtn").onclick = () => {
    if (firebase.auth().currentUser.isAnonymous) return alert("Login required");
    exportDesign("pdf");
  };

  /* ================= LOGOUT ================= */
  document.getElementById("logoutBtn").onclick = () => firebase.auth().signOut();

  /* ================= MOBILE MENU ================= */
  const menuBtn = document.getElementById("mobileMenuBtn");
  const toolbar = document.getElementById("toolbar");

  if (menuBtn && toolbar) {
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    document.body.appendChild(overlay);

    menuBtn.onclick = () => {
      toolbar.classList.toggle("show");
      overlay.classList.toggle("show");
    };

    overlay.onclick = () => {
      toolbar.classList.remove("show");
      overlay.classList.remove("show");
    };
  }

  /* ================= HELPERS ================= */
  function disableGuestExport() {
    ["exportPngBtn", "exportPdfBtn"].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.disabled = true;
        btn.style.opacity = "0.5";
      }
    });
  }

});



/* ================= LOGOUT ================= */
// function logout() {
//   localStorage.removeItem("loggedIn");
//   window.location.href = "index.html";
// }


