// components/SidebarAppModernFixed.tsx

import React from "react";
import {
  Drawer,
  List,
  ListItemIcon,
  ListItemText,
  IconButton,
  Toolbar,
  AppBar,
  Typography,
  Box,
  Tooltip,
  Menu,
  MenuItem,
  styled,
  useTheme,
  Collapse,
  alpha,
  ListItemButton,
} from "@mui/material";

// Iconos
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import GroupIcon from "@mui/icons-material/Group";
import CakeIcon from "@mui/icons-material/Cake";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ArticleIcon from "@mui/icons-material/Article";
import EventIcon from "@mui/icons-material/Event";
import SettingsIcon from "@mui/icons-material/Settings";
import PeopleIcon from "@mui/icons-material/People";
import LogoutIcon from "@mui/icons-material/Logout";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useNavigate, useLocation } from "react-router-dom";

export const drawerWidth = 280;
export const miniDrawerWidth = 72;

// ----------------------------------------------------
// 1. Estilos y Animaciones
// ----------------------------------------------------

// Estilos avanzados para el Drawer
const StyledDrawer = styled(Drawer, {
  shouldForwardProp: (prop) => prop !== "open",
})<{ open?: boolean }>(({ theme, open }) => ({
  width: open ? drawerWidth : miniDrawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  "& .MuiDrawer-paper": {
    width: open ? drawerWidth : miniDrawerWidth,
    backgroundColor:
      theme.palette.mode === "dark" ? "#1E1E1E" : theme.palette.grey[50],
    borderRight: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
    boxShadow: open ? theme.shadows[4] : "none",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.easeInOut,
      duration: theme.transitions.duration.shorter * 1.5,
    }),
    [theme.breakpoints.down("sm")]: {
      width: open ? drawerWidth : 0,
    },
  },
}));

// Estilos del ListItemButton (incluye animaciones)
const StyledListItemButton = styled(ListItemButton)<{ active: boolean }>(
  ({ theme, active }) => ({
    transition: theme.transitions.create(
      ["background-color", "color", "transform"],
      {
        duration: theme.transitions.duration.shorter,
      }
    ),

    color: active ? theme.palette.primary.main : theme.palette.text.secondary,
    backgroundColor: active
      ? alpha(theme.palette.primary.main, 0.08)
      : "transparent",
    borderRadius: "6px",
    margin: "4px 8px",
    padding: "8px 16px",

    "&:hover": {
      backgroundColor: alpha(theme.palette.primary.main, 0.15),
      color: theme.palette.primary.main,
      transform: "translateX(2px)",
    },

    "& .MuiListItemIcon-root": {
      color: active ? theme.palette.primary.main : theme.palette.text.secondary,
      transition: theme.transitions.create(["color"], {
        duration: theme.transitions.duration.shorter,
      }),
    },

    "&:hover .MuiListItemIcon-root:not(.Mui-active)": {
      color: theme.palette.primary.main,
    },

    "&.nested": {
      color: theme.palette.text.secondary,
      paddingLeft: theme.spacing(4),
      "&:hover": {
        backgroundColor: alpha(theme.palette.primary.main, 0.05),
        transform: "none",
      },
    },
  })
);

// ----------------------------------------------------
// 2. Interfaz y Componente Principal
// ----------------------------------------------------

interface SidebarAppProps {
  user: { firstName: string; lastName: string; email: string };
  onOpenUserManagement: () => void;
  onLogout: () => void;
  drawerOpen: boolean;
  toggleDrawer: () => void;
}

