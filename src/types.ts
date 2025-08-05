// Represents a single user interaction captured by Tracey
export type TraceyAction = {
  /**
   * The type of action the user performed.
   * - "click" → when a user clicks on an element
   * - "input" → when a user types into a field
   * 
   * Example: "click"
   */
  type: "click" | "input";

  /**
   * CSS selector uniquely identifying the element the action was performed on.
   * 
   * Example: ".MuiInputBase-input.MuiOutlinedInput-input"
   */
  selector: string;

  /**
   * A user-friendly name for the element (used for display).
   * This is usually derived from your mapping dictionary or heuristics.
   * 
   * Example: "Email Input Field"
   */
  name: string;

  /**
   * Optional input value (only present if type === "input").
   * 
   * Example: "admin" (when user types 'admin' into a field)
   */
  value?: string;

  /**
   * ISO-formatted timestamp of when the action was captured.
   * 
   * Example: "2025-08-05T12:34:56.789Z"
   */
  timestamp: string;
};
