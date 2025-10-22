// features/blog/components/BlogTable.tsx
import * as React from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Box, IconButton, Tooltip } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import type { Blog } from "../types/blog.types";
import { formatUTCToLocalDateString } from "../../../utils/dateUtils";

type Props = {
  blogs?: Blog[];
  onView: (blog: Blog) => void;
  onEdit: (blog: Blog) => void;
  onDelete: (blog: Blog) => void;
  isLoading?: boolean;
};

export const BlogTable: React.FC<Props> = ({
  blogs = [],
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

  const columns: GridColDef<Blog>[] = [
    {
      field: "imageUrl",
      headerName: "",
      width: 60,
      sortable: false,
      filterable: false,
      renderCell: (params: { row: Blog; value?: string }) => (
        <div
          style={{ display: "flex", justifyContent: "center", width: "100%" }}
        >
          <img
            src={params.value || "/default-image.png"}
            alt="blog"
            style={{
              width: 40,
              height: 40,
              borderRadius: 4,
              objectFit: "cover",
            }}
          />
        </div>
      ),
    },
    { field: "title", headerName: "Título", flex: 1, minWidth: 200 },
    {
      field: "author",
      headerName: "Autor",
      flex: 1,
      minWidth: 160,
      valueGetter: (params: { row: Blog }) =>
        params.row?.author
          ? `${params.row.author.firstName ?? ""} ${
              params.row.author.lastName ?? ""
            }`
          : "Desconocido",
      renderCell: (params: { row: Blog }) => (
        <div>
          {params.row?.author
            ? `${params.row.author.firstName ?? ""} ${
                params.row.author.lastName ?? ""
              }`
            : "Desconocido"}
        </div>
      ),
    },
    {
      field: "createdAt",
      headerName: "Fecha Creación",
      flex: 1,
      minWidth: 120,
      renderCell: (params: { row: Blog; value?: string }) =>
        formatDate(params.value),
    },
    {
      field: "featured",
      headerName: "Destacado",
      flex: 0.5,
      minWidth: 80,
      renderCell: (params: { row: Blog; value?: boolean }) =>
        params.value ? "Sí" : "No",
    },
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      minWidth: 140,
      sortable: false,
      filterable: false,
      renderCell: (params: { row: Blog }) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="Ver">
            <IconButton
              color="primary"
              size="small"
              onClick={() => onView(params.row)}
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton
              color="secondary"
              size="small"
              onClick={() => onEdit(params.row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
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
    noRowsLabel: "Sin blogs",
    loadingOverlayHiddenLabel: "Cargando...",
    toolbarQuickFilterPlaceholder: "Buscar…",
    toolbarColumns: "Columnas",
    toolbarFilters: "Filtros",
    toolbarExport: "Exportar",
    footerTotalRows: "Filas totales:",
    footerRowSelected: (count: number) =>
      count > 1 ? `${count} filas seleccionadas` : `${count} fila seleccionada`,
  };

  return (
    <Box sx={{ height: 600, width: "100%" }}>
      <DataGrid<Blog>
        rows={blogs}
        columns={columns}
        getRowId={(row) => row.id}
        slots={{ toolbar: GridToolbar }}
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
          sorting: { sortModel: [{ field: "createdAt", sort: "desc" }] },
        }}
        disableRowSelectionOnClick
        loading={isLoading}
        localeText={localeTextES}
        sx={{ "& .MuiDataGrid-cell": { outline: "none !important" } }}
      />
    </Box>
  );
};

export default BlogTable;
