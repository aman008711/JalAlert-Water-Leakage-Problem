import mongoose from 'mongoose'
import Complaint from '../models/Complaint.js'

// Generate a collision-safe readable complaint ID like JAL-2026-0001
const generateComplaintId = async () => {
  const year = new Date().getFullYear()
  const counterKey = `complaint-${year}`
  const countersCollection = mongoose.connection.collection('counters')

  // Atomically increment yearly sequence counter
  const result = await countersCollection.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  )

  let seq = result?.seq ?? 1
  let candidateId = `JAL-${year}-${String(seq).padStart(4, '0')}`

  // Guard against pre-existing IDs if counters collection was reset or seeded manually
  while (await Complaint.exists({ complaintId: candidateId })) {
    const nextResult = await countersCollection.findOneAndUpdate(
      { _id: counterKey },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    )
    seq = nextResult?.seq ?? seq + 1
    candidateId = `JAL-${year}-${String(seq).padStart(4, '0')}`
  }

  return candidateId
}

export default generateComplaintId
