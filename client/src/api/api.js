import axios from "axios";

console.log("Route: ", import.meta.env.SERVER_ROUTE);

const api = axios.create({
  baseURL: import.meta.env.SERVER_ROUTE, // URL base do .env
});

export default api;
