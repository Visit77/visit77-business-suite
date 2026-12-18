import React, { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
} from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import BusinessGate from "./components/BusinessGate";
import PageLoading from "./components/PageLoading";
import AdminLayout from "./components/AdminLayout";
import { useDispatch, useSelector } from "react-redux";
import {
  getLanguageSetting,
  languageSettingSelector,
} from "./store/slices/languageSettingSlice";
import { useLanguage } from "./context/useLanguage";
import { getLanguage } from "./store/slices/languageSlice";
import ScrollToTop from "./components/ScrollToTop";

// --- Route pages (lazy loaded so only the visited route is fetched) ---
const Login = lazy(() => import("./pages/Login"));
const OtpVerification = lazy(() => import("./pages/OtpVerification"));
const SelectBusiness = lazy(() => import("./pages/SelectBusiness"));
const RoomBoard = lazy(() => import("./pages/RoomBoard"));
const RoomManagementPage = lazy(() => import("./pages/RoomManagementPage"));
const CheckIn = lazy(() => import("./pages/CheckIn"));
const EditMealPlan = lazy(() => import("./pages/EditMealPlan"));
const CreateMealPlanPackage = lazy(
  () => import("./pages/CreateMealPlanPackage"),
);
const EditMealPlanPackage = lazy(() => import("./pages/EditMealPlanPackage"));
const OTAChargeSetup = lazy(() => import("./pages/OTAChargeSetup"));
const InvoiceAndReceipt = lazy(() => import("./pages/InvoiceAndReceipt"));
const PMSChargeSetup = lazy(() => import("./pages/PMSChargeSetup"));
const DocumentIDSetUp = lazy(() => import("./pages/DocumentIDSetUp"));
const EditDocumentIDSetUp = lazy(() => import("./pages/EditDocumentIDSetUp"));
const CancellationPolicy = lazy(() => import("./pages/CancellationPolicy"));
const BookingDetails = lazy(() => import("./pages/BookingDetails"));
const OTARoomHistory = lazy(() => import("./pages/OTARoomHistory"));
const RemittanceDetails = lazy(() => import("./pages/RemittanceDetails"));
const PetPolicy = lazy(() => import("./pages/PetPolicy"));
const SmokingCondition = lazy(() => import("./pages/SmokingPolicy"));
const ChildPolicy = lazy(() => import("./pages/ChildPolicy"));
const GeneralDescription = lazy(() => import("./pages/GeneralDescription"));
const HourlyPackageList = lazy(() => import("./pages/HourlyPackageList"));
const HourlyRoomSetup = lazy(() => import("./pages/HourlyRoomSetup"));
const EditHourlyPackage = lazy(() => import("./pages/EditHourlyPackage"));
const SetHourlyDayRate = lazy(() => import("./pages/SetHourlyDayRate"));
const SetHourlyNightRate = lazy(() => import("./pages/SetHourlyNightRate"));
const SetHourlyRate = lazy(() => import("./pages/SetHourlyRate"));
const CreateBuildingAndArea = lazy(
  () => import("./pages/CreateBuildingAndArea"),
);
const BuildingAndArea = lazy(() => import("./pages/BuildingAndArea"));
const EditBuildingAndArea = lazy(() => import("./pages/EditBuildingAndArea"));
const OTARenueTable = lazy(() => import("./pages/OTARenueTable"));
const RoomHistory = lazy(() => import("./pages/RoomHistory"));
const OTAManagement = lazy(() => import("./pages/OTAManagement"));
const Reserved = lazy(() => import("./pages/Reserved"));
const HotelFacility = lazy(() => import("./pages/HotelFacility"));
const EditRoomType = lazy(() => import("./pages/EditRoomType"));
const Room = lazy(() => import("./pages/Room"));
const RoomDetail = lazy(() => import("./pages/RoomDetail"));
const CreateRoomType = lazy(() => import("./pages/CreateRoomType"));
const AddRoomNumber = lazy(() => import("./pages/AddRoomNumber"));
const EditRoomNumber = lazy(() => import("./pages/EditRoomNumber"));
const AddOTARoom = lazy(() => import("./pages/AddOTARoom"));
const CreateMealPlan = lazy(() => import("./pages/CreateMealPlan"));
const MealPlanList = lazy(() => import("./pages/MealPlanList"));
const RoomPriceList = lazy(() => import("./pages/RoomPriceList"));

// Keeps old /hourly-packages/... URLs working by redirecting them to the
// nested /hourly/... paths, carrying :id / :rate_id params along.
const ParamRedirect = ({ to }) => {
  const params = useParams();
  const target = to.replace(/:([A-Za-z0-9_]+)/g, (match, key) =>
    params[key] != null ? encodeURIComponent(params[key]) : match,
  );
  return <Navigate to={target} replace />;
};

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
                {/* Dashboard route is currently disabled */}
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
                  element={<RoomManagementPage />}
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
                <Route path="/ota-revenue" element={<OTARenueTable />} />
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
                <Route path="/hourly" element={<HourlyRoomSetup />}>
                  <Route index element={<Navigate to="room-setup" replace />} />
                  <Route path="room-setup" element={null} />
                  <Route path="room-rate" element={<HourlyPackageList />} />
                  <Route
                    path="room-rate/:id/update"
                    element={<EditHourlyPackage />}
                  />
                  <Route
                    path="room-rate/:id/day-rate"
                    element={<SetHourlyDayRate />}
                  />
                  <Route
                    path="room-rate/:id/night-rate"
                    element={<SetHourlyNightRate />}
                  />
                  <Route
                    path="room-rate/:id/hourly-rate"
                    element={<SetHourlyRate />}
                  />
                  <Route
                    path="room-rate/:id/hourly-rate/:rate_id"
                    element={<SetHourlyRate />}
                  />
                </Route>

                {/* Old hourly URLs → new nested /hourly paths */}
                {/* <Route
                  path="/hourly-packages"
                  element={<Navigate to="/hourly/room-rate" replace />}
                />
                <Route
                  path="/hourly-packages/:id/update"
                  element={<ParamRedirect to="/hourly/room-rate/:id/update" />}
                />
                <Route
                  path="/hourly-packages/:id/day-rate"
                  element={<ParamRedirect to="/hourly/room-rate/:id/day-rate" />}
                />
                <Route
                  path="/hourly-packages/:id/night-rate"
                  element={
                    <ParamRedirect to="/hourly/room-rate/:id/night-rate" />
                  }
                />
                <Route
                  path="/hourly-packages/:id/hourly-rate"
                  element={
                    <ParamRedirect to="/hourly/room-rate/:id/hourly-rate" />
                  }
                />
                <Route
                  path="/hourly-packages/:id/hourly-rate/:rate_id"
                  element={
                    <ParamRedirect
                      to="/hourly/room-rate/:id/hourly-rate/:rate_id"
                    />
                  }
                /> */}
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
