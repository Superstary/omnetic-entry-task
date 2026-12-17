import type {UserResponse} from '@/api/generated/model';

/** What AppLayout passes to its pages (read with useOutletContext). */
export type AppOutletContext = {
  user: UserResponse;
};
