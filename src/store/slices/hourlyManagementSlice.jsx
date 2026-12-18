import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";
import { BOOKING_ADMIN_KEY, BOOKING_URL } from "../../constants";

const bookingHeaders = (business_id) => ({
  "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
  "X-Booking-Business-ID": business_id,
});

const initialState = {
  isPending: false,
  hasError: false,
  roomQuantity: null,
};

export const getHourlyRoomQuantity = createAsyncThunk(
  "hourlyManagement/getHourlyRoomQuantity",
  async ({ business_id }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/v1/admin/hourly/room-quantity/`, {
        baseURL: BOOKING_URL,
        headers: bookingHeaders(business_id),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const getHourlyRoomSelection = createAsyncThunk(
  "hourlyManagement/getHourlyRoomSelection",
  async ({ business_id, room_type_id }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/api/v1/admin/hourly/room-selection/`,
        {
          baseURL: BOOKING_URL,
          params: { room_type_id },
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const saveHourlyRooms = createAsyncThunk(
  "hourlyManagement/saveHourlyRooms",
  async ({ business_id, room_type_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/api/v1/admin/hourly/rooms/`, data, {
        baseURL: BOOKING_URL,
        params: { room_type_id },
        headers: bookingHeaders(business_id),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

// GET /hourly/room-selection/ → { count, data: [...] }
export const extractRoomSelectionList = (payload) => {
  const data = payload?.data ?? payload;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

// Response: { data: { total_hourly_room_count, total_booking_count, room_types } }
const extractRoomQuantity = (payload) => {
  const data = payload?.data ?? payload;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    if (
      data.data &&
      typeof data.data === "object" &&
      !Array.isArray(data.data)
    ) {
      return data.data;
    }
    return data;
  }
  return null;
};

const hourlyManagementSlice = createSlice({
  name: "hourlyManagement",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getHourlyRoomQuantity.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getHourlyRoomQuantity.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.roomQuantity = extractRoomQuantity(payload);
      })
      .addCase(getHourlyRoomQuantity.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      });
  },
});

export const hourlyManagementSelector = (state) => state.hourlyManagement;
export default hourlyManagementSlice.reducer;
