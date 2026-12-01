export type Role = "organizer" | "attendee"
export interface AuthPayload {
  id: number;
  role: Role;
}
export const USER_ROLE = {
    organizer:"organizer",
    attendee:"attendee"
} as const