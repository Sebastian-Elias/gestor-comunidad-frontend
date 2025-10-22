// features/blog/components/DeleteConfirmationDialog.tsx
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { Close, Warning } from "@mui/icons-material";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  blogTitle: string;
  isLoading?: boolean;
}

export const DeleteConfirmationDialog: React.FC<Props> = ({
  open,
  onClose,
  onConfirm,
  blogTitle,
  isLoading = false,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <Warning color="warning" />
            <Typography variant="h6" fontWeight="bold">
              Confirmar eliminación
            </Typography>
          </Box>
          <IconButton onClick={onClose} disabled={isLoading}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography>
          ¿Estás seguro de que quieres eliminar el post{" "}
          <Typography component="span" fontWeight="bold" color="primary">
            "{blogTitle}"
          </Typography>
          ?
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={2}>
          Esta acción no se puede deshacer y el post será eliminado
          permanentemente.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose} variant="outlined" disabled={isLoading}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color="error"
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={16} /> : null}
        >
          {isLoading ? "Eliminando..." : "Eliminar"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
