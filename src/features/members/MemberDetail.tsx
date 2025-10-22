//src/features/members/MemberDetail.tsx
import React from "react";
import type { Member } from "./types";
import {
  Avatar,
  Box,
  Grid,
  Stack,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { formatUTCToLocalDateString } from "../../utils/dateUtils";

type Props = {
  member: Member | null;
  onClose: () => void;
};

const fieldDisplay = (label: string, value: React.ReactNode) => (
  <Typography variant="body2" component="div" sx={{ wordBreak: "break-word" }}>
    <strong>{label}:</strong> {value || "-"}
  </Typography>
);

const MemberDetail: React.FC<Props> = ({ member }) => {
  const theme = useTheme();
  const isSmUp = useMediaQuery(theme.breakpoints.up("sm"));

  if (!member) return null;

  const formatDateForDisplay = (dateString?: string | null) => {
    if (!dateString) return "-";

    const formatted = formatUTCToLocalDateString(dateString);
    if (!formatted) return "-";

    // Convertimos a formato local (DD/MM/YYYY)
    const [year, month, day] = formatted.split("-");
    return `${day}/${month}/${year}`;
  };

  return (
    <Box
      sx={{
        maxWidth: 480,
        mx: "auto",
        px: 2,
        py: 1,
      }}
    >
      <Stack spacing={1} alignItems="center">
        <Avatar
          src={member.photoUrl || undefined}
          alt={`${member.firstName} ${member.lastName}`}
          sx={{
            width: { xs: 72, sm: 100 },
            height: { xs: 72, sm: 100 },
            fontSize: { xs: 32, sm: 40 },
          }}
        >
          {!member.photoUrl && (member.firstName?.[0] || "?")}
        </Avatar>

        <Typography variant="h6" fontWeight="bold" textAlign="center">
          {member.firstName} {member.lastName}
        </Typography>
      </Stack>

      <Grid container spacing={1} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={6}>
          {fieldDisplay("RUT", member.rut)}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay("Teléfono", member.phone)}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay("Email", member.email)}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay("Dirección", member.address)}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay(
            "Fecha de nacimiento",
            formatDateForDisplay(member.birthDate)
          )}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay(
            "Fecha de incorporación",
            formatDateForDisplay(member.incorporationDate)
          )}
        </Grid>
        <Grid item xs={12} sm={6}>
          {fieldDisplay(
            "Fecha de bautismo",
            formatDateForDisplay(member.baptismDate)
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default MemberDetail;
