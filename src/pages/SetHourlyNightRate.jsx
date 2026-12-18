import React, { useEffect, useState } from "react";
import { LeftOutlined } from "@ant-design/icons";
import { message } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import * as _ from "lodash-es";
import HourlyStayRateForm from "../components/form/HourlyStayRateForm";
import PageLoading from "../components/PageLoading";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  getHourlyDayRate,
  getHourlyNightRate,
  getOneHourlyPackage,
  hourlyPackageSelector,
  saveHourlyNightRate,
} from "../store/slices/hourlyPackageSlice";
import {
  apiErrorMessage,
  extractRatePayload,
  getDayRate,
  getNightRate,
  timesOverlap,
} from "../utils/hourlyRates";

const DEFAULT_VALUES = {
  start_time: "19:00",
  end_time: "07:00",
  price: undefined,
  breakfast_included: "no",
};

const SetHourlyNightRate = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId);
  const { details } = useSelector(hourlyPackageSelector);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialValues, setInitialValues] = useState(DEFAULT_VALUES);
  const [dayRate, setDayRate] = useState(null);
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (!businessId || !id) return;

    let cancelled = false;
    setFetching(true);

    Promise.all([
      dispatch(getOneHourlyPackage({ business_id: businessId, id })),
      dispatch(getHourlyNightRate({ business_id: businessId, packageId: id })),
      dispatch(getHourlyDayRate({ business_id: businessId, packageId: id })),
    ]).then(([pkgRes, nightRes, dayRes]) => {
      if (cancelled) return;

      const pkg = _.endsWith(pkgRes.type, "fulfilled")
        ? pkgRes.payload?.data || pkgRes.payload
        : null;
      const existingNight =
        extractRatePayload(
          _.endsWith(nightRes.type, "fulfilled") ? nightRes.payload : null,
        ) || getNightRate(pkg);
      const existingDay =
        extractRatePayload(
          _.endsWith(dayRes.type, "fulfilled") ? dayRes.payload : null,
        ) || getDayRate(pkg);

      setDayRate(existingDay);
      setIsEdit(Boolean(existingNight));
      if (existingNight) {
        setInitialValues({
          start_time: existingNight.start_time || DEFAULT_VALUES.start_time,
          end_time: existingNight.end_time || DEFAULT_VALUES.end_time,
          price: existingNight.price,
          breakfast_included:
            existingNight.breakfast_included === true ? "yes" : "no",
        });
      }
      setFetching(false);
    });

    return () => {
      cancelled = true;
    };
  }, [businessId, dispatch, id]);

  const handleFinish = (values) => {
    if (
      dayRate &&
      timesOverlap(
        values.start_time,
        values.end_time,
        dayRate.start_time,
        dayRate.end_time,
      )
    ) {
      message.error("Day rate and night rate times cannot overlap.");
      return;
    }

    const payload = {
      start_time: values.start_time,
      end_time: values.end_time,
      price: Number(values.price),
      currency: "MMK",
      breakfast_included: values.breakfast_included === "yes",
    };

    setLoading(true);
    dispatch(
      saveHourlyNightRate({
        business_id: businessId,
        packageId: id,
        data: payload,
        isEdit,
      }),
    ).then((res) => {
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Night stay rate saved.");
        navigate("/hourly/room-rate");
      } else {
        message.error(
          apiErrorMessage(res.payload, "Failed to save night rate."),
        );
      }
    });
  };

  if (fetching) {
    return (
      <PageLoading message="Loading night stay rate..." fullScreen={false} />
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate("/hourly/room-rate")}
        className="flex items-center gap-2 text-neutral-800 bg-transparent border-0 cursor-pointer mb-4 p-0"
      >
        <LeftOutlined />
        <span className="font-semibold text-lg">Set Night Stay Rate</span>
      </button>
      {details?.name ? (
        <p className="text-neutral-500 text-sm mb-6">{details.name}</p>
      ) : null}
      <HourlyStayRateForm
        handleFinish={handleFinish}
        initialValues={initialValues}
        loading={loading}
        showBreakfast
        notes={[
          "Day Rate and Night Rate cannot overlap.",
          "Night Stay Rate must include No Breakfast or Breakfast Included.",
        ]}
      />
    </div>
  );
};

export default SetHourlyNightRate;
