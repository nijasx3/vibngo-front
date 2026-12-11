import * as ImagePicker from 'expo-image-picker';

/** Ouvre la photothèque (sélecteur de fichiers sur le web) et renvoie l'URI de l'image choisie, ou null. */
export async function pickPhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted && perm.canAskAgain === false) return null;
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: false });
  return res.canceled ? null : res.assets[0]?.uri ?? null;
}
