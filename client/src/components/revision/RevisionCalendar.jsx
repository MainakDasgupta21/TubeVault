import { useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function RevisionCalendar({ schedule = {}, onSelectDay }) {
  const [month, setMonth] = useState(new Date());
  const today = new Date();

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>{format(month, 'MMMM yyyy')}</CardTitle>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => setMonth(subMonths(month, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setMonth(new Date())}>
            <span className="text-xs">Today</span>
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setMonth(addMonths(month, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const items = schedule[key] || [];
            const inMonth = isSameMonth(day, month);
            const isToday = isSameDay(day, today);
            const isPast = day < today && !isToday;
            return (
              <button
                key={key}
                onClick={() => items.length && onSelectDay?.(key, items)}
                className={cn(
                  'relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition-colors',
                  inMonth ? 'text-foreground' : 'text-muted-foreground/40',
                  isToday && 'ring-1 ring-primary',
                  items.length ? 'cursor-pointer hover:bg-surface-2' : 'cursor-default',
                  items.length && (isPast ? 'bg-red-500/10' : 'bg-primary-soft')
                )}
              >
                <span>{format(day, 'd')}</span>
                {items.length > 0 && (
                  <span
                    className={cn(
                      'mt-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold',
                      isPast ? 'bg-red-500 text-white' : 'bg-primary text-white'
                    )}
                  >
                    {items.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Upcoming
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Overdue
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
