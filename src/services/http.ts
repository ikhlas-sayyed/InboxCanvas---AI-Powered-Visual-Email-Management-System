import axios from "axios";

const baseURL = process.env.REACT_APP_API_BASE_URL || "http://localhost:4000";

export const http = axios.create({
  baseURL,
  withCredentials: true,
});


