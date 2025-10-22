//src/features/finance/FinanceModule.tsx
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { Paper, TextField } from "@mui/material";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import EditIcon from "@mui/icons-material/Edit";
import InfoIcon from "@mui/icons-material/Info";
import PersonIcon from "@mui/icons-material/Person";
import DescriptionIcon from "@mui/icons-material/Description";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import CommentIcon from "@mui/icons-material/Comment";
import WarningIcon from "@mui/icons-material/Warning";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import { useFinanceEntries } from "./hooks/useFinanceEntries";
import FinanceEntryTable from "./components/FinanceEntryTable";
import RegisterIncomeForm from "./components/RegisterIncomeForm";
import RegisterExpenseForm from "./components/RegisterExpenseForm";
import { PageTitle } from "../../components/PageTitle";
import type {
  FinanceEntry,
  FinanceEntryInput,
  FinanceCategory,
} from "./types/finance";
import { FinanceType, Currency, PaymentMethod } from "./types/finance";
import { financeApi } from "./api/financeApi";
import { handleFinanceExport } from "./utils/exportUtils";

function SectionCard({ title, icon, children, minHeight }: any) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="subtitle1"
        fontWeight={600}
        color="text.primary"
        gutterBottom
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
      >
        {icon}
        {title}
      </Typography>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2,
          minHeight: minHeight || "auto",
        }}
      >
        {children}
      </Paper>
    </Box>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        py: 0.5,
      }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: 500 }}
      >
        {label}
      </Typography>
      <Typography variant="body2">{value}</Typography>
    </Box>
  );
}

