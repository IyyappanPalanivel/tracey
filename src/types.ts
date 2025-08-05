export type TraceyAction = {
  type: "click" | "input";
  selector: string;
  value?: string;
  timestamp: string;
};
