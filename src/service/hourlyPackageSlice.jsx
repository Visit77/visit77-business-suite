import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/axiosInstance";
import { BOOKING_ADMIN_KEY, BOOKING_URL } from "../variables/constants";

const bookingHeaders = (business_id) => ({
  "X-Booking-Admin-Key": BOOKING_ADMIN_KEY,
  "X-Booking-Business-ID": business_id,
});

const initialState = {
  isPending: false,
  hasError: false,
  data: [],
  details: {},
  count: 0,
};

export const getHourlyPackages = createAsyncThunk(
  "hourlyPackage/getHourlyPackages",
  async (params, { rejectWithValue }) => {
    const { business_id, ...queryParams } = params || {};

    try {
      const response = await api.get(`/api/v1/admin/hourly/packages/`, {
        baseURL: BOOKING_URL,
        params: queryParams,
        headers: bookingHeaders(business_id),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const getOneHourlyPackage = createAsyncThunk(
  "hourlyPackage/getOneHourlyPackage",
  async ({ business_id, id }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/v1/admin/hourly/packages/${id}/`, {
        baseURL: BOOKING_URL,
        headers: bookingHeaders(business_id),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const createHourlyPackage = createAsyncThunk(
  "hourlyPackage/createHourlyPackage",
  async ({ business_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/hourly/packages/`,
        { ...data },
        {
          baseURL: BOOKING_URL,
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const updateHourlyPackage = createAsyncThunk(
  "hourlyPackage/updateHourlyPackage",
  async ({ business_id, id, data }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `/api/v1/admin/hourly/packages/${id}/`,
        { ...data },
        {
          baseURL: BOOKING_URL,
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "failed");
    }
  },
);

export const deleteHourlyPackage = createAsyncThunk(
  "hourlyPackage/deleteHourlyPackage",
  async ({ business_id, id }, { rejectWithValue }) => {
    try {
      await api.delete(`/api/v1/admin/hourly/packages/${id}/`, {
        baseURL: BOOKING_URL,
        headers: bookingHeaders(business_id),
      });
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Delete failed");
    }
  },
);

const extractList = (payload) => {
  const payloadData = payload?.data;
  if (Array.isArray(payloadData)) return payloadData;
  if (Array.isArray(payloadData?.data)) return payloadData.data;
  if (Array.isArray(payloadData?.results)) return payloadData.results;
  if (Array.isArray(payload)) return payload;
  return [];
};

const extractDetail = (payload) => {
  const payloadData = payload?.data;
  if (payloadData && !Array.isArray(payloadData) && payloadData.id) {
    return payloadData;
  }
  if (payloadData?.data && !Array.isArray(payloadData.data)) {
    return payloadData.data;
  }
  return payloadData || payload || {};
};

const hourlyPackageSlice = createSlice({
  name: "hourlyPackage",
  initialState,
  reducers: {
    clearHourlyPackageDetails: (state) => {
      state.details = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getHourlyPackages.pending, (state) => {
        state.isPending = true;
        state.hasError = false;
      })
      .addCase(getHourlyPackages.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.data = extractList(payload);
        state.count = payload?.total ?? payload?.count ?? state.data.length;
      })
      .addCase(getHourlyPackages.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(getOneHourlyPackage.pending, (state) => {
        state.isPending = true;
      })
      .addCase(getOneHourlyPackage.fulfilled, (state, { payload }) => {
        state.isPending = false;
        state.details = extractDetail(payload);
      })
      .addCase(getOneHourlyPackage.rejected, (state) => {
        state.isPending = false;
        state.hasError = true;
      })
      .addCase(deleteHourlyPackage.fulfilled, (state, action) => {
        state.data = state.data.filter((item) => item.id !== action.payload);
        state.count = Math.max(0, (state.count || 0) - 1);
      });
  },
});

export const { clearHourlyPackageDetails } = hourlyPackageSlice.actions;
export default hourlyPackageSlice.reducer;
export const hourlyPackageSelector = (state) => state.hourlyPackage;
