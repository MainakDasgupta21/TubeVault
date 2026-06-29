import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { CalendarClock, Flame, CheckCircle2, Sparkles } from 'lucide-react';
import { useRevisionsToday, useRevisionSchedule } from '@/hooks/useRevisions';
import { useRevisionStreak } from '@/hooks/useAnalytics';
import { PageHeader } from '@/components/PageHeader';
import { RevisionQueue } from '@/components/revision/RevisionQueue';
import { RevisionCalendar } from '@/components/revision/RevisionCalendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogBody, DialogHeader } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const INTERVALS = [
  { n: 1, day: 'Day 1' },
  { n: 2, day: 'Day 3' },
  { n: 3, day: 'Day 7' },
  { n: 4, day: 'Day 14' },
  { n: 5, day: 'Day 30' },
];

export default function Revision() {
  const { data: todayData, isLoading: todayLoading } = useRevisionsToday();
  const { data: scheduleData } = useRevisionSchedule();
  const { data: streakData } = useRevisionStreak();

  const [selectedDay, setSelectedDay] = useState(null);

  const today = todayData?.revisions || [];
  const schedule = scheduleData?.schedule || {};
  const streak = streakData?.streak ?? 0;

  return (
    <div>
      <PageHeader
        title="Revision"
        description="Spaced repetition keeps your knowledge sharp."
        icon={CalendarClock}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/15">
              <Flame className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{streak}</p>
              <p className="text-sm text-muted-foreground">Day streak</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15">
              <CalendarClock className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{today.length}</p>
              <p className="text-sm text-muted-foreground">Due today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/15">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{streakData?.totalRevisions ?? 0}</p>
              <p className="text-sm text-muted-foreground">Total revisions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Today's Queue
              {today.length > 0 && <Badge variant="warning">{today.length}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {todayLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : today.length ? (
              <RevisionQueue revisions={today} />
            ) : (
              <EmptyState
                icon={Sparkles}
                title="Nothing due today"
                description="You're all caught up. Come back tomorrow!"
                className="border-0"
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <RevisionCalendar
            schedule={schedule}
            onSelectDay={(key, items) => setSelectedDay({ key, items })}
          />

          <Card>
            <CardHeader>
              <CardTitle>How spacing works</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                {INTERVALS.map((iv, i) => (
                  <div key={iv.n} className="flex items-center gap-2">
                    <div className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-center">
                      <p className="text-xs text-muted-foreground">Rev {iv.n}</p>
                      <p className="text-sm font-semibold">{iv.day}</p>
                    </div>
                    {i < INTERVALS.length - 1 && <span className="text-muted-foreground">→</span>}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={Boolean(selectedDay)} onClose={() => setSelectedDay(null)} size="md">
        {selectedDay && (
          <>
            <DialogHeader
              title={format(parseISO(selectedDay.key), 'EEEE, MMM d')}
              description={`${selectedDay.items.length} revision${selectedDay.items.length !== 1 ? 's' : ''} scheduled`}
              onClose={() => setSelectedDay(null)}
            />
            <DialogBody>
              <RevisionQueue revisions={selectedDay.items} />
            </DialogBody>
          </>
        )}
      </Dialog>
    </div>
  );
}
