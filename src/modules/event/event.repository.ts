import { pool } from "../../config/db";

//* create_events
const create_events = async (data: any) => {
  const result = await pool.query(
    `INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
      `,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.available_seats,
      data.price,
      data.organizer_id,
    ],
  );

  return result.rows[0];
};

//* get_all_events
const get_all_events = async (search?: string) => {
  if (!search) {
    const result = await pool.query(
      `SELECT * FROM events ORDER BY created_at DESC`,
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC`,
    [`%${search}%`],
  );

  return result.rows;
};

//* get_single_event
const get_single_event = async (id: number) => {

  const event = await pool.query(`
    SELECT * FROM events WHERE id = $1
  `,[id])

  const eventResult = event.rows[0]
  
   if (!eventResult) {
    return null
  }

  const organizer = await pool.query(`
    SELECT id,name,email FROM users WHERE id = $1
  `,[eventResult.organizer_id])

  const {created_at,updated_at, ...rest} = eventResult

  const result = {
    ...rest,
    organizer:organizer.rows[0],
    created_at,
    updated_at
  }

  return result
};

export const event_repository = {
  create_events,
  get_all_events,
  get_single_event,
};