export const FinanceModule: React.FC = () => {
  const { entries, isLoading, setEntries } = useFinanceEntries(); // Añadido setEntries

  const [openSelector, setOpenSelector] = useState(false);
  const [openIncome, setOpenIncome] = useState(false);
  const [openExpense, setOpenExpense] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);

  // ✅ Nuevos estados para los modales de acciones
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<FinanceEntry | null>(null);

  // Mapa de traducción
  const financeTypeLabels: Record<FinanceType, string> = {
    [FinanceType.INCOME]: "INGRESO",
    [FinanceType.EXPENSE]: "EGRESO",
  };

  // Mapa de color
  const financeTypeColors: Record<FinanceType, string> = {
    [FinanceType.INCOME]: "success.main",
    [FinanceType.EXPENSE]: "error.main",
  };

  // Mapa de métodos de pago en español
  const paymentMethodLabels: Record<PaymentMethod, string> = {
    CASH: "Efectivo",
    TRANSFER: "Transferencia",
    CHECK: "Cheque",
    CARD: "Tarjeta",
    OTHER: "Otro",
  };

  const handleClickExport = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseExport = () => {
    setAnchorEl(null);
  };

  const handleExport = (format: "EXCEL" | "PDF") => {
    const success = handleFinanceExport(entries, format);

    if (success) {
      toast.success(`Datos exportados a ${format} correctamente`);
    } else {
      toast.error("Error al exportar los datos");
    }

    handleCloseExport();
  };

  // ✅ Funciones para manejar las acciones
  const handleView = (entry: FinanceEntry) => {
    // Buscar la entrada actualizada en el estado
    const currentEntry = entries.find((e) => e.id === entry.id) || entry;
    setSelectedEntry(currentEntry);
    setViewModalOpen(true);
  };

  const handleEdit = (entry: FinanceEntry) => {
    // Buscar la entrada actualizada en el estado
    const currentEntry = entries.find((e) => e.id === entry.id) || entry;
    setSelectedEntry(currentEntry);
    setEditModalOpen(true);
  };

  const handleDelete = (entry: FinanceEntry) => {
    setSelectedEntry(entry);
    setDeleteModalOpen(true);
  };

  // ✅ Función para cerrar todos los modales
  const handleCloseActionModals = () => {
    setViewModalOpen(false);
    setEditModalOpen(false);
    setDeleteModalOpen(false);
    setSelectedEntry(null);
  };

  // ✅ Función para formatear fechas
  const formatDateForDisplay = (value?: string | null) => {
    if (!value) return "-";
    const date = new Date(value);
    return date.toLocaleDateString("es-ES");
  };

  const onSave = async (updatedEntry: FinanceEntry) => {
    try {
      // Buscar la entrada original para asegurar que tenemos todos los datos
      const originalEntry = entries.find(
        (entry) => entry.id === updatedEntry.id
      );
      if (!originalEntry) {
        toast.error("Error: No se encontró la transacción original");
        return;
      }

      // Combinar con la entrada original para asegurar que tenemos todos los campos
      const completeEntry = {
        ...originalEntry, // ✅ Mantener todos los campos originales
        ...updatedEntry, // ✅ Sobrescribir con los campos editados
        createdBy: originalEntry.createdBy, // ✅ Forzar createdBy original
      };

      if (!completeEntry.createdBy?.id) {
        toast.error("Error: No se puede identificar el usuario creador");
        return;
      }

      if (!completeEntry.categoryId) {
        toast.error("Debe seleccionar una categoría");
        return;
      }

      // Preparar datos para la API
      const updateData: Partial<FinanceEntryInput> = {
        type: completeEntry.type,
        amount: completeEntry.amount,
        currency: completeEntry.currency,
        date: completeEntry.date,
        description: completeEntry.description,
        paymentMethod: completeEntry.paymentMethod,
        referenceNumber: completeEntry.referenceNumber,
        invoiceNumber: completeEntry.invoiceNumber,
        categoryId: completeEntry.categoryId,
        donorName: completeEntry.donorName,
        donorContact: completeEntry.donorContact,
        beneficiary: completeEntry.beneficiary,
        accountNumber: completeEntry.accountNumber,
        bankName: completeEntry.bankName,
        subItem: completeEntry.subItem,
        comments: completeEntry.comments,
      };

      // Llamada a la API
      const savedEntry = await financeApi.updateEntry(
        completeEntry.id,
        completeEntry.createdBy.id,
        updateData
      );

      // Enriquecer la entrada con la categoría completa
      const enrichedEntry = {
        ...savedEntry,
        category:
          categories.find((c) => c.id === savedEntry.categoryId) || undefined,
        createdBy: originalEntry.createdBy,
        updatedBy: savedEntry.updatedBy,
      };

      // Actualizar el estado local
      setEntries((prevEntries) =>
        prevEntries.map((entry) =>
          entry.id === enrichedEntry.id ? enrichedEntry : entry
        )
      );

      // ✅ ACTUALIZAR también selectedEntry para futuras ediciones
      setSelectedEntry(enrichedEntry);

      toast.success("Transacción actualizada correctamente");
      handleCloseActionModals();
    } catch (error) {
      console.error("Error al actualizar la transacción:", error);
      toast.error("No se pudo actualizar la transacción");
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      if (!selectedEntry?.id) return;

      await financeApi.deleteEntry(selectedEntry.id);

      // Actualizar el estado local
      setEntries((prevEntries) =>
        prevEntries.filter((entry) => entry.id !== selectedEntry.id)
      );

      toast.success("Transacción eliminada correctamente");
      handleCloseActionModals();
    } catch (error) {
      console.error("Error al eliminar la transacción:", error);
      toast.error("No se pudo eliminar la transacción");
    }
  };

  const [categories, setCategories] = useState<FinanceCategory[]>([]);
  useEffect(() => {
    financeApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  //debuggin
  useEffect(() => {
    if (selectedEntry) {
      console.log("selectedEntry actual:", selectedEntry);
      console.log("Tiene createdBy?:", selectedEntry.createdBy);
    }
  }, [selectedEntry]);

  return (
    <Box sx={{ p: 3 }}>
      <PageTitle>Finanzas</PageTitle>

      <Box
        sx={{
          backgroundColor: "white",
          p: 2,
          borderRadius: 2,
          boxShadow: "0px 1px 6px rgba(0,0,0,0.1)",
          mb: 3,
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          justifyContent="flex-start"
          alignItems="center"
        >
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddCircleOutlineIcon />}
            onClick={() => setOpenIncome(true)}
            sx={{
              textTransform: "none",
              fontSize: "0.875rem",
              borderRadius: 1,
              height: 40,
              minWidth: 140,
              paddingX: 2,
              boxShadow: "none",
              "&:hover": {
                boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
              },
            }}
          >
            Ingreso
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<RemoveCircleOutlineIcon />}
            onClick={() => setOpenExpense(true)}
            sx={{
              textTransform: "none",
              fontSize: "0.875rem",
              borderRadius: 1,
              height: 40,
              minWidth: 140,
              paddingX: 2,
              boxShadow: "none",
              "&:hover": {
                boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
              },
            }}
          >
            Egreso
          </Button>

          <Button
            variant="contained"
            color="primary"
            endIcon={<ArrowDropDownIcon />}
            onClick={handleClickExport}
            sx={{
              textTransform: "none",
              fontSize: "0.875rem",
              borderRadius: 1,
              height: 40,
              minWidth: 140,
              paddingX: 2,
              boxShadow: "none",
              "&:hover": {
                boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
              },
            }}
          >
            Exportar
          </Button>

          <Menu
            anchorEl={anchorEl}
            open={openMenu}
            onClose={handleCloseExport}
            MenuListProps={{
              "aria-labelledby": "export-button",
            }}
          >
            <MenuItem onClick={() => handleExport("EXCEL")}>Excel</MenuItem>
            <MenuItem onClick={() => handleExport("PDF")}>PDF</MenuItem>
          </Menu>
        </Stack>
      </Box>

      {/* Modales de formulario de ingreso/egreso */}
      <Dialog
        open={openIncome}
        onClose={() => setOpenIncome(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: "white",
            borderRadius: 2,
            boxShadow: "0px 2px 12px rgba(0,0,0,0.12)",
            p: 3,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: "bold", fontSize: "1.25rem" }}>
          Registrar Ingreso
        </DialogTitle>
        <DialogContent dividers>
          <RegisterIncomeForm onClose={() => setOpenIncome(false)} />
        </DialogContent>
      </Dialog>

      <Dialog
        open={openExpense}
        onClose={() => setOpenExpense(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            backgroundColor: "white",
            borderRadius: 2,
            boxShadow: "0px 2px 12px rgba(0,0,0,0.12)",
            p: 3,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: "bold", fontSize: "1.25rem" }}>
          Registrar Egreso
        </DialogTitle>
        <DialogContent dividers>
          <RegisterExpenseForm onClose={() => setOpenExpense(false)} />
        </DialogContent>
      </Dialog>

      {/* ✅ Modales para las acciones (Ver, Editar, Eliminar) */}
      {/* Ver */}
      <Dialog
        open={viewModalOpen}
        onClose={handleCloseActionModals}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2, boxShadow: 6 } }}
      >
        {/* Encabezado */}
        <DialogTitle
          sx={{
            backgroundColor: "primary.main",
            color: "primary.contrastText",
            fontWeight: 600,
            fontSize: "1.25rem",
            py: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <VisibilityIcon fontSize="small" />
          Detalles de la Transacción
        </DialogTitle>

        <DialogContent sx={{ py: 3, px: 3 }}>
          {selectedEntry && (
            <Box sx={{ mt: 2 }}>
              {/* Resumen principal */}
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderLeft: 4,
                  borderColor: financeTypeColors[selectedEntry.type],
                  mb: 4,
                  bgcolor: "grey.50",
                }}
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Tipo
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      color={financeTypeColors[selectedEntry.type]}
                    >
                      {financeTypeLabels[selectedEntry.type]}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Monto
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight={600}
                      color="primary.main"
                    >
                      {selectedEntry.amount.toLocaleString("es-CL")}{" "}
                      {selectedEntry.currency}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Fecha
                    </Typography>
                    <Typography variant="body1">
                      {formatDateForDisplay(selectedEntry.date)}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Información General */}
              <SectionCard
                title="Información General"
                icon={<InfoIcon fontSize="small" />}
              >
                <DetailRow
                  label="Categoría"
                  value={
                    categories.find((c) => c.id === selectedEntry.categoryId)
                      ?.name || "No especificada"
                  }
                />
                <DetailRow
                  label="Método de Pago"
                  value={paymentMethodLabels[selectedEntry.paymentMethod]}
                />
                <DetailRow
                  label="Referencia"
                  value={selectedEntry.referenceNumber || "N/A"}
                />
                <DetailRow
                  label="Factura"
                  value={selectedEntry.invoiceNumber || "N/A"}
                />
              </SectionCard>

              {/* Información del Donante / Beneficiario */}
              {(selectedEntry.donorName || selectedEntry.beneficiary) && (
                <SectionCard
                  title={
                    selectedEntry.type === FinanceType.INCOME
                      ? "Información del Donante"
                      : "Información del Beneficiario"
                  }
                  icon={<PersonIcon fontSize="small" />}
                >
                  {selectedEntry.donorName && (
                    <DetailRow label="Nombre" value={selectedEntry.donorName} />
                  )}
                  {selectedEntry.donorContact && (
                    <DetailRow
                      label="Contacto"
                      value={selectedEntry.donorContact}
                    />
                  )}
                  {selectedEntry.beneficiary && (
                    <DetailRow
                      label="Beneficiario"
                      value={selectedEntry.beneficiary}
                    />
                  )}
                </SectionCard>
              )}

              {/* Descripción */}
              <SectionCard
                title="Descripción"
                icon={<DescriptionIcon fontSize="small" />}
                minHeight={120}
              >
                <Typography variant="body2">
                  {selectedEntry.description || "No hay descripción disponible"}
                </Typography>
              </SectionCard>

              {/* Información Bancaria */}
              {(selectedEntry.bankName || selectedEntry.accountNumber) && (
                <SectionCard
                  title="Información Bancaria"
                  icon={<AccountBalanceIcon fontSize="small" />}
                >
                  {selectedEntry.bankName && (
                    <DetailRow label="Banco" value={selectedEntry.bankName} />
                  )}
                  {selectedEntry.accountNumber && (
                    <DetailRow
                      label="N° de Cuenta"
                      value={selectedEntry.accountNumber}
                    />
                  )}
                </SectionCard>
              )}

              {/* Comentarios */}
              {selectedEntry.comments && (
                <SectionCard
                  title="Comentarios Adicionales"
                  icon={<CommentIcon fontSize="small" />}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    fontStyle="italic"
                  >
                    {selectedEntry.comments}
                  </Typography>
                </SectionCard>
              )}

              {/* Usuario que creó o actualizó */}
              <SectionCard
                title="Registro"
                icon={<InfoIcon fontSize="small" />}
              >
                {selectedEntry.createdBy && (
                  <DetailRow
                    label="Creado por"
                    value={`${selectedEntry.createdBy.firstName} ${selectedEntry.createdBy.lastName}`}
                  />
                )}
                {selectedEntry.updatedBy && (
                  <DetailRow
                    label="Actualizado por"
                    value={`${selectedEntry.updatedBy.firstName} ${selectedEntry.updatedBy.lastName}`}
                  />
                )}
              </SectionCard>
            </Box>
          )}
        </DialogContent>

        <DialogActions
          sx={{ px: 3, py: 2, borderTop: "1px solid", borderColor: "divider" }}
        >
          <Button
            variant="outlined"
            onClick={handleCloseActionModals}
            sx={{ minWidth: 120 }}
          >
            Cerrar
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              handleCloseActionModals();
              handleEdit(selectedEntry!);
            }}
            sx={{ minWidth: 120 }}
          >
            Editar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Editar */}
      <Dialog
        open={editModalOpen}
        onClose={handleCloseActionModals}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2, boxShadow: 6 } }}
      >
        {/* Encabezado */}
        <DialogTitle
          sx={{
            backgroundColor: "primary.main",
            color: "primary.contrastText",
            fontWeight: 600,
            fontSize: "1.25rem",
            py: 2,
            px: 3,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <EditIcon fontSize="small" />
          Editar Transacción
        </DialogTitle>

        <DialogContent sx={{ py: 3, px: 3 }}>
          {selectedEntry ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Resumen */}
              <SectionCard
                title="Resumen"
                icon={<VisibilityIcon fontSize="small" />}
              >
                <TextField
                  select
                  label="Tipo"
                  value={selectedEntry.type}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      type: e.target.value as FinanceType,
                    })
                  }
                  fullWidth
                  margin="dense"
                >
                  {Object.values(FinanceType).map((type) => (
                    <MenuItem key={type} value={type}>
                      {financeTypeLabels[type]}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Monto"
                  type="text" // Cambiado de "number" a "text"
                  value={
                    selectedEntry.amount === 0
                      ? ""
                      : selectedEntry.amount.toString()
                  }
                  onChange={(e) => {
                    // Solo permitir números y punto decimal
                    const value = e.target.value.replace(/[^0-9.]/g, "");
                    if (value === "") {
                      setSelectedEntry({
                        ...selectedEntry,
                        amount: 0,
                      });
                    } else if (!isNaN(parseFloat(value))) {
                      setSelectedEntry({
                        ...selectedEntry,
                        amount: parseFloat(value),
                      });
                    }
                  }}
                  fullWidth
                  margin="dense"
                />

                <TextField
                  select
                  label="Moneda"
                  value={selectedEntry.currency}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      currency: e.target.value as Currency,
                    })
                  }
                  fullWidth
                  margin="dense"
                >
                  {Object.values(Currency).map((cur) => (
                    <MenuItem key={cur} value={cur}>
                      {cur}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Fecha"
                  type="date"
                  value={selectedEntry.date.split("T")[0]}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      date: e.target.value,
                    })
                  }
                  fullWidth
                  margin="dense"
                  InputLabelProps={{ shrink: true }}
                />
              </SectionCard>

              {/* Información General */}
              <SectionCard
                title="Información General"
                icon={<InfoIcon fontSize="small" />}
              >
                <TextField
                  select
                  label="Categoría"
                  value={selectedEntry?.categoryId || ""}
                  onChange={(e) => {
                    const newCategoryId = Number(e.target.value);
                    setSelectedEntry((prev) => {
                      if (!prev) return prev;
                      return {
                        ...prev,
                        categoryId: newCategoryId,
                        category:
                          categories.find((c) => c.id === newCategoryId) ||
                          undefined,
                      };
                    });
                  }}
                  fullWidth
                  margin="dense"
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Método de Pago"
                  select
                  value={selectedEntry.paymentMethod}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      paymentMethod: e.target.value as PaymentMethod,
                    })
                  }
                  fullWidth
                  margin="dense"
                >
                  {Object.values(PaymentMethod).map((pm) => (
                    <MenuItem key={pm} value={pm}>
                      {pm}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  label="Referencia"
                  value={selectedEntry.referenceNumber || ""}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      referenceNumber: e.target.value,
                    })
                  }
                  fullWidth
                  margin="dense"
                />

                <TextField
                  label="Factura"
                  value={selectedEntry.invoiceNumber || ""}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      invoiceNumber: e.target.value,
                    })
                  }
                  fullWidth
                  margin="dense"
                />
              </SectionCard>

              {/* Descripción */}
              <SectionCard
                title="Descripción"
                icon={<DescriptionIcon fontSize="small" />}
                minHeight={120}
              >
                <TextField
                  label="Descripción"
                  value={selectedEntry.description}
                  onChange={(e) =>
                    setSelectedEntry({
                      ...selectedEntry,
                      description: e.target.value,
                    })
                  }
                  fullWidth
                  multiline
                  minRows={3}
                  margin="dense"
                />
              </SectionCard>
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No hay transacción seleccionada.
            </Typography>
          )}
        </DialogContent>

        <DialogActions
          sx={{ px: 3, py: 2, borderTop: "1px solid", borderColor: "divider" }}
        >
          <Button
            variant="outlined"
            onClick={handleCloseActionModals}
            sx={{ minWidth: 120 }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={() => {
              if (selectedEntry) onSave(selectedEntry);
            }}
            sx={{ minWidth: 120 }}
          >
            Guardar Cambios
          </Button>
        </DialogActions>
      </Dialog>

      {/* Eliminar */}
      <Dialog
        open={deleteModalOpen}
        onClose={handleCloseActionModals}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          {selectedEntry && (
            <div style={{ padding: "16px 0" }}>
              <p>
                ¿Estás seguro de que quieres eliminar la siguiente transacción?
              </p>
              <p>
                <strong>Descripción:</strong> {selectedEntry.description}
              </p>
              <p>
                <strong>Monto:</strong> {selectedEntry.amount.toLocaleString()}{" "}
                {selectedEntry.currency}
              </p>
              <p>
                <strong>Fecha:</strong>{" "}
                {formatDateForDisplay(selectedEntry.date)}
              </p>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseActionModals}>Cancelar</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
          >
            Confirmar Eliminación
          </Button>
        </DialogActions>
      </Dialog>

      {/* Tabla */}
      <div className="mt-4">
        <FinanceEntryTable
          entries={entries}
          isLoading={isLoading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </Box>
  );
};
