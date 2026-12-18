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
  saveHourlyDayRate,
} from "../store/slices/hourlyPackageSlice";
import {
  apiErrorMessage,
  extractRatePayload,
  getDayRate,
  getNightRate,
  timesOverlap,
} from "../utils/hourlyRates";

const DEFAULT_VALUES = {
  start_time: "08:00",
  end_time: "17:00",
  price: undefined,
};

const SetHourlyDayRate = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const businessId = useSelector(selectBusinessId);
  const { details } = useSelector(hourlyPackageSelector);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [initialValues, setInitialValues] = useState(DEFAULT_VALUES);
  const [nightRate, setNightRate] = useState(null);
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    if (!businessId || !id) return;

    let cancelled = false;
    setFetching(true);

    Promise.all([
      dispatch(getOneHourlyPackage({ business_id: businessId, id })),
      dispatch(getHourlyDayRate({ business_id: businessId, packageId: id })),
      dispatch(getHourlyNightRate({ business_id: businessId, packageId: id })),
    ]).then(([pkgRes, dayRes, nightRes]) => {
      if (cancelled) return;

      const pkg = _.endsWith(pkgRes.type, "fulfilled")
        ? pkgRes.payload?.data || pkgRes.payload
        : null;
      const existingDay =
        extractRatePayload(
          _.endsWith(dayRes.type, "fulfilled") ? dayRes.payload : null,
        ) || getDayRate(pkg);
      const existingNight =
        extractRatePayload(
          _.endsWith(nightRes.type, "fulfilled") ? nightRes.payload : null,
        ) || getNightRate(pkg);

      setNightRate(existingNight);
      setIsEdit(Boolean(existingDay));
      if (existingDay) {
        setInitialValues({
          start_time: existingDay.start_time || DEFAULT_VALUES.start_time,
          end_time: existingDay.end_time || DEFAULT_VALUES.end_time,
          price: existingDay.price,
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
      nightRate &&
      timesOverlap(
        values.start_time,
        values.end_time,
        nightRate.start_time,
        nightRate.end_time,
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
    };

    setLoading(true);
    dispatch(
      saveHourlyDayRate({
        business_id: businessId,
        packageId: id,
        data: payload,
        isEdit,
      }),
    ).then((res) => {
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Day stay rate saved.");
        navigate("/hourly/room-rate");
      } else {
        message.error(apiErrorMessage(res.payload, "Failed to save day rate."));
      }
    });
  };

  if (fetching) {
    return (
      <PageLoading message="Loading day stay rate..." fullScreen={false} />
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
        <span className="font-semibold text-lg">Set Day Stay Rate</span>
      </button>
      {details?.name ? (
        <p className="text-neutral-500 text-sm mb-6">{details.name}</p>
      ) : null}
      <HourlyStayRateForm
        handleFinish={handleFinish}
        initialValues={initialValues}
        loading={loading}
        notes={["Day Rate and Night Rate cannot overlap."]}
      />
    </div>
  );
};

export default SetHourlyDayRate;
