import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, FileText, Tags, ChevronDown, Plus, Wand2 } from 'lucide-react';
import { useSummarize, useGenerateNotes, useGenerateTags } from '@/hooks/useAI';
import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/store/useToastStore';

export function AIPanel({ videoId, onApplyTags }) {
  const [open, setOpen] = useState(true);
  const [summary, setSummary] = useState('');
  const [notes, setNotes] = useState(null);
  const [tags, setTags] = useState(null);

  const summarize = useSummarize();
  const genNotes = useGenerateNotes();
  const genTags = useGenerateTags();

  const handleSummarize = async () => {
    const res = await summarize.mutateAsync(videoId);
    setSummary(res.summary);
  };
  const handleNotes = async () => {
    const res = await genNotes.mutateAsync(videoId);
    setNotes(res);
  };
  const handleTags = async () => {
    const res = await genTags.mutateAsync(videoId);
    setTags(res.tags);
  };

  const applyTags = () => {
    onApplyTags?.(tags || []);
    toast.success('Tags applied');
  };

  return (
    <Card>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between p-5"
      >
        <CardTitle className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-soft">
            <Sparkles className="h-4 w-4 text-primary" />
          </span>
          AI Assistant
        </CardTitle>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <CardContent className="space-y-4 pt-0">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="subtle" onClick={handleSummarize} disabled={summarize.isPending}>
                  {summarize.isPending ? <Spinner /> : <Wand2 className="h-4 w-4" />} Summarize
                </Button>
                <Button size="sm" variant="subtle" onClick={handleNotes} disabled={genNotes.isPending}>
                  {genNotes.isPending ? <Spinner /> : <FileText className="h-4 w-4" />} Generate Notes
                </Button>
                <Button size="sm" variant="subtle" onClick={handleTags} disabled={genTags.isPending}>
                  {genTags.isPending ? <Spinner /> : <Tags className="h-4 w-4" />} Suggest Tags
                </Button>
              </div>

              {summary && (
                <div className="rounded-lg border border-border bg-surface-2 p-3">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Summary</p>
                  <p className="text-sm leading-relaxed text-foreground/90">{summary}</p>
                </div>
              )}

              {notes && (
                <div className="space-y-3 rounded-lg border border-border bg-surface-2 p-3">
                  {notes.keyConcepts?.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary">Key Concepts</p>
                      <ul className="list-inside list-disc space-y-1 text-sm text-foreground/90">
                        {notes.keyConcepts.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {notes.interviewQuestions?.length > 0 && (
                    <div>
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-primary">Interview Questions</p>
                      <ol className="list-inside list-decimal space-y-1 text-sm text-foreground/90">
                        {notes.interviewQuestions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}

              {tags && (
                <div className="rounded-lg border border-border bg-surface-2 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">Suggested Tags</p>
                    {tags.length > 0 && (
                      <Button size="sm" variant="ghost" className="h-7" onClick={applyTags}>
                        <Plus className="h-3 w-3" /> Apply all
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.length ? (
                      tags.map((t) => <Badge key={t}>{t}</Badge>)
                    ) : (
                      <p className="text-sm text-muted-foreground">No tags suggested.</p>
                    )}
                  </div>
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Powered by Gemini. Requires a configured API key on the server.
              </p>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
