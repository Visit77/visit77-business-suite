import React, { useEffect, useState } from "react";
import { LeftOutlined } from "@ant-design/icons";
import { message } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import * as _ from "lodash-es";
import HourlyRateForm from "../components/form/HourlyRateForm";
import PageLoading from "../components/PageLoading";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  getHourlyRates,
  getOneHourlyPackage,
  hourlyPackageSelector,
  saveHourlyRates,
} from "../store/slices/hourlyPackageSlice";
import {
  HOUR_RATE_SLOTS,
  apiErrorMessage,
  extractRateList,
  getHourlyRatesList,
  isEmptyRate,
} from "../utils/hourlyRates";

const DEFAULT_VALUES = {
  available_24_hours: true,
  start_time: "08:00",
  end_time: "17:00",
};

const buildInitialValues = (existingRate) => {
  const values = { ...DEFAULT_VALUES };

  if (existingRate) {
    values.available_24_hours = Boolean(existingRate.available_24_hours);
    values.start_time = existingRate.start_time || DEFAULT_VALUES.start_time;
    values.end_time = existingRate.end_time || DEFAULT_VALUES.end_time;

    const prices = Array.isArray(existingRate.prices)
      ? existingRate.prices
      : [];
    prices.forEach((item) => {
      if (item?.hours) {
        values[`hours_${item.hours}`] = item.price;
      }
    });
  }

  return values;
};

const SetHourlyRate = () => {
  const { id, rate_id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId);
  const { details } = useSelector(hourlyPackageSelector);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialValues, setInitialValues] = useState(DEFAULT_VALUES);
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (!businessId || !id) return;

    let cancelled = false;
    setFetching(true);

    Promise.all([
      dispatch(getOneHourlyPackage({ business_id: businessId, id })),
      dispatch(getHourlyRates({ business_id: businessId, packageId: id })),
    ]).then(([pkgRes, rateRes]) => {
      if (cancelled) return;

      const pkg = _.endsWith(pkgRes.type, "fulfilled")
        ? pkgRes.payload?.data || pkgRes.payload
        : null;
      const rateList = [
        ...extractRateList(
          _.endsWith(rateRes.type, "fulfilled") ? rateRes.payload : null,
        ),
        ...getHourlyRatesList(pkg),
      ];
      // Editing loads exactly the rate in the URL; creating stays on defaults.
      const existingRate = rate_id
        ? rateList.find((rate) => String(rate?.id) === String(rate_id)) || null
        : null;

      setIsEdit(Boolean(rate_id));
      setInitialValues(buildInitialValues(existingRate));
      setFetching(false);
    });

    return () => {
      cancelled = true;
    };
  }, [businessId, dispatch, id, rate_id]);

  const handleFinish = (values) => {
    const prices = HOUR_RATE_SLOTS.filter(
      (hours) => !isEmptyRate(values[`hours_${hours}`]),
    ).map((hours) => ({
      hours,
      price: Number(values[`hours_${hours}`]),
    }));

    const payload = {
      available_24_hours: Boolean(values.available_24_hours),
      currency: "MMK",
      prices,
    };

    if (!values.available_24_hours) {
      payload.start_time = values.start_time;
      payload.end_time = values.end_time;
    }

    setLoading(true);
    dispatch(
      saveHourlyRates({
        business_id: businessId,
        packageId: id,
        rate_id: rate_id,
        data: payload,
        isEdit,
      }),
    ).then((res) => {
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success(
          isEdit ? "Hourly rate updated." : "Hourly rate created.",
        );
        navigate("/hourly/room-rate");
      } else {
        message.error(
          apiErrorMessage(res.payload, "Failed to save hourly rate."),
        );
      }
    });
  };

  if (fetching) {
    return <PageLoading message="Loading hourly rate..." fullScreen={false} />;
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate("/hourly/room-rate")}
        className="flex items-center gap-2 text-neutral-800 bg-transparent border-0 cursor-pointer mb-4 p-0"
      >
        <LeftOutlined />
        <span className="font-semibold text-lg">Set Hourly Rate</span>
      </button>
      {details?.name ? (
        <p className="text-neutral-500 text-sm mb-6">{details.name}</p>
      ) : null}
      <HourlyRateForm
        handleFinish={handleFinish}
        initialValues={initialValues}
        loading={loading}
        notes={[
          "Rates must be continuous up to 6 Hours.",
          "Example: starting at 4 Hours requires 4, 5 and 6 Hours.",
        ]}
      />
    </div>
  );
};

export default SetHourlyRate;
