# Goods Transport Management System (MERN)

Customers book a vehicle to move goods. Admin manages vehicles, approves bookings and assigns a vehicle and driver.

## Setup

### 1. Backend
```
cd server
npm install
```
Open `server/.env` and set `MONGO_URI` (MongoDB Atlas connection string) and `JWT_SECRET`.
```
npm run seed     # creates admin + 3 sample vehicles (run once)
npm run dev      # starts API on http://localhost:5000
```
Admin login: `admin@transport.com` / `admin123`

### 2. Frontend (new terminal)
```
cd client
npm install
npm run dev      # opens http://localhost:5173
```

## Demo flow
1. Login as admin, check Vehicles
2. Register a customer, then Book Transport
3. Admin > Bookings > Approve & Assign (vehicle + driver)
4. Admin marks In Transit, then Delivered
5. Customer sees status in My Bookings

## Rules implemented
- Goods weight must not exceed vehicle capacity
- Only available vehicles can be assigned
- Vehicle becomes available again when the booking is Delivered
- Customers can cancel only while Pending
