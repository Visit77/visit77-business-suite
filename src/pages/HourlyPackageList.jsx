import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  createHourlyPackage,
  getHourlyPackages,
  hourlyPackageSelector,
  removeHourlyDayRate,
  removeHourlyNightRate,
  removeHourlyRates,
} from "../store/slices/hourlyPackageSlice";
import {
  ClockCircleOutlined,
  CoffeeOutlined,
  DownOutlined,
  EditOutlined,
  MoneyCollectOutlined,
  PlusOutlined,
  UpOutlined,
} from "@ant-design/icons";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import PageLoading from "../components/PageLoading";
import * as _ from "lodash-es";
import {
  apiErrorMessage,
  formatMoney,
  formatTimeLabel,
  getDayRate,
  getHourlyRatesList,
  getNightRate,
  getRoomTypes,
} from "../utils/hourlyRates";
import DeleteConfirmModal from "../components/modal/DeleteConfirmModal";
import SelectRoomTypesModal from "../components/modal/SelectRoomTypesModal";

const RATE_DELETE_THUNKS = {
  day: removeHourlyDayRate,
  night: removeHourlyNightRate,
  hourly: removeHourlyRates,
};

const ActionLink = ({
  children,
  onClick,
  className = "",
  underline = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`${className} block text-[#3730a3] hover:text-[#312e81] bg-transparent border-0 cursor-pointer text-sm font-medium py-1 px-0 text-left ${underline ? "underline" : ""}`}
  >
    {children}
  </button>
);

const Bullet = () => (
  <span className="inline-block w-2 h-2 bg-green-600 shrink-0" aria-hidden />
);

const GreenRow = ({ icon, children }) => (
  <p className="flex items-center gap-2 text-green-600 text-sm font-medium m-0">
    <span className="flex items-center" aria-hidden>
      {icon}
    </span>
    <span>{children}</span>
  </p>
);

const PackageSection = ({ title, action, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3 mb-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-gray-900 text-sm m-0">{title}</p>
        <div className="flex items-center gap-4">
          {action}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="text-gray-400 hover:text-gray-600 bg-transparent border-0 cursor-pointer p-0 text-xs"
            aria-label={`${open ? "Collapse" : "Expand"} ${title}`}
          >
            {open ? <UpOutlined /> : <DownOutlined />}
          </button>
        </div>
      </div>
      {open ? <div className="mt-2">{children}</div> : null}
    </div>
  );
};

const RateActions = ({
  kind,
  packageId,
  businessId,
  onEdit,
  onDeleted,
  rate_id,
}) => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!businessId || !packageId || isDeleting) return;
    if (kind === "hourly" && rate_id == null) {
      message.warning("Rate id is missing. Refresh the page and try again.");
      return;
    }
    setIsDeleting(true);

    try {
      const response = await dispatch(
        RATE_DELETE_THUNKS[kind]({
          business_id: businessId,
          packageId,
          rate_id,
        }),
      );
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Success");
        setIsModalOpen(false);
        onDeleted?.();
      } else {
        message.error(apiErrorMessage(response.payload, "Failed to delete."));
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex items-center gap-4 shrink-0">
      <ActionLink underline onClick={onEdit}>
        Edit
      </ActionLink>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className="text-red-700 hover:text-red-900 bg-transparent border-0 cursor-pointer text-sm font-medium p-0"
      >
        Delete
      </button>
      <DeleteConfirmModal
        open={isModalOpen}
        onClose={() => !isDeleting && setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title={
          <>
            Delete <span className="capitalize">{kind}</span> rate?
          </>
        }
      />
    </div>
  );
};

const EmptyText = ({ children }) => (
  <p className="text-gray-400 text-sm m-0">{children}</p>
);

