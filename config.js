const API_URL = "https://ai-backend.onrender.coনm";
body{
  font-family:sans-serif;
  background:#1e293b;
  color:white;
  margin:0;
  padding:0;
}
#container{
  max-width:800px;
  margin:20px auto;
  padding:20px;
  background:#0f172a;
  border-radius:10px;
}
input,button{
  padding:10px;
  margin:5px 0;
  border-radius:5px;
  border:none;
  font-size:16px;
}
button{
  cursor:pointer;
  background:#2563eb;
  color:white;
}
#chatBox{
  margin-top:20px;
  min-height:300px;
  border:1px solid #2563eb;
  padding:10px;
  border-radius:10px;
  overflow-y:auto;
}
.msg{
  margin:5px 0;
  padding:8px;
  border-radius:8px;
}
.user{background:#2563eb;text-align:right;}
.ai{background:#1f2937;text-align:left;}
img, video{
  margin-top:10px;
  border-radius:8px;
    }
<!DOCTYPE html>
<html>
<head>
  <title>AI Ultimate SaaS</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
<div id="container">
  <h2>AI Ultimate SaaS</h2>

  <!-- Auth -->
  <input id="email" placeholder="Email"><br>
  <input id="password" placeholder="Password" type="password"><br>
  <button onclick="register()">Register</button>
  <button onclick="login()">Login</button>
  <button onclick="updateAccount()">Update Account</button>
  <button onclick="logout()">Logout</button>
  <hr>

  <!-- Chat / Media -->
  <input id="input" placeholder="Type your message"><br>
  <button onclick="sendChat()">Chat</button>
  <button onclick="generateImage()">Generate Image</button>
  <button onclick="generateVideo()">Generate Video</button>
  <button onclick="voiceInput()">🎤 Voice</button>
  <button onclick="stripeCheckout()">Upgrade Plan</button>

  <div id="chatBox"></div>
</div>

<script src="config.js"></script>
<script src="app.js"></script>
</body>
</html>
let token = localStorage.getItem("token");

function addMessage(text,type){
  const chatBox = document.getElementById("chatBox");
  const div = document.createElement("div");
  div.className = "msg " + type;
  div.innerText = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

/* ===== AUTH ===== */
async function register(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  await fetch(API_URL+"/register",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({email,password})
  });
  alert("Registered!");
}

async function login(){
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const res = await fetch(API_URL+"/login",{method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({email,password})
  });
  const data = await res.json();
  token = data.token;
  localStorage.setItem("token",token);
  alert("Logged in!");
}

async function updateAccount(){
  const newPassword = prompt("New Password (optional)");
  await fetch(API_URL+"/update-account",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":token},
    body:JSON.stringify({newPassword})
  });
  alert("Account updated!");
}

function logout(){
  localStorage.removeItem("token");
  token=null;
  alert("Logged out!");
}

/* ===== CHAT ===== */
async function sendChat(){
  const input = document.getElementById("input").value;
  addMessage(input,"user");
  const res = await fetch(API_URL+"/chat",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":token},
    body:JSON.stringify({message:input})
  });
  const data = await res.json();
  addMessage(data.choices[0].message.content,"ai");
}

/* ===== IMAGE ===== */
async function generateImage(){
  const prompt = document.getElementById("input").value;
  const res = await fetch(API_URL+"/image",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":token},
    body:JSON.stringify({prompt})
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const img = document.createElement("img");
  img.src=url; img.width=300;
  document.getElementById("chatBox").appendChild(img);
}

/* ===== VIDEO ===== */
async function generateVideo(){
  const prompt = document.getElementById("input").value;
  const res = await fetch(API_URL+"/video",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":token},
    body:JSON.stringify({prompt})
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const video = document.createElement("video");
  video.src=url; video.controls=true; video.width=300;
  document.getElementById("chatBox").appendChild(video);
}

/* ===== VOICE ===== */
function voiceInput(){
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.onresult = e => {
    document.getElementById("input").value = e.results[0][0].transcript;
  };
  recognition.start();
}

/* ===== STRIPE ===== */
async function stripeCheckout(){
  const res = await fetch(API_URL+"/create-checkout-session",{method:"POST",
    headers:{"Content-Type":"application/json","Authorization":token}
  });
  const data = await res.json();
  window.location.href = data.url;
}
