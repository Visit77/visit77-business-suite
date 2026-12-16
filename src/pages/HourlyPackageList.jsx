import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  createHourlyPackage,
  getHourlyPackages,
  hourlyPackageSelector,
  removeHourlyDayRate,
  removeHourlyNightRate,
} from "../store/slices/hourlyPackageSlice";
import { EditOutlined, PlusOutlined } from "@ant-design/icons";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import PageLoading from "../components/PageLoading";
import * as _ from "lodash-es";
import {
  formatMoney,
  formatTimeLabel,
  getDayRate,
  getHourlyRate,
  getNightRate,
  getRoomTypes,
} from "../utils/hourlyRates";
import DeleteConfirmModal from "../components/modal/DeleteConfirmModal";

const ActionLink = ({ children, onClick, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    className={`${className} block text-[#3730a3] hover:text-[#312e81] bg-transparent border-0 cursor-pointer text-sm font-medium py-1 px-0 text-left`}
  >
    {children}
  </button>
);

const RateSummary = ({
  title,
  rate,
  packageId,
  businessId,
  onEdit,
  onDeleted,
  type,
}) => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!businessId || !packageId || isDeleting) return;
    setIsDeleting(true);

    const thunk =
      rate?.kind === "day" ? removeHourlyDayRate : removeHourlyNightRate;

    try {
      const response = await dispatch(
        thunk({
          business_id: businessId,
          packageId,
        }),
      );
      if (_.endsWith(response.type, "fulfilled")) {
        message.success("Success");
        setIsModalOpen(false);
        onDeleted?.();
      } else {
        const errMsg =
          response.payload?.message ||
          response.payload?.detail ||
          (typeof response.payload === "string" ? response.payload : "Error");
        message.error(errMsg);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3 mb-2">
      <div className="flex justify-between items-start gap-3">
        <div>
          <p className="font-semibold text-gray-900 text-sm m-0 mb-1">
            {title}
          </p>
          <p className="text-gray-700 text-sm m-0">
            {formatMoney(rate.price, rate.currency || "MMK")}
          </p>
          {rate.start_time && rate.end_time ? (
            <p className="text-gray-500 text-sm m-0">
              {formatTimeLabel(rate.start_time)} –{" "}
              {formatTimeLabel(rate.end_time)}
            </p>
          ) : null}
          {rate?.kind === "night" && (
            <>
              {rate.breakfast_included === true ? (
                <p className="text-gray-500 text-sm m-0">Breakfast included</p>
              ) : rate.breakfast_included === false ? (
                <p className="text-gray-500 text-sm m-0">No breakfast</p>
              ) : null}
            </>
          )}
        </div>
        <div className="flex items-center">
          <ActionLink onClick={onEdit}>Edit</ActionLink>
          <ActionLink
            onClick={() => setIsModalOpen(true)}
            className="text-red-800 ml-3"
          >
            Delete
          </ActionLink>
        </div>
      </div>
      <DeleteConfirmModal
        open={isModalOpen}
        onClose={() => !isDeleting && setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
        title={
          <>
            Delete <span className="capitalize">{type}</span>?
          </>
        }
      />
    </div>
  );
};

const HourlyPackageList = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: packages = [], isPending } = useSelector(hourlyPackageSelector);
  const [creating, setCreating] = useState(false);

  const refreshPackages = () => {
    if (businessId) {
      dispatch(getHourlyPackages({ business_id: businessId }));
    }
  };

  useEffect(() => {
    refreshPackages();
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

  const handleComingSoon = (label) => {
    message.info(`${label} setup is not available yet.`);
  };

  if (isPending && packages.length === 0) {
    return <PageLoading message="Loading packages..." fullScreen={false} />;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-semibold text-lg text-gray-900 m-0">Room Rate</h1>
      </div>

      {packages.length === 0 ? (
        <div className="text-sm font-medium text-gray-500 py-8 text-center border border-dashed border-gray-200 rounded-xl">
          No time-slot packages yet. Add one to get started.
        </div>
      ) : (
        <div>
          {packages.map((item) => {
            const roomTypes = getRoomTypes(item);
            const dayRate = getDayRate(item);
            const nightRate = getNightRate(item);
            const hourlyRate = getHourlyRate(item);

            return (
              <section
                key={item.id}
                className="border-b border-gray-200 py-5 first:pt-0"
              >
                <div className="flex justify-between items-start gap-3 mb-3">
                  <h2 className="font-bold text-gray-900 text-base m-0">
                    {item.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/hourly-packages/${item.id}/update`)
                    }
                    className="text-gray-500 hover:text-gray-800 bg-transparent border-0 cursor-pointer text-base"
                    aria-label={`Edit ${item.name}`}
                  >
                    <EditOutlined />
                  </button>
                </div>

                {roomTypes.length > 0 ? (
                  <div className="rounded-xl border border-gray-200 bg-[#f8f9fc] px-4 py-3 mb-2">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm m-0 mb-1">
                          Room Type
                        </p>
                        <ul className="m-0 pl-4 text-sm text-gray-700">
                          {roomTypes.map((roomType) => (
                            <li key={roomType.id || roomType.name}>
                              {roomType.name || roomType.title || "Room type"}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <ActionLink onClick={() => handleComingSoon("Room type")}>
                        Edit
                      </ActionLink>
                    </div>
                  </div>
                ) : (
                  <ActionLink onClick={() => handleComingSoon("Room type")}>
                    Add Room Type
                  </ActionLink>
                )}

                {dayRate ? (
                  <RateSummary
                    title="Day Stay Rate"
                    rate={dayRate}
                    packageId={item.id}
                    businessId={businessId}
                    type="day-rate"
                    onDeleted={refreshPackages}
                    onEdit={() =>
                      navigate(`/hourly-packages/${item.id}/day-rate`)
                    }
                  />
                ) : (
                  <ActionLink
                    onClick={() =>
                      navigate(`/hourly-packages/${item.id}/day-rate`)
                    }
                  >
                    Add Day Stay Rate
                  </ActionLink>
                )}

                {nightRate ? (
                  <RateSummary
                    title="Night Stay Rate"
                    rate={nightRate}
                    packageId={item.id}
                    businessId={businessId}
                    type="night-rate"
                    onDeleted={refreshPackages}
                    onEdit={() =>
                      navigate(`/hourly-packages/${item.id}/night-rate`)
                    }
                  />
                ) : (
                  <ActionLink
                    onClick={() =>
                      navigate(`/hourly-packages/${item.id}/night-rate`)
                    }
                  >
                    Add Night Stay Rate
                  </ActionLink>
                )}

                {hourlyRate ? (
                  <RateSummary
                    title="Hourly Rate"
                    rate={hourlyRate}
                    packageId={item.id}
                    businessId={businessId}
                    onDeleted={refreshPackages}
                    onEdit={() => handleComingSoon("Hourly rate")}
                  />
                ) : (
                  <ActionLink onClick={() => handleComingSoon("Hourly rate")}>
                    Add Hourly Rate
                  </ActionLink>
                )}
              </section>
            );
          })}
        </div>
      )}

      <div className="max-w-xl flex justify-center mt-6">
        <button
          type="button"
          onClick={handleCreatePackage}
          disabled={creating}
          className="w-12 h-12 rounded-xl border border-gray-300 text-gray-500 hover:text-[#3730a3] hover:border-[#3730a3] bg-white cursor-pointer text-xl flex items-center justify-center disabled:opacity-50"
          aria-label="Add package"
        >
          <PlusOutlined />
        </button>
      </div>
    </>
  );
};

export default HourlyPackageList;
