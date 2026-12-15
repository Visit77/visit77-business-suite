import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import BusinessGate from "./components/BusinessGate";
import PageLoading from "./components/PageLoading";
import Login from "./page/Login";
import AdminLayout from "./components/AdminLayout";
import OtpVerification from "./page/OtpVerification";
import SelectBusiness from "./page/SelectBusiness";
import RoomBoard from "./page/RoomBoard";
import RoomManagmentPage from "./page/RoomManagmentPage";
import CheckIn from "./page/CheckIn";
import { useDispatch, useSelector } from "react-redux";
import {
  getLanguageSetting,
  languageSettingSelector,
} from "./service/languageSettingSlice";
import { useLanguage } from "./context/LanguageContext";
import { getLanguage } from "./service/languageSlice";
import ScrollToTop from "./components/ScrollToTop";
import EditMealPlan from "./page/EditMealPlan";
import CreateMealPlanPackage from "./page/CreateMealPlanPackage";
import EditMealPlanPackage from "./page/EditMealPlanPackage";
import OTAChargeSetup from "./page/OTAChargeSetup";
import InvoiceAndReceipt from "./page/InvoiceAndReceipt";
import PMSChargeSetup from "./page/PMSChargeSetup";
import DocumentIDSetUp from "./page/DocumentIDSetUp";
import EditDocumentIDSetUp from "./page/EditDocumentIDSetUp";
import CancellationPolicy from "./page/CancellationPolicy";
import BookingDetails from "./page/BookingDetails";
import OTARoomHistory from "./page/OTARoomHistory";
import RemittanceDetails from "./page/RemittanceDetails";
import PetPolicy from "./page/PetPolicy";
import SmokingCondition from "./page/SmokingPolicy";
import ChildPolicy from "./page/ChildPolicy";
import GeneralDescription from "./page/GeneralDescription";
import HourlyPackageList from "./page/HourlyPackageList";
import CreateHourlyPackage from "./page/CreateHourlyPackage";
import EditHourlyPackage from "./page/EditHourlyPackage";

