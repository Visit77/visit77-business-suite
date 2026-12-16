import React, { useState } from "react";
import { message, Modal } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../../store/slices/businessSlice";
import { checkOutRoom } from "../../store/slices/actionSlice";
import { getOneRoom } from "../../store/slices/roomBoardSlice";
import * as _ from "lodash-es";
import dayjs from "../../utils/date";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";

const CheckOutModal = ({
  isCheckOutModalOpen,
  setIsCheckOutModalOpen,
  data,
}) => {
  const dispatch = useDispatch();
  const businessId = useSelector(selectBusinessId);
  const [loading, setLoading] = useState(false);

  const handleOk = () => {
    try {
      dispatch(
        checkOutRoom({
          booking_id: data?.current_booking?.id,
          business_id: businessId,
        }),
      ).then((res) => {
        if (_.endsWith(res.type, "fulfilled")) {
          message.success("Success");
          setLoading(false);
          dispatch(
            getOneRoom({
              business_id: businessId,
              date: dayjs().format("YYYY-MM-DD"),
              id: data?.id,
            }),
          );
        } else if (_.endsWith(res.type, "rejected")) {
          setLoading(false);
        }
      });

      setIsCheckOutModalOpen(false);
    } catch {
      //   message.error("တစ်ခုခု မှားယွင်းနေပါသည်။");
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = () => {
    setIsCheckOutModalOpen(false);
  };
  return (
    <>
      <Modal
        title={
          <div className=" flex">
            <HugeiconsIcon icon={Alert02Icon} className=" text-warning-500!" />
            &nbsp;Check Out Room
          </div>
        }
        closable={{ "aria-label": "Custom Close Button" }}
        open={isCheckOutModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={loading}
        okButtonProps={{ disabled: loading }}
        cancelButtonProps={{ disabled: loading }}
        className=" font-semibold!"
      >
        <div className=" font-bold! text-lg ">
          Do you want to check out the&nbsp;
          <span className=" text-primary-500">#{data?.room_number}</span> room
          ?.
        </div>
      </Modal>
    </>
  );
};
export default CheckOutModal;
