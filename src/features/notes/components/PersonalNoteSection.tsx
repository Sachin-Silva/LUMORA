import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import {
  removeBookNotePhoto,
  removeBookNoteText,
  saveBookNote,
} from '@/features/favourites/favourites.slice';
import type { FavouriteBook } from '@/features/favourites/favourites.types';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { confirmAction } from '@/utils/confirm';
import {
  deletePersistedPhoto,
  openSystemSettings,
  pickPhotoWithPermission,
  type PhotoSource,
} from '../media.service';
import { NOTE_MAX_LENGTH, personalNoteSchema } from '../notes.schema';
import { PermissionNotice } from './PermissionNotice';

interface PersonalNoteSectionProps {
  bookId: string;
  favourite?: FavouriteBook;
}

export function PersonalNoteSection({
  bookId,
  favourite,
}: PersonalNoteSectionProps) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();

  const existingText = favourite?.note?.text ?? '';
  const existingPhotoUri = favourite?.note?.photoUri ?? null;
  const updatedAt = favourite?.note?.updatedAt;

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draftText, setDraftText] = useState(existingText);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState<{
    source: PhotoSource;
    canAskAgain: boolean;
  } | null>(null);

  if (!favourite) {
    return (
      <View
        testID="notes-locked-card"
        style={[
          styles.card,
          styles.dashedCard,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.lg,
            padding: theme.spacing.lg,
          },
        ]}
      >
        <View style={styles.titleRow}>
          <Feather name="edit-3" size={18} color={theme.colors.textMuted} />
          <Text
            style={[
              theme.typography.subheading,
              { color: theme.colors.text, marginLeft: theme.spacing.xs },
            ]}
          >
            Personal Note & Photo
          </Text>
        </View>
        <Text
          style={[
            theme.typography.body,
            { color: theme.colors.textSecondary, marginTop: theme.spacing.xs },
          ]}
        >
          Save this book to your Favourites first to attach a personal reading note and a photo from your camera or gallery.
        </Text>
      </View>
    );
  }

  const startEditingNote = () => {
    setDraftText(existingText);
    setNoteError(null);
    setIsEditingNote(true);
  };

  const handleSaveNote = () => {
    const parsed = personalNoteSchema.safeParse({ text: draftText });
    if (!parsed.success) {
      setNoteError(parsed.error.issues[0]?.message ?? 'Invalid note');
      return;
    }

    setNoteError(null);
    dispatch(
      saveBookNote({
        bookId,
        text: parsed.data.text,
        photoUri: existingPhotoUri,
      })
    );
    setIsEditingNote(false);
  };

  const handleRemoveNote = () => {
    confirmAction(
      'Remove personal note?',
      'Your written reading note for this book will be deleted.',
      'Remove',
      () => {
        dispatch(removeBookNoteText(bookId));
        setDraftText('');
        setIsEditingNote(false);
      }
    );
  };

  const handlePickPhoto = async (source: PhotoSource) => {
    setMediaError(null);
    setPermissionDenied(null);
    setPhotoBusy(true);

    const result = await pickPhotoWithPermission(source, bookId);
    setPhotoBusy(false);

    if (result.status === 'success') {
      if (existingPhotoUri && existingPhotoUri !== result.uri) {
        deletePersistedPhoto(existingPhotoUri);
      }
      dispatch(
        saveBookNote({
          bookId,
          text: existingText,
          photoUri: result.uri,
        })
      );
      return;
    }

    if (result.status === 'permission_denied') {
      setPermissionDenied({
        source: result.source,
        canAskAgain: result.canAskAgain,
      });
      return;
    }

    if (result.status === 'error') {
      setMediaError(result.message);
    }
  };

  const handleRemovePhoto = () => {
    confirmAction(
      'Remove attached photo?',
      'This photo will be removed from your saved book.',
      'Remove',
      () => {
        deletePersistedPhoto(existingPhotoUri);
        dispatch(removeBookNotePhoto(bookId));
      }
    );
  };

  const formattedUpdatedAt = updatedAt
    ? new Date(updatedAt).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    : null;

  return (
    <View
      testID="personal-note-section"
      style={[
        styles.card,
        theme.shadows.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.xl,
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.headerIconPill,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          >
            <Feather name="edit-3" size={16} color={theme.colors.primary} />
          </View>
          <Text
            style={[
              theme.typography.heading,
              { color: theme.colors.text, marginLeft: theme.spacing.sm },
            ]}
          >
            My Reading Note & Photo
          </Text>
        </View>
        {formattedUpdatedAt ? (
          <Text style={[theme.typography.micro, { color: theme.colors.textMuted }]}>
            {formattedUpdatedAt}
          </Text>
        ) : null}
      </View>

      {permissionDenied ? (
        <FadeInView offsetY={6} duration={220}>
          <PermissionNotice
            source={permissionDenied.source}
            canAskAgain={permissionDenied.canAskAgain}
            onRetry={() => {
              void handlePickPhoto(permissionDenied.source);
            }}
            onOpenSettings={() => {
              void openSystemSettings();
            }}
            onDismiss={() => setPermissionDenied(null)}
          />
        </FadeInView>
      ) : null}

      {mediaError ? (
        <View
          style={[
            styles.errorBanner,
            {
              backgroundColor: theme.colors.dangerSoft,
              borderColor: theme.colors.danger,
              borderRadius: theme.radii.md,
              padding: theme.spacing.sm,
            },
          ]}
        >
          <Feather name="alert-circle" size={16} color={theme.colors.danger} />
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginLeft: 8, flex: 1 },
            ]}
          >
            {mediaError}
          </Text>
        </View>
      ) : null}

      {/* Personal Note Sub-section */}
      {isEditingNote ? (
        <FadeInView offsetY={6} duration={220} style={{ gap: theme.spacing.xs }}>
          <TextInput
            value={draftText}
            onChangeText={(text) => {
              setDraftText(text);
              if (noteError) {
                setNoteError(null);
              }
            }}
            placeholder="Write a favourite quote, reading takeaway, or thought..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={NOTE_MAX_LENGTH}
            textAlignVertical="top"
            testID="note-text-input"
            style={[
              theme.typography.body,
              styles.noteInput,
              {
                backgroundColor: theme.colors.background,
                color: theme.colors.text,
                borderColor: noteError ? theme.colors.danger : theme.colors.primary,
                borderRadius: theme.radii.md,
                padding: theme.spacing.sm,
              },
            ]}
          />
          <View style={styles.counterRow}>
            {noteError ? (
              <Text style={[theme.typography.caption, { color: theme.colors.danger, flex: 1 }]}>
                {noteError}
              </Text>
            ) : (
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted, flex: 1 }]}>
                Persists automatically across app restarts
              </Text>
            )}
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              {draftText.length}/{NOTE_MAX_LENGTH}
            </Text>
          </View>
          <View style={styles.rowActions}>
            <Button
              label="Cancel"
              variant="outline"
              onPress={() => {
                setIsEditingNote(false);
                setNoteError(null);
              }}
              style={styles.flexBtn}
            />
            <Button
              label="Save Note"
              icon="check"
              onPress={handleSaveNote}
              style={styles.flexBtn}
              testID="save-note-button"
            />
          </View>
        </FadeInView>
      ) : existingText ? (
        <FadeInView offsetY={6} duration={220}>
          <View
            style={[
              styles.noteDisplay,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderRadius: theme.radii.md,
                padding: theme.spacing.md,
              },
            ]}
          >
          <Text
            testID="saved-note-text"
            style={[theme.typography.body, { color: theme.colors.text }]}
          >
            {existingText}
          </Text>
          <View style={[styles.inlineActions, { marginTop: theme.spacing.sm }]}>
            <Pressable
              onPress={startEditingNote}
              accessibilityRole="button"
              accessibilityLabel="Edit personal note"
              testID="edit-note-button"
              style={[
                styles.smallTouch,
                { backgroundColor: theme.colors.surface, borderRadius: theme.radii.sm },
              ]}
            >
              <Feather name="edit-2" size={14} color={theme.colors.primary} />
              <Text
                style={[
                  theme.typography.captionBold,
                  { color: theme.colors.primary, marginLeft: 6 },
                ]}
              >
                Edit Note
              </Text>
            </Pressable>
            <Pressable
              onPress={handleRemoveNote}
              accessibilityRole="button"
              accessibilityLabel="Remove personal note"
              testID="remove-note-button"
              style={[
                styles.smallTouch,
                { backgroundColor: theme.colors.dangerSoft, borderRadius: theme.radii.sm },
              ]}
            >
              <Feather name="trash-2" size={14} color={theme.colors.danger} />
              <Text
                style={[
                  theme.typography.captionBold,
                  { color: theme.colors.danger, marginLeft: 6 },
                ]}
              >
                Remove
              </Text>
            </Pressable>
          </View>
        </View>
        </FadeInView>
      ) : (
        <Button
          label="Add Personal Note"
          icon="plus-circle"
          variant="secondary"
          onPress={startEditingNote}
          fullWidth
          testID="add-note-button"
        />
      )}

      {/* Personal Photo Sub-section */}
      <View
        style={[
          styles.photoSection,
          { borderTopColor: theme.colors.border, paddingTop: theme.spacing.md },
        ]}
      >
        <Text
          style={[
            theme.typography.captionBold,
            { color: theme.colors.text, marginBottom: theme.spacing.xs },
          ]}
        >
          Attached Photo
        </Text>

        {existingPhotoUri ? (
          <View style={{ gap: theme.spacing.sm }}>
            <View
              style={[
                styles.photoFrame,
                {
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.colors.surfaceElevated,
                },
              ]}
            >
              <Image
                source={{ uri: existingPhotoUri }}
                style={styles.photoImage}
                contentFit="cover"
                transition={200}
                testID="attached-note-photo"
              />
            </View>
            <View style={styles.rowActions}>
              <Button
                label="Camera"
                icon="camera"
                variant="outline"
                loading={photoBusy}
                onPress={() => {
                  void handlePickPhoto('camera');
                }}
                style={styles.flexBtn}
              />
              <Button
                label="Gallery"
                icon="image"
                variant="outline"
                loading={photoBusy}
                onPress={() => {
                  void handlePickPhoto('gallery');
                }}
                style={styles.flexBtn}
              />
              <Pressable
                onPress={handleRemovePhoto}
                accessibilityRole="button"
                accessibilityLabel="Remove attached photo"
                testID="remove-photo-button"
                style={[
                  styles.trashIconBtn,
                  {
                    backgroundColor: theme.colors.dangerSoft,
                    borderRadius: theme.radii.md,
                  },
                ]}
              >
                <Feather name="trash-2" size={18} color={theme.colors.danger} />
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.rowActions}>
            <Button
              label="Take Photo"
              icon="camera"
              variant="outline"
              loading={photoBusy}
              onPress={() => {
                void handlePickPhoto('camera');
              }}
              style={styles.flexBtn}
              testID="take-photo-button"
            />
            <Button
              label="From Gallery"
              icon="image"
              variant="outline"
              loading={photoBusy}
              onPress={() => {
                void handlePickPhoto('gallery');
              }}
              style={styles.flexBtn}
              testID="pick-gallery-button"
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  dashedCard: {
    borderStyle: 'dashed',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  noteInput: {
    minHeight: 108,
    borderWidth: 1.5,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  noteDisplay: {},
  inlineActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 14,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flexBtn: {
    flex: 1,
  },
  photoSection: {
    borderTopWidth: 1,
  },
  photoFrame: {
    width: '100%',
    aspectRatio: 4 / 3,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  trashIconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
