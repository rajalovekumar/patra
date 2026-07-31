"use client";

import { useQuery } from "@tanstack/react-query";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const rangeStart = startOfWeek(startOfMonth(currentMonth));
  const rangeEnd = endOfWeek(endOfMonth(currentMonth));

  const { data: events, isLoading } = useQuery({
    queryKey: ["calendar", rangeStart.toISOString(), rangeEnd.toISOString()],
    queryFn: () => api.getEvents(rangeStart.toISOString(), rangeEnd.toISOString()),
  });

  const days = eachDayOfInterval({ start: rangeStart, end: rangeEnd });

  const selectedEvents = events?.filter((e) => isSameDay(new Date(e.startAt), selectedDate)) ?? [];

  const getEventsForDay = (day: Date) =>
    events?.filter((e) => isSameDay(new Date(e.startAt), day)) ?? [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col lg:flex-row">
      <div className="flex-1 border-b border-border p-4 lg:border-b-0 lg:border-r">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">{format(currentMonth, "MMMM yyyy")}</h1>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(new Date())}>
              Today
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-2">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const dayEvents = getEventsForDay(day);
                const isSelected = isSameDay(day, selectedDate);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "flex min-h-[72px] flex-col rounded-md border border-transparent p-1 text-left transition-colors hover:bg-secondary",
                      !isSameMonth(day, currentMonth) && "text-muted-foreground/50",
                      isSelected && "border-primary bg-primary/5",
                      isToday(day) && "font-semibold",
                    )}
                  >
                    <span
                      className={cn(
                        "mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs",
                        isToday(day) && "bg-primary text-primary-foreground",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                    {dayEvents.slice(0, 2).map((e) => (
                      <span
                        key={e.id}
                        className="truncate rounded bg-primary/10 px-1 text-[10px] text-primary"
                      >
                        {e.title}
                      </span>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-[10px] text-muted-foreground">+{dayEvents.length - 2}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="w-full p-4 lg:w-80">
        <h2 className="mb-3 font-semibold">{format(selectedDate, "EEEE, MMM d")}</h2>
        {selectedEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events scheduled</p>
        ) : (
          <div className="space-y-2">
            {selectedEvents.map((event) => (
              <Card key={event.id}>
                <CardContent className="p-3">
                  <p className="font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(event.startAt), "h:mm a")} – {format(new Date(event.endAt), "h:mm a")}
                  </p>
                  {event.location && (
                    <p className="mt-1 text-xs text-muted-foreground">{event.location}</p>
                  )}
                  {event.status && (
                    <Badge variant="outline" className="mt-2 text-[10px]">
                      {event.status}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
