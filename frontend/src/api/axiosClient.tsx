import axios from 'axios';

// 1. יוצרים מופע (Instance) חדש של אקסיוס עם הגדרות בסיס
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api', // הכתובת של שרת ה-Node.js שלך
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. מיירט בקשות (Request Interceptor) - פועל לפני שהבקשה יוצאת
apiClient.interceptors.request.use(
  (config) => {
    // שולפים את הטוקן
    const token = sessionStorage.getItem('token');
    
    // אם יש טוקן, מדביקים אותו ל-Headers
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. מיירט תשובות (Response Interceptor) - פועל כשהתשובה חוזרת מהשרת
apiClient.interceptors.response.use(
  (response) => {
    // אם הכל עבד כשורה, פשוט תחזיר את התשובה
    return response;
  },
  (error) => {
    // אם השרת החזיר שגיאת 401 (לא מורשה / טוקן לא תקין)
    if (error.response && error.response.status === 401) {
      // מוחקים את הטוקן הפגום
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      // זורקים את המשתמש חזרה להתחברות
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default apiClient;