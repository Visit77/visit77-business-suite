import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axiosInstance";
import { BOOKING_ADMIN_KEY, BOOKING_URL } from "../variables/constants";

const initialState = {
  isPending: false,
  hasError: false,
  data: [],
  record: [],
  details: {},
  history: [],
  notifications: [],
  notiCount: 0,
  guests: [],
  guestCount: [],
  count: 0,
};

export const getOTARoom = createAsyncThunk(
  "otaManagement/getOTARoom",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get(
        "/api/v1/admin/ota-rooms/selection/",
        {
          baseURL: BOOKING_URL,
          params: queryParams,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getOTARoomHistory = createAsyncThunk(
  "otaManagement/getOTARoomHistory",
  async (params, { rejectWithValue }) => {
    const { business_id, room_id } = params;
    try {
      const { data, headers } = await api.get(
        `/api/v1/admin/ota-rooms/${room_id}/history/`,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getOTARecord = createAsyncThunk(
  "otaManagement/getOTARecord",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get("/api/v1/admin/ota-records/", {
        baseURL: BOOKING_URL,
        params: queryParams,
        headers: {
          "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
          "X-Booking-Business-ID": business_id,
        },
      });
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const updateSaleStatus = createAsyncThunk(
  "otaManagement/updateSaleStatus",
  async ({ id, business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/ota-rooms/${id}/sale-status/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const manageOTARoom = createAsyncThunk(
  "otaManagement/manageOTARoom",
  async ({ id, business_id, selected_room_ids, data }, { rejectWithValue }) => {
    try {
      let payload = {};
      if (id) {
        payload.deselected_room_ids = [id];
      }
      if (selected_room_ids) {
        payload.selected_room_ids = selected_room_ids;
      }
      if (data) {
        payload = data;
      }

      const response = await api.put(
        "/api/v1/admin/ota-rooms/selection/",
        payload,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  },
);

export const getOTARoomType = createAsyncThunk(
  "otaManagement/getOTARoomType",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get("/api/v1/admin/room-types/", {
        baseURL: BOOKING_URL,
        params: queryParams,
        headers: {
          "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
          "X-Booking-Business-ID": business_id,
        },
      });
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const getBookingDetails = createAsyncThunk(
  "otaManagement/getBookingDetails",
  async (params, { rejectWithValue }) => {
    const { business_id, booking_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get(
        `/api/v1/superadmin/ota-bookings/${booking_id}`,
        {
          baseURL: BOOKING_URL,
          params: queryParams,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const changeInventoryMode = createAsyncThunk(
  "otaManagement/changeInventoryMode",
  async ({ business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `/api/v1/admin/ota-rooms/selection/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const closeRoomForOta = createAsyncThunk(
  "otaManagement/closeRoomForOta",
  async ({ business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/ota-inventory-closures/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const reopenRoomForOta = createAsyncThunk(
  "otaManagement/reopenRoomForOta",
  async ({ id, business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/ota-inventory-closures/${id}/reopen/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const deleteRoomForOta = createAsyncThunk(
  "otaManagement/deleteRoomForOta",
  async ({ id, business_id }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/api/v1/admin/ota-inventory-closures/${id}/`,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const getOTANotifications = createAsyncThunk(
  "otaManagement/getOTANotifications",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get(
        "/api/v1/admin/ota-notifications/",
        {
          baseURL: BOOKING_URL,
          params: queryParams,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

export const readNotification = createAsyncThunk(
  "otaManagement/readNotification",
  async ({ id, business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/ota-notifications/${id}/read/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const deleteNotification = createAsyncThunk(
  "otaManagement/deleteNotification",
  async ({ id, business_id }, { rejectWithValue }) => {
    try {
      const response = await api.delete(
        `/api/v1/admin/ota-notifications/${id}/`,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const updateHotalOTAStatus = createAsyncThunk(
  "otaManagement/updateHotalOTAStatus",
  async ({ business_id, data, id }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `/api/v1/admin/bookings/${id}/hotel-ota-status/`,
        data,
        {
          baseURL: BOOKING_URL,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const getOTAGuests = createAsyncThunk(
  "otaManagement/getOTAGuests",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params;
    try {
      const { data, headers } = await api.get(
        "/api/v1/admin/ota-guest-records/",
        {
          baseURL: BOOKING_URL,
          params: queryParams,
          headers: {
            "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
            "X-Booking-Business-ID": business_id,
          },
        },
      );
      return { data, headers };
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

const otaManagementSlice = createSlice({
  name: "otaManagement",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getOTARoom.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTARoom.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = payload.data?.data;
        state.count = payload.count || state.count;
      })
      .addCase(getOTARoom.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getOTARoomHistory.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTARoomHistory.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.history = payload.data?.data;
        state.count = payload.count || state.count;
      })
      .addCase(getOTARoomHistory.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getOTARecord.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTARecord.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.record = payload.data?.data;
        state.count = payload.count || state.count;
      })
      .addCase(getOTARecord.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(updateSaleStatus.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(updateSaleStatus.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = payload.data;
      })
      .addCase(updateSaleStatus.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(manageOTARoom.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(manageOTARoom.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = payload.data;
      })
      .addCase(manageOTARoom.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getOTARoomType.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTARoomType.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = payload.data?.data;
        state.count = payload.count || state.count;
      })
      .addCase(getOTARoomType.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(changeInventoryMode.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(changeInventoryMode.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = payload.data;
        state.count = payload.count || state.count;
      })
      .addCase(changeInventoryMode.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getBookingDetails.pending, (state) => {
        state.isPending = true;
      })
      .addCase(getBookingDetails.fulfilled, (state, action) => {
        state.isPending = false;
        state.details = action.payload.data.data;
      })
      .addCase(getBookingDetails.rejected, (state, action) => {
        state.isPending = false;
        state.error = action.payload;
      })
      .addCase(getOTANotifications.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTANotifications.fulfilled, (state, { payload }) => {
        state.isPending = false;
        const rawData = payload.data?.data;
        const list = Array.isArray(rawData) ? rawData : rawData?.results || [];
        state.notifications = list;
        state.notiCount = rawData?.count;
        state.count = payload.count || state.count;
      })
      .addCase(getOTANotifications.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getOTAGuests.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getOTAGuests.fulfilled, (state, { payload }) => {
        state.isPending = false;
        const rawData = payload.data?.data;
        const list = Array.isArray(rawData) ? rawData : rawData?.guests || [];
        state.guests = list;
        state.guestCount = rawData?.count;
        state.count = payload.count || state.count;
      })
      .addCase(getOTAGuests.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      });
  },
});

export default otaManagementSlice.reducer;
export const otaManagementSelector = (state) => state.otaManagement;
