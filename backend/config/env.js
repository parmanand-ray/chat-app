import dotenv from "dotenv";

// .env load karo (quiet: true = dotenv ke faltu "injecting env" logs band)
// Ye file index.js me sabse pehle import hoti hai taaki baaki modules ko env mil jaaye
dotenv.config({ quiet: true });