const CreateBuildingAndArea = lazy(
  () => import("./page/CreateBuildingAndArea"),
);
const BuildingAndArea = lazy(() => import("./page/BuildingAndArea"));
const EditBuildingAndArea = lazy(() => import("./page/EditBuildingAndArea"));
const OtaRevenueTable = lazy(() => import("./page/OtaRevenueTable"));
const RoomHistory = lazy(() => import("./page/RoomHistory"));
const OTAManagement = lazy(() => import("./page/OTAManagement"));
const Reserved = lazy(() => import("./page/Reserved"));
const HotelFacility = lazy(() => import("./page/HotelFacility"));
const EditRoomType = lazy(() => import("./page/EditRoomType"));
// const Dashboard = lazy(() => import("./page/Dashboard"));
const Room = lazy(() => import("./page/Room"));
const RoomDetail = lazy(() => import("./page/RoomDetail"));
const CreateRoomType = lazy(() => import("./page/CreateRoomType"));
const AddRoomNumber = lazy(() => import("./page/AddRoomNumber"));
const EditRoomNumber = lazy(() => import("./page/EditRoomNumber"));
const AddOTARoom = lazy(() => import("./page/AddOTARoom"));
const CreateMealPlan = lazy(() => import("./page/CreateMealPlan"));
const MealPlanList = lazy(() => import("./page/MealPlanList"));
const RoomPriceList = lazy(() => import("./page/RoomPriceList"));

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getLanguage({ is_active: "true" }));
    dispatch(getLanguageSetting());
  }, [dispatch]);

  const { data: languageSettings } = useSelector(languageSettingSelector);
  const { language } = useLanguage();

  String.prototype.toMultiLan = function () {
    let lan = this.toString();
    const setting = languageSettings?.find(
      (value) => value.key === lan && value.language.lang_code === language,
    );

    return setting?.value || lan;
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoading message="Loading page..." />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/confirm-otp" element={<OtpVerification />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/select-business" element={<SelectBusiness />} />
            <Route element={<BusinessGate />}>
              <Route element={<AdminLayout />}>
                {/* <Route path="/dashboard" element={<Dashboard />} /> */}
                <Route path="/hotel-facility" element={<HotelFacility />} />
                <Route path="/rooms" element={<Room />} />
                <Route path="/room-create/" element={<CreateRoomType />} />
                <Route path="/rooms/edit/:id" element={<EditRoomType />} />
                <Route path="/rooms/:id" element={<RoomDetail />} />
                <Route
                  path="/rooms/:id/add-room-numbers/"
                  element={<AddRoomNumber />}
                />
                <Route
                  path="/rooms/:roomTypeId/edit-room-number/:id"
                  element={<EditRoomNumber />}
                />

                <Route path="/rooms-board" element={<RoomBoard />} />
                <Route
                  path="/room-details/:id"
                  element={<RoomManagmentPage />}
                />
                <Route path="/room/:id/history/" element={<RoomHistory />} />
                <Route path="/room/:id/check-in/" element={<CheckIn />} />
                <Route path="/room/:id/reserve/" element={<Reserved />} />
                <Route
                  path="/building-and-area"
                  element={<BuildingAndArea />}
                />
                <Route
                  path="/building-and-area/create"
                  element={<CreateBuildingAndArea />}
                />
                <Route
                  path="/building-and-area/:id/edit"
                  element={<EditBuildingAndArea />}
                />
                <Route path="/ota-revenue" element={<OtaRevenueTable />} />
                <Route
                  path="/ota-revenue/management"
                  element={<OTAManagement />}
                >
                  <Route index element={<Navigate to="rooms" replace />} />
                  <Route path="rooms" element={null} />
                  <Route path="bookings" element={null} />
                  <Route path="guests" element={null} />
                  <Route path="notifications" element={null} />
                </Route>
                <Route path="/ota-revenue/add-room" element={<AddOTARoom />} />
                <Route path="/meal-plan/" element={<MealPlanList />} />
                <Route path="/meal-plan/create" element={<CreateMealPlan />} />
                <Route
                  path="/meal-plan/update/:id"
                  element={<EditMealPlan />}
                />
                <Route
                  path="/meal-plan/package/"
                  element={<CreateMealPlanPackage />}
                />
                <Route
                  path="/meal-plan/package/:id/update"
                  element={<EditMealPlanPackage />}
                />

                <Route
                  path="/invoice-and-receipt"
                  element={<InvoiceAndReceipt />}
                />

                <Route
                  path="/ota/invoice-receipt-setting"
                  element={<OTAChargeSetup />}
                />

                <Route
                  path="/pms/invoice-receipt-setting"
                  element={<PMSChargeSetup />}
                />

                <Route
                  path="/document/id-setup"
                  element={<DocumentIDSetUp />}
                />

                <Route
                  path="/document/id-setup/edit"
                  element={<EditDocumentIDSetUp />}
                />

                <Route
                  path="/cancellation-policy"
                  element={<CancellationPolicy />}
                />

                <Route
                  path="/booking-details/:id/"
                  element={<BookingDetails />}
                />

                <Route
                  path="/ota-room-history/:id/"
                  element={<OTARoomHistory />}
                />

                <Route
                  path="/remittance-details/:id/"
                  element={<RemittanceDetails />}
                />

                <Route path="/room-price" element={<RoomPriceList />} />
                <Route path="/pet-policy" element={<PetPolicy />} />
                <Route path="/smoking-policy" element={<SmokingCondition />} />
                <Route path="/child-policy" element={<ChildPolicy />} />
                <Route
                  path="/general-description"
                  element={<GeneralDescription />}
                />
                <Route
                  path="/hourly-packages"
                  element={<HourlyPackageList />}
                />
                <Route
                  path="/hourly-packages/create"
                  element={<CreateHourlyPackage />}
                />
                <Route
                  path="/hourly-packages/:id/update"
                  element={<EditHourlyPackage />}
                />
              </Route>
            </Route>
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/rooms-board" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
