import type {
  BookingSettings,
  ClinicSettings,
  ContentSection,
  EducationProduct,
  GalleryCase,
  JournalArticle,
  MediaAsset,
  PackageItem,
  ServiceCategory,
  StaffMember,
  Testimonial,
  ThemeSettings,
  TimeSlotOption,
  Treatment,
  UserProfile,
} from '../types/clinic';

export interface PublicBootstrapResponse {
  clinicSettings: ClinicSettings;
  themeSettings: ThemeSettings | null;
  serviceCategories: ServiceCategory[];
  treatments: Treatment[];
  packages: PackageItem[];
  staffMembers: StaffMember[];
  testimonials: Testimonial[];
  galleryCases: GalleryCase[];
  journalArticles: JournalArticle[];
  educationProducts: EducationProduct[];
  contentSections: ContentSection[];
  publicMedia: MediaAsset[];
  bookingEnabled: boolean;
  scheduleConfigured: boolean;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export const publicApi = {
  getBootstrap: () => requestJson<PublicBootstrapResponse>('/api/public/bootstrap'),
  getAvailability: (treatmentId: string, staffMemberId: string, date: string) =>
    requestJson<{
      date: string;
      timezone: string;
      configured: boolean;
      slots: TimeSlotOption[];
    }>(
      `/api/availability?treatmentId=${encodeURIComponent(treatmentId)}&staffMemberId=${encodeURIComponent(staffMemberId)}&date=${encodeURIComponent(date)}`,
    ),
  submitBooking: (payload: {
    treatmentId: string;
    staffMemberId: string;
    startsAt: string;
    endsAt: string;
    fullName: string;
    phone: string;
    email?: string;
    message?: string;
    preferredContact: 'whatsapp' | 'phone' | 'email';
    preferredLocale: 'en' | 'ur';
    consentAccepted: boolean;
    idempotencyKey: string;
  }) =>
    requestJson<{
      publicReference: string;
      status: 'pending';
      startsAt: string;
      endsAt: string;
      treatmentTitle: string;
      staffName: string;
    }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitContact: (payload: {
    fullName: string;
    phone: string;
    email?: string;
    subject?: string;
    message: string;
    preferredContact: 'whatsapp' | 'phone' | 'email';
    consentAccepted: boolean;
  }) =>
    requestJson<{ ok: boolean; id: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  getAuthStatus: () =>
    requestJson<{ setupRequired: boolean; defaultAdminEmail: string }>('/api/admin/auth/status'),
  setupOwner: (email: string, password: string) =>
    requestJson<{ token: string; user: UserProfile }>('/api/admin/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    requestJson<{ token: string; user: UserProfile }>('/api/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  getMe: (token: string) => requestJson<{ user: UserProfile }>('/api/admin/auth/me', {}, token),

  getOverview: (token: string) => requestJson<any>('/api/admin/overview', {}, token),
  getAppointments: (token: string) => requestJson<any>('/api/admin/appointments', {}, token),
  createAppointment: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/appointments', { method: 'POST', body: JSON.stringify(payload) }, token),
  getAppointmentDetail: (token: string, id: string) =>
    requestJson<any>(`/api/admin/appointments/${id}`, {}, token),
  updateAppointmentStatus: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/appointments/${id}/status`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),

  getTreatments: (token: string) => requestJson<any>('/api/admin/treatments', {}, token),
  createTreatment: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/treatments', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateTreatment: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/treatments/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),
  deleteTreatment: (token: string, id: string) =>
    requestJson<any>(`/api/admin/treatments/${id}`, { method: 'DELETE' }, token),

  getPackages: (token: string) => requestJson<any>('/api/admin/packages', {}, token),
  createPackage: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/packages', { method: 'POST', body: JSON.stringify(payload) }, token),
  updatePackage: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/packages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  deletePackage: (token: string, id: string) =>
    requestJson<any>(`/api/admin/packages/${id}`, { method: 'DELETE' }, token),

  getPages: (token: string) => requestJson<any>('/api/admin/pages', {}, token),
  savePages: (token: string, sections: ContentSection[]) =>
    requestJson<any>('/api/admin/pages', { method: 'PUT', body: JSON.stringify({ sections }) }, token),

  getTheme: (token: string) => requestJson<any>('/api/admin/theme', {}, token),
  saveTheme: (token: string, theme: ThemeSettings) =>
    requestJson<any>('/api/admin/theme', { method: 'PUT', body: JSON.stringify(theme) }, token),

  getStaff: (token: string) => requestJson<any>('/api/admin/staff', {}, token),
  createStaff: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/staff', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateStaff: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/staff/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),

  getPatients: (token: string) => requestJson<any>('/api/admin/patients', {}, token),
  createPatient: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/patients', { method: 'POST', body: JSON.stringify(payload) }, token),
  getPatientDetail: (token: string, id: string) =>
    requestJson<any>(`/api/admin/patients/${id}`, {}, token),
  addPatientNote: (token: string, patientId: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/patients/${patientId}/notes`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),
  addPatientAttachment: (token: string, patientId: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/patients/${patientId}/attachments`,
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    ),

  getReviews: (token: string) => requestJson<any>('/api/admin/reviews', {}, token),
  createReview: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/reviews', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateReview: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/reviews/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    ),
  deleteReview: (token: string, id: string) =>
    requestJson<any>(`/api/admin/reviews/${id}`, { method: 'DELETE' }, token),

  getMedia: (token: string) => requestJson<any>('/api/admin/media', {}, token),
  createMedia: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/media', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateMedia: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/media/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  deleteMedia: (token: string, id: string) =>
    requestJson<any>(`/api/admin/media/${id}`, { method: 'DELETE' }, token),

  getGalleryCases: (token: string) => requestJson<any>('/api/admin/gallery', {}, token),
  createGalleryCase: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/gallery', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateGalleryCase: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/gallery/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  deleteGalleryCase: (token: string, id: string) =>
    requestJson<any>(`/api/admin/gallery/${id}`, { method: 'DELETE' }, token),

  getInquiries: (token: string) => requestJson<any>('/api/admin/inquiries', {}, token),
  updateInquiryStatus: (token: string, id: string, status: string) =>
    requestJson<any>(
      `/api/admin/inquiries/${id}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token,
    ),

  getJournal: (token: string) => requestJson<any>('/api/admin/journal', {}, token),
  createJournalArticle: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/journal', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateJournalArticle: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/journal/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteJournalArticle: (token: string, id: string) =>
    requestJson<any>(`/api/admin/journal/${id}`, { method: 'DELETE' }, token),

  createEducationProduct: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/education-products', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateEducationProduct: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(
      `/api/admin/education-products/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token,
    ),
  deleteEducationProduct: (token: string, id: string) =>
    requestJson<any>(`/api/admin/education-products/${id}`, { method: 'DELETE' }, token),

  getAnalytics: (token: string) => requestJson<any>('/api/admin/analytics', {}, token),
  addRevenueEntry: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/revenue', { method: 'POST', body: JSON.stringify(payload) }, token),
  deleteRevenueEntry: (token: string, id: string) =>
    requestJson<any>(`/api/admin/revenue/${id}`, { method: 'DELETE' }, token),

  getSettings: (token: string) => requestJson<any>('/api/admin/settings', {}, token),
  saveSettings: (
    token: string,
    payload: { clinicSettings?: Partial<ClinicSettings>; bookingSettings?: Partial<BookingSettings> },
  ) =>
    requestJson<any>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, token),
  createAdminUser: (token: string, payload: Record<string, unknown>) =>
    requestJson<any>('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateAdminUser: (token: string, id: string, payload: Record<string, unknown>) =>
    requestJson<any>(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }, token),
  getAuditLogs: (token: string) => requestJson<any>('/api/admin/audit-logs', {}, token),
};
