import crypto from 'node:crypto'

function getCloudinaryConfig() {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME
  let apiKey = process.env.CLOUDINARY_API_KEY
  let apiSecret = process.env.CLOUDINARY_API_SECRET

  if ((!cloudName || !apiKey || !apiSecret) && process.env.CLOUDINARY_URL) {
    try {
      const parsed = new URL(process.env.CLOUDINARY_URL)
      cloudName = cloudName || parsed.hostname
      apiKey = apiKey || decodeURIComponent(parsed.username)
      apiSecret = apiSecret || decodeURIComponent(parsed.password)
    } catch {
      // ignore invalid URL
    }
  }

  return { cloudName, apiKey, apiSecret }
}

export async function uploadToCloudinary(file, folder = 'edp-hydropower') {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig()
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured.')
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex')

  const formData = new FormData()
  formData.append('file', file)
  formData.append('api_key', apiKey)
  formData.append('timestamp', String(timestamp))
  formData.append('folder', folder)
  formData.append('signature', signature)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  })

  const data = await res.json()
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary upload failed.')
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  }
}
