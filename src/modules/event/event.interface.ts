export interface Ievents{
    title:string,
    description:string,
    category:string,
    date:string,
    location:string,
    total_seats:number,
    available_seats:number,
    //* number -- db get then string hobe so number kore nite hobe.
    price:number,
    organizer_id:number
}