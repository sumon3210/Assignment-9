import express from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import { createServer as createViteServer } from "vite";

// Ensure data folder exists
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// File paths for persistence
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ROOMS_FILE = path.join(DATA_DIR, "rooms.json");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

// Helper to Safely load JSON files
function readJSONFile<T>(filePath: string, defaultValue: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data) as T;
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  return defaultValue;
}

// Helper to Safely write JSON files
function writeJSONFile<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error);
  }
}

// Initial seed rooms if empty (Recruiter-friendly and highly polished!)
const SEED_ROOMS = [
  {
    id: "seed-room-1",
    name: "The Edison Innovation Pod",
    description: "Equipped with state-of-the-art interactive smartboard, Ultra-HD projector, and high speed wireless gigabit internet. Perfect for group projects and collaborative sessions.",
    imageURL: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
    floor: 2,
    capacity: 6,
    hourlyRate: 15,
    amenities: ["Whiteboard", "Projector", "Wi-Fi", "Power Outlets", "Air Conditioning"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
  },
  {
    id: "seed-room-2",
    name: "Newton Quiet Sanctuary",
    description: "An absolute zero-noise, distraction-free environment tailored for deep work, master thesis defense preparations, or quiet research papers writing.",
    imageURL: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800",
    floor: 3,
    capacity: 2,
    hourlyRate: 10,
    amenities: ["Quiet Zone", "Wi-Fi", "Power Outlets", "Air Conditioning"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() // 4 days ago
  },
  {
    id: "seed-room-3",
    name: "Ada Lovelace Coding Deck",
    description: "Optimized for development groups and peer programming. Featuring mechanical keyboards connectivity ports, whiteboards on multiple glass walls, and AC.",
    imageURL: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800",
    floor: 4,
    capacity: 4,
    hourlyRate: 12,
    amenities: ["Whiteboard", "Wi-Fi", "Power Outlets", "Air Conditioning"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
  },
  {
    id: "seed-room-4",
    name: "Curie Biotech Brainstorming Nook",
    description: "Perfect for science and math research groups. Equipped with a large digital writing surface, wireless projection screen, and power hubs.",
    imageURL: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=800",
    floor: 1,
    capacity: 8,
    hourlyRate: 20,
    amenities: ["Whiteboard", "Projector", "Wi-Fi", "Power Outlets", "Quiet Zone", "Air Conditioning"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
  },
  {
    id: "seed-room-5",
    name: "Shakespeare Creative Lounge",
    description: "An atmospheric comfortable lounge style room featuring bean bags, soft ambient lighting, writing boards, and zero-latency Wi-Fi to boost creative workflow.",
    imageURL: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=800",
    floor: 2,
    capacity: 5,
    hourlyRate: 14,
    amenities: ["Comfortable Seating", "Wi-Fi", "Power Outlets", "Air Conditioning", "Whiteboard"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
  },
  {
    id: "seed-room-6",
    name: "Galileo Astronomy Lab",
    description: "High-floor glass cabin overlooking study courtyard. Ideal for individual focus study, online webinars, lectures, or academic interviews setup.",
    imageURL: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800",
    floor: 5,
    capacity: 3,
    hourlyRate: 11,
    amenities: ["Quiet Zone", "Wi-Fi", "Power Outlets", "Air Conditioning"],
    ownerId: "system-owner",
    ownerEmail: "Infosumon77@gmail.com",
    ownerName: "Central Library Admin",
    createdAt: new Date().toISOString()
  }
];

// Initialize collections
if (!fs.existsSync(ROOMS_FILE)) {
  writeJSONFile(ROOMS_FILE, SEED_ROOMS);
}

// In-Memory Database Simulation Engine
interface UserDb {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // pre-hashed or plain stored safely for mock-JWT logic
  photoURL?: string;
  createdAt: string;
}

interface RoomDb {
  id: string;
  name: string;
  description: string;
  imageURL: string;
  floor: number;
  capacity: number;
  hourlyRate: number;
  amenities: string[];
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  createdAt: string;
}

interface BookingDb {
  id: string;
  roomId: string;
  roomName: string;
  roomImage: string;
  userId: string;
  userEmail: string;
  userName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  totalCost: number;
  specialNote?: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
}

const JWT_SECRET = process.env.JWT_SECRET || "studynook_secret_2026_super_secure_key";

async function run() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());
  app.use(cookieParser());

  // Logging Middleware for beautiful terminal stats
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // JWT Helper authentication middleware
  const authenticateUser = (req: any, res: any, next: any) => {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(" ")[1]);
    
    if (!token) {
      return res.status(401).json({ message: "Authentication required. Please log in first." });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name: string };
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired session token. Please log in again." });
    }
  };

  // ---------------------------------------------
  // AUTH AUTHENTICATION ENDPOINTS
  // ---------------------------------------------

  // GET Current Logged in User
  app.get("/api/auth/me", (req, res) => {
    const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(" ")[1]);
    if (!token) {
      return res.json({ user: null });
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; name: string; photoURL?: string };
      
      const users = readJSONFile<UserDb[]>(USERS_FILE, []);
      const user = users.find(u => u.email.toLowerCase() === decoded.email.toLowerCase());
      
      if (!user) {
        return res.json({ user: null });
      }
      return res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          photoURL: user.photoURL,
          createdAt: user.createdAt
        }
      });
    } catch (err) {
      return res.json({ user: null });
    }
  });

  // POST Register
  app.post("/api/auth/register", (req, res) => {
    const { name, email, photoURL, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required fields." });
    }

    // Password validation: min 6 chars, 1 uppercase, 1 lowercase
    const hasMinLength = password.length >= 6;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);

    if (!hasMinLength || !hasUpper || !hasLower) {
      return res.status(400).json({
        message: "Password must have at least 6 characters, and contain at least one uppercase letter and one lowercase letter."
      });
    }

    const users = readJSONFile<UserDb[]>(USERS_FILE, []);
    const emailExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return res.status(400).json({ message: "Email is already registered. Please login instead." });
    }

    const newUser: UserDb = {
      id: "usr-" + Math.random().toString(36).substr(2, 9),
      name,
      email,
      passwordHash: password, // For simulation we store the secure string input
      photoURL: photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeJSONFile(USERS_FILE, users);

    return res.status(201).json({
      message: "Registration successful! You may now login.",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        photoURL: newUser.photoURL
      }
    });
  });

  // POST Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const users = readJSONFile<UserDb[]>(USERS_FILE, []);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.passwordHash !== password) {
      return res.status(401).json({ message: "Invalid email or password. Please try again." });
    }

    // Generate JWT
    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      photoURL: user.photoURL
    };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "24h" });

    // Set cookie options
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000 // 1 day
    });

    return res.json({
      message: "Successfully logged in!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL
      },
      token
    });
  });

  // POST Google Sign-In
  app.post("/api/auth/google-login", (req, res) => {
    const { name, email, photoURL } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: "Google details are incomplete." });
    }

    const users = readJSONFile<UserDb[]>(USERS_FILE, []);
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Create new system profile automatically with Google credentials
      user = {
        id: "goog-" + Math.random().toString(36).substr(2, 9),
        name,
        email,
        passwordHash: "google_oauth_bypass_" + Math.random().toString(36).substr(2, 9),
        photoURL: photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      writeJSONFile(USERS_FILE, users);
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      photoURL: user.photoURL
    };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "24h" });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.json({
      message: "Successfully signed in via Google Account!",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL
      },
      token
    });
  });

  // POST Logout
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("token");
    return res.json({ message: "Successfully logged out." });
  });

  // ---------------------------------------------
  // STUDY ROOMS CRUD ENDPOINTS
  // ---------------------------------------------

  // GET latest 6 study rooms (MongoDB limit/sort equivalent)
  app.get("/api/rooms/latest", (req, res) => {
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    // Sort descending by createdAt
    const sorted = [...rooms].sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    // Limit to latest 6
    const latest6 = sorted.slice(0, 6);
    res.json(latest6);
  });

  // GET all study rooms with Search & Filter
  app.get("/api/rooms", (req, res) => {
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    let filtered = [...rooms];

    // 1. Search filter: MongoDB regex emulation on Room Name
    const search = req.query.search as string;
    if (search && search.trim() !== "") {
      const escaped = search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const regex = new RegExp(escaped, 'i'); // Equivalent to MongoDB { name: { $regex: search, $options: 'i' } }
      filtered = filtered.filter(room => regex.test(room.name));
    }

    // 2. Amenities filter: MongoDB $in/subset emulation
    const amenitiesQuery = req.query.amenities as string; // Comma separated items
    if (amenitiesQuery && amenitiesQuery.trim() !== "") {
      const selectedAmenities = amenitiesQuery.split(",").map(item => item.trim());
      // Replicating MongoDB: filter rooms possessing all selected amenities
      filtered = filtered.filter(room => {
        return selectedAmenities.every(amenity => room.amenities.includes(amenity));
      });
    }

    // Sort descending by creation date so new listings appear first
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(filtered);
  });

  // GET Single Room Details with booking aggregation
  app.get("/api/rooms/:id", (req, res) => {
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    const room = rooms.find(r => r.id === req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Study room not found." });
    }

    // Aggregate bookingCount from Bookings database
    const bookings = readJSONFile<BookingDb[]>(BOOKINGS_FILE, []);
    const roomBookings = bookings.filter(b => b.roomId === room.id && b.status === 'confirmed');

    return res.json({
      ...room,
      bookingCount: roomBookings.length
    });
  });

  // POST Create Study Room
  app.post("/api/rooms", authenticateUser, (req: any, res) => {
    const { name, description, imageURL, floor, capacity, hourlyRate, amenities } = req.body;

    if (!name || !description || !imageURL || !floor || !capacity || !hourlyRate) {
      return res.status(400).json({ message: "Please fill in all required study room details." });
    }

    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    const newRoom: RoomDb = {
      id: "room-" + Math.random().toString(36).substr(2, 9),
      name,
      description,
      imageURL,
      floor: Number(floor),
      capacity: Number(capacity),
      hourlyRate: Number(hourlyRate),
      amenities: Array.isArray(amenities) ? amenities : [],
      ownerId: req.user.id,
      ownerEmail: req.user.email,
      ownerName: req.user.name,
      createdAt: new Date().toISOString()
    };

    rooms.push(newRoom);
    writeJSONFile(ROOMS_FILE, rooms);

    return res.status(201).json({
      message: "Room added successfully",
      room: newRoom
    });
  });

  // PUT Update Study Room (Owner Protected)
  app.put("/api/rooms/:id", authenticateUser, (req: any, res) => {
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    const roomIndex = rooms.findIndex(r => r.id === req.params.id);

    if (roomIndex === -1) {
      return res.status(404).json({ message: "Study room not found." });
    }

    const room = rooms[roomIndex];

    // Verify ownership
    if (room.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized. Only the room owner can update this study room." });
    }

    const { name, description, imageURL, floor, capacity, hourlyRate, amenities } = req.body;

    const updatedRoom: RoomDb = {
      ...room,
      name: name || room.name,
      description: description || room.description,
      imageURL: imageURL || room.imageURL,
      floor: floor !== undefined ? Number(floor) : room.floor,
      capacity: capacity !== undefined ? Number(capacity) : room.capacity,
      hourlyRate: hourlyRate !== undefined ? Number(hourlyRate) : room.hourlyRate,
      amenities: Array.isArray(amenities) ? amenities : room.amenities
    };

    rooms[roomIndex] = updatedRoom;
    writeJSONFile(ROOMS_FILE, rooms);

    return res.json({
      message: "Room updated successfully",
      room: updatedRoom
    });
  });

  // DELETE Study Room (Owner Protected)
  app.delete("/api/rooms/:id", authenticateUser, (req: any, res) => {
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    const room = rooms.find(r => r.id === req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Study room not found." });
    }

    // Verify ownership
    if (room.ownerId !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized. Only the room owner can delete this study room." });
    }

    // Filter out deleted room
    const remainingRooms = rooms.filter(r => r.id !== req.params.id);
    writeJSONFile(ROOMS_FILE, remainingRooms);

    // Also cancel all associated future bookings
    const bookings = readJSONFile<BookingDb[]>(BOOKINGS_FILE, []);
    const updatedBookings = bookings.map(b => {
      if (b.roomId === req.params.id && b.status === "confirmed") {
        return { ...b, status: "cancelled" as const };
      }
      return b;
    });
    writeJSONFile(BOOKINGS_FILE, updatedBookings);

    return res.json({ message: "Room deleted successfully" });
  });

  // ---------------------------------------------
  // BOOKINGS CONFLICT & CRUD ENDPOINTS
  // ---------------------------------------------

  // Helper helper to convert HH:MM to sequence minutes for overlapping comparisons
  const timeToMinutes = (timeStr: string): number => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  // POST Book a Room with Overlap Prevention Check
  app.post("/api/bookings", authenticateUser, (req: any, res) => {
    const { roomId, date, startTime, endTime, specialNote } = req.body;

    if (!roomId || !date || !startTime || !endTime) {
      return res.status(400).json({ message: "Complete booking credentials (date, start time, end time) are required." });
    }

    // Load libraries
    const rooms = readJSONFile<RoomDb[]>(ROOMS_FILE, []);
    const targetRoom = rooms.find(r => r.id === roomId);

    if (!targetRoom) {
      return res.status(404).json({ message: "The selected study room no longer exists." });
    }

    // Time Slot Validation (Between 08:00 and 20:00)
    const reqStartMins = timeToMinutes(startTime);
    const reqEndMins = timeToMinutes(endTime);
    const limitStartMins = timeToMinutes("08:00");
    const limitEndMins = timeToMinutes("20:00");

    if (reqStartMins < limitStartMins || reqEndMins > limitEndMins) {
      return res.status(400).json({ message: "Invalid time reservation. Bookings must fully reside between 08:00 and 20:00." });
    }

    if (reqStartMins >= reqEndMins) {
      return res.status(400).json({ message: "Invalid hour range selected. Start Time must precede End Time." });
    }

    // COLLISION PREVENTION CHECK (Option 1: Overlap search algorithm)
    const bookings = readJSONFile<BookingDb[]>(BOOKINGS_FILE, []);
    
    // Scan active (confirmed) bookings for the same room on the exact date
    const overlaps = bookings.filter(b => {
      if (b.roomId !== roomId || b.date !== date || b.status !== "confirmed") {
        return false;
      }
      
      const bStartMins = timeToMinutes(b.startTime);
      const bEndMins = timeToMinutes(b.endTime);

      // Math: (reqStart < existingEnd) AND (reqEnd > existingStart)
      const isOverlap = reqStartMins < bEndMins && reqEndMins > bStartMins;
      return isOverlap;
    });

    if (overlaps.length > 0) {
      return res.status(409).json({
        message: "Double booking detected! This study room is already reserved during your selected hours. Please pick another slot."
      });
    }

    // Calculate billing
    const hoursCount = (reqEndMins - reqStartMins) / 60;
    const computedCost = hoursCount * targetRoom.hourlyRate;

    const newBooking: BookingDb = {
      id: "book-" + Math.random().toString(36).substr(2, 9),
      roomId,
      roomName: targetRoom.name,
      roomImage: targetRoom.imageURL,
      userId: req.user.id,
      userEmail: req.user.email,
      userName: req.user.name,
      date,
      startTime,
      endTime,
      totalCost: parseFloat(computedCost.toFixed(2)),
      specialNote,
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);
    writeJSONFile(BOOKINGS_FILE, bookings);

    return res.status(201).json({
      message: "Room booked successfully!",
      booking: newBooking
    });
  });

  // GET User's Bookings
  app.get("/api/bookings", authenticateUser, (req: any, res) => {
    const bookings = readJSONFile<BookingDb[]>(BOOKINGS_FILE, []);
    // Retrieve only authenticated user's records
    const userBookings = bookings.filter(b => b.userId === req.user.id);
    
    // Sort descending by creation date so new bookings show at the top
    userBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    res.json(userBookings);
  });

  // PATCH Cancel Booking (Owner verified)
  app.patch("/api/bookings/:id/cancel", authenticateUser, (req: any, res) => {
    const bookings = readJSONFile<BookingDb[]>(BOOKINGS_FILE, []);
    const bookingIndex = bookings.findIndex(b => b.id === req.params.id);

    if (bookingIndex === -1) {
      return res.status(404).json({ message: "Booking record was not found." });
    }

    const booking = bookings[bookingIndex];

    // Ensure the cancelled request originates from the booker
    if (booking.userId !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to cancel this booking." });
    }

    // Update status
    bookings[bookingIndex] = {
      ...booking,
      status: "cancelled"
    };
    writeJSONFile(BOOKINGS_FILE, bookings);

    return res.json({
      message: "Booking cancelled",
      booking: bookings[bookingIndex]
    });
  });

  // ---------------------------------------------
  // VITE DEVELOPMENT MIDDLEWARE OR PROD STATIC SERVING
  // ---------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production serving of built assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyNook backend operational on http://0.0.0.0:${PORT}`);
  });
}

run().catch((err) => {
  console.error("Startup Failure in StudyNook Engine:", err);
});
