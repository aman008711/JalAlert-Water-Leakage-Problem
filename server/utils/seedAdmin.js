import dotenv from 'dotenv'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import User from '../models/User.js'

dotenv.config()

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const adminPassword = process.env.ADMIN_PASSWORD
    const adminName = process.env.ADMIN_NAME?.trim() || 'JalAlert Administrator'
    const adminPhone = process.env.ADMIN_PHONE?.trim() || '1800110000'

    if (!adminEmail || !adminPassword) {
      console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be defined in environment variables')
      process.exit(1)
    }

    if (adminPassword.length < 6) {
      console.error('Error: ADMIN_PASSWORD must be at least 6 characters long')
      process.exit(1)
    }

    await connectDB()

    const existingUser = await User.findOne({ email: adminEmail })

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`Admin account already exists for ${adminEmail}`)
        await mongoose.disconnect()
        process.exit(0)
      }

      console.error(`Error: A non-admin account already exists for ${adminEmail}`)
      await mongoose.disconnect()
      process.exit(1)
    }

    // User pre-save hook hashes the password using bcrypt before saving to MongoDB
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      password: adminPassword,
      role: 'admin'
    })

    console.log(`Initial admin account created successfully: ${admin.email} (role: ${admin.role})`)
    await mongoose.disconnect()
    process.exit(0)
  } catch (error) {
    console.error(`Admin seed failed: ${error.message}`)
    await mongoose.disconnect()
    process.exit(1)
  }
}

seedAdmin()
