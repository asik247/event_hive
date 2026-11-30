import { AppError } from "../../utils/AppError"
import { booking_repository } from "./booking.repository"

//* book_event_tickets
const book_event_tickets = async (payload:any,user_id:number)=>{

    const {event_id, tickets_booked} = payload ||{}

    if(!Number.isInteger(event_id) || event_id <= 0){
        throw new AppError(400,"validation failure")
    }

    if(!Number.isInteger(tickets_booked) || tickets_booked <= 0){
         throw new AppError(400,"validation failure")
    }

    const event = await booking_repository.find_by_id(event_id)
    
    if(!event){
        throw new AppError(404,"Event not found")
    }
    

    if(Number(event.organizer_id) === Number(user_id)){
        throw new AppError(403,"Organizers cannot book their own events")
    }

    if(new Date(event.date) < new Date()){
         throw new AppError(400,"Event has already passed")
    }
    
    if(event.available_seats < tickets_booked){
        throw new AppError(400,"Insufficient seats")
    }
    
    const total_price = (Number(event.price) * tickets_booked).toFixed(2)


    const book_repository = await booking_repository.book_event_tickets({
        event_id,
        attendee_id:user_id,
        tickets_booked,
        total_price
    })

    if(!book_repository){
         throw new AppError(400,"Insufficient seats")
    }
    return book_repository
}

//* get_user_bookings
const get_user_bookings = async (user_id:number)=>{

    const result = await booking_repository.get_user_bookings(user_id)

    return result
    
}


//! export
export const booking_service = {
    book_event_tickets,
    get_user_bookings
}