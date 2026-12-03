import axios from "axios";

export const LOCAL_API_URL = "http://localhost:5000";
export const LIVE_API_URL = "https://mbbs-backend-4niv.onrender.com";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined"
    ? isLocalhost
      ? LOCAL_API_URL
      : LIVE_API_URL
    : process.env.NODE_ENV === "production"
      ? LIVE_API_URL
      : LOCAL_API_URL);

// Axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token") || localStorage.getItem("student_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors gracefully
const handle401Response = (error) => {
  if (typeof window !== "undefined" && error.response && error.response.status === 401) {
    // Clear token if unauthorized, except on login/register endpoints
    const url = error.config?.url || "";
    if (!url.includes("/login") && !url.includes("/register") && !url.includes("/auth")) {
      localStorage.removeItem("token");
      localStorage.removeItem("student_token");
      localStorage.removeItem("student_user");
      localStorage.removeItem("user");
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.location.replace("/login?session=expired");
      }
    }
  }
  return Promise.reject(error);
};

api.interceptors.response.use((res) => res, handle401Response);
if (typeof window !== "undefined") {
  axios.interceptors.response.use((res) => res, handle401Response);
}

// University API Endpoints
export const getUniversities = (params) => api.get("/api/universities", { params });
export const getUniversityById = (id) => api.get(`/api/universities/${id}`);
export const getUniversityColleges = (id) => api.get(`/api/universities/${id}/colleges`);

// College API Endpoints
export const getColleges = (params) => api.get("/api/colleges", { params });
export const getCollegeById = (id) => api.get(`/api/colleges/${id}`);
export const getCollegeCourses = (id) => api.get(`/api/colleges/${id}/courses`);
export const getCourseById = (id) => api.get(`/api/courses/${id}`);

// Appointment API Endpoints
export const getEligibleAppointmentRequests = () => api.get("/api/appointments/eligible-requests");
export const getMyAppointments = (params) => api.get("/api/appointments/my-appointments", { params });
export const getAppointmentById = (id) => api.get(`/api/appointments/${id}`);
export const bookAppointment = (data) => api.post("/api/appointments", data);
export const cancelAppointment = (id, data) => api.patch(`/api/appointments/${id}/cancel`, data);
export const rescheduleAppointment = (id, data) => api.patch(`/api/appointments/${id}/reschedule`, data);

export default api;

