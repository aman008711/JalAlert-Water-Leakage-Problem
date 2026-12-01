import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import multer from 'multer'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')

// Ensure uploads directory exists
fs.mkdirSync(UPLOADS_DIR, { recursive: true })

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif'
])

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR)
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.bin'
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`
    cb(null, `jalalert-${uniqueSuffix}${safeExt}`)
  }
})

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()
  const mimeValid = ALLOWED_MIME_TYPES.has(file.mimetype?.toLowerCase())
  const extValid = ALLOWED_EXTENSIONS.has(ext)

  if (!mimeValid || !extValid) {
    const err = new Error('Only JPEG, PNG, WEBP, and GIF image files are allowed')
    err.statusCode = 400
    return cb(err, false)
  }

  cb(null, true)
}

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE
  },
  fileFilter
})

// Inspect leading file bytes so spoofed file extensions are rejected
const hasValidImageSignature = (buffer) => {
  if (!buffer || buffer.length < 12) return false

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return true
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38 &&
    (buffer[4] === 0x37 || buffer[4] === 0x39) &&
    buffer[5] === 0x61
  ) {
    return true
  }

  // WEBP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return true
  }

  return false
}

export const removeUploadedFile = async (filePath) => {
  if (!filePath) return
  try {
    await fs.promises.unlink(filePath)
  } catch {
    // Ignore cleanup errors if file was already removed
  }
}

export const uploadSingleImage = (fieldName = 'image') => {
  return (req, res, next) => {
    const handler = upload.single(fieldName)

    handler(req, res, async (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400)
          return next(new Error('Image file size must not exceed 5 MB'))
        }
        res.status(err.statusCode || 400)
        return next(err)
      }

      if (!req.file) {
        return next()
      }

      // Verify actual magic bytes of uploaded file on disk
      let fd
      try {
        fd = await fs.promises.open(req.file.path, 'r')
        const header = Buffer.alloc(12)
        const { bytesRead } = await fd.read(header, 0, 12, 0)
        await fd.close()
        fd = null

        if (bytesRead < 12 || !hasValidImageSignature(header)) {
          await removeUploadedFile(req.file.path)
          res.status(400)
          return next(
            new Error('Invalid image content. File signature does not match a supported image format')
          )
        }
        next()
      } catch (readErr) {
        if (fd) {
          await fd.close()
        }
        await removeUploadedFile(req.file.path)
        next(readErr)
      }
    })
  }
}
