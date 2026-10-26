import { useAppData, useSession } from "@/services/storage";

/** Current student id; layout guarantees a student session before children render. */
export function useStudent() {
  const data = useAppData();
  const { session } = useSession();
  const userId = session?.userId ?? "u-student-1";
  const user = data.users.find((u) => u.id === userId);
  return { data, userId, user };
}
