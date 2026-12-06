
import React, { useState } from "react"
import { Tooltip, IconButton, TooltipProps } from "@mui/material"

type TooltupIconButton = {
  tooltipTitle: string;
  tooltipTitleCalloutShowed: string;
  tooltipProps: Partial<Omit<TooltipProps, "title">>;
  hexColorButton: string;
  hoverhHexColorButton: string;
  iconTextColorButton: string;
  onShowCallout: (newState: boolean) => void;
  icon: React.ReactNode;
  iconCallout: React.ReactNode;
  calloutShowed?: boolean;
}

export default function TooltipIconButton({
  tooltipTitle,
  tooltipTitleCalloutShowed,
  tooltipProps,
  hexColorButton,
  hoverhHexColorButton,
  iconTextColorButton,
  onShowCallout,
  icon,
  iconCallout,
  calloutShowed,
}: TooltupIconButton) {
  const [showCallout, setShowCallout] 
    = useState<boolean>(calloutShowed ?? false);

  const handleClickButton = (newState: boolean) => {
    setShowCallout(newState);
    onShowCallout(newState);
  }

  return(
    <Tooltip 
      title={showCallout ? tooltipTitle : tooltipTitleCalloutShowed}
      {...tooltipProps}
      >    
      <IconButton
        onClick={() => handleClickButton(!showCallout)}
        sx={{
          backgroundColor: hexColorButton,
          color: iconTextColorButton,
          '&:hover': {
              backgroundColor: hoverhHexColorButton,
          },
          width: 48,
          height: 48,
        }}>
          {showCallout ? icon : iconCallout}
      </IconButton>
    </Tooltip>   
  )
}