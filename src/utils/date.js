import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";

// dayjs is antd's date library too — configuring it here keeps every
// `format("L")` / `format("LT")` call identical to the old moment behaviour.
dayjs.extend(localizedFormat);

export default dayjs;
