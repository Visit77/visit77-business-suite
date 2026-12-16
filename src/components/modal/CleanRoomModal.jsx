import React, { useState } from "react";
import { message, Modal } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { selectBusinessId } from "../../store/slices/businessSlice";
import { updateRoomStatus } from "../../store/slices/actionSlice";
import { getOneRoom } from "../../store/slices/roomBoardSlice";
import * as _ from "lodash-es";
import dayjs from "../../utils/date";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon } from "@hugeicons/core-free-icons";

const CleanRoomModal = ({ isCleanModalOpen, setIsCleanModalOpen, data }) => {
  const dispatch = useDispatch();
  const businessId = useSelector(selectBusinessId);
  const [loading, setLoading] = useState(false);

  const handleOk = () => {
    try {
      dispatch(
        updateRoomStatus({
          id: data?.id,
          business_id: businessId,
          data: { status: "vacant", note: "Available" },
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

      setIsCleanModalOpen(false);
    } catch {
      //   message.error("တစ်ခုခု မှားယွင်းနေပါသည်။");
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = () => {
    setIsCleanModalOpen(false);
  };
  return (
    <>
      <Modal
        title={
          <div className=" flex">
            <HugeiconsIcon icon={Alert02Icon} className=" text-warning-500!" />
            &nbsp;Clean Room
          </div>
        }
        closable={{ "aria-label": "Custom Close Button" }}
        open={isCleanModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={loading}
        okButtonProps={{ disabled: loading }}
        cancelButtonProps={{ disabled: loading }}
        className=" font-semibold!"
      >
        <div className=" font-semibold text-lg ">
          Do you want to clean the&nbsp;
          <span className=" text-primary-500">#{data?.room_number}</span> room
          ?.
        </div>
      </Modal>
    </>
  );
};
export default CleanRoomModal;