const AddLink = ({ children, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2 text-[#4338ca] hover:text-[#312e81] bg-transparent border-0 cursor-pointer text-sm font-medium py-1.5 px-0 mb-1 text-left"
  >
    <PlusOutlined className="text-xs" />
    <span>{children}</span>
  </button>
);

const HourlyPackageList = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    data: packages = [],
    isPending,
    roomTypes: roomTypesMap,
  } = useSelector(hourlyPackageSelector);
  const [creating, setCreating] = useState(false);
  const [roomTypePackageId, setRoomTypePackageId] = useState(null);

  const refreshPackages = () => {
    if (businessId) {
      dispatch(getHourlyPackages({ business_id: businessId }));
    }
  };

  useEffect(() => {
    if (businessId) {
      dispatch(getHourlyPackages({ business_id: businessId }));
    }
  }, [businessId, dispatch]);

  const handleCreatePackage = () => {
    if (!businessId || creating) return;
    setCreating(true);
    dispatch(
      createHourlyPackage({
        business_id: businessId,
      }),
    ).then((res) => {
      setCreating(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Hourly package created successfully.");
        refreshPackages();
      } else {
        message.error("Failed to create hourly package.");
      }
    });
  };

  if (isPending && packages.length === 0) {
    return <PageLoading message="Loading packages..." fullScreen={false} />;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-semibold text-lg text-gray-900 m-0">Room Rate</h1>
        <div className="">
          <button
            type="button"
            onClick={handleCreatePackage}
            disabled={creating}
            className="p-2 rounded-xl border font-medium border-gray-300 text-gray-500 hover:text-[#3730a3] hover:border-[#3730a3] bg-white cursor-pointer"
            aria-label="Add package"
          >
            <PlusOutlined /> Add Room Rate
          </button>
        </div>
      </div>

      {packages.length === 0 ? (
        <div className="text-sm font-medium text-gray-500 py-8 text-center border border-dashed border-gray-200 rounded-xl">
          No time-slot packages yet. Add one to get started.
        </div>
      ) : (
        <div>
          {packages.map((item) => {
            const savedRoomTypes = roomTypesMap?.[String(item.id)];
            const roomTypes = savedRoomTypes
              ? savedRoomTypes.filter((room) => room?.is_selected)
              : getRoomTypes(item);
            const dayRate = getDayRate(item);
            const nightRate = getNightRate(item);
            const hourlyRates = getHourlyRatesList(item);
            return (
              <section
                key={item.id}
                className="border-b border-gray-200 py-5 first:pt-0"
              >
                <div className="flex justify-between items-start gap-3 mb-3">
                  <h2 className="font-medium text-gray-900 text-base m-0">
                    {item.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/hourly/room-rate/${item.id}/update`)
                    }
                    className="text-gray-500 hover:text-gray-800 bg-transparent border-0 cursor-pointer text-base"
                    aria-label={`Edit ${item.name}`}
                  >
                    <EditOutlined />
                  </button>
                </div>

                {roomTypes.length > 0 ? (
                  <PackageSection
                    title="Room Type"
                    action={
                      <ActionLink
                        underline
                        onClick={() => setRoomTypePackageId(item.id)}
                      >
                        Edit
                      </ActionLink>
                    }
                  >
                    <ul className="m-0 p-0 list-none space-y-2">
                      {roomTypes.map((roomType, index) => (
                        <li
                          key={roomType.id || roomType.name || index}
                          className="flex items-center gap-2 text-green-600 text-sm font-medium"
                        >
                          <Bullet />
                          <span>
                            {roomType.name || roomType.title || "Room type"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </PackageSection>
                ) : (
                  <AddLink onClick={() => setRoomTypePackageId(item.id)}>
                    Add Room Type
                  </AddLink>
                )}

                {dayRate ? (
                  <PackageSection
                    title="Day Stay Rate"
                    action={
                      <RateActions
                        kind="day"
                        packageId={item.id}
                        businessId={businessId}
                        onDeleted={refreshPackages}
                        onEdit={() =>
                          navigate(`/hourly/room-rate/${item.id}/day-rate`)
                        }
                      />
                    }
                  >
                    <div className="space-y-2">
                      {dayRate.start_time && dayRate.end_time ? (
                        <GreenRow icon={<ClockCircleOutlined />}>
                          {formatTimeLabel(dayRate.start_time)} –{" "}
                          {formatTimeLabel(dayRate.end_time)}
                        </GreenRow>
                      ) : null}
                      <GreenRow icon={<MoneyCollectOutlined />}>
                        {formatMoney(dayRate.price, dayRate.currency || "MMK")}
                      </GreenRow>
                    </div>
                  </PackageSection>
                ) : (
                  <AddLink
                    onClick={() =>
                      navigate(`/hourly/room-rate/${item.id}/day-rate`)
                    }
                  >
                    Add Day Stay Rate
                  </AddLink>
                )}

                {nightRate ? (
                  <PackageSection
                    title="Night Stay Rate"
                    action={
                      <RateActions
                        kind="night"
                        packageId={item.id}
                        businessId={businessId}
                        onDeleted={refreshPackages}
                        onEdit={() =>
                          navigate(`/hourly/room-rate/${item.id}/night-rate`)
                        }
                      />
                    }
                  >
                    <div className="space-y-2">
                      {nightRate.start_time && nightRate.end_time ? (
                        <GreenRow icon={<ClockCircleOutlined />}>
                          {formatTimeLabel(nightRate.start_time)} –{" "}
                          {formatTimeLabel(nightRate.end_time)}
                        </GreenRow>
                      ) : null}
                      <GreenRow icon={<MoneyCollectOutlined />}>
                        {formatMoney(
                          nightRate.price,
                          nightRate.currency || "MMK",
                        )}
                      </GreenRow>
                      {typeof nightRate.breakfast_included === "boolean" ? (
                        <GreenRow icon={<CoffeeOutlined />}>
                          {nightRate.breakfast_included
                            ? "Breakfast Included"
                            : "No Breakfast"}
                        </GreenRow>
                      ) : null}
                    </div>
                  </PackageSection>
                ) : (
                  <AddLink
                    onClick={() =>
                      navigate(`/hourly/room-rate/${item.id}/night-rate`)
                    }
                  >
                    Add Night Stay Rate
                  </AddLink>
                )}

                {hourlyRates.length > 0 ? (
                  <PackageSection
                    title="Hourly Rate"
                    action={
                      <ActionLink
                        underline
                        onClick={() =>
                          navigate(`/hourly/room-rate/${item.id}/hourly-rate`)
                        }
                      >
                        Add
                      </ActionLink>
                    }
                  >
                    <div className="space-y-3">
                      {hourlyRates.map((rate, rateIndex) => {
                        const prices = (
                          Array.isArray(rate?.prices) ? rate.prices : []
                        ).filter((price) => price && price.hours != null);

                        return (
                          <div
                            key={rate?.id ?? rateIndex}
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0 space-y-2">
                                {rate?.available_24_hours ? (
                                  <GreenRow icon={<ClockCircleOutlined />}>
                                    Available 24 hours
                                  </GreenRow>
                                ) : rate?.start_time && rate?.end_time ? (
                                  <GreenRow icon={<ClockCircleOutlined />}>
                                    {formatTimeLabel(rate.start_time)} –{" "}
                                    {formatTimeLabel(rate.end_time)}
                                  </GreenRow>
                                ) : null}
                                {prices.length > 0 ? (
                                  prices.map((price) => (
                                    <div
                                      key={price.hours}
                                      className="flex items-center gap-2 text-green-600 text-sm font-medium"
                                    >
                                      <Bullet />
                                      <span>{price.hours} hrs :</span>
                                      <span className="ml-auto">
                                        {formatMoney(
                                          price.price,
                                          rate?.currency || "MMK",
                                        )}
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <EmptyText>No prices set.</EmptyText>
                                )}
                              </div>
                              <RateActions
                                kind="hourly"
                                packageId={item.id}
                                businessId={businessId}
                                onDeleted={refreshPackages}
                                rate_id={rate?.id}
                                onEdit={() =>
                                  navigate(
                                    rate?.id
                                      ? `/hourly/room-rate/${item.id}/hourly-rate/${rate.id}`
                                      : `/hourly/room-rate/${item.id}/hourly-rate`,
                                  )
                                }
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </PackageSection>
                ) : (
                  <AddLink
                    onClick={() =>
                      navigate(`/hourly/room-rate/${item.id}/hourly-rate`)
                    }
                  >
                    Add Hourly Rate
                  </AddLink>
                )}
              </section>
            );
          })}
        </div>
      )}

      <SelectRoomTypesModal
        open={roomTypePackageId != null}
        onClose={() => setRoomTypePackageId(null)}
        businessId={businessId}
        packageId={roomTypePackageId}
      />
    </>
  );
};

export default HourlyPackageList;
