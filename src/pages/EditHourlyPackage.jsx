import React, { useEffect, useState } from "react";
import HourlyPackageForm from "../components/form/HourlyPackageForm";
import { message } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import { useNavigate, useParams } from "react-router-dom";
import {
  clearHourlyPackageDetails,
  getOneHourlyPackage,
  hourlyPackageSelector,
  updateHourlyPackage,
} from "../store/slices/hourlyPackageSlice";
import PageLoading from "../components/PageLoading";
import * as _ from "lodash-es";

const EditHourlyPackage = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  const { details, isPending } = useSelector(hourlyPackageSelector);

  useEffect(() => {
    if (businessId && id) {
      dispatch(getOneHourlyPackage({ business_id: businessId, id }));
    }

    return () => {
      dispatch(clearHourlyPackageDetails());
    };
  }, [businessId, dispatch, id]);

  const handleFinish = (values) => {
    const payload = {
      name: values.name,
      currency: values.currency,
      cleaning_minutes: Number(values.cleaning_minutes) || 0,
      is_active: Boolean(values.is_active),
    };

    setLoading(true);
    dispatch(
      updateHourlyPackage({
        business_id: businessId,
        id,
        data: payload,
      }),
    ).then((res) => {
      setLoading(false);
      if (_.endsWith(res.type, "fulfilled")) {
        message.success("Hourly package updated successfully.");
        navigate(-1);
      }
    });
  };

  if (isPending && !details?.id) {
    return <PageLoading message="Loading package..." fullScreen={false} />;
  }

  return (
    <div>
      <h1 className="text-lg font-bold text-gray-900 mb-4">
        Edit Hourly Package
      </h1>
      <HourlyPackageForm
        handleFinish={handleFinish}
        initialValues={details}
        isEdit
        loading={loading}
      />
    </div>
  );
};

export default EditHourlyPackage;
