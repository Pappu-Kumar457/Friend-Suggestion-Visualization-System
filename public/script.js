// Toggle between login and signup forms
function toggleForm() {
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");

  if (loginForm.style.display === "none") {
    loginForm.style.display = "block";
    signupForm.style.display = "none";
  } else {
    loginForm.style.display = "none";
    signupForm.style.display = "block";
  }

  document.getElementById("message").textContent = "";
}

// Signup function
async function signup() {
  const firstName = document.getElementById("firstName").value;
  const lastName = document.getElementById("lastName").value;
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  const profilePicFile = document.getElementById("profilePicFile").files[0];
  const messageEl = document.getElementById("message");

  messageEl.textContent = "";
  messageEl.className = "text-center mt-2";

  if (!firstName || !lastName || !email || !password) {
    messageEl.textContent = "Please fill all fields";
    messageEl.classList.add("text-danger");
    return;
  }

  if (password.length < 8) {
    messageEl.textContent = "Password must be at least 8 characters";
    messageEl.classList.add("text-danger");
    return;
  }

  const formData = new FormData();
  formData.append("firstName", firstName);
  formData.append("lastName", lastName);
  formData.append("email", email);
  formData.append("password", password);
  if (profilePicFile) formData.append("profilePic", profilePicFile);

  try {
    const response = await fetch("/api/signup", {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    const data = await response.json();

    if (response.ok) {
      messageEl.textContent = "Signup successful! Redirecting...";
      messageEl.classList.add("text-success");
      setTimeout(() => {
        window.location.href = data.redirect || "/home";
      }, 1500);
    } else {
      messageEl.textContent = data.message || "Signup failed";
      messageEl.classList.add("text-danger");
    }
  } catch (err) {
    console.error("Signup error:", err);
    messageEl.textContent = "Failed to connect to server";
    messageEl.classList.add("text-danger");
  }
}

// Login function with enhanced error handling
async function login() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  const messageEl = document.getElementById("message");
  const loginBtn = document.querySelector("#login-form button");

  // Clear previous messages
  messageEl.textContent = "";
  messageEl.className = "text-center mt-2";

  try {
    // Show loading state
    loginBtn.disabled = true;
    loginBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm"></span> Logging in...';

    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      credentials: "include", // Important for cookies
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    // Successful login - redirect to home
    window.location.href = "/home"; // Force redirect regardless of response
  } catch (err) {
    messageEl.textContent = err.message || "Login failed. Please try again.";
    messageEl.classList.add("text-danger");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Login";
  }
}

// Helper functions
function showError(message) {
  const messageEl = document.getElementById("message");
  messageEl.textContent = message;
  messageEl.className = "text-center mt-2 text-danger";
}

function showSuccess(message) {
  const messageEl = document.getElementById("message");
  messageEl.textContent = message;
  messageEl.className = "text-center mt-2 text-success";
}

// Logout function
// In script.js
async function logout() {
  try {
    const response = await fetch("/api/logout", {
      method: "GET",
      credentials: "include",
    });
    if (response.ok) {
      window.location.href = "/";
    } else {
      console.error("Logout failed");
    }
  } catch (error) {
    console.error("Logout error:", error);
  }
}

// Make it available globally
window.logout = logout;

// Friend request functions
// async function sendFriendRequest(userId) {
//   try {
//     const response = await fetch(`/api/send-friend-request/${userId}`, {
//       method: "POST",
//       credentials: "include",
//     });

//     const data = await response.json();

//     if (response.ok) {
//       alert("Friend request sent!");
//       window.location.reload();
//     } else {
//       alert(data.message);
//     }
//   } catch (err) {
//     console.error("Error sending friend request:", err);
//     alert("An error occurred");
//   }
// }

// // Update the respondToRequest function in script.js
// async function respondToRequest(userId, action) {
//   try {
//     const endpoint = `/api/friends/respond/${userId}/${action}`;
//     const response = await fetch(endpoint, {
//       method: "POST",
//       credentials: "include",
//     });

//     const data = await response.json();
//     if (response.ok) {
//       // Update friend list without reload
//       await updateFriendList();

//       // Remove from requests list
//       const requestElement = document.querySelector(
//         `#friendRequestsList div button[onclick*="${userId}"]`
//       );
//       if (requestElement) {
//         requestElement.closest("div").remove();
//       }

//       // Update friend count
//       const friendCount = document.getElementById("friendCount");
//       friendCount.textContent =
//         parseInt(friendCount.textContent) + (action === "accept" ? 1 : 0);

//       alert(`Request ${action}ed successfully`);
//     } else {
//       alert(data.message || `Failed to ${action} request`);
//     }
//   } catch (err) {
//     console.error(`Error ${action}ing friend request:`, err);
//     alert(`Failed to ${action} friend request`);
//   }
// }
