const socket = io();

// ---Elements---
// Elements for message form
const $messageForm = document.querySelector("#message-form");
const $messageFormInput = $messageForm.querySelector("input");
const $messageFormButton = $messageForm.querySelector("button");
// Element for Send Location button
const $sendLocationButton = document.querySelector("#send-location");
//Element for message rendering
const $messages = document.querySelector("#messages");

// ---Templates---
// Message Template
const messageTemplate = document.querySelector("#message-template").innerHTML;
//Location Message Template
const locationMessageTemplate = document.querySelector(
  "#location-message-template"
).innerHTML;
// Sidebar Templates
const sidebarTemplate = document.querySelector("#sidebar-template").innerHTML;

// Options
const { username, room } = Qs.parse(location.search, {
  ignoreQueryPrefix: true
});

// auto scrolling
const autoScroll = () => {
  // New message element
  const $newMessage = $messages.lastElementChild;
  // Height of the new/latest message
  const newMessageStyles = getComputedStyle($newMessage);
  const newMessageMargin = parseInt(newMessageStyles.marginBottom);
  const newMessageHeight = $newMessage.offsetHeight + newMessageMargin;

  // Visible height
  const visibleHeight = $messages.offsetHeight;

  // Height of messages container
  const containerHeight = $messages.scrollHeight;

  // How far have I scrolled
  const scrollOffset = $messages.scrollTop + visibleHeight;

  if (containerHeight - newMessageHeight <= scrollOffset) {
    $messages.scrollTop = $messages.scrollHeight;
  }
};

// Receiving the Welcome message and the chat messages
socket.on("message", message => {
  console.log(message);
  // Rendering the HTML from id="message-template" to id="messages" with the message
  const html = Mustache.render(messageTemplate, {
    username: message.username,
    message: message.text,
    createdAt: moment(message.createdAt).format("LTS")
  });
  $messages.insertAdjacentHTML("beforeend", html);
  //calling the autoScroll function
  autoScroll();
});

// Rendering the client location on console
socket.on("locationMessage", locationMessage => {
  console.log(locationMessage);
  // Rendering the HTML from id="location-message-template" to id="locationMessages" with the message
  const html = Mustache.render(locationMessageTemplate, {
    username: locationMessage.username,
    locationMessageUrl: locationMessage.url,
    createdAt: moment(locationMessage.createdAt).format("LTS")
  });
  $messages.insertAdjacentHTML("beforeend", html);
  //calling the autoScroll function
  autoScroll();
});

// listening to the roomData event when a user joins or leaves
socket.on("roomData", ({ room, users }) => {
  const html = Mustache.render(sidebarTemplate, {
    room,
    users
  });
  document.querySelector("#sidebar").innerHTML = html;
});

// Selecting the form and actioning on send button
$messageForm.addEventListener("submit", e => {
  // Prevent refresh of the page when you submit form
  e.preventDefault();
  // Disabling the send button after the message has been sent
  $messageFormButton.setAttribute("disabled", "disabled");
  // Message variable
  const message = e.target.elements.message.value;
  // Emitting the message to the server
  socket.emit("sendMessage", message, error => {
    // Re-enabling the sent button
    $messageFormButton.removeAttribute("disabled");
    // clear the message box for new message
    $messageFormInput.value = "";
    // Moving the cursor to the message box
    $messageFormInput.focus();
    // Check for error
    if (error) {
      return console.log(error);
    }
    // Ack received by the client
    console.log("The message was delivered!");
  });
});

// Action when the "Send Location" button is clicked
$sendLocationButton.addEventListener("click", () => {
  // To check if geolocation is supported by the browser
  if (!navigator.geolocation) {
    return alert("Geolocation is not supported by your browser.");
  }
  // Disable the Send Location button
  $sendLocationButton.setAttribute("disabled", "disabled");
  // Fetching the client location
  navigator.geolocation.getCurrentPosition(position => {
    // Sending the clint location to server
    socket.emit(
      "sendLocation",
      {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      },
      // Ack by the server
      () => {
        // Enabling the Send Location button
        $sendLocationButton.removeAttribute("disabled");
        console.log("Location shared!");
      }
    );
  });
});

// Emitting the query string location.search
socket.emit("join", { username, room }, error => {
  if (error) {
    alert(error);
    location.href = "/";
  }
});
