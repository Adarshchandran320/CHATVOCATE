// Resolves local asset files placed in src/assets/ without failing builds if not added yet.
const assetModules = import.meta.glob('../assets/*.{png,jpg,jpeg,webp,avif,svg}', {
  eager: true,
  import: 'default',
});

export function getAssetUrl(filename) {
  const exactKey = `../assets/${filename}`;
  if (assetModules[exactKey]) {
    return assetModules[exactKey];
  }

  const baseName = filename.replace(/\.[^.]+$/, '');
  const matchedKey = Object.keys(assetModules).find(
    (key) => key.replace('../assets/', '').replace(/\.[^.]+$/, '') === baseName
  );
  return matchedKey ? assetModules[matchedKey] : null;
}