export default function SidebarAppModernFixed({
  user,
  onOpenUserManagement,
  onLogout,
  drawerOpen,
  toggleDrawer,
}: SidebarAppProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  // Estados para los menús desplegables
  const isContentRoute =
    location.pathname === "/blog" || location.pathname === "/eventos";
  const [openContentMenu, setOpenContentMenu] = React.useState(isContentRoute);
  const [openSettingsMenu, setOpenSettingsMenu] = React.useState(false); // ✅ Nuevo estado para Configuración

  const menuOpen = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) =>
    setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  // Funciones de manejo de expansión
  const handleToggleContentMenu = React.useCallback(
    () => setOpenContentMenu((prev) => !prev),
    []
  );
  const handleToggleSettingsMenu = React.useCallback(
    () => setOpenSettingsMenu((prev) => !prev),
    []
  ); // ✅ Nuevo manejador

  const handleNavigation = React.useCallback(
    (path: string) => navigate(path),
    [navigate]
  );

  const menuItems = [
    { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
    {
      text: "Gestión Financiera",
      icon: <AccountBalanceIcon />,
      path: "/financial",
    },
    { text: "Miembros", icon: <GroupIcon />, path: "/miembros" },
    { text: "Cumpleaños", icon: <CakeIcon />, path: "/cumpleanos" },
  ];

  // Función de renderizado de la lista (con centrado corregido)
  const renderListItem = (
    text: string,
    icon: React.ReactElement,
    path: string,
    isNested: boolean = false
  ) => {
    const isActive = location.pathname === path;

    const buttonContent = (
      <StyledListItemButton
        active={isActive}
        onClick={() => handleNavigation(path)}
        className={isNested ? "nested" : ""}
        sx={{
          justifyContent: drawerOpen ? "initial" : "center",
          // 1. AJUSTE DE PADDING HORIZONTAL: CERO PADDING si el drawer está cerrado para maximizar el icono
          paddingLeft: drawerOpen
            ? isNested
              ? theme.spacing(4)
              : theme.spacing(2)
            : theme.spacing(0),

          paddingRight: drawerOpen ? undefined : theme.spacing(0),

          "& .MuiListItemIcon-root": {
            // 2. AJUSTE DEL MINWIDTH: minWidth = 72 en modo cerrado para centralizar
            minWidth: drawerOpen ? 36 : miniDrawerWidth,

            // 3. MR (Margin Right): Cero si está cerrado
            mr: drawerOpen ? (isNested ? 2 : 3) : "0",

            // 4. Centrado horizontal
            justifyContent: "center",
          },
        }}
      >
        <ListItemIcon>{icon}</ListItemIcon>
        {drawerOpen && (
          <ListItemText
            primary={text}
            primaryTypographyProps={{ variant: "body2" }}
          />
        )}
      </StyledListItemButton>
    );

    if (!drawerOpen) {
      return (
        <Tooltip title={text} placement="right" key={path}>
          {buttonContent}
        </Tooltip>
      );
    }

    return buttonContent;
  };

  // ----------------------------------------------------
  // 3. Renderizado del Componente
  // ----------------------------------------------------

  return (
    <Box sx={{ display: "flex" }}>
      {/* 🟦 APPBAR: De vuelta al Azul Clásico 🟦 */}
      <AppBar
        position="fixed"
        elevation={4} // Sombra
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: theme.palette.primary.main, // Color Principal (Azul)
          color: theme.palette.primary.contrastText, // Texto Blanco
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box display="flex" alignItems="center">
            <IconButton
              color="inherit"
              edge="start"
              onClick={toggleDrawer}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ fontWeight: 600 }}>
              ICED
            </Typography>
          </Box>

          {user && (
            <Box display="flex" alignItems="center">
              <Typography
                variant="subtitle2"
                noWrap
                sx={{ mr: 2, display: { xs: "none", md: "block" } }}
              >
                Hola, {user.firstName} !
              </Typography>

              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={handleClose}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                MenuListProps={{ sx: { minWidth: 200 } }}
              >
                <MenuItem
                  onClick={() => {
                    onOpenUserManagement();
                    handleClose();
                  }}
                >
                  <PeopleIcon sx={{ mr: 1.5 }} /> Gestión de usuarios
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    onLogout();
                    handleClose();
                  }}
                >
                  <LogoutIcon sx={{ mr: 1.5 }} /> Cerrar sesión
                </MenuItem>
              </Menu>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Sidebar (Drawer) */}
      <StyledDrawer variant="permanent" open={drawerOpen}>
        <Toolbar />
        <Box
          sx={{
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            padding: "8px 0",
          }}
        >
          <List sx={{ flexGrow: 1 }}>
            {/* Menú general */}
            {menuItems.map(({ text, icon, path }) =>
              renderListItem(text, icon, path)
            )}

            {/* Contenido: Blog / Eventos (Expandible) - Alineación Corregida */}
            <Tooltip
              title={!drawerOpen ? "Gestión de Contenido" : ""}
              placement="right"
            >
              <div>
                <StyledListItemButton
                  active={isContentRoute}
                  onClick={drawerOpen ? handleToggleContentMenu : undefined}
                  sx={{
                    justifyContent: drawerOpen ? "initial" : "center",
                    cursor: drawerOpen ? "pointer" : "default",
                    // Estilos de alineación
                    paddingLeft: drawerOpen
                      ? theme.spacing(2)
                      : theme.spacing(0),
                    paddingRight: drawerOpen
                      ? theme.spacing(2)
                      : theme.spacing(0),
                    "& .MuiListItemIcon-root": {
                      minWidth: drawerOpen ? 36 : miniDrawerWidth,
                      mr: drawerOpen ? 3 : "0",
                      justifyContent: "center",
                    },
                  }}
                >
                  <ListItemIcon>
                    <ArticleIcon />
                  </ListItemIcon>
                  {drawerOpen && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <ListItemText
                        primary="Gestión de Contenido"
                        primaryTypographyProps={{
                          fontWeight: 500,
                          variant: "body2",
                        }}
                        sx={{ flexGrow: 1 }}
                      />
                      {openContentMenu ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )}
                    </Box>
                  )}
                </StyledListItemButton>
              </div>
            </Tooltip>

            {/* Submenú de Contenido */}
            <Collapse
              in={openContentMenu && drawerOpen}
              timeout="auto"
              unmountOnExit
            >
              <List component="div" disablePadding>
                {renderListItem("Blog", <ArticleIcon />, "/blog", true)}
                {renderListItem("Eventos", <EventIcon />, "/eventos", true)}
              </List>
            </Collapse>
          </List>

          {/* Pie de página o sección de ajustes rápidos */}
          <Box sx={{ p: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
            {/* ⚙️ CONFIGURACIÓN EXPANDIBLE ⚙️ */}
            <Tooltip
              title={!drawerOpen ? "Configuración" : ""}
              placement="right"
            >
              <div>
                <StyledListItemButton
                  active={false}
                  onClick={drawerOpen ? handleToggleSettingsMenu : undefined} // ✅ Usa el manejador
                  sx={{
                    justifyContent: drawerOpen ? "initial" : "center",
                    cursor: drawerOpen ? "pointer" : "default",
                    // Estilos de alineación
                    paddingLeft: drawerOpen
                      ? theme.spacing(2)
                      : theme.spacing(0),
                    paddingRight: drawerOpen ? undefined : theme.spacing(0),
                    "& .MuiListItemIcon-root": {
                      minWidth: drawerOpen ? 36 : miniDrawerWidth,
                      mr: drawerOpen ? 3 : "0",
                      justifyContent: "center",
                      color: theme.palette.text.secondary,
                    },
                  }}
                >
                  <ListItemIcon>
                    <SettingsIcon />
                  </ListItemIcon>
                  {drawerOpen && (
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        width: "100%",
                        mr: -1,
                      }}
                    >
                      <ListItemText
                        primary="Configuración"
                        primaryTypographyProps={{
                          fontWeight: 500,
                          variant: "body2",
                        }}
                        sx={{ flexGrow: 1 }}
                      />
                      {openSettingsMenu ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )}{" "}
                      {/* ✅ Usa el estado */}
                    </Box>
                  )}
                </StyledListItemButton>
              </div>
            </Tooltip>

            {/* Opciones de Configuración (COLAPSE) */}
            <Collapse
              in={openSettingsMenu && drawerOpen} // ✅ Usa el estado
              timeout="auto"
              unmountOnExit
            >
              <List component="div" disablePadding>
                {/* Opción 1: Gestión de Usuarios (llama a la función) */}
                <StyledListItemButton
                  active={false}
                  onClick={onOpenUserManagement} // <-- FUNCIÓN REQUERIDA
                  className="nested"
                  sx={{
                    justifyContent: drawerOpen ? "initial" : "center",
                    // Estilos de alineación
                    paddingLeft: drawerOpen
                      ? theme.spacing(4)
                      : theme.spacing(0),
                    paddingRight: drawerOpen ? undefined : theme.spacing(0),
                    "& .MuiListItemIcon-root": {
                      minWidth: drawerOpen ? 36 : miniDrawerWidth,
                      mr: drawerOpen ? 2 : "0",
                      justifyContent: "center",
                    },
                  }}
                >
                  <ListItemIcon>
                    <PeopleIcon />
                  </ListItemIcon>
                  {drawerOpen && (
                    <ListItemText
                      primary="Gestión de usuarios"
                      primaryTypographyProps={{ variant: "body2" }}
                    />
                  )}
                </StyledListItemButton>
              </List>
            </Collapse>

            {/* Opción de Cerrar Sesión (Estilo Destacado) */}
            <Tooltip
              title={!drawerOpen ? "Cerrar Sesión" : ""}
              placement="right"
            >
              <StyledListItemButton
                active={false}
                onClick={onLogout}
                sx={{
                  mt: 1,
                  backgroundColor: alpha(theme.palette.error.main, 0.05),
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.error.main, 0.15),
                  },
                  // Estilos de alineación
                  justifyContent: drawerOpen ? "initial" : "center",
                  paddingLeft: drawerOpen ? theme.spacing(2) : theme.spacing(0),
                  paddingRight: drawerOpen ? undefined : theme.spacing(0),
                  "& .MuiListItemIcon-root": {
                    color: theme.palette.error.main,
                    minWidth: drawerOpen ? 36 : miniDrawerWidth,
                    mr: drawerOpen ? 3 : "0",
                    justifyContent: "center",
                  },
                  color: theme.palette.error.main,
                }}
              >
                <ListItemIcon>
                  <LogoutIcon />
                </ListItemIcon>
                {drawerOpen && (
                  <ListItemText
                    primary="Cerrar Sesión"
                    primaryTypographyProps={{
                      fontWeight: 500,
                      variant: "body2",
                    }}
                  />
                )}
              </StyledListItemButton>
            </Tooltip>
          </Box>
        </Box>
      </StyledDrawer>
    </Box>
  );
}
