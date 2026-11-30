
import { pool } from "../../config/db";
import type { Ibooking_data } from "./booking.interface";

//* find_by_id
const find_by_id = async (event_id:number)=>{
    const event_exist = await pool.query(`
        SELECT * FROM events WHERE id = $1
    `,[event_id])

    return event_exist.rows[0] || null
}

//* book_event_tickets
const book_event_tickets = async (booking_data:Ibooking_data) =>{
    const {event_id, attendee_id, tickets_booked, total_price} = booking_data;

    const result = await pool.query(`
        WITH seat_update AS (
            UPDATE events
            SET available_seats = available_seats - $1,
            updated_at = NOW()
            WHERE id = $2 AND available_seats >= $1
            RETURNING id
        
        )
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        SELECT $2,$3,$1,$4 ,'confirmed'
        FROM seat_update
        RETURNING *
    `,[tickets_booked, event_id, attendee_id, total_price])

    return result.rows[0] || null
}

//! export
export const booking_repository = {
    book_event_tickets,
    find_by_id
}