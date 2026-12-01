import mongoose from 'mongoose'

const COMPLAINT_STATUSES = [
  'Pending',
  'Approved',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected'
]

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: [true, 'Complaint ID is required'],
      unique: true,
      trim: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters long'],
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    category: {
      type: String,
      required: [true, 'Leakage category is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters']
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters']
    },
    image: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: {
        values: COMPLAINT_STATUSES,
        message: '{VALUE} is not a valid complaint status'
      },
      default: 'Pending',
      required: [true, 'Status is required']
    },
    assignedWorker: {
      type: String,
      trim: true
    },
    resolutionImage: {
      type: String,
      trim: true
    },
    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, 'Rejection reason cannot exceed 500 characters']
    },
    progressNote: {
      type: String,
      trim: true,
      maxlength: [1000, 'Progress note cannot exceed 1000 characters']
    },
    internalNotes: [
      {
        note: {
          type: String,
          required: true,
          trim: true,
          maxlength: [1000, 'Internal note cannot exceed 1000 characters']
        },
        addedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        addedByName: {
          type: String,
          trim: true
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    statusHistory: [
      {
        previousStatus: {
          type: String,
          trim: true,
          default: null
        },
        newStatus: {
          type: String,
          required: [true, 'New status is required'],
          trim: true
        },
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        updatedByName: {
          type: String,
          trim: true
        },
        updatedByRole: {
          type: String,
          trim: true
        },
        remarks: {
          type: String,
          trim: true,
          maxlength: [1000, 'Remarks cannot exceed 1000 characters']
        },
        updatedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
)

// Ensure enum and schema validators run on update operations as well
complaintSchema.pre(['findOneAndUpdate', 'updateOne', 'updateMany'], function () {
  this.options.runValidators = true
})

const Complaint = mongoose.model('Complaint', complaintSchema)

export { COMPLAINT_STATUSES }
export default Complaint
