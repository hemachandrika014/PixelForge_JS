document.addEventListener("DOMContentLoaded", () => {

  /* ================= ELEMENTS ================= */
  const canvas = document.getElementById("canvas");
  const toolbar = document.getElementById("toolbar");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");

  const imageInput = document.getElementById("imageInput");
  const fontSizeInput = document.getElementById("fontSize");
  const fontColorInput = document.getElementById("fontColor");
  const fontFamilySelect = document.getElementById("fontFamily");
  const shapeSelect = document.getElementById("shapeSelect");

  const beginnerBtn = document.getElementById("beginnerModeBtn");
  const proBtn = document.getElementById("proModeBtn");

  const addTextBtn = document.getElementById("addTextBtn");
  const addImageBtn = document.getElementById("addImageBtn");
  const deleteBtn = document.getElementById("deleteBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  const exportPngBtn = document.getElementById("exportPngBtn");
  const exportPdfBtn = document.getElementById("exportPdfBtn");

  const boldBtn = document.getElementById("boldBtn");
  const italicBtn = document.getElementById("italicBtn");
  const underlineBtn = document.getElementById("underlineBtn");

  const saveBtn = document.getElementById("saveBtn");
  const loadBtn = document.getElementById("loadBtn");

  const userInfo = document.getElementById("userInfo");

  /* ================= STATE ================= */
  let selectedElement = null;
  let isDragging = false;
  let offsetX = 0, offsetY = 0;
  let currentRole = "beginner";

  /* ================= HAMBURGER ================= */
  mobileMenuBtn.onclick = () => {
    toolbar.classList.toggle("show");
  };

  /* ================= AUTH ================= */
  firebase.auth().onAuthStateChanged(user => {
    if (!user) {
      location.href = "login.html";
      return;
    }

    if (user.isAnonymous) {
      currentRole = "guest";
      userInfo.innerText = "👤 Guest";
      disableAllExports();
      addGuestWatermark();
    } else {
      currentRole = "beginner";
      userInfo.innerText = user.displayName || user.email;
      enableBeginnerExports();
    }
  });

  /* ================= MODES ================= */
  beginnerBtn.onclick = () => {
    currentRole = "beginner";
    document.body.className = "beginner";
    enableBeginnerExports();
  };

  proBtn.onclick = () => {
    currentRole = "pro";
    document.body.className = "pro";
    enableProExports();
  };

  /* ================= SELECTION CORE (FIXED) ================= */
  function selectElement(el) {
    if (selectedElement === el) return;
    clearSelection();
    selectedElement = el;
    el.classList.add("selected");
    addHandles(el);
  }

  function clearSelection() {
    if (!selectedElement) return;
    selectedElement.classList.remove("selected");
    selectedElement.querySelectorAll(".handle").forEach(h => h.remove());
    selectedElement = null;
  }


  function clearSelection() {
  if (!selectedElement) return;

  selectedElement.classList.remove("selected");

  // remove handles
  selectedElement.querySelectorAll(".handle").forEach(h => h.remove());

  selectedElement = null;
}

function selectElement(el) {
  if (selectedElement === el) return;

  clearSelection();

  selectedElement = el;
  el.classList.add("selected");

  addHandles(el);
}

  /* ================= DRAG ================= */
  function makeSelectable(el) {
  el.addEventListener("mousedown", e => {
    if (e.target.classList.contains("handle")) return;

    selectElement(el);

    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    isDragging = true;
  });
}


  document.onmousemove = e => {
    if (!isDragging || !selectedElement) return;
    const r = canvas.getBoundingClientRect();
    selectedElement.style.left = e.clientX - r.left - offsetX + "px";
    selectedElement.style.top = e.clientY - r.top - offsetY + "px";
  };

 document.addEventListener("mouseup", () => {
  isDragging = false;
});

  canvas.addEventListener("mousedown", e => {
    if (e.target === canvas) clearSelection();
  });

  /* ================= HANDLES ================= */
  function addHandles(el) {
    ["nw","ne","sw","se"].forEach(pos => {
      const h = document.createElement("div");
      h.className = "handle " + pos;
      el.appendChild(h);
      resizeLogic(el, h, pos);
    });

    const rotate = document.createElement("div");
    rotate.className = "handle rotate";
    el.appendChild(rotate);
    rotateLogic(el, rotate);
  }

  /* ================= RESIZE ================= */
  function resizeLogic(el, handle, pos) {
    handle.onmousedown = e => {
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startW = el.offsetWidth;
      const startH = el.offsetHeight;

      document.onmousemove = ev => {
        if (pos.includes("e")) el.style.width = startW + (ev.clientX - startX) + "px";
        if (pos.includes("s")) el.style.height = startH + (ev.clientY - startY) + "px";
        if (pos.includes("w")) el.style.width = startW - (ev.clientX - startX) + "px";
        if (pos.includes("n")) el.style.height = startH - (ev.clientY - startY) + "px";
      };

      document.onmouseup = () => document.onmousemove = null;
    };
  }

  /* ================= ROTATE ================= */
  function rotateLogic(el, handle) {
    handle.onmousedown = e => {
      e.stopPropagation();

      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      document.onmousemove = ev => {
        const angle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        el.style.transform = `rotate(${angle * 180 / Math.PI}deg)`;
      };

      document.onmouseup = () => document.onmousemove = null;
    };
  }

  /* ================= ADD TEXT ================= */
  addTextBtn.onclick = () => {
    const el = document.createElement("div");
    el.className = "element text";
    el.innerText = "Double click to edit";
    el.style.left = "100px";
    el.style.top = "100px";
    el.style.fontSize = (fontSizeInput.value || 24) + "px";
    el.style.color = fontColorInput.value;
    el.style.fontFamily = fontFamilySelect.value;
    el.ondblclick = () => el.contentEditable = true;
    el.onblur = () => el.contentEditable = false;
    makeSelectable(el);
    canvas.appendChild(el);
  };

  /* ================= ADD IMAGE ================= */
addImageBtn.onclick = () => imageInput.click();

imageInput.onchange = () => {
  const file = imageInput.files[0];
  if (!file) return;

  const img = document.createElement("img");
  img.src = URL.createObjectURL(file);

  img.className = "element image";
  img.style.position = "absolute";        // 🔥 REQUIRED
  img.style.width = "200px";
  img.style.left = "100px";
  img.style.top = "100px";
  img.style.pointerEvents = "auto";        // 🔥 REQUIRED
  img.style.userSelect = "none";           // 🔥 REQUIRED
  img.draggable = false;

  makeSelectable(img);
  canvas.appendChild(img);
};


  /* ================= SHAPES ================= */
  shapeSelect.onchange = () => {
    if (!shapeSelect.value) return;

    const el = document.createElement("div");
    el.className = "element shape " + shapeSelect.value;
    el.style.left = "120px";
    el.style.top = "120px";
    el.style.width = "120px";
    el.style.height = "120px";
    el.style.background = fontColorInput.value || "#3b82f6";

    if (shapeSelect.value === "triangle") {
      el.style.width = "0";
      el.style.height = "0";
      el.style.background = "transparent";
      el.style.borderLeft = "60px solid transparent";
      el.style.borderRight = "60px solid transparent";
      el.style.borderBottom = "120px solid " + (fontColorInput.value || "#3b82f6");
    }

    makeSelectable(el);
    canvas.appendChild(el);
    shapeSelect.value = "";
  };

  /* ================= TEXT STYLES ================= */
  boldBtn.onclick = () => {
    if (!selectedElement) return;
    selectedElement.style.fontWeight =
      selectedElement.style.fontWeight === "bold" ? "normal" : "bold";
  };

  italicBtn.onclick = () => {
    if (!selectedElement) return;
    selectedElement.style.fontStyle =
      selectedElement.style.fontStyle === "italic" ? "normal" : "italic";
  };

  underlineBtn.onclick = () => {
    if (!selectedElement) return;
    selectedElement.style.textDecoration =
      selectedElement.style.textDecoration === "underline" ? "none" : "underline";
  };

  /* ================= DELETE ================= */
  deleteBtn.onclick = () => {
    if (!selectedElement) return;
    selectedElement.remove();
    selectedElement = null;
  };

  /* ================= SAVE / LOAD ================= */
  saveBtn.onclick = () => {
    localStorage.setItem("PIXELFORGE_SAVE", canvas.innerHTML);
    alert("Design saved ✅");
  };

  loadBtn.onclick = () => {
    const data = localStorage.getItem("PIXELFORGE_SAVE");
    if (data) canvas.innerHTML = data;
  };

  /* ================= EXPORT ================= */
  exportPngBtn.onclick = () => {
    if (currentRole === "guest") return;
    html2canvas(canvas).then(c => {
      const a = document.createElement("a");
      a.download = "design.png";
      a.href = c.toDataURL();
      a.click();
    });
  };

  exportPdfBtn.onclick = () => {
    if (currentRole !== "pro") return;
    html2canvas(canvas).then(c => {
      const pdf = new jspdf.jsPDF("landscape", "px", [c.width, c.height]);
      pdf.addImage(c.toDataURL(), "PNG", 0, 0);
      pdf.save("design.pdf");
    });
  };

  function disableAllExports() {
    exportPngBtn.disabled = true;
    exportPdfBtn.disabled = true;
  }

  function enableBeginnerExports() {
    exportPngBtn.disabled = false;
    exportPdfBtn.disabled = true;
  }

  function enableProExports() {
    exportPngBtn.disabled = false;
    exportPdfBtn.disabled = false;
  }

  function addGuestWatermark() {
    const wm = document.createElement("div");
    wm.className = "guest-watermark";
    wm.innerText = "PixelForge • Guest";
    canvas.appendChild(wm);
  }

  /* ================= LOGOUT ================= */
  logoutBtn.onclick = () => {
    firebase.auth().signOut().then(() => location.href = "index.html");
  };

  /* ================= COLOR ================= */
  fontColorInput.addEventListener("input", () => {
    if (!selectedElement) return;

    if (selectedElement.classList.contains("text")) {
      selectedElement.style.color = fontColorInput.value;
    }

    if (selectedElement.classList.contains("shape")) {
      if (selectedElement.classList.contains("triangle")) {
        selectedElement.style.borderBottomColor = fontColorInput.value;
      } else {
        selectedElement.style.backgroundColor = fontColorInput.value;
      }
    }
  });

});



/* ================= LOGOUT ================= */
// function logout() {
//   localStorage.removeItem("loggedIn");
//    window.location.href = "index.html";

// }

