import { useState, useEffect } from 'react';
import { 
  getUser, updateUser, createUser as createFirebaseUser,
  getAllEmployees, updateEmployee, createEmployee, deleteEmployee, getEmployeeByCodeword,
  getAllBookings, createBooking, updateBooking, deleteBooking,
  getAllEvents, createEvent, updateEvent, deleteEvent,
  getSettings, updateSettings,
  getLeaderboard, addLeaderboardEntry,
  createWaiver as createFirebaseWaiver
} from '../services/database';

/**
 * Custom hook that provides Firebase data with a MOCK_DB-like interface
 * This allows gradual migration from MOCK_DB to Firebase
 */
export function useFirebaseData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    users: [],
    employees: [],
    bookings: [],
    events: [],
    leaderboard: [],
    settings: { adminCodename: 'Snowfun21!' }
  });

  // Load all data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        employeesResult,
        bookingsResult,
        eventsResult,
        leaderboardResult,
        settingsResult
      ] = await Promise.all([
        getAllEmployees(),
        getAllBookings(),
        getAllEvents(),
        getLeaderboard(),
        getSettings()
      ]);

      setData({
        users: [], // Users loaded individually on demand
        employees: employeesResult.success ? employeesResult.employees : [],
        bookings: bookingsResult.success ? bookingsResult.bookings : [],
        events: eventsResult.success ? eventsResult.events : [],
        leaderboard: leaderboardResult.success ? leaderboardResult.leaderboard : [],
        settings: settingsResult.success ? settingsResult.settings : { adminCodename: 'Snowfun21!' }
      });

      setLoading(false);
    } catch (err) {
      console.error('Error loading Firebase data:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  // USERS
  const getUserData = async (userId) => {
    const result = await getUser(userId);
    if (result.success) {
      // Update local cache
      setData(prev => {
        const existingUserIndex = prev.users.findIndex(u => u.id === userId);
        if (existingUserIndex >= 0) {
          const newUsers = [...prev.users];
          newUsers[existingUserIndex] = result.user;
          return { ...prev, users: newUsers };
        } else {
          return { ...prev, users: [...prev.users, result.user] };
        }
      });
      return result.user;
    }
    return null;
  };

  const updateUserData = async (userId, updates) => {
    const result = await updateUser(userId, updates);
    if (result.success) {
      await getUserData(userId); // Refresh cache
    }
    return result;
  };

  const createUserData = async (userId, userData) => {
    const result = await createFirebaseUser(userId, userData);
    if (result.success) {
      await getUserData(userId); // Add to cache
    }
    return result;
  };

  // EMPLOYEES
  const refreshEmployees = async () => {
    const result = await getAllEmployees();
    if (result.success) {
      setData(prev => ({ ...prev, employees: result.employees }));
    }
    return result;
  };

  const updateEmployeeData = async (employeeId, updates) => {
    const result = await updateEmployee(employeeId, updates);
    if (result.success) {
      await refreshEmployees();
    }
    return result;
  };

  const createEmployeeData = async (employeeData) => {
    const result = await createEmployee(employeeData);
    if (result.success) {
      await refreshEmployees();
    }
    return result;
  };

  const deleteEmployeeData = async (employeeId) => {
    const result = await deleteEmployee(employeeId);
    if (result.success) {
      await refreshEmployees();
    }
    return result;
  };

  const getEmployeeByCode = async (codeword) => {
    return await getEmployeeByCodeword(codeword);
  };

  // BOOKINGS
  const refreshBookings = async () => {
    const result = await getAllBookings();
    if (result.success) {
      setData(prev => ({ ...prev, bookings: result.bookings }));
    }
    return result;
  };

  const createBookingData = async (bookingData) => {
    const result = await createBooking(bookingData);
    if (result.success) {
      await refreshBookings();
    }
    return result;
  };

  const updateBookingData = async (bookingId, updates) => {
    const result = await updateBooking(bookingId, updates);
    if (result.success) {
      await refreshBookings();
    }
    return result;
  };

  const deleteBookingData = async (bookingId) => {
    const result = await deleteBooking(bookingId);
    if (result.success) {
      await refreshBookings();
    }
    return result;
  };

  // EVENTS
  const refreshEvents = async () => {
    const result = await getAllEvents();
    if (result.success) {
      setData(prev => ({ ...prev, events: result.events }));
    }
    return result;
  };

  const createEventData = async (eventData) => {
    const result = await createEvent(eventData);
    if (result.success) {
      await refreshEvents();
    }
    return result;
  };

  const updateEventData = async (eventId, updates) => {
    const result = await updateEvent(eventId, updates);
    if (result.success) {
      await refreshEvents();
    }
    return result;
  };

  const deleteEventData = async (eventId) => {
    const result = await deleteEvent(eventId);
    if (result.success) {
      await refreshEvents();
    }
    return result;
  };

  // SETTINGS
  const updateSettingsData = async (updates) => {
    const result = await updateSettings(updates);
    if (result.success) {
      const settingsResult = await getSettings();
      if (settingsResult.success) {
        setData(prev => ({ ...prev, settings: settingsResult.settings }));
      }
    }
    return result;
  };

  // LEADERBOARD
  const refreshLeaderboard = async () => {
    const result = await getLeaderboard();
    if (result.success) {
      setData(prev => ({ ...prev, leaderboard: result.leaderboard }));
    }
    return result;
  };

  const addLeaderboardData = async (entry) => {
    const result = await addLeaderboardEntry(entry);
    if (result.success) {
      await refreshLeaderboard();
    }
    return result;
  };

  // WAIVERS
  const createWaiverData = async (userId, waiverData) => {
    const result = await createFirebaseWaiver(userId, waiverData);
    if (result.success) {
      await getUserData(userId); // Refresh user to get updated waivers
    }
    return result;
  };

  return {
    // Data
    data,
    loading,
    error,
    
    // Refresh functions
    refresh: loadAllData,
    refreshEmployees,
    refreshBookings,
    refreshEvents,
    refreshLeaderboard,
    
    // User operations
    getUser: getUserData,
    updateUser: updateUserData,
    createUser: createUserData,
    
    // Employee operations
    updateEmployee: updateEmployeeData,
    createEmployee: createEmployeeData,
    deleteEmployee: deleteEmployeeData,
    getEmployeeByCodeword: getEmployeeByCode,
    
    // Booking operations
    createBooking: createBookingData,
    updateBooking: updateBookingData,
    deleteBooking: deleteBookingData,
    
    // Event operations
    createEvent: createEventData,
    updateEvent: updateEventData,
    deleteEvent: deleteEventData,
    
    // Settings operations
    updateSettings: updateSettingsData,
    
    // Leaderboard operations
    addLeaderboardEntry: addLeaderboardData,
    
    // Waiver operations
    createWaiver: createWaiverData
  };
}
