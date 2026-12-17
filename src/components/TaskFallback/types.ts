export type TaskFallbackProps = {
  taskKey: string;
  /** The error of the task query, or null while it is loading. */
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
};
