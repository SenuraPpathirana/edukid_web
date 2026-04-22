type UploadLearningMaterialParams = {
  file: File;
  userId?: string;
  preferredName?: string;
};

type UploadedMaterialFile = {
  bucket: string;
  objectPath: string;
  publicUrl: string;
};

type UploadedGameFile = {
  bucket: string;
  objectPath: string;
  publicUrl: string;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const sanitizePathSegment = (value: string) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
};

export const uploadLearningMaterialFile = async ({
  file,
  userId,
  preferredName,
}: UploadLearningMaterialParams): Promise<UploadedMaterialFile> => {
  if (!file) {
    throw new Error('No file selected for upload.');
  }

  const formData = new FormData();
  formData.append('file', file);
  if (preferredName) {
    formData.append('preferredName', preferredName);
  }
  if (userId) {
    formData.append('userId', sanitizePathSegment(userId));
  }

  const token = localStorage.getItem('accessToken');
  const response = await fetch(`${API_URL}/materials/upload-file`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || 'Failed to upload file to storage via backend.');
  }

  return {
    bucket: payload.bucket,
    objectPath: payload.path,
    publicUrl: payload.file_url,
  };
};

export const uploadGamePackageFile = async ({
  file,
  userId,
  preferredName,
}: UploadLearningMaterialParams): Promise<UploadedGameFile> => {
  if (!file) {
    throw new Error('No game package selected for upload.');
  }

  const formData = new FormData();
  formData.append('file', file);
  if (preferredName) {
    formData.append('preferredName', preferredName);
  }
  if (userId) {
    formData.append('userId', sanitizePathSegment(userId));
  }

  const token = localStorage.getItem('accessToken');
  const response = await fetch(`${API_URL}/games/upload-file`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || 'Failed to upload game package to storage via backend.');
  }

  return {
    bucket: payload.bucket,
    objectPath: payload.path,
    publicUrl: payload.file_url,
  };
};
