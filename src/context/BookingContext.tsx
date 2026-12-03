import React, { createContext, useContext, useState } from 'react';

export interface BookingConfirmationReceipt {
  publicReference: string;
  status: 'pending';
  startsAt: string;
  endsAt: string;
  treatmentTitle: string;
  staffName: string;
  phoneMasked: string;
}

interface BookingState {
  treatmentId: string | null;
  staffMemberId: string | null;
  selectedDate: string | null; // YYYY-MM-DD
  selectedSlot: { startsAt: string; endsAt: string; label: string } | null;
  receipt: BookingConfirmationReceipt | null;
}

interface BookingContextValue extends BookingState {
  setTreatmentId: (id: string | null) => void;
  setStaffMemberId: (id: string | null) => void;
  setSchedule: (date: string | null, slot: BookingState['selectedSlot']) => void;
  setReceipt: (receipt: BookingConfirmationReceipt | null) => void;
  resetBooking: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BookingState>({
    treatmentId: null,
    staffMemberId: null,
    selectedDate: null,
    selectedSlot: null,
    receipt: null,
  });

  return (
    <BookingContext.Provider
      value={{
        ...state,
        setTreatmentId: (treatmentId) =>
          setState((prev) => ({
            ...prev,
            treatmentId,
            selectedSlot: null,
          })),
        setStaffMemberId: (staffMemberId) =>
          setState((prev) => ({
            ...prev,
            staffMemberId,
            selectedSlot: null,
          })),
        setSchedule: (selectedDate, selectedSlot) =>
          setState((prev) => ({ ...prev, selectedDate, selectedSlot })),
        setReceipt: (receipt) => setState((prev) => ({ ...prev, receipt })),
        resetBooking: () =>
          setState({
            treatmentId: null,
            staffMemberId: null,
            selectedDate: null,
            selectedSlot: null,
            receipt: null,
          }),
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
