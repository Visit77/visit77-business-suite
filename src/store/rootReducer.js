import { combineReducers } from "redux";
import authReducer from "./slices/authSlice.jsx";
import roomOccupantReducer from "./slices/roomOccupantSlice.jsx";
import roomStandardReducer from "./slices/roomStandardSlice.jsx";
import roomViewReducer from "./slices/roomViewSlice.jsx";
import roomTypeReducer from "./slices/roomTypeSlice.jsx";
import roomFacilityReducer from "./slices/roomFacilitySlice.jsx";
import roomAmenityReducer from "./slices/roomAmenitySlice.jsx";
import userReducer from "./slices/userSlice.jsx";
import businessReducer from "./slices/businessSlice.jsx";
import roomBoardReducer from "./slices/roomBoardSlice.jsx";
import hotelBuildingReducer from "./slices/buildingSlice.jsx";
import languageSettingReducer from "./slices/languageSettingSlice.jsx";
import languageReducer from "./slices/languageSlice.jsx";
import actionReducer from "./slices/actionSlice.jsx";
import roomReducer from "./slices/roomSlice.jsx";
import facilityReducer from "./slices/facilitySlice.jsx";
import roomBuildTypesReducer from "./slices/roomBuildTypesSlice.jsx";
import bathTypeReducer from "./slices/bathTypeSlice.jsx";
import bedTypeReducer from "./slices/bedTypeSlice.jsx";
import roomPoliciesReducer from "./slices/roomPoliciesSlice.jsx";
import mealPlanReducer from "./slices/mealPlanSlice.jsx";
import physicalRoomReducer from "./slices/physicalRoomSlice.jsx";
import otaRevenueReducer from "./slices/otaRevenueSlice.jsx";
import otaManagementReducer from "./slices/otaManagementSlice.jsx";
import bookingReducer from "./slices/bookingSlice.jsx";
import invoiceChargeReducer from "./slices/invoiceChargeSlice.jsx";
import policyReducer from "./slices/policySlice.jsx";
import hotelCheckerReducer from "./slices/hotelCheckerSlice.jsx";
import bookingRoomTypeReducer from "./slices/bookingRoomTypeSlice.jsx";
import hourlyPackageReducer from "./slices/hourlyPackageSlice.jsx";
import hourlyManagementReducer from "./slices/hourlyManagementSlice.jsx";

const appReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  business: businessReducer,
  roomOccupant: roomOccupantReducer,
  roomView: roomViewReducer,
  roomStandard: roomStandardReducer,
  roomType: roomTypeReducer,
  roomFacility: roomFacilityReducer,
  roomAmenity: roomAmenityReducer,
  roomBoard: roomBoardReducer,
  hotelBuilding: hotelBuildingReducer,
  languageSetting: languageSettingReducer,
  language: languageReducer,
  action: actionReducer,
  room: roomReducer,
  facility: facilityReducer,
  roomBuildTypes: roomBuildTypesReducer,
  bathTypes: bathTypeReducer,
  bedTypes: bedTypeReducer,
  roomPolicies: roomPoliciesReducer,
  mealPlan: mealPlanReducer,
  physicalRoom: physicalRoomReducer,
  otaRevenue: otaRevenueReducer,
  otaManagement: otaManagementReducer,
  booking: bookingReducer,
  invoiceCharge: invoiceChargeReducer,
  policy: policyReducer,
  hotelChecker: hotelCheckerReducer,
  bookingRoomType: bookingRoomTypeReducer,
  hourlyPackage: hourlyPackageReducer,
  hourlyManagement: hourlyManagementReducer,
});

const rootReducer = (state, action) => {
  if (action.type === "auth/logout") {
    // eslint-disable-next-line no-param-reassign
    state = undefined;
  }
  return appReducer(state, action);
};

export default rootReducer;
