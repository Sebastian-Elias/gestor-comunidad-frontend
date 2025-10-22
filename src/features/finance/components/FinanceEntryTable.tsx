//src/features/finance/components/FinanceEntryTable.tsx
import * as React from "react";
import { useState, useEffect } from "react";
import {
  DataGrid,
  GridToolbar,
  GridToolbarContainer,
  GridToolbarExport,
} from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Box from "@mui/material/Box";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { TablePagination } from "@mui/material";
import type { FinanceEntry } from "../types/finance";
import { financeApi } from "../api/financeApi";
import { formatUTCToLocalDateString } from "../../../utils/dateUtils";
import { FinanceType } from "../types/finance";

type Props = {
  entries?: FinanceEntry[];
  onView: (entry: FinanceEntry) => void;
  onEdit: (entry: FinanceEntry) => void;
  onDelete: (entry: FinanceEntry) => void;
  isLoading?: boolean;
};

// Mapa de iconos según tipo
const financeTypeIcons: Record<FinanceType, React.ReactNode> = {
  INCOME: <ArrowUpwardIcon color="success" />,
  EXPENSE: <ArrowDownwardIcon color="error" />,
};

const FinanceEntryTable: React.FC<Props> = ({
  entries = [], //  Usa las entries que vienen por props
  onView,
  onEdit,
  onDelete,
  isLoading = false,
}) => {
  const formatDateForDisplay = (value?: string | null) => {
    if (!value) return "-";
    const formatted = formatUTCToLocalDateString(value);
    if (!formatted) return "-";
    const [year, month, day] = formatted.split("-");
    return `${day}/${month}/${year}`;
  };

  const typeLabels: Record<FinanceType, string> = {
    INCOME: "Ingreso",
    EXPENSE: "Egreso",
  };

  const columns: GridColDef<FinanceEntry>[] = [
    {
      field: "id",
      headerName: "ID",
      flex: 1,
      minWidth: 120,
    },
    {
      field: "date",
      headerName: "Fecha",
      flex: 1,
      minWidth: 120,
      renderCell: (params) => formatDateForDisplay(params.value),
    },
    {
      field: "type",
      headerName: "Tipo",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {financeTypeIcons[params.row.type]}
          <span>{typeLabels[params.row.type]}</span>
        </Box>
      ),
    },
    {
      field: "amount",
      headerName: "Monto",
      flex: 1,
      minWidth: 120,
      renderCell: (params) =>
        params.value.toLocaleString("es-CL", {
          style: "currency",
          currency: "CLP",
          minimumFractionDigits: 0,
        }),
    },
    {
      field: "currency",
      headerName: "Moneda",
      flex: 1,
      minWidth: 80,
      renderCell: (params) =>
        params.value.toLocaleString("es-CL", {
          style: "currency",
          currency: params.row.currency || "CLP",
          minimumFractionDigits: 0,
        }),
    },
    {
      field: "category",
      headerName: "Categoría",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => params.row.category?.name || "-",
    },
    { field: "description", headerName: "Descripción", flex: 2, minWidth: 200 },
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      minWidth: 140,
      sortable: false,
      filterable: false,
      renderCell: (
        params // ✅ Quita la tipificación GridRenderCellParams<FinanceEntry>
      ) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="Ver">
            <IconButton
              color="primary"
              onClick={() => onView(params.row)} // ✅ params.row contiene la entrada completa
              size="small"
            >
              <VisibilityIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton
              color="secondary"
              onClick={() => onEdit(params.row)} // ✅ params.row contiene la entrada completa
              size="small"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton
              color="error"
              onClick={() => onDelete(params.row)} // ✅ params.row contiene la entrada completa
              size="small"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </div>
      ),
    },
  ];

  const CustomToolbar = () => (
    <GridToolbarContainer>
      <GridToolbarExport
        csvOptions={{
          fileName: "finanzas",
          utf8WithBom: true,
        }}
        printOptions={{ disableToolbarButton: false }}
      />
    </GridToolbarContainer>
  );

  const localeTextES = {
    // PAGINATION - VERSIÓN SIMPLIFICADA Y FUNCIONAL
    footerRowSelected: (count: number) =>
      count > 1
        ? `${count.toLocaleString()} filas seleccionadas`
        : `${count.toLocaleString()} fila seleccionada`,

    footerTotalRows: "Filas totales:",

    footerTotalVisibleRows: (visibleCount: number, totalCount: number) =>
      `${visibleCount.toLocaleString()} de ${totalCount.toLocaleString()}`,

    // CLAVES CORRECTAS PARA PAGINACIÓN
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
        rows={entries}
        columns={columns}
        getRowId={(row) => row.id}
        slots={{
          toolbar: CustomToolbar,
        }}
        slotProps={{
          toolbar: {
            printOptions: {
              hideToolbar: true,
              hideFooter: true,
            },
            csvOptions: {
              fileName: `finanzas_${new Date().toISOString().split("T")[0]}`,
              utf8WithBom: true,
            },
          },
          pagination: {
            labelRowsPerPage: "Filas por página:",
            labelDisplayedRows: (params: {
              from: number;
              to: number;
              count: number;
            }) => {
              const { from, to, count } = params;
              return `${from}-${to} de ${
                count !== -1 ? count : `más de ${to}`
              }`;
            },
          },
        }}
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
        }}
      />
    </Box>
  );
};

export default FinanceEntryTable;
