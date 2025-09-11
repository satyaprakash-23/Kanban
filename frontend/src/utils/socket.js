import { io } from "socket.io-client";
import { BASE_URL } from "./constants";

// Create socket instance
const socket = io(BASE_URL, {
  withCredentials: true, // allows cookies/session
});

export default socket;
