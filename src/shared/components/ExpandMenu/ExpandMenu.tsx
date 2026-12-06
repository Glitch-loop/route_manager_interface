"use client";

import { useEffect, useRef, useState } from "react";
import { Checkbox, FormControlLabel, FormGroup, Paper, Popper } from "@mui/material";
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

  useEffect(() => {
    const clearCloseTimeout = () => {
      if (closeTimeout.current !== null) {
        clearTimeout(closeTimeout.current);
        closeTimeout.current = null;
      }
    };
    const handleEnter = () => {
      clearCloseTimeout();
      setOpen(true);
    };
    const handleLeave = () => {
      clearCloseTimeout();
      closeTimeout.current = setTimeout(() => setOpen(false), 150);
    };

    setOpen(Boolean(anchorEl?.matches(":hover")));
    anchorEl?.addEventListener("mouseenter", handleEnter);
    anchorEl?.addEventListener("mouseleave", handleLeave);

    return () => {
      anchorEl?.removeEventListener("mouseenter", handleEnter);
      anchorEl?.removeEventListener("mouseleave", handleLeave);
      clearCloseTimeout();
    };
  }, [anchorEl]);

  const handleMenuEnter = () => {
    if (closeTimeout.current !== null) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
  };

  const handleMenuLeave = () => {
    if (closeTimeout.current !== null) clearTimeout(closeTimeout.current);
    closeTimeout.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <Popper open={Boolean(anchorEl) && open} anchorEl={anchorEl} placement="right-start" style={{ zIndex: 1301 }}>
      <Paper
        elevation={8}
        onMouseEnter={handleMenuEnter}
        onMouseLeave={handleMenuLeave}
        sx={{ maxHeight: 320, overflowY: "auto", px: 2, py: 1 }}
      >
        {items.length === 0 ? (
          <span>No hay elementos disponibles</span>
        ) : (
          <FormGroup>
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