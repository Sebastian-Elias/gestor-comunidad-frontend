// components/BirthdaysCalendar.tsx
import React, { useMemo, useRef, useState, useEffect } from "react";
import Calendar from "@toast-ui/calendar";
import type { CalendarOptions, EventObject } from "@toast-ui/calendar";
import "@toast-ui/calendar/dist/toastui-calendar.css";
// Componentes de Material-UI
import Divider from "@mui/material/Divider";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import TodayIcon from "@mui/icons-material/Today";

import {
  Box,
  Button,
  ButtonGroup,
  Typography,
  Modal,
  Card,
  CardContent,
  Paper,
  Avatar,
  Chip,
  Tooltip,
  IconButton,
  CircularProgress,
  Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getMembers } from "../features/members/api";
import type { Member } from "../features/members/types";
import { useEvents } from "../features/events/hooks/useEventContent";
import type { Event } from "../features/events/types/event.types";

// Estilos personalizados con MUI
const CalendarContainer = styled(Box)(({ theme }) => ({
  maxWidth: "1200px",
  margin: "0 auto",
  padding: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: theme.shadows[2],
}));

const CalendarHeader = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: theme.spacing(3),
  flexWrap: "wrap",
  gap: theme.spacing(2),
  [theme.breakpoints.down("md")]: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
}));

const CalendarWrapper = styled(Box)({
  height: "700px",
  minHeight: "500px",
  border: "1px solid #e0e0e0",
  borderRadius: "8px",
  overflow: "hidden",
});

const LegendContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: theme.spacing(2),
  alignItems: "center",
  marginBottom: theme.spacing(2),
}));

const LegendItem = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  fontSize: "0.875rem",
}));

const ColorDot = styled(Box)({
  width: "12px",
  height: "12px",
  borderRadius: "50%",
});

