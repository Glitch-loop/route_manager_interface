"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, Checkbox, FormControlLabel, FormGroup, Paper, Popper } from "@mui/material";
import CheckboxPickerItemInterface from "@/shared/components/CheckboxPicker/interfaces/CheckboxPickerItemInterface";


type CheckboxPickerProps = {
  items: CheckboxPickerItemInterface[];
  onSelectItem: (idItem: string) => void;
  onUnselectItem: (idItem: string) => void;
} & (
  | { mode?: "floating"; anchorEl: HTMLElement | null }
  | { mode: "inline"; anchorEl?: never }
);

export default function CheckboxPicker({
  items,
  anchorEl,
  onSelectItem,
  onUnselectItem,
  mode = "floating",
}: CheckboxPickerProps) {
  const [open, setOpen] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const clearCloseTimeout = useCallback(() => {
    if (closeTimeout.current !== null) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimeout();
    closeTimeout.current = setTimeout(() => {
      closeTimeout.current = null;
      if (!anchorEl?.matches(":hover") && !menuRef.current?.matches(":hover")) {
        setOpen(false);
      }
    }, 500);
  }, [anchorEl, clearCloseTimeout]);

  useEffect(() => {
    if (mode === "inline") {
      setOpen(false);
      return;
    }

    const handleEnter = () => {
      clearCloseTimeout();
      setOpen(true);
    };

    setOpen(Boolean(anchorEl?.matches(":hover")));
    anchorEl?.addEventListener("mouseenter", handleEnter);
    anchorEl?.addEventListener("mouseleave", scheduleClose);

    return () => {
      anchorEl?.removeEventListener("mouseenter", handleEnter);
      anchorEl?.removeEventListener("mouseleave", scheduleClose);
      clearCloseTimeout();
    };
  }, [mode, anchorEl, clearCloseTimeout, scheduleClose]);

  const content = (
      <Paper
        ref={menuRef}
        elevation={mode === "inline" ? 0 : 8}
        onMouseEnter={mode === "floating" ? clearCloseTimeout : undefined}
        onMouseLeave={mode === "floating" ? scheduleClose : undefined}
        sx={{
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          minWidth: 0,
          maxWidth: "100%",
          width: mode === "inline" ? "100%" : undefined,
          maxHeight: 320,
          overflow: "hidden",
          backgroundColor: mode === "inline" ? "transparent" : undefined,
          backgroundImage: mode === "inline" ? "none" : undefined,
          px: 2,
          py: 1,
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Button
            size="small"
            disabled={!items.some((item) => !item.selecteditem)}
            onClick={() => items.filter((item) => !item.selecteditem).forEach((item) => onSelectItem(item.idItem))}
          >
            Seleccionar todos
          </Button>
          <Button
            size="small"
            disabled={!items.some((item) => item.selecteditem)}
            onClick={() => items.filter((item) => item.selecteditem).forEach((item) => onUnselectItem(item.idItem))}
          >
            Deseleccionar todos
          </Button>
        </Box>
        {items.length === 0 ? (
          <span>No hay elementos disponibles</span>
        ) : (
          <FormGroup sx={{ flexWrap: "nowrap", minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            {items.map((item) => (
              <FormControlLabel
                key={item.idItem}
                label={item.itemName}
                sx={{ ml: 0, mr: 0, flexShrink: 0, "& .MuiFormControlLabel-label": { minWidth: 0, overflowWrap: "anywhere" } }}
                control={
                  <Checkbox
                    checked={item.selecteditem}
                    onChange={(event) => {
                      if (event.target.checked) onSelectItem(item.idItem);
                      else onUnselectItem(item.idItem);
                    }}
                    size="small"
                  />
                }
              />
            ))}
          </FormGroup>
        )}
      </Paper>
  );

  if (mode === "inline") return content;

  return (
    <Popper open={Boolean(anchorEl) && open} anchorEl={anchorEl} placement="right-start" style={{ zIndex: 1301 }}>
      {content}
    </Popper>
  );
}