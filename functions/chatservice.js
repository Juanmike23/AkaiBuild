// // chatService.js
// import axios from "axios";

// const BASE_URL = "/.netlify/functions"; // matches Netlify Dev

// export async function sendMessageToAI(message, messagesHistory) {
//   const res = await axios.post(`${BASE_URL}/chat`, { message, messagesHistory });
//   return res.data.reply;
// }