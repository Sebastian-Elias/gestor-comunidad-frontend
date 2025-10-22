// src/features/event/EventModule.tsx
import React from "react";
import { EventList } from "./components/EventList";

export const EventModule: React.FC = () => {
  return (
    <div className="p-6">
      <EventList />
    </div>
  );
};

export default EventModule;
