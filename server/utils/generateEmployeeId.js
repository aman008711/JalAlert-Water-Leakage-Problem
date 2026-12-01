import mongoose from 'mongoose'
import User from '../models/User.js'

// Generate a collision-safe readable Employee ID like EMP-2026-0001
const generateEmployeeId = async () => {
  const year = new Date().getFullYear()
  const counterKey = `employee-${year}`
  const countersCollection = mongoose.connection.collection('counters')

  const result = await countersCollection.findOneAndUpdate(
    { _id: counterKey },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  )

  let seq = result?.seq ?? 1
  let candidateId = `EMP-${year}-${String(seq).padStart(4, '0')}`

  while (await User.exists({ employeeId: candidateId })) {
    const nextResult = await countersCollection.findOneAndUpdate(
      { _id: counterKey },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: 'after' }
    )
    seq = nextResult?.seq ?? seq + 1
    candidateId = `EMP-${year}-${String(seq).padStart(4, '0')}`
  }

  return candidateId
}

export default generateEmployeeId
