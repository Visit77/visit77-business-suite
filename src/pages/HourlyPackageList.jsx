import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../store/slices/businessSlice";
import {
  deleteHourlyPackage,
  getHourlyPackages,
  hourlyPackageSelector,
} from "../store/slices/hourlyPackageSlice";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, message, Tag } from "antd";
import { useNavigate } from "react-router-dom";
import DeleteConfirmModal from "../components/modal/DeleteConfirmModal";
import PageLoading from "../components/PageLoading";
import * as _ from "lodash-es";

const HourlyPackageList = () => {
  const businessId = useSelector(selectBusinessId);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: packages = [], isPending } = useSelector(hourlyPackageSelector);

  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState();

  useEffect(() => {
    if (businessId) {
      dispatch(getHourlyPackages({ business_id: businessId }));
    }
  }, [businessId, dispatch]);

  if (isPending) {
    return <PageLoading message="Loading packages..." fullScreen={false} />;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h1 className="font-semibold text-lg text-gray-900 m-0">
          Hourly Packages
        </h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          className="h-9 md:h-10 rounded-xl bg-primary hover:bg-primary-container font-semibold border-none text-xs md:text-sm"
          onClick={() => navigate("/hourly-packages/create")}
        >
          Add Package
        </Button>
      </div>

      {packages.length === 0 ? (
        <div className="text-sm font-medium text-gray-500 py-8 text-center border border-dashed border-gray-200 rounded-xl">
          No hourly packages yet. Create one to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {packages.map((item) => (
            <Card
              key={item.id}
              className="border border-gray-200 rounded-xl shadow-sm bg-white"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="font-bold text-gray-900 text-base m-0">
                    {item.name}
                  </p>
                  <p className="text-gray-600 text-sm m-0">
                    Currency — {item.currency || "MMK"}
                  </p>
                  <p className="text-gray-600 text-sm m-0">
                    Cleaning — {item.cleaning_minutes ?? 0} minutes
                  </p>
                  <Tag color={item.is_active ? "green" : "default"}>
                    {item.is_active ? "Active" : "Inactive"}
                  </Tag>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/hourly-packages/${item.id}/update`)
                    }
                    className="text-primary-900 hover:text-primary-700 bg-transparent border-0 cursor-pointer text-base"
                  >
                    <EditOutlined />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPackage(item);
                      setIsModalOpen(true);
                    }}
                    className="text-red-500 hover:text-red-700 bg-transparent border-0 cursor-pointer text-base"
                  >
                    <DeleteOutlined />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={() => {
          setIsDeleting(true);
          dispatch(
            deleteHourlyPackage({
              business_id: businessId,
              id: selectedPackage?.id,
            }),
          ).then((response) => {
            setIsDeleting(false);
            setIsModalOpen(false);
            setSelectedPackage();
            if (_.endsWith(response.type, "fulfilled")) {
              message.success("Package deleted successfully.");
            } else {
              message.error("Failed to delete package.");
            }
          });
        }}
        loading={isDeleting}
        title={`Delete ${selectedPackage?.name}?`}
      />
    </>
  );
};

export default HourlyPackageList;
