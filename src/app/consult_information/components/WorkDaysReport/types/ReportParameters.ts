import type { Dayjs } from "dayjs";

import type { UserDTO } from "@/shared/dtos/UserDTO";

export type ReportParameters = {
  vendors: UserDTO[];
  dates: Dayjs[];
};
