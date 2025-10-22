// src/components/PageTitle.tsx
import { Typography } from "@mui/material";
import React from "react";

interface PageTitleProps {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const PageTitle: React.FC<PageTitleProps> = ({ children, icon }) => {
  return (
    <Typography
      variant="h4"
      gutterBottom
      sx={{
        fontWeight: 600,
        mb: 4,
        color: "primary.main",
        display: "flex",
        alignItems: "center",
        gap: 1,
      }}
    >
      {icon}
      {children}
    </Typography>
  );
};
