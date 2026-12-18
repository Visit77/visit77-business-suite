import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axiosInstance";
import { BOOKING_ADMIN_KEY, BOOKING_URL } from "../../constants";
import {
  extractRatePayload,
  getDayRate,
  getHourlyRatesList,
  getNightRate,
} from "../../utils/hourlyRates";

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
  savedRates: {},
  // package_id -> room type list (with is_selected flags)
  roomTypes: {},
};

const mergePackageRates = (pkg, savedRates) => {
  const saved = savedRates?.[pkg.id] || savedRates?.[String(pkg.id)];
  if (!saved) return pkg;

  const hourlyRates = getHourlyRatesList(pkg);
  return {
    ...pkg,
    day_rate: getDayRate(pkg) || saved.day_rate,
    night_rate: getNightRate(pkg) || saved.night_rate,
    hourly_rates:
      hourlyRates.length > 0 ? hourlyRates : saved.hourly_rates || [],
  };
};

const setPackageHourlyRates = (state, packageId, rates) => {
  const id = String(packageId);
  state.savedRates[id] = {
    ...(state.savedRates[id] || {}),
    hourly_rates: rates,
  };
  const pkg = state.data.find((item) => String(item.id) === id);
  if (pkg) {
    pkg.hourly_rates = rates;
  }
};

const rememberRate = (state, packageId, key, rate) => {
  const id = String(packageId);
  state.savedRates[id] = {
    ...(state.savedRates[id] || {}),
    [key]: rate,
  };
  const pkg = state.data.find((item) => String(item.id) === id);
  if (pkg) {
    pkg[key] = rate;
  }
};

