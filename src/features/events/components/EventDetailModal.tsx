// features/event/components/EventDetailModal.tsx
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Chip,
  Divider,
} from "@mui/material";
import { Close, CalendarToday, LocationOn } from "@mui/icons-material";
import type { Event } from "../types/event.types";

interface Props {
  event: Event;
  isOpen: boolean;
  onClose: () => void;
}

export const EventDetailModal: React.FC<Props> = ({
  event,
  isOpen,
  onClose,
}) => {
  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "No especificada";
    return new Date(dateString).toLocaleString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={isOpen} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h5">{event.title}</Typography>
          <Button onClick={onClose}>
            <Close />
          </Button>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box display="flex" flexDirection="column" gap={3}>
          {/* Imagen */}
          {event.imageUrl && (
            <img
              src={event.imageUrl}
              alt={event.title}
              style={{
                width: "100%",
                maxHeight: 300,
                objectFit: "cover",
                borderRadius: 8,
              }}
            />
          )}

          {/* Información básica */}
          <Box display="flex" flexDirection="column" gap={1}>
            <Box display="flex" alignItems="center" gap={1}>
              <CalendarToday color="action" fontSize="small" />
              <Typography variant="body1">
                <strong>Fecha:</strong> {formatDateTime(event.date)}
              </Typography>
            </Box>

            {event.location && (
              <Box display="flex" alignItems="center" gap={1}>
                <LocationOn color="action" fontSize="small" />
                <Typography variant="body1">
                  <strong>Ubicación:</strong> {event.location}
                </Typography>
              </Box>
            )}

            <Box display="flex" gap={1} alignItems="center">
              <Typography variant="body1">
                <strong>Estado:</strong>
              </Typography>
              {event.featured && (
                <Chip label="Destacado" color="primary" size="small" />
              )}
            </Box>
          </Box>

          <Divider />

          {/* Descripción */}
          {event.description && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Descripción
              </Typography>
              <Typography variant="body2" style={{ whiteSpace: "pre-wrap" }}>
                {event.description}
              </Typography>
            </Box>
          )}

          {/* Organizador */}
          {event.organizer && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Organizador
              </Typography>
              <Typography variant="body2">
                {event.organizer.firstName} {event.organizer.lastName}
              </Typography>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button variant="contained" onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};
