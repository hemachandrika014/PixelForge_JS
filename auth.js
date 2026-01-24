// function signup() {
//   let name = document.getElementById("name").value;
//   let email = document.getElementById("signupEmail").value;
//   let password = document.getElementById("signupPassword").value;

//   if (!name || !email || !password) {
//     alert("Please fill all fields");
//     return;
//   }

//   localStorage.setItem("userName", name);
//   localStorage.setItem("userEmail", email);
//   localStorage.setItem("userPassword", password);

//   alert("Account created successfully!");
//   window.location.href = "login.html";
// }


// function login() {
//   let email = document.getElementById("email").value;
//   let password = document.getElementById("password").value;

//   let savedEmail = localStorage.getItem("userEmail");
//   let savedPassword = localStorage.getItem("userPassword");

//   if (email === savedEmail && password === savedPassword) {
//     localStorage.setItem("loggedIn", "true");
//     window.location.href = "editor.html";
//   } else {
//     alert("Invalid credentials");
//   }
// }

 //================= SIGN UP =================
function signup() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;

  if (!name || !email || !password) {
    alert("Please fill all fields");
    return;
  }

  auth.createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      return userCredential.user.updateProfile({
        displayName: name
      });
    })
    .then(() => {
      alert("Account created successfully 🎉");
      window.location.href = "login.html";
    })
    .catch(error => alert(error.message));
}

// ================= LOGIN =================
function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      const redirect = localStorage.getItem("redirectAfterLogin");
      if (redirect) {
        localStorage.removeItem("redirectAfterLogin");
        window.location.href = redirect;
      } else {
        window.location.href = "editor.html";
      }
    })
    .catch(error => alert(error.message));
}

//================= GOOGLE LOGIN =================
function googleLogin() {
  // 1️⃣ Force logout first (kills previous session)
  firebase.auth().signOut().finally(() => {

    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: "select_account"
    });
  // 2️⃣ Start fresh Google login
  firebase.auth().signInWithPopup(provider)
      .then(() => {
      window.location.href = "editor.html";
      })
       .catch(error => alert(error.message));
   });
  }

// // ================= GOOGLE LOGIN (FIXED) =================
// function googleLogin() {
//   const provider = new firebase.auth.GoogleAuthProvider();

//   provider.setCustomParameters({
//     prompt: "select_account"
//   });

//   // ✅ REDIRECT instead of POPUP
//   firebase.auth().signInWithRedirect(provider);
// }

// // ================= HANDLE REDIRECT RESULT =================
// firebase.auth().getRedirectResult()
//   .then((result) => {
//     if (result.user) {
//       window.location.href = "editor.html";
//     }
//   })
//   .catch(error => {
//     console.error(error);
//     alert(error.message);
//   });

function logout() {
  firebase.auth().signOut()
    .then(() => {
      window.location.href = "login.html";
    })
    .catch(error => alert(error.message));
}


function guestLogin() {
  firebase.auth().signInAnonymously()
    .then(() => {
      localStorage.setItem("isGuest", "true");

      const redirect = localStorage.getItem("redirectAfterLogin") || "editor.html";
      window.location.href = redirect;
    })
    .catch(error => {
      alert(error.message);
    });
}
