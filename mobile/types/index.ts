export type CommandName = "forward" | "backward" | "left" | "right" | "stop";

export interface StatusResponse {
  status: "ok";
  power: boolean;
  ip: string;
}

export interface CommandResponse {
  status: "success" | "error";
  command?: CommandName;
  message?: string;
}

export interface PowerResponse {
  status: "success" | "error";
  power?: boolean;
  message?: string;
}

export type ConnectionState = "idle" | "connecting" | "connected" | "offline";
