import React, { useState } from "react";
import HourlyPackageForm from "../components/form/HourlyPackageForm";
import { message } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import { useNavigate } from "react-router-dom";
import { createHourlyPackage } from "../store/slices/hourlyPackageSlice";
import * as _ from "lodash-es";

const CreateHourlyPackage = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleFinish = (values) => {
    const payload = {
      name: values.name,
      currency: values.currency,
      cleaning_minutes: Number(values.cleaning_minutes) || 0,
      is_active: Boolean(values.is_active),
    };

    setLoading(true);
    dispatch(
      createHourlyPackage({
        business_id: businessId,
        data: payload,
      }),
    ).then((res) => {
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Hourly package created successfully.");
        navigate(-1);
      }
    });
  };

  return (
    <div>
      <h1 className="text-lg font-bold text-gray-900 mb-4">
        Create Hourly Package
      </h1>
      <HourlyPackageForm handleFinish={handleFinish} loading={loading} />
    </div>
  );
};

export default CreateHourlyPackage;
