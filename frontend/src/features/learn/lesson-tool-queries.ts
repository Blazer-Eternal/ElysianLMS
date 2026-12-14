"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getData, sendData, sendVoid } from "@/lib/api-client";
import type { Bookmark, LessonNote } from "@/types/learning";

/* ------------------------------- bookmarks ------------------------------- */

/** All bookmarks of the signed-in student, newest first. */
export function useBookmarks() {
  return useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => getData<Bookmark[]>({ method: "GET", url: "/bookmark" }),
    retry: false,
  });
}

export function useToggleBookmark() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["bookmarks"] });

  const add = useMutation({
    mutationFn: (lessonId: number) =>
      sendData<{ id: number; lessonId: number; createdAt: string }>({
        method: "POST",
        url: "/bookmark",
        data: { lessonId },
      }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (lessonId: number) =>
      sendVoid({ method: "DELETE", url: `/bookmark/${lessonId}` }),
    onSuccess: invalidate,
  });

  return { add, remove };
}

/* --------------------------------- notes --------------------------------- */

export function useLessonNotes(lessonId: number) {
  return useQuery({
    queryKey: ["notes", lessonId],
    queryFn: () =>
      getData<LessonNote[]>({ method: "GET", url: `/lesson/${lessonId}/notes` }),
    enabled: Number.isFinite(lessonId) && lessonId > 0,
    retry: false,
  });
}

export function useNoteMutations(lessonId: number) {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["notes", lessonId] });

  const create = useMutation({
    mutationFn: (content: string) =>
      sendData<LessonNote>({
        method: "POST",
        url: `/lesson/${lessonId}/notes`,
        data: { content },
      }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) =>
      sendData<LessonNote>({ method: "PATCH", url: `/note/${id}`, data: { content } }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => sendVoid({ method: "DELETE", url: `/note/${id}` }),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
