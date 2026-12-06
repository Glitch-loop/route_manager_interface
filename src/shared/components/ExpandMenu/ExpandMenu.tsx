"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, Checkbox, FormControlLabel, FormGroup, Paper, Popper } from "@mui/material";
import ExpandMenuItemInterface from "@/shared/components/ExpandMenu/interfaces/ExpandMenuItemInterface";


type ExpandMenuType = {
  items: ExpandMenuItemInterface[];
  anchorEl: HTMLElement | null;
  onSelectItem: (idItem: string) => void;
  onUnselectItem: (idItem: string) => void;
}

export default function ExpandMenu({
  items,
  anchorEl,
  onSelectItem,
  onUnselectItem,
}: ExpandMenuType) {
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
  }, [anchorEl, clearCloseTimeout, scheduleClose]);

  return (
    <Popper open={Boolean(anchorEl) && open} anchorEl={anchorEl} placement="right-start" style={{ zIndex: 1301 }}>
      <Paper
        ref={menuRef}
        elevation={8}
        onMouseEnter={clearCloseTimeout}
        onMouseLeave={scheduleClose}
        sx={{ display: "flex", flexDirection: "column", maxHeight: 320, overflow: "hidden", px: 2, py: 1 }}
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
          <FormGroup sx={{ minHeight: 0, overflowY: "auto" }}>
            {items.map((item) => (
              <FormControlLabel
                key={item.idItem}
                label={item.itemName}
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
    </Popper>
  );
}