export interface ReactElement {
  type: string;
  props: Record<string, unknown>;
}

export type ReactNode = ReactElement | string | number | boolean | null | undefined;

export declare function useState<S>(initial: S): [S, (next: S) => void];
