export type TaskHeaderProps = {
  heading: string;
  /** The key next to the heading; a new task has none yet. */
  taskKey?: string;
  onBack: () => void;
};
