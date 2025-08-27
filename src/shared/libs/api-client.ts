import axios from "axios";

function createAxiosInstance() {
  const api = axios.create({
    baseURL: 'http://localhost:8080',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  return api;
}

export const api = createAxiosInstance();