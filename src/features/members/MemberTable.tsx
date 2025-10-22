// src/features/members/MemberTable.tsx
import * as React from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import type { Member } from "./types";
import Box from "@mui/material/Box";
import { formatRut } from "../../utils/rutUtils";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { formatUTCToLocalDateString } from "../../utils/dateUtils";
import { TablePagination } from "@mui/material";

type Props = {
  members?: Member[];
  onView: (member: Member) => void;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  isLoading?: boolean;
};

const MemberTable: React.FC<Props> = ({
  members = [],
  onView,
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  // Directamente formatUTCToLocalDateString con un formateo adicional
  const formatDateForDisplay = (value?: string | null) => {
    if (!value) return "-";

    const formatted = formatUTCToLocalDateString(value);
    if (!formatted) return "-";

    // Convertimos a formato chileno (DD/MM/YYYY)
    const [year, month, day] = formatted.split("-");
    return `${day}/${month}/${year}`;
  };

  const columns: GridColDef<Member>[] = [
    {
      field: "photoUrl",
      headerName: "",
      width: 60, // avatar debe quedarse pequeño
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Member>) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            width: "100%",
          }}
        >
          <img
            src={params.value || "/default-avatar.png"}
            alt="avatar"
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
        </div>
      ),
    },
    {
      field: "firstName",
      headerName: "Nombre",
      flex: 1,
      minWidth: 100,
    },
    {
      field: "lastName",
      headerName: "Apellido",
      flex: 1,
      minWidth: 100,
    },
    {
      field: "rut",
      headerName: "RUT",
      flex: 1,
      minWidth: 100,
      renderCell: (params) => formatRut(params.value),
    },
    {
      field: "phone",
      headerName: "Teléfono",
      flex: 1,
      minWidth: 100,
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      minWidth: 160,
    },
    {
      field: "birthDate",
      headerName: "Fecha Nacimiento",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => formatDateForDisplay(params.value),
    },
    {
      field: "incorporationDate",
      headerName: "Fecha Incorporación",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => formatDateForDisplay(params.value),
    },
    {
      field: "address",
      headerName: "Dirección",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "actions",
      headerName: "Acciones",
      sortable: false,
      filterable: false,
      flex: 1,
      minWidth: 140,
      renderCell: (params: GridRenderCellParams<Member>) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="Ver">
            <IconButton
              color="primary"
              onClick={() => onView(params.row)}
              size="small"
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton
              color="secondary"
              onClick={() => onEdit(params.row)}
              size="small"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton
              color="error"
              onClick={() => onDelete(params.row)}
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  const localeTextES = {
    // PAGINATION
    footerRowSelected: (count: number) =>
      count > 1
        ? `${count.toLocaleString()} filas seleccionadas`
        : `${count.toLocaleString()} fila seleccionada`,

    footerTotalRows: "Filas totales:",

    footerTotalVisibleRows: (visibleCount: number, totalCount: number) =>
      `${visibleCount.toLocaleString()} de ${totalCount.toLocaleString()}`,

    // Toolbar
    toolbarDensity: "Densidad",
    toolbarDensityLabel: "Densidad",
    toolbarDensityCompact: "Compacta",
    toolbarDensityStandard: "Estándar",
    toolbarDensityComfortable: "Cómoda",

    toolbarColumns: "Columnas",
    toolbarColumnsLabel: "Seleccionar columnas",
    toolbarManageColumns: "Administrar columnas",

    toolbarFilters: "Filtros",
    toolbarFiltersLabel: "Mostrar filtros",
    toolbarFiltersTooltipHide: "Ocultar filtros",
    toolbarFiltersTooltipShow: "Mostrar filtros",
    toolbarFiltersTooltipActive: (count: number) =>
      count > 1 ? `${count} filtros activos` : `${count} filtro activo`,

    toolbarExport: "Exportar",
    toolbarExportLabel: "Exportar",
    toolbarExportCSV: "Descargar como CSV",
    toolbarExportPrint: "Imprimir",
    toolbarExportExcel: "Descargar como Excel",

    toolbarQuickFilterPlaceholder: "Buscar…",
    toolbarQuickFilterLabel: "Buscar",
    toolbarQuickFilterDeleteIconLabel: "Limpiar",

    // Columns panel
    columnsPanelTextFieldLabel: "Buscar columna",
    columnsPanelTextFieldPlaceholder: "Título de columna",
    columnsPanelDragIconLabel: "Reordenar columna",
    columnsPanelShowAllButton: "Mostrar todas",
    columnsPanelHideAllButton: "Ocultar todas",

    // Filter panel
    filterPanelAddFilter: "Agregar filtro",
    filterPanelDeleteIconLabel: "Eliminar",
    filterPanelLinkOperator: "Operador lógico",
    filterPanelOperators: "Operador",
    filterPanelOperatorAnd: "Y",
    filterPanelOperatorOr: "O",
    filterPanelColumns: "Columnas",
    filterPanelInputLabel: "Valor",
    filterPanelInputPlaceholder: "Valor del filtro",

    filterOperatorContains: "contiene",
    filterOperatorEquals: "es igual a",
    filterOperatorStartsWith: "comienza con",
    filterOperatorEndsWith: "termina con",
    filterOperatorIs: "es",
    filterOperatorNot: "no es",
    filterOperatorAfter: "es después",
    filterOperatorOnOrAfter: "es en o después",
    filterOperatorBefore: "es antes",
    filterOperatorOnOrBefore: "es en o antes",
    filterOperatorIsEmpty: "está vacío",
    filterOperatorIsNotEmpty: "no está vacío",
    filterOperatorIsAnyOf: "es cualquiera de",

    // Filter values
    filterValueAny: "cualquiera",
    filterValueTrue: "verdadero",
    filterValueFalse: "falso",

    // Column menu text
    columnMenuLabel: "Menú",
    columnMenuShowColumns: "Mostrar columnas",
    columnMenuFilter: "Filtrar",
    columnMenuHideColumn: "Ocultar",
    columnMenuUnsort: "Quitar orden",
    columnMenuSortAsc: "Ordenar ASC",
    columnMenuSortDesc: "Ordenar DESC",

    // Column header text
    columnHeaderFiltersTooltipActive: (count: number) =>
      count > 1 ? `${count} filtros activos` : `${count} filtro activo`,
    columnHeaderFiltersLabel: "Mostrar filtros",
    columnHeaderSortIconLabel: "Ordenar",

    // Checkbox selection text
    checkboxSelectionHeaderName: "Selección",
    checkboxSelectionSelectAllRows: "Seleccionar todas las filas",
    checkboxSelectionUnselectAllRows: "Deseleccionar todas las filas",
    checkboxSelectionSelectRow: "Seleccionar fila",
    checkboxSelectionUnselectRow: "Deseleccionar fila",

    // Boolean cell text
    booleanCellTrueLabel: "sí",
    booleanCellFalseLabel: "no",

    // Actions cell more text
    actionsCellMore: "más",

    // Row reordering text
    rowReorderingHeaderName: "Reordenar",

    // Aggregation
    aggregationMenuItemHeader: "Agregación",
    aggregationFunctionLabelSum: "suma",
    aggregationFunctionLabelAvg: "promedio",
    aggregationFunctionLabelMin: "mínimo",
    aggregationFunctionLabelMax: "máximo",
    aggregationFunctionLabelSize: "tamaño",

    // Textos adicionales
    noRowsLabel: "Sin filas",
    errorOverlayDefaultLabel: "Ocurrió un error.",
    loadingOverlayHiddenLabel: "Cargando...",
  };

  return (
    <Box sx={{ height: 600, width: "100%" }}>
      <DataGrid
        rows={members}
        columns={columns}
        getRowId={(row) => row.id}
        slots={{
          toolbar: GridToolbar,
        }}
        pageSizeOptions={[5, 10, 25]}
        initialState={{
          pagination: { paginationModel: { pageSize: 10 } },
          sorting: { sortModel: [{ field: "firstName", sort: "asc" }] },
        }}
        disableRowSelectionOnClick
        loading={isLoading}
        localeText={localeTextES}
        sx={{
          "& .MuiDataGrid-cell": {
            outline: "none !important",
          },
        }}
      />
    </Box>
  );
};

export default MemberTable;
