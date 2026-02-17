import { db } from "./firebase.js";
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let currentRoom = null;
let userRole = window.location.pathname.includes("mentor") ? "mentor" : "student";

// ========================
// SUBMIT DOUBT (Student)
// ========================
window.submitDoubt = async function() {
  try {
    const doubtInput = document.getElementById("doubt");
    const nameInput = document.getElementById("studentName");

    const doubtText = doubtInput.value.trim();
    if (!doubtText) {
      alert("Enter a doubt first!");
      return;
    }

    const name = nameInput ? nameInput.value : "Student";

    // Create doubt
    const docRef = await addDoc(collection(db, "doubts"), {
      text: doubtText,
      student: name,
      timestamp: Date.now()
    });

    // Set room ID
    currentRoom = docRef.id;

    // Start listening immediately
    listenForMessages(currentRoom);

    // 🔥 AI RESPONSE
    setTimeout(async () => {
      let aiResponse = "Your doubt has been received.";

      const mathPattern = /^[0-9+\-*/ ().]+$/;

      if (mathPattern.test(doubtText)) {
        try {
          const result = eval(doubtText);
          aiResponse = `The answer is: ${result}`;
        } catch {
          aiResponse = "Invalid math expression.";
        }
      }

      await addDoc(collection(db, "chats", currentRoom, "messages"), {
        text: aiResponse,
        sender: "AI",
        timestamp: Date.now()
      });

      console.log("AI message added");

    }, 1000);

    doubtInput.value = "";

  } catch (error) {
    console.error("Submit error:", error);
  }

  alert("Doubt Submitted!");
};

// ========================
// MENTOR JOIN ROOM
// ========================
window.joinRoom = function(roomId) {
  currentRoom = roomId;
  listenForMessages(roomId);
  alert("Joined Room!");
};

// ========================
// SEND MESSAGE
// ========================
window.sendMessage = async function() {
  if (!currentRoom) {
    alert("Join a room first!");
    return;
  }

  const msg = document.getElementById("message").value;
  if (!msg) return;

  await addDoc(collection(db, "chats", currentRoom, "messages"), {
    text: msg,
    sender: userRole,
    timestamp: Date.now()
  });

  document.getElementById("message").value = "";
};

// ========================
// LISTEN FOR DOUBTS (Mentor)
// ========================
const requestsDiv = document.getElementById("requests");

if (requestsDiv) {
  onSnapshot(collection(db, "doubts"), (snapshot) => {
    requestsDiv.innerHTML = "";
    snapshot.forEach((docSnap) => {
  const data = docSnap.data();
  const id = docSnap.id;

  const doubtDiv = document.createElement("div");
  doubtDiv.innerHTML = `
    <p><b>${data.student || "Student"}</b>: ${data.text}</p>
    <button class="joinBtn">Join</button>
    <button class="deleteBtn">Mark Completed</button>
    <hr>
  `;

  doubtDiv.querySelector(".joinBtn").addEventListener("click", () => {
    joinRoom(id);
  });

  doubtDiv.querySelector(".deleteBtn").addEventListener("click", () => {
    deleteDoubt(id);
  });

  requestsDiv.appendChild(doubtDiv);
  
window.deleteDoubt = async function(doubtId) {
  try {
    const doubtRef = doc(db, "doubts", doubtId);  // ✅ using doc()

    await deleteDoc(doubtRef);  // ✅ deleting properly

    alert("Doubt marked as completed!");
  } catch (error) {
    console.error("Full delete error:", error);
    alert("Error deleting doubt.");
  }
};
    });
  });
}

// ========================
// LISTEN FOR MESSAGES
// ========================
function listenForMessages(roomId) {
  const chatBox = document.getElementById("chat");
  if (!chatBox) return;

  const q = query(
    collection(db, "chats", roomId, "messages"),
    orderBy("timestamp")
  );

  onSnapshot(q, (snapshot) => {
    chatBox.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();

      chatBox.innerHTML += `
  <div class="message ${data.sender.toLowerCase()}">
    <b>${data.sender}:</b> ${data.text}
  </div>
`;
    });
  });
}