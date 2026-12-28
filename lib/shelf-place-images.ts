import { randomUUID } from "node:crypto";
import { getShelvesSupabaseAdmin } from "@/lib/shelves-supabase";

const PLACE_IMAGE_BUCKET = "shelf-place-images";
const PLACE_IMAGE_SIZE_LIMIT = 5 * 1024 * 1024;
const PLACE_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

type ShelvesAdmin = ReturnType<typeof getShelvesSupabaseAdmin>;

export function getPlaceImageError(file: File) {
  if (!PLACE_IMAGE_TYPES[file.type]) {
    return "Choose a JPG, PNG, WebP, or GIF image.";
  }
  if (file.size > PLACE_IMAGE_SIZE_LIMIT) {
    return "Choose an image smaller than 5 MB.";
  }
  return null;
}

async function ensurePlaceImageBucket(supabase: ShelvesAdmin) {
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) throw new Error(`Could not check photo storage: ${listError.message}`);
  if (buckets.some((bucket) => bucket.name === PLACE_IMAGE_BUCKET)) return;

  const { error: createError } = await supabase.storage.createBucket(PLACE_IMAGE_BUCKET, {
    public: false,
    fileSizeLimit: "5MB",
    allowedMimeTypes: Object.keys(PLACE_IMAGE_TYPES),
  });
  if (!createError) return;

  const { data: currentBuckets, error: verifyError } = await supabase.storage.listBuckets();
  if (!verifyError && currentBuckets.some((bucket) => bucket.name === PLACE_IMAGE_BUCKET)) return;
  throw new Error(`Could not create photo storage: ${createError.message}`);
}

export async function uploadPlaceImage(supabase: ShelvesAdmin, file: File) {
  const validationError = getPlaceImageError(file);
  if (validationError) throw new Error(validationError);

  await ensurePlaceImageBucket(supabase);
  const path = `places/${randomUUID()}.${PLACE_IMAGE_TYPES[file.type]}`;
  const { data, error } = await supabase.storage.from(PLACE_IMAGE_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw new Error(`Could not upload place photo: ${error.message}`);
  return data.path;
}

export async function getPlaceImageUrl(supabase: ShelvesAdmin, imagePath: string | null | undefined) {
  if (!imagePath) return "";
  if (!imagePath.startsWith("places/")) return imagePath;

  const { data, error } = await supabase.storage
    .from(PLACE_IMAGE_BUCKET)
    .createSignedUrl(imagePath, 60 * 60 * 24);
  if (error) throw new Error(`Could not load place photo: ${error.message}`);
  return data.signedUrl;
}

