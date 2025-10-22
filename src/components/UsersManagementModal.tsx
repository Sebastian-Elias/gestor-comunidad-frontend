//components/UsersManagementModal.tsx
import React, { useState } from "react";
import type { User, Role } from "../features/users/types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  FormControlLabel,
  Switch,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Box,
  Grid,
  Typography,
  Divider,
  InputAdornment,
  CircularProgress,
  Tooltip,
  Avatar,
} from "@mui/material";
import {
  Close,
  Search,
  Add,
  Edit,
  Delete,
  ToggleOn,
  ToggleOff,
  Save,
  Cancel,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";
import { Alert } from "@mui/material";

interface UserFormValues {
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  //createdAt: string;
}

interface UsersManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  onUserCreate: (user: Omit<User, "id">) => void;
  onUserUpdate: (id: number, updates: Partial<User>) => void;
  onUserToggleStatus: (id: number) => void;
  onUserDelete: (id: number) => void;
  isLoading?: boolean;
  errorMessage?: string;
  successMessage?: string;
  loading?: boolean;
}

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

const roleColors: Record<Role, { bg: string; text: string }> = {
  ADMIN: { bg: "#fef2f2", text: "#991b1b" }, // rojo claro
  PASTOR: { bg: "#eff6ff", text: "#1e40af" }, // azul
  PASTORA: { bg: "#eff6ff", text: "#1e40af" }, // azul
  LIDER: { bg: "#ecfdf5", text: "#065f46" }, // verde
  MIEMBRO: { bg: "#f5f3ff", text: "#5b21b6" }, // morado
  FINANZAS: { bg: "#fefce8", text: "#92400e" }, // amarillo/dorado
  MULTIMEDIA: { bg: "#f0f9ff", text: "#075985" }, // celeste
};

const UsersManagementModal: React.FC<UsersManagementModalProps> = ({
  isOpen,
  onClose,
  users,
  onUserCreate,
  onUserUpdate,
  onUserToggleStatus,
  onUserDelete,
  isLoading = false,
  errorMessage,
  successMessage,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [formData, setFormData] = useState<UserFormValues>({
    firstName: "",
    lastName: "",
    email: "",
    role: "MIEMBRO",
    //createdAt: new Date().toISOString(),
  });
  const [searchTerm, setSearchTerm] = useState("");

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      role: "MIEMBRO",
      //createdAt: new Date().toISOString(),
    });
    setIsCreating(false);
    setEditingUserId(null);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const target = e.target as HTMLInputElement; // forzamos que es un input

    setFormData((prev) => ({
      ...prev,
      [target.name]: target.type === "checkbox" ? target.checked : target.value,
    }));
  };

  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingUserId !== null) {
      // Clonar formData y eliminar password si existe
      const { password, ...updates } = formData as any;
      onUserUpdate(editingUserId, updates);
    } else {
      const userToCreate: Omit<User, "id"> = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: formData.role,
        //createdAt: formData.createdAt,
      };
      onUserCreate(userToCreate);
    }

    setTimeout(() => {
      resetForm();
    }, 1500);
  };

  const handleEdit = (user: User) => {
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      //createdAt: user.createdAt,
    });
    setEditingUserId(user.id);
    setIsCreating(true);
  };

  const filteredUsers = users.filter(
    (user) =>
      `${user.firstName} ${user.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          minHeight: "70vh",
          maxHeight: "90vh",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1,
        }}
      >
        <Typography variant="h5" component="span">
          Gestión de Usuarios
        </Typography>
        <IconButton onClick={onClose} aria-label="close">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={8} md={9}>
              <TextField
                fullWidth
                placeholder="Buscar usuarios..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
                variant="outlined"
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<Add />}
                onClick={() => setIsCreating(true)}
                sx={{ height: "40px" }}
              >
                Nuevo Usuario
              </Button>
            </Grid>
          </Grid>
        </Box>

        {errorMessage && (
          <div className="bg-red-100 text-red-700 p-2 rounded mb-4">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="bg-green-100 text-green-700 p-2 rounded mb-4">
            {successMessage}
          </div>
        )}

        {(isCreating || editingUserId !== null) && (
          <Paper
            elevation={0}
            sx={{ p: 2, mb: 3, bgcolor: "background.paper" }}
          >
            <Typography variant="h6" gutterBottom>
              {editingUserId !== null
                ? "Editar Usuario"
                : "Crear Nuevo Usuario"}
            </Typography>

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Nombre"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Apellido"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Rol</InputLabel>
                    <Select
                      name="role"
                      value={formData.role}
                      onChange={handleSelectChange}
                      label="Rol"
                      required
                    >
                      <MenuItem value="PASTOR">Pastor</MenuItem>
                      <MenuItem value="PASTORA">Pastora</MenuItem>
                      <MenuItem value="LIDER">Líder</MenuItem>
                      <MenuItem value="MIEMBRO">Miembro</MenuItem>
                      <MenuItem value="FINANZAS">Finanzas</MenuItem>
                      <MenuItem value="MULTIMEDIA">Multimedia</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                <Button
                  startIcon={<Cancel />}
                  onClick={resetForm}
                  sx={{ mr: 1 }}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<Save />}
                  disabled={isLoading}
                >
                  {editingUserId !== null ? "Actualizar" : "Crear"}
                  {isLoading && <CircularProgress size={20} sx={{ ml: 1 }} />}
                </Button>
              </Box>
            </form>
          </Paper>
        )}

        <Divider sx={{ my: 2 }} />

        <TableContainer component={Paper} elevation={0}>
          <Table size="small" aria-label="users table">
            <TableHead>
              <TableRow sx={{ bgcolor: "background.default" }}>
                <TableCell>Nombre</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <StyledTableRow key={user.id}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <Avatar sx={{ width: 32, height: 32, mr: 1.5 }}>
                          {user.firstName.charAt(0)}
                          {user.lastName.charAt(0)}
                        </Avatar>
                        {`${user.firstName} ${user.lastName}`}
                      </Box>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        size="small"
                        sx={{
                          backgroundColor:
                            roleColors[user.role]?.bg ?? "#e0e0e0",
                          color: roleColors[user.role]?.text ?? "#000",
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => handleEdit(user)}
                            color="primary"
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setUserToDelete(user);
                              setIsConfirmDialogOpen(true);
                            }}
                            color="error"
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </StyledTableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary">
                      No se encontraron usuarios
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <Dialog
        open={isConfirmDialogOpen}
        onClose={() => setIsConfirmDialogOpen(false)}
      >
        <DialogTitle>¿Eliminar usuario?</DialogTitle>
        <DialogContent>
          <Typography>
            ¿Estás seguro de que deseas eliminar al usuario{" "}
            <strong>
              {userToDelete?.firstName} {userToDelete?.lastName}
            </strong>
            ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsConfirmDialogOpen(false)} color="primary">
            Cancelar
          </Button>
          <Button
            onClick={() => {
              if (userToDelete) {
                onUserDelete(userToDelete.id);
              }
              setIsConfirmDialogOpen(false);
              setUserToDelete(null);
            }}
            color="error"
            variant="contained"
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default UsersManagementModal;
