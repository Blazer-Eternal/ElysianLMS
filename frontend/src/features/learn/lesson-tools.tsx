"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Textarea } from "@/components/ui/field";
import { EmptyState, ErrorState, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/providers/toast-provider";
import {
  useBookmarks,
  useLessonNotes,
  useNoteMutations,
  useToggleBookmark,
} from "@/features/learn/lesson-tool-queries";
import { ApiError } from "@/types/api";
import { cn, timeAgo } from "@/lib/utils";

/* ------------------------------ bookmark -------------------------------- */

/** Save / un-save the current lesson; state comes from the shared list. */
export function BookmarkButton({ lessonId }: { lessonId: number }) {
  const bookmarks = useBookmarks();
  const toggle = useToggleBookmark();
  const { push } = useToast();

  const saved = bookmarks.data?.some((item) => item.lessonId === lessonId) ?? false;
  const busy = toggle.add.isPending || toggle.remove.isPending;

  const onClick = () => {
    const mutation = saved ? toggle.remove : toggle.add;
    mutation.mutate(lessonId, {
      onError: (error) => {
        const apiError = error instanceof ApiError ? error : null;
        push(apiError?.message ?? "Could not update the bookmark. Try again.", "error");
      },
    });
  };

  return (
    <Button
      variant="secondary"
      size="sm"
      iconStart="bookmark"
      loading={busy}
      onClick={onClick}
      aria-pressed={saved}
      className={saved ? "border-pine/35 bg-pine-soft text-pine hover:bg-pine-soft" : undefined}
    >
      {saved ? "Saved" : "Save lesson"}
    </Button>
  );
}

/* -------------------------------- notes --------------------------------- */

/**
 * Inline notes panel for the lesson's Notes tab: add, edit and delete
 * notes for the current lesson. Private to the student; nothing here is
 * shared with the instructor.
 */
export function NotesPanel({ lessonId }: { lessonId: number }) {
  const notes = useLessonNotes(lessonId);
  const mutations = useNoteMutations(lessonId);
  const { push } = useToast();

  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const reportError = (error: unknown, fallback: string) => {
    const apiError = error instanceof ApiError ? error : null;
    push(apiError?.message ?? fallback, "error");
  };

  const submitNew = () => {
    const content = draft.trim();
    if (!content) return;
    mutations.create.mutate(content, {
      onSuccess: () => {
        setDraft("");
        push("Note saved.", "success");
      },
      onError: (error) => reportError(error, "Could not save the note."),
    });
  };

  const submitEdit = (id: number) => {
    const content = editDraft.trim();
    if (!content) return;
    mutations.update.mutate(
      { id, content },
      {
        onSuccess: () => {
          setEditingId(null);
          push("Note updated.", "success");
        },
        onError: (error) => reportError(error, "Could not update the note."),
      }
    );
  };

  const removeNote = (id: number) => {
    mutations.remove.mutate(id, {
      onSuccess: () => push("Note deleted.", "success"),
      onError: (error) => reportError(error, "Could not delete the note."),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-ink-muted">
        Private to you; nothing here is shared with the instructor.
      </p>

      {/* New note */}
      <div className="border-b border-line pb-4">
        <Textarea
          label="New note"
          placeholder="Write a summary, a question, or a reminder…"
          value={draft}
          maxLength={5000}
          onChange={(event) => setDraft(event.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] tabular-nums text-ink-muted">
            {draft.length}/5000
          </span>
          <Button
            size="sm"
            iconStart="plus"
            loading={mutations.create.isPending}
            disabled={draft.trim().length === 0}
            onClick={submitNew}
          >
            Add note
          </Button>
        </div>
      </div>

      {/* Existing notes */}
      <div>
        {notes.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner label="Loading notes" />
          </div>
        ) : notes.isError ? (
          <ErrorState
            title="Notes unavailable"
            description="Your notes could not be loaded right now."
            action={
              <Button variant="secondary" size="sm" onClick={() => notes.refetch()}>
                Try again
              </Button>
            }
          />
        ) : (notes.data ?? []).length === 0 ? (
          <EmptyState
            icon="pencil"
            title="No notes yet"
            description="Notes you add stay attached to this lesson and are only visible to you."
            className="border-solid py-8"
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {notes.data!.map((note) => (
              <li
                key={note.id}
                className="rounded-(--radius-control) border border-line bg-surface px-4 py-3"
              >
                {editingId === note.id ? (
                  <>
                    <Textarea
                      label="Edit note"
                      value={editDraft}
                      maxLength={5000}
                      onChange={(event) => setEditDraft(event.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="quiet"
                        size="sm"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        loading={mutations.update.isPending}
                        disabled={editDraft.trim().length === 0}
                        onClick={() => submitEdit(note.id)}
                      >
                        Save changes
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap text-sm leading-6 text-ink">
                      {note.content}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-line pt-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-muted">
                        {note.updatedAt !== note.createdAt
                          ? `edited ${timeAgo(note.updatedAt)}`
                          : timeAgo(note.createdAt)}
                      </span>
                      <span className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(note.id);
                            setEditDraft(note.content);
                          }}
                          className={cn(
                            "flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em]",
                            "text-ink-muted transition-colors hover:text-ink"
                          )}
                        >
                          <Icon name="pencil" size={12} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => removeNote(note.id)}
                          disabled={mutations.remove.isPending}
                          className={cn(
                            "flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em]",
                            "text-ink-muted transition-colors hover:text-clay disabled:opacity-55"
                          )}
                        >
                          <Icon name="trash" size={12} />
                          Delete
                        </button>
                      </span>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
