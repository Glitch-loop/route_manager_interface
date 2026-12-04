import { workDayStatusType } from "@/app/consult_information/types/types"

import { WarningAmber } from "@mui/icons-material"
import { PlayCircleFilledOutlined } from "@mui/icons-material"

type AlertStatusProp = {
  alertType: workDayStatusType
}


function getIconColor(status: workDayStatusType): string {
  let color:string = "";
  if (status === "on-going") {
    color = "bg-blue-600 text-white";
  } else if (status === "with-problems") {
    color = "bg-orange-500 text-orange-950";
  }
  return color;
}

export default function AlertStatus({
  alertType
}: AlertStatusProp) {

  return (
    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${getIconColor(alertType)}`}>
      { alertType === "on-going" ? <PlayCircleFilledOutlined /> : <WarningAmber /> }
    </div>
  )
}