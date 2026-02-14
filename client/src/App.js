import React, { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    const messageListener = (data) => {
      setChat((prev) => [...prev, data]);
    };
  
    socket.on("receive_message", messageListener);
  
    return () => {
      socket.off("receive_message", messageListener);
    };
  }, []);
  

  const joinRoom = () => {
    if (username && room) {
      socket.emit("join_room", room, username);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message !== "") {
      const messageData = {
        room,
        user: username,
        message,
        time: new Date().toLocaleTimeString(),
      };

      socket.emit("send_message", messageData);
      setMessage("");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      {!joined ? (
        <>
          <h2>Join Chat Room</h2>
          <input
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            placeholder="Room ID"
            onChange={(e) => setRoom(e.target.value)}
          />
          <button onClick={joinRoom}>Join</button>
        </>
      ) : (
        <>
          <h2>Room: {room}</h2>

          <div
            style={{
              height: 300,
              border: "1px solid gray",
              overflowY: "scroll",
              marginBottom: 10,
              padding: 10,
            }}
          >
            {chat.map((msg, index) => (
              <div key={index}>
                <strong>{msg.user}</strong>: {msg.message}
                <small> ({msg.time})</small>
              </div>
            ))}
          </div>

          <input
            value={message}
            placeholder="Type message (@ai Hello)"
            onChange={(e) => setMessage(e.target.value)}
          />
          <button onClick={sendMessage}>Send</button>
        </>
      )}
    </div>
  );
}

export default App;
