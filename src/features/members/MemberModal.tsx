// src/features/members/MemberModal.tsx
import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box,
  styled,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { motion, AnimatePresence } from "framer-motion";

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    borderRadius: 12,
    boxShadow: theme.shadows[6],
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  padding: theme.spacing(2),
  paddingRight: theme.spacing(6),
  background: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  position: "sticky",
  top: 0,
  zIndex: 1,
  // Estilos para el texto del título
  "& .MuiTypography-root": {
    fontWeight: 600,
    fontSize: "1.25rem", // Tamaño equivalente a h6 pero sin la semántica
    lineHeight: 1.6,
  },
}));

interface MemberModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  fullHeight?: boolean;
}

const MotionDialogContent = motion(DialogContent);

const MemberModal: React.FC<MemberModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
  actions,
  maxWidth = "sm",
  fullHeight = false,
}) => {
  const theme = useTheme();

  return (
    <AnimatePresence>
      {isOpen && (
        <StyledDialog
          open={isOpen}
          onClose={onClose}
          fullWidth
          maxWidth={maxWidth}
          scroll="paper"
          sx={{
            "& .MuiDialog-paper": {
              height: fullHeight ? "90vh" : "auto",
            },
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StyledDialogTitle>
              {title} {/* Texto directo sin Typography anidado */}
              <IconButton
                aria-label="cerrar"
                onClick={onClose}
                sx={{
                  position: "absolute",
                  right: 8,
                  top: 8,
                  color: theme.palette.primary.contrastText,
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                  },
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </StyledDialogTitle>

            <MotionDialogContent
              dividers
              sx={{ p: 2, overflowY: "auto" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {children}
            </MotionDialogContent>

            {actions && (
              <DialogActions
                sx={{
                  p: 1,
                  background: theme.palette.grey[50],
                  position: "sticky",
                  bottom: 0,
                }}
              >
                <Box
                  width="100%"
                  display="flex"
                  justifyContent="flex-end"
                  gap={1}
                >
                  {actions}
                </Box>
              </DialogActions>
            )}
          </motion.div>
        </StyledDialog>
      )}
    </AnimatePresence>
  );
};

export default MemberModal;
