import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [
        /^\+?[0-9\s-]{10,15}$/,
        'Please provide a valid phone number (10 to 15 digits)'
      ]
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long'],
      select: false
    },
    role: {
      type: String,
      enum: {
        values: ['citizen', 'admin', 'municipal_admin'],
        message: '{VALUE} is not a valid user role'
      },
      default: 'citizen'
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department name cannot exceed 100 characters']
    },
    employeeId: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      maxlength: [50, 'Employee ID cannot exceed 50 characters']
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
)

// Hash password before saving so plaintext passwords are never stored
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return
  }
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

// Enforce schema validators and hash password if updated via query
userSchema.pre(['findOneAndUpdate', 'updateOne', 'updateMany'], async function () {
  this.options.runValidators = true
  const update = this.getUpdate()
  if (!update) return

  if (update.password) {
    const salt = await bcrypt.genSalt(10)
    update.password = await bcrypt.hash(update.password, salt)
  } else if (update.$set && update.$set.password) {
    const salt = await bcrypt.genSalt(10)
    update.$set.password = await bcrypt.hash(update.$set.password, salt)
  }
})

// Compare candidate password against stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

// Strip password if object is serialized
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password
    return ret
  }
})

const User = mongoose.model('User', userSchema)

export default User
