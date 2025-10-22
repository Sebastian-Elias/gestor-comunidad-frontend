// src/components/AvatarUploader.tsx
import React, { useState, useRef } from "react";
import {
  Avatar,
  IconButton,
  Stack,
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  Typography,
} from "@mui/material";
import {
  PhotoCamera,
  InsertPhoto,
  CameraAlt,
  Delete,
} from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";

interface AvatarUploaderProps {
  initialUrl?: string | null;
  onChange: (file: File | null, imageUrl: string) => void;
  size?: number;
}

const AvatarUploader: React.FC<AvatarUploaderProps> = ({
  initialUrl,
  onChange,
  size = 120,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialUrl || null
  );
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewUrl(result);
        onChange(file, result);
      };
      reader.readAsDataURL(file);
    }
    handleMenuClose();
  };

  const handleCameraClick = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setCameraActive(true);
      handleMenuClose();
    } catch (err) {
      console.error("Error al acceder a la cámara:", err);
      alert("No se pudo acceder a la cámara");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        // Convertir directamente a Blob en lugar de base64
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "capture.png", { type: "image/png" });
            const imageUrl = URL.createObjectURL(file); // Usar object URL en lugar de base64
            setPreviewUrl(imageUrl);
            onChange(file, imageUrl);
          }
        }, "image/png");
      }
    }
    stopCamera();
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setCameraActive(false);
  };

  const handleRemovePhoto = () => {
    setPreviewUrl(null);
    onChange(null, "");
    handleMenuClose();
  };

  return (
    <Stack alignItems="center" spacing={1}>
      <Box sx={{ position: "relative", width: size, height: size }}>
        {cameraActive ? (
          <Box sx={{ position: "relative" }}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              style={{
                width: size,
                height: size,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            <IconButton
              onClick={capturePhoto}
              sx={{
                position: "absolute",
                bottom: 8,
                left: "50%",
                transform: "translateX(-50%)",
                bgcolor: "primary.main",
                color: "white",
                "&:hover": {
                  bgcolor: "primary.dark",
                },
              }}
            >
              <CameraAlt />
            </IconButton>
            <IconButton
              onClick={stopCamera}
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
                bgcolor: "error.main",
                color: "white",
                "&:hover": {
                  bgcolor: "error.dark",
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        ) : (
          <>
            <Avatar
              src={previewUrl || undefined}
              sx={{
                width: size,
                height: size,
                cursor: "pointer",
              }}
              onClick={handleMenuOpen}
            />
            <IconButton
              onClick={handleMenuOpen}
              sx={{
                position: "absolute",
                bottom: 0,
                right: 0,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
                width: size * 0.3,
                height: size * 0.3,
                "&:hover": {
                  bgcolor: "action.hover",
                },
              }}
            >
              <PhotoCamera sx={{ fontSize: size * 0.15 }} />
            </IconButton>
          </>
        )}
      </Box>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={() => fileInputRef.current?.click()}>
          <ListItemIcon>
            <InsertPhoto fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Subir imagen</Typography>
        </MenuItem>
        <MenuItem onClick={handleCameraClick}>
          <ListItemIcon>
            <CameraAlt fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Tomar foto</Typography>
        </MenuItem>
        {previewUrl && (
          <MenuItem onClick={handleRemovePhoto}>
            <ListItemIcon>
              <Delete fontSize="small" color="error" />
            </ListItemIcon>
            <Typography variant="body2" color="error">
              Eliminar foto
            </Typography>
          </MenuItem>
        )}
      </Menu>
    </Stack>
  );
};

export default AvatarUploader;