const clearSavedRate = (state, packageId, key) => {
  const id = String(packageId);
  if (state.savedRates?.[id]) {
    const nextSaved = { ...state.savedRates[id] };
    delete nextSaved[key];
    if (Object.keys(nextSaved).length === 0) {
      delete state.savedRates[id];
    } else {
      state.savedRates[id] = nextSaved;
    }
  }
  const pkg = state.data.find((item) => String(item.id) === id);
  if (pkg) {
    pkg[key] = null;
  }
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
  async ({ business_id }, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `/api/v1/admin/hourly/packages/`,
        {},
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

export const getHourlyDayRate = createAsyncThunk(
  "hourlyPackage/getHourlyDayRate",
  async ({ business_id, packageId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/api/v1/admin/hourly/packages/${packageId}/day-rate/`,
        {
          baseURL: BOOKING_URL,
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      if ([404, 405].includes(error.response?.status)) return null;
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

const saveNestedRate = async ({
  business_id,
  packageId,
  data,
  path,
  isEdit,
  rejectWithValue,
  rate_id,
}) => {
  const config = {
    baseURL: BOOKING_URL,
    headers: bookingHeaders(business_id),
  };
  let url = rate_id
    ? `/api/v1/admin/hourly/packages/${packageId}/${path}/${rate_id}`
    : `/api/v1/admin/hourly/packages/${packageId}/${path}/`;
  const request = isEdit ? api.patch : api.post;

  try {
    const response = await request(url, data, config);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || "failed");
  }
};

const removeNestedRate = async ({
  business_id,
  packageId,
  path,
  rejectWithValue,
  rate_id,
}) => {
  const config = {
    baseURL: BOOKING_URL,
    headers: bookingHeaders(business_id),
  };
  let url = rate_id
    ? `/api/v1/admin/hourly/packages/${packageId}/${path}/${rate_id}`
    : `/api/v1/admin/hourly/packages/${packageId}/${path}/`;
  try {
    const response = await api.delete(url, config);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || "failed");
  }
};

export const saveHourlyDayRate = createAsyncThunk(
  "hourlyPackage/saveHourlyDayRate",
  async (
    { business_id, packageId, data, isEdit = false },
    { rejectWithValue },
  ) =>
    saveNestedRate({
      business_id,
      packageId,
      data,
      path: "day-rate",
      isEdit,
      rejectWithValue,
    }),
);

export const getHourlyNightRate = createAsyncThunk(
  "hourlyPackage/getHourlyNightRate",
  async ({ business_id, packageId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/api/v1/admin/hourly/packages/${packageId}/night-rate/`,
        {
          baseURL: BOOKING_URL,
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      if ([404, 405].includes(error.response?.status)) return null;
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const saveHourlyNightRate = createAsyncThunk(
  "hourlyPackage/saveHourlyNightRate",
  async (
    { business_id, packageId, data, isEdit = false },
    { rejectWithValue },
  ) =>
    saveNestedRate({
      business_id,
      packageId,
      data,
      path: "night-rate",
      isEdit,
      rejectWithValue,
    }),
);

export const removeHourlyNightRate = createAsyncThunk(
  "hourlyPackage/removeHourlyNightRate",
  async ({ business_id, packageId }, { rejectWithValue }) =>
    removeNestedRate({
      business_id,
      packageId,
      path: "night-rate",
      rejectWithValue,
    }),
);

export const removeHourlyDayRate = createAsyncThunk(
  "hourlyPackage/removeHourlyDayRate",
  async ({ business_id, packageId }, { rejectWithValue }) =>
    removeNestedRate({
      business_id,
      packageId,
      path: "day-rate",
      rejectWithValue,
    }),
);

export const getHourlyRates = createAsyncThunk(
  "hourlyPackage/getHourlyRates",
  async ({ business_id, packageId }, { rejectWithValue }) => {
    try {
      const response = await api.get(
        `/api/v1/admin/hourly/packages/${packageId}/hourly-rates/`,
        {
          baseURL: BOOKING_URL,
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      if ([404, 405].includes(error.response?.status)) return null;
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const saveHourlyRates = createAsyncThunk(
  "hourlyPackage/saveHourlyRates",
  async (
    { business_id, packageId, data, isEdit = false, rate_id },
    { rejectWithValue },
  ) =>
    saveNestedRate({
      business_id,
      packageId,
      data,
      rate_id,
      path: "hourly-rates",
      isEdit,
      rejectWithValue,
    }),
);

export const removeHourlyRates = createAsyncThunk(
  "hourlyPackage/removeHourlyRates",
  async ({ business_id, packageId, rate_id }, { rejectWithValue }) =>
    removeNestedRate({
      business_id,
      packageId,
      rate_id,
      path: "hourly-rates",
      rejectWithValue,
    }),
);

export const getHourlyRoomTypes = createAsyncThunk(
  "hourlyPackage/getHourlyRoomTypes",
  async ({ business_id, package_id }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/api/v1/admin/hourly/room-types/`, {
        baseURL: BOOKING_URL,
        params: { package_id },
        headers: bookingHeaders(business_id),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
    }
  },
);

export const saveHourlyRoomTypes = createAsyncThunk(
  "hourlyPackage/saveHourlyRoomTypes",
  async ({ business_id, package_id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(
        `/api/v1/admin/hourly/room-types/`,
        data,
        {
          baseURL: BOOKING_URL,
          params: { package_id },
          headers: bookingHeaders(business_id),
        },
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Something went wrong");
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

// GET /hourly/room-types/ answers with { count, data: [...] }.
export const extractRoomTypeList = (payload) => {
  const data = payload?.data ?? payload;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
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
        const list = extractList(payload);
        state.data = list.map((pkg) =>
          mergePackageRates(pkg, state.savedRates),
        );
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
      })
      .addCase(saveHourlyDayRate.fulfilled, (state, { payload, meta }) => {
        rememberRate(
          state,
          meta.arg.packageId,
          "day_rate",
          extractRatePayload(payload) || meta.arg.data,
        );
      })
      .addCase(saveHourlyNightRate.fulfilled, (state, { payload, meta }) => {
        rememberRate(
          state,
          meta.arg.packageId,
          "night_rate",
          extractRatePayload(payload) || meta.arg.data,
        );
      })
      .addCase(removeHourlyDayRate.fulfilled, (state, { meta }) => {
        clearSavedRate(state, meta.arg.packageId, "day_rate");
      })
      .addCase(removeHourlyNightRate.fulfilled, (state, { meta }) => {
        clearSavedRate(state, meta.arg.packageId, "night_rate");
      })
      .addCase(saveHourlyRates.fulfilled, (state, { payload, meta }) => {
        const packageId = String(meta.arg.packageId);
        const pkg = state.data.find((item) => String(item.id) === packageId);
        const current = getHourlyRatesList(pkg);
        const saved = extractRatePayload(payload) || meta.arg.data;

        if (meta.arg.isEdit && meta.arg.rate_id) {
          setPackageHourlyRates(
            state,
            packageId,
            current.map((rate) =>
              String(rate?.id) === String(meta.arg.rate_id)
                ? { ...rate, ...saved, id: saved.id ?? rate?.id }
                : rate,
            ),
          );
        } else {
          setPackageHourlyRates(state, packageId, [...current, saved]);
        }
      })
      .addCase(removeHourlyRates.fulfilled, (state, { meta }) => {
        const packageId = String(meta.arg.packageId);
        const pkg = state.data.find((item) => String(item.id) === packageId);
        const current = getHourlyRatesList(pkg);
        setPackageHourlyRates(
          state,
          packageId,
          current.filter(
            (rate) => String(rate?.id) !== String(meta.arg.rate_id),
          ),
        );
      })
      .addCase(getHourlyRoomTypes.fulfilled, (state, { payload, meta }) => {
        state.roomTypes[String(meta.arg.package_id)] =
          extractRoomTypeList(payload);
      })
      .addCase(saveHourlyRoomTypes.fulfilled, (state, { meta }) => {
        const packageId = String(meta.arg.package_id);
        const selected = new Set(
          (meta.arg.data?.selected_room_type_ids || []).map(String),
        );
        const deselected = new Set(
          (meta.arg.data?.deselected_room_type_ids || []).map(String),
        );
        const updated = (state.roomTypes[packageId] || []).map((room) => {
          if (selected.has(String(room.id))) return { ...room, is_selected: true };
          if (deselected.has(String(room.id)))
            return { ...room, is_selected: false };
          return room;
        });
        state.roomTypes[packageId] = updated;

        // Keep the package card list in sync with the new selection.
        const pkg = state.data.find((item) => String(item.id) === packageId);
        if (pkg) {
          pkg.room_types = updated.filter((room) => room.is_selected);
        }
      });
  },
});

export const { clearHourlyPackageDetails } = hourlyPackageSlice.actions;
export default hourlyPackageSlice.reducer;
export const hourlyPackageSelector = (state) => state.hourlyPackage;
