// features/event/components/EventTable.tsx
import * as React from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Box, IconButton, Tooltip, Chip } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import EventIcon from "@mui/icons-material/Event";
import type { Event } from "../types/event.types";
import { formatUTCToLocalDateString } from "../../../utils/dateUtils";

type Props = {
  events?: Event[];
  onView: (event: Event) => void;
  onEdit: (event: Event) => void;
  onDelete: (event: Event) => void;
  isLoading?: boolean;
};

export const EventTable: React.FC<Props> = ({
  events = [],
  onView,
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  const formatDate = (value?: string | null) => {
    if (!value) return "-";
    const formatted = formatUTCToLocalDateString(value);
    if (!formatted) return "-";
    const [year, month, day] = formatted.split("-");
    return `${day}/${month}/${year}`;
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return "-";
    try {
      const date = new Date(value);
      return date.toLocaleString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "-";
    }
  };

  const isUpcoming = (dateString?: string | null) => {
    if (!dateString) return false;
    try {
      const eventDate = new Date(dateString);
      return eventDate >= new Date();
    } catch {
      return false;
    }
  };

  const columns: GridColDef<Event>[] = [
    {
      field: "imageUrl",
      headerName: "",
      width: 60,
      sortable: false,
      filterable: false,
      renderCell: (params: { row: Event; value?: string }) => (
        <div
          style={{ display: "flex", justifyContent: "center", width: "100%" }}
        >
          {params.value ? (
            <img
              src={params.value}
              alt="event"
              style={{
                width: 40,
                height: 40,
                borderRadius: 4,
                objectFit: "cover",
              }}
            />
          ) : (
            <EventIcon
              color="disabled"
              sx={{ width: 40, height: 40, opacity: 0.5 }}
            />
          )}
        </div>
      ),
    },
    {
      field: "title",
      headerName: "Título del Evento",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "organizer",
      headerName: "Autor",
      flex: 1,
      minWidth: 160,
      valueGetter: (params: { row: Event }) =>
        params.row?.organizer
          ? `${params.row.organizer.firstName ?? ""} ${
              params.row.organizer.lastName ?? ""
            }`
          : "Desconocido",
      renderCell: (params: { row: Event }) => (
        <div>
          {params.row?.organizer
            ? `${params.row.organizer.firstName ?? ""} ${
                params.row.organizer.lastName ?? ""
              }`
            : "Desconocido"}
        </div>
      ),
    },
    {
      field: "date",
      headerName: "Fecha y Hora",
      flex: 1,
      minWidth: 160,
      renderCell: (params: { row: Event; value?: string }) => (
        <Box>
          <div>{formatDateTime(params.value)}</div>
          {isUpcoming(params.value) && (
            <Chip
              label="Próximo"
              size="small"
              color="success"
              variant="outlined"
              sx={{ height: 20, fontSize: "0.7rem", mt: 0.5 }}
            />
          )}
        </Box>
      ),
    },
    {
      field: "location",
      headerName: "Ubicación",
      flex: 1,
      minWidth: 150,
      renderCell: (params: { row: Event; value?: string }) =>
        params.value || "-",
    },
    {
      field: "featured",
      headerName: "Destacado",
      flex: 0.5,
      minWidth: 80,
      renderCell: (params: { row: Event; value?: boolean }) =>
        params.value ? (
          <Chip label="Sí" color="primary" size="small" />
        ) : (
          <Chip label="No" variant="outlined" size="small" />
        ),
    },
    {
      field: "createdAt",
      headerName: "Creado",
      flex: 1,
      minWidth: 120,
      renderCell: (params: { row: Event; value?: string }) =>
        formatDate(params.value),
    },
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      minWidth: 140,
      sortable: false,
      filterable: false,
      renderCell: (params: { row: Event }) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="Ver detalles">
            <IconButton
              color="primary"
              size="small"
              onClick={() => onView(params.row)}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar evento">
            <IconButton
              color="secondary"
              size="small"
              onClick={() => onEdit(params.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar evento">
            <IconButton
              color="error"
              size="small"
              onClick={() => onDelete(params.row)}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  const localeTextES = {
    noRowsLabel: "Sin eventos",
    loadingOverlayHiddenLabel: "Cargando eventos...",
    toolbarQuickFilterPlaceholder: "Buscar eventos…",
    toolbarColumns: "Columnas",
    toolbarFilters: "Filtros",
    toolbarExport: "Exportar",
    footerTotalRows: "Eventos totales:",
    footerRowSelected: (count: number) =>
      count > 1
        ? `${count} eventos seleccionados`
        : `${count} evento seleccionado`,
  };

  return (
    <Box sx={{ height: 600, width: "100%" }}>
      <DataGrid<Event>
        rows={events}
        columns={columns}
        getRowId={(row) => row.id}
        slots={{ toolbar: GridToolbar }}
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
          sorting: { sortModel: [{ field: "date", sort: "desc" }] },
        }}
        disableRowSelectionOnClick
        loading={isLoading}
        localeText={localeTextES}
        sx={{
          "& .MuiDataGrid-cell": { outline: "none !important" },
          "& .MuiDataGrid-row:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.04)",
          },
        }}
      />
    </Box>
  );
};

export default EventTable;
