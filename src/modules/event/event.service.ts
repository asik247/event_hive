import { AppError } from "../../utils/AppError";
import type { Ievents } from "./event.interface";
import { event_repository } from "./event.repository";

//* create_events
const create_events = async (payload: Ievents, organizer_id: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (!title || !category || !date || !location) {
    throw new AppError(400, "validation failure");
  }

  if (!total_seats || total_seats <= 0 || price === undefined || price < 0) {
    throw new AppError(400, "validation failure");
  }
  const available_seats = total_seats;

  return await event_repository.create_events({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id,
  });
};

//* get_all_events
const get_all_events = async (search?: string)=>{
 return await event_repository.get_all_events(search)
}

//* get_single_event
const get_single_event = async (id:number)=>{

if(!Number.isInteger(id) || id <= 0){
  throw new AppError(400,"Invalid id")
}

 const result = await event_repository.get_single_event(id)

 if(!result){
  throw new AppError(404,"Event not found")
 }

 return result
}

//! export
export const event_service = {
  create_events,
  get_all_events,
  get_single_event
};
