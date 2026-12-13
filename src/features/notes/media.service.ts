import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Linking, Platform } from 'react-native';

export type PhotoSource = 'camera' | 'gallery';

export type MediaPickResult =
  | { status: 'success'; uri: string }
  | { status: 'cancelled' }
  | { status: 'permission_denied'; source: PhotoSource; canAskAgain: boolean }
  | { status: 'error'; message: string };

const PHOTOS_FOLDER = 'lumora-photos';

function getPhotosDirectory(): Directory {
  const dir = new Directory(Paths.document, PHOTOS_FOLDER);
  if (!dir.exists) {
    dir.create({ idempotent: true, intermediates: true });
  }
  return dir;
}

function getSafeExtension(uri: string): string {
  const cleanPath = uri.split('?')[0] ?? '';
  const match = cleanPath.match(/\.([a-zA-Z0-9]{2,5})$/);
  const ext = match?.[1]?.toLowerCase();
  if (ext === 'png' || ext === 'webp' || ext === 'heic' || ext === 'jpeg' || ext === 'jpg') {
    return ext;
  }
  return 'jpg';
}

async function blobUriToDataUrl(uri: string): Promise<string> {
  if (uri.startsWith('data:')) {
    return uri;
  }
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not convert image'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Copies a picked or captured image from the OS cache directory into
 * permanent app document storage so the photo survives app restarts.
 */
export async function persistPhotoToDocuments(
  sourceUri: string,
  bookId: string
): Promise<string> {
  if (Platform.OS === 'web') {
    return blobUriToDataUrl(sourceUri);
  }

  const photosDir = getPhotosDirectory();
  const safeId = bookId.replace(/[^a-zA-Z0-9_-]/g, '');
  const ext = getSafeExtension(sourceUri);
  const fileName = `${safeId}-${Date.now()}.${ext}`;

  const sourceFile = new File(sourceUri);
  const destinationFile = new File(photosDir, fileName);

  await sourceFile.copy(destinationFile);
  return destinationFile.uri;
}

/**
 * Removes a previously persisted photo from app document storage.
 */
export function deletePersistedPhoto(uri: string | null | undefined): void {
  if (Platform.OS === 'web' || !uri || !uri.includes(PHOTOS_FOLDER)) {
    return;
  }
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore cleanup errors if the file was already removed
  }
}

export async function pickPhotoWithPermission(
  source: PhotoSource,
  bookId: string
): Promise<MediaPickResult> {
  try {
    if (Platform.OS !== 'web') {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        return {
          status: 'permission_denied',
          source,
          canAskAgain: permission.canAskAgain,
        };
      }
    }

    const pickerOptions: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    };

    const result =
      source === 'camera' && Platform.OS !== 'web'
        ? await ImagePicker.launchCameraAsync(pickerOptions)
        : await ImagePicker.launchImageLibraryAsync(pickerOptions);

    if (result.canceled || !result.assets?.[0]?.uri) {
      return { status: 'cancelled' };
    }

    const persistedUri = await persistPhotoToDocuments(result.assets[0].uri, bookId);
    return { status: 'success', uri: persistedUri };
  } catch {
    return {
      status: 'error',
      message:
        source === 'camera'
          ? 'Unable to open the camera on this device. Try choosing a photo from your gallery instead.'
          : 'Unable to open your photo library right now. Please try again.',
    };
  }
}

export async function openSystemSettings(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  await Linking.openSettings();
}