export default function BirthdaysCalendar() {
  const queryClient = useQueryClient();

  // Query para miembros (cumpleaños)
  const {
    data: members = [],
    isLoading: membersLoading,
    isError: membersError,
  } = useQuery({
    queryKey: ["members"],
    queryFn: getMembers,
    staleTime: 1000 * 60 * 5, // 5 minutos
  });

  // Query para eventos
  const {
    data: eventsData = [],
    isLoading: eventsLoading,
    isError: eventsError,
  } = useEvents();

  const calendarRef = useRef<Calendar | null>(null);
  const calendarContainerRef = useRef<HTMLDivElement>(null);
  const [viewType, setViewType] = useState<"month" | "week" | "day">("month");
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarInitialized, setCalendarInitialized] = useState(false);

  // Combinar cumpleaños y eventos en un solo array
  // components/BirthdaysCalendar.tsx
  // En la parte de combinación de eventos, reemplaza esta sección:

  // Combinar cumpleaños y eventos en un solo array
  const allEvents = useMemo(() => {
    console.log("🔄 Generando eventos...", {
      miembros: members.length,
      eventos: eventsData.length,
    });

    const birthdayEvents = members
      .filter((m) => m.birthDate)
      .map((m) => {
        try {
          const currentYear = new Date().getFullYear();
          const [y, mth, d] = (m.birthDate as string)
            .slice(0, 10)
            .split("-")
            .map(Number);

          const startLocal = new Date(currentYear, (mth ?? 1) - 1, d ?? 1);
          const endLocal = new Date(currentYear, (mth ?? 1) - 1, d ?? 1);

          return {
            id: `birthday-${m.id}`,
            calendarId: "birthdays",
            title: `🎂 ${m.firstName} ${m.lastName}`,
            start: startLocal,
            end: endLocal,
            isAllday: true,
            category: "allday",
            backgroundColor: "#9e5fff",
            color: "#ffffff",
            borderColor: "#7b46c5",
            raw: {
              type: "birthday",
              photo: m.photoUrl || "/default-avatar.png",
              age: currentYear - (y ?? currentYear),
              originalDate: format(
                new Date(y ?? currentYear, (mth ?? 1) - 1, d ?? 1),
                "dd MMMM yyyy",
                { locale: es }
              ),
              memberId: m.id,
              description: `Cumpleaños de ${m.firstName} ${m.lastName}`,
            },
          } as EventObject;
        } catch (error) {
          console.error("Error procesando cumpleaños de miembro:", m, error);
          return null;
        }
      })
      .filter((event): event is EventObject => event !== null);

    const appEvents = eventsData
      .map((event) => {
        try {
          const startDate = event.date ? new Date(event.date) : new Date();
          const endDate = event.date ? new Date(event.date) : new Date();
          endDate.setHours(endDate.getHours() + 2);

          return {
            id: `event-${event.id}`,
            calendarId: "events",
            title: `📅 ${event.title}`,
            start: startDate,
            end: endDate,
            isAllday: false,
            category: "time",
            backgroundColor: event.featured ? "#ff6b6b" : "#4ecdc4",
            color: "#ffffff",
            borderColor: event.featured ? "#ff5252" : "#26a69a",
            raw: {
              type: "event",
              eventId: event.id,
              description: event.description,
              location: event.location,
              featured: event.featured,
              imageUrl: event.imageUrl,
              organizer: event.organizer,
              createdAt: event.createdAt,
            },
          } as EventObject;
        } catch (error) {
          console.error("Error procesando evento:", event, error);
          return null;
        }
      })
      .filter((event): event is EventObject => event !== null);

    const combinedEvents = [...birthdayEvents, ...appEvents];
    console.log("✅ Eventos generados:", combinedEvents.length);
    return combinedEvents;
  }, [members, eventsData]);

  // También actualiza la función de conteo de eventos:
  const getEventCountsThisMonth = useMemo(() => {
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const birthdaysThisMonth = allEvents.filter((event) => {
      const eventDate = new Date(event.start);
      return (
        event.raw.type === "birthday" &&
        eventDate.getMonth() === currentMonth &&
        eventDate.getFullYear() === currentYear
      );
    }).length;

    const eventsThisMonth = allEvents.filter((event) => {
      const eventDate = new Date(event.start);
      return (
        event.raw.type === "event" &&
        eventDate.getMonth() === currentMonth &&
        eventDate.getFullYear() === currentYear
      );
    }).length;

    return { birthdaysThisMonth, eventsThisMonth };
  }, [allEvents, currentDate]);

  // Inicializar el calendario
  useEffect(() => {
    if (!calendarContainerRef.current || calendarInitialized) {
      return;
    }

    console.log("🎯 Inicializando calendario...");

    try {
      const calendarOptions: CalendarOptions = {
        defaultView: viewType,
        useFormPopup: false,
        useDetailPopup: false,
        isReadOnly: true,
        usageStatistics: false,
        calendars: [
          {
            id: "birthdays",
            name: "Cumpleaños",
            backgroundColor: "#9e5fff",
            borderColor: "#7b46c5",
            color: "#ffffff",
            dragBackgroundColor: "#9e5fff",
          },
          {
            id: "events",
            name: "Eventos",
            backgroundColor: "#4ecdc4",
            borderColor: "#26a69a",
            color: "#ffffff",
            dragBackgroundColor: "#4ecdc4",
          },
        ],
        month: {
          startDayOfWeek: 1,
          dayNames: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
          narrowWeekend: true,
          visibleWeeksCount: 0, // 0 significa automático
          isAlways6Weeks: false,
          workweek: false,
          visibleEventCount: 5,
        },
        week: {
          startDayOfWeek: 1,
          dayNames: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
          narrowWeekend: true,
          eventView: true,
          taskView: false,
        },
        gridSelection: {
          enableDblClick: false,
          enableClick: false,
        },
        theme: {
          common: {
            backgroundColor: "white",
            border: "1px solid #e0e0e0",
            dayName: {
              color: "#333",
            },
            today: {
              color: "#ff6b6b",
            },
            holiday: {
              color: "#ff6b6b",
            },
          },
          month: {
            dayName: {
              borderLeft: "none",
              backgroundColor: "white",
            },
            holidayExceptThisMonth: {
              color: "#ff6b6b",
              opacity: 0.4,
            },
            dayExceptThisMonth: {
              color: "#bbb",
            },
            weekend: {
              backgroundColor: "#fafafa",
            },
          },
        },
      };

      const calendar = new Calendar(
        calendarContainerRef.current,
        calendarOptions
      );
      calendarRef.current = calendar;

      // Manejo de clic en evento
      calendar.on("clickEvent", (eventInfo: { event: EventObject }) => {
        console.log("📅 Evento clickeado:", eventInfo.event);
        setSelectedEvent(eventInfo.event);
        setModalOpen(true);
      });

      // Manejo de cambio de fecha
      calendar.on("afterRender", () => {
        const currentCalendarDate = calendar.getDate();
        setCurrentDate(currentCalendarDate);
      });

      setCalendarInitialized(true);
      console.log("✅ Calendario inicializado correctamente");
    } catch (error) {
      console.error("❌ Error inicializando calendario:", error);
    }

    return () => {
      if (calendarRef.current) {
        console.log("🧹 Limpiando calendario...");
        calendarRef.current.destroy();
        calendarRef.current = null;
        setCalendarInitialized(false);
      }
    };
  }, []);

  // Actualizar eventos en el calendario cuando cambien
  useEffect(() => {
    if (!calendarRef.current || !calendarInitialized) {
      return;
    }

    console.log("🔄 Actualizando eventos en calendario:", allEvents.length);

    try {
      // Primero borrar todos los eventos
      calendarRef.current.clear();

      // Luego volver a crearlos con los nuevos datos
      if (allEvents.length > 0) {
        calendarRef.current.createEvents(allEvents);
        console.log("✅ Eventos cargados en calendario");
      }
    } catch (error) {
      console.error("❌ Error actualizando eventos:", error);
    }
  }, [allEvents, calendarInitialized]);

  // Actualizar vista cuando cambie viewType
  useEffect(() => {
    if (!calendarRef.current || !calendarInitialized) {
      return;
    }

    try {
      calendarRef.current.changeView(viewType);
      console.log("🔄 Vista cambiada a:", viewType);
    } catch (error) {
      console.error("❌ Error cambiando vista:", error);
    }
  }, [viewType, calendarInitialized]);

  const handlePrev = () => {
    if (calendarRef.current) {
      calendarRef.current.prev();
      setCurrentDate(calendarRef.current.getDate());
    }
  };

  const handleNext = () => {
    if (calendarRef.current) {
      calendarRef.current.next();
      setCurrentDate(calendarRef.current.getDate());
    }
  };

  const handleToday = () => {
    if (calendarRef.current) {
      calendarRef.current.today();
      setCurrentDate(calendarRef.current.getDate());
    }
  };

  const handleViewChange = (view: "month" | "week" | "day") => {
    setViewType(view);
  };

  const isLoading = membersLoading || eventsLoading;
  const hasError = membersError || eventsError;

  if (isLoading) {
    return (
      <CalendarContainer>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="200px"
        >
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Cargando calendario...
          </Typography>
        </Box>
      </CalendarContainer>
    );
  }

  if (hasError) {
    return (
      <CalendarContainer>
        <Alert severity="error" sx={{ mb: 2 }}>
          Error al cargar los datos del calendario
        </Alert>
      </CalendarContainer>
    );
  }

  return (
    <CalendarContainer>
      <CalendarHeader>
        {/* Título */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              width: 4,
              height: 40,
              bgcolor: "primary.main",
              borderRadius: 1,
            }}
          />
          <Box>
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontWeight: 600,
                color: "text.primary",
                letterSpacing: "-0.5px",
              }}
            >
              Calendario - {format(currentDate, "MMMM yyyy", { locale: es })}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: "text.secondary",
                fontWeight: 500,
                fontSize: "0.85rem",
              }}
            >
              Eventos y cumpleaños de miembros
            </Typography>
          </Box>
        </Box>

        {/* Navegación */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          {/* Contadores de eventos */}
          <Box sx={{ display: "flex", gap: 1 }}>
            <Chip
              label={`${getEventCountsThisMonth.birthdaysThisMonth} ${
                getEventCountsThisMonth.birthdaysThisMonth === 1
                  ? "cumpleaños"
                  : "cumpleaños"
              }`}
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 500,
                borderColor: "#9e5fff",
                color: "#9e5fff",
                fontSize: "0.75rem",
              }}
            />
            <Chip
              label={`${getEventCountsThisMonth.eventsThisMonth} ${
                getEventCountsThisMonth.eventsThisMonth === 1
                  ? "evento"
                  : "eventos"
              }`}
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 500,
                borderColor: "#4ecdc4",
                color: "#4ecdc4",
                fontSize: "0.75rem",
              }}
            />
          </Box>

          {/* Navegación de fechas */}
          <Paper
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              p: 0.5,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.default",
            }}
          >
            <Tooltip title="Mes anterior">
              <IconButton
                onClick={handlePrev}
                size="small"
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    bgcolor: "action.hover",
                    color: "primary.main",
                  },
                  borderRadius: 1.5,
                }}
              >
                <ArrowBackIosNewIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem />

            <Tooltip title="Hoy">
              <IconButton
                onClick={handleToday}
                size="small"
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    bgcolor: "action.hover",
                    color: "primary.main",
                  },
                  borderRadius: 1.5,
                }}
              >
                <TodayIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem />

            <Tooltip title="Mes siguiente">
              <IconButton
                onClick={handleNext}
                size="small"
                sx={{
                  color: "text.secondary",
                  "&:hover": {
                    bgcolor: "action.hover",
                    color: "primary.main",
                  },
                  borderRadius: 1.5,
                }}
              >
                <ArrowForwardIosIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Paper>
        </Box>

        {/* Botones de vista */}
        <ButtonGroup variant="outlined" size="small">
          <Button
            onClick={() => handleViewChange("month")}
            variant={viewType === "month" ? "contained" : "outlined"}
            sx={{
              fontWeight: 500,
              fontSize: "0.8rem",
              px: 2,
              textTransform: "none",
              borderColor: "divider",
              "&.Mui-contained": {
                bgcolor: "primary.main",
                borderColor: "primary.main",
              },
              "&.Mui-outlined": {
                color: "text.secondary",
              },
            }}
          >
            Mes
          </Button>
          <Button
            onClick={() => handleViewChange("week")}
            variant={viewType === "week" ? "contained" : "outlined"}
            sx={{
              fontWeight: 500,
              fontSize: "0.8rem",
              px: 2,
              textTransform: "none",
              borderColor: "divider",
              "&.Mui-contained": {
                bgcolor: "primary.main",
                borderColor: "primary.main",
              },
              "&.Mui-outlined": {
                color: "text.secondary",
              },
            }}
          >
            Semana
          </Button>
          <Button
            onClick={() => handleViewChange("day")}
            variant={viewType === "day" ? "contained" : "outlined"}
            sx={{
              fontWeight: 500,
              fontSize: "0.8rem",
              px: 2,
              textTransform: "none",
              borderColor: "divider",
              "&.Mui-contained": {
                bgcolor: "primary.main",
                borderColor: "primary.main",
              },
              "&.Mui-outlined": {
                color: "text.secondary",
              },
            }}
          >
            Día
          </Button>
        </ButtonGroup>
      </CalendarHeader>

      {/* Leyenda */}
      <LegendContainer>
        <LegendItem>
          <ColorDot sx={{ backgroundColor: "#9e5fff" }} />
          <Typography variant="body2">Cumpleaños</Typography>
        </LegendItem>
        <LegendItem>
          <ColorDot sx={{ backgroundColor: "#4ecdc4" }} />
          <Typography variant="body2">Eventos</Typography>
        </LegendItem>
        <LegendItem>
          <ColorDot sx={{ backgroundColor: "#ff6b6b" }} />
          <Typography variant="body2">Eventos Destacados</Typography>
        </LegendItem>
      </LegendContainer>

      {/* Contenedor del calendario */}
      <CalendarWrapper
        ref={calendarContainerRef}
        sx={{
          visibility: calendarInitialized ? "visible" : "hidden",
          opacity: calendarInitialized ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {!calendarInitialized && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="200px"
        >
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Inicializando calendario...
          </Typography>
        </Box>
      )}

      {/* Modal para mostrar detalles del evento */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        aria-labelledby="event-modal-title"
        sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <Card
          sx={{
            maxWidth: 500,
            width: "90%",
            maxHeight: "90vh",
            overflow: "auto",
          }}
        >
          {selectedEvent && (
            <CardContent sx={{ textAlign: "center" }}>
              {selectedEvent.raw.type === "birthday" ? (
                // Modal para cumpleaños
                <>
                  <Avatar
                    src={selectedEvent.raw.photo}
                    alt={selectedEvent.title}
                    sx={{ width: 100, height: 100, margin: "0 auto 16px" }}
                  />
                  <Typography variant="h5" component="h3" gutterBottom>
                    🎂 {selectedEvent.title.replace("🎂 ", "")}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Fecha de nacimiento:</strong>{" "}
                    {selectedEvent.raw.originalDate}
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Edad:</strong> {selectedEvent.raw.age} años
                  </Typography>
                  <Typography variant="body1" paragraph>
                    <strong>Próximo cumpleaños:</strong>{" "}
                    {format(new Date(selectedEvent.start), "dd MMMM", {
                      locale: es,
                    })}
                  </Typography>
                </>
              ) : (
                // Modal para eventos
                <>
                  {selectedEvent.raw.imageUrl && (
                    <Avatar
                      src={selectedEvent.raw.imageUrl}
                      alt={selectedEvent.title}
                      sx={{ width: 100, height: 100, margin: "0 auto 16px" }}
                      variant="rounded"
                    />
                  )}
                  <Typography variant="h5" component="h3" gutterBottom>
                    📅 {selectedEvent.title.replace("📅 ", "")}
                  </Typography>
                  {selectedEvent.raw.featured && (
                    <Chip
                      label="Evento Destacado"
                      color="primary"
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  )}
                  <Typography variant="body1" paragraph>
                    <strong>Fecha y Hora:</strong>{" "}
                    {format(
                      new Date(selectedEvent.start),
                      "dd/MM/yyyy 'a las' HH:mm",
                      {
                        locale: es,
                      }
                    )}
                  </Typography>
                  {selectedEvent.raw.location && (
                    <Typography variant="body1" paragraph>
                      <strong>Ubicación:</strong> {selectedEvent.raw.location}
                    </Typography>
                  )}
                  {selectedEvent.raw.description && (
                    <Typography variant="body1" paragraph>
                      <strong>Descripción:</strong>{" "}
                      {selectedEvent.raw.description}
                    </Typography>
                  )}
                  {selectedEvent.raw.organizer && (
                    <Typography variant="body1" paragraph>
                      <strong>Autor:</strong>{" "}
                      {selectedEvent.raw.organizer.firstName}{" "}
                      {selectedEvent.raw.organizer.lastName}
                    </Typography>
                  )}
                </>
              )}
              <Button
                variant="contained"
                onClick={() => setModalOpen(false)}
                sx={{ mt: 2 }}
              >
                Cerrar
              </Button>
            </CardContent>
          )}
        </Card>
      </Modal>
    </CalendarContainer>
  );
}
