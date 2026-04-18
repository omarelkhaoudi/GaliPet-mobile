// API Service for connecting to the backend
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

// Get token from storage (implement based on your auth storage solution)
async function getToken(): Promise<string | null> {
  // Import your token storage solution
  // Example: return await AsyncStorage.getItem('token');
  return null;
}

// Generic fetch with auth
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Auth APIs
export const authAPI = {
  register: (userData: { email: string; password: string; fullName: string; role?: string; phone?: string }) =>
    fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  login: (credentials: { email: string; password: string }) =>
    fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  getMe: () => fetchWithAuth('/auth/me'),
};

// User APIs
export const userAPI = {
  getProfile: () => fetchWithAuth('/users/profile'),
  
  updateProfile: (updates: { fullName?: string; phone?: string; avatar?: string; address?: string }) =>
    fetchWithAuth('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  changePassword: (passwords: { currentPassword: string; newPassword: string }) =>
    fetchWithAuth('/users/password', {
      method: 'PUT',
      body: JSON.stringify(passwords),
    }),

  deleteAccount: () =>
    fetchWithAuth('/users/account', {
      method: 'DELETE',
    }),
};

// Pet APIs
export const petAPI = {
  getPets: () => fetchWithAuth('/pets'),
  
  getPet: (id: string) => fetchWithAuth(`/pets/${id}`),
  
  createPet: (petData: {
    name: string;
    type: string;
    breed?: string;
    age?: number;
    weight?: number;
    gender?: 'male' | 'female';
    color?: string;
    allergies?: string;
    medicalNotes?: string;
  }) =>
    fetchWithAuth('/pets', {
      method: 'POST',
      body: JSON.stringify(petData),
    }),

  updatePet: (id: string, updates: any) =>
    fetchWithAuth(`/pets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  deletePet: (id: string) =>
    fetchWithAuth(`/pets/${id}`, {
      method: 'DELETE',
    }),

  addVaccination: (petId: string, vacData: { name: string; date: string; nextDue?: string; veterinarian?: string; notes?: string }) =>
    fetchWithAuth(`/pets/${petId}/vaccinations`, {
      method: 'POST',
      body: JSON.stringify(vacData),
    }),
};

// Professional APIs
export const professionalAPI = {
  getProfessionals: (filters?: { specialty?: string; lat?: number; lng?: number; radius?: number; available?: boolean }) => {
    const params = new URLSearchParams();
    if (filters?.specialty) params.append('specialty', filters.specialty);
    if (filters?.lat) params.append('lat', filters.lat.toString());
    if (filters?.lng) params.append('lng', filters.lng.toString());
    if (filters?.radius) params.append('radius', filters.radius.toString());
    if (filters?.available) params.append('available', 'true');
    
    return fetchWithAuth(`/professionals?${params.toString()}`);
  },

  getProfessional: (id: string) => fetchWithAuth(`/professionals/${id}`),

  createProfile: (profile: { specialty: string; bio?: string; experience?: number; location?: string; latitude?: number; longitude?: number; availabilityHours?: string }) =>
    fetchWithAuth('/professionals', {
      method: 'POST',
      body: JSON.stringify(profile),
    }),

  updateAvailability: (id: string, isAvailable: boolean) =>
    fetchWithAuth(`/professionals/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable }),
    }),
};

// Booking APIs
export const bookingAPI = {
  getBookings: (filters?: { status?: string; upcoming?: boolean }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.upcoming !== undefined) params.append('upcoming', filters.upcoming.toString());
    
    return fetchWithAuth(`/bookings?${params.toString()}`);
  },

  getBooking: (id: string) => fetchWithAuth(`/bookings/${id}`),

  createBooking: (bookingData: {
    professionalId: number;
    petId?: number;
    serviceId?: number;
    serviceName: string;
    price: number;
    duration?: string;
    date: string;
    time: string;
    location?: string;
    notes?: string;
  }) =>
    fetchWithAuth('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    }),

  updateStatus: (id: string, status: 'pending' | 'confirmed' | 'completed' | 'cancelled') =>
    fetchWithAuth(`/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  getSchedule: (date?: string) => {
    const params = date ? `?date=${date}` : '';
    return fetchWithAuth(`/bookings/professional/schedule${params}`);
  },
};

// Review APIs
export const reviewAPI = {
  getMyReviews: () => fetchWithAuth('/reviews/my-reviews'),

  getPendingReviews: () => fetchWithAuth('/reviews/pending'),

  createReview: (reviewData: {
    professionalId: number;
    bookingId?: number;
    rating: number;
    comment?: string;
  }) =>
    fetchWithAuth('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    }),

  markHelpful: (id: string) =>
    fetchWithAuth(`/reviews/${id}/helpful`, {
      method: 'POST',
    }),

  getProfessionalReviews: (professionalId: string) =>
    fetchWithAuth(`/reviews/professional/${professionalId}`),
};

// Favorite APIs
export const favoriteAPI = {
  getFavorites: () => fetchWithAuth('/favorites'),

  addFavorite: (professionalId: number) =>
    fetchWithAuth('/favorites', {
      method: 'POST',
      body: JSON.stringify({ professionalId }),
    }),

  removeFavorite: (professionalId: string) =>
    fetchWithAuth(`/favorites/${professionalId}`, {
      method: 'DELETE',
    }),

  checkFavorite: (professionalId: string) =>
    fetchWithAuth(`/favorites/check/${professionalId}`),
};

export default {
  auth: authAPI,
  user: userAPI,
  pet: petAPI,
  professional: professionalAPI,
  booking: bookingAPI,
  review: reviewAPI,
  favorite: favoriteAPI,
};
