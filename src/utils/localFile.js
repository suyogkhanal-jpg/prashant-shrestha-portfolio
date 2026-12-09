const MAX_FILE_SIZE = 512 * 1024;

export function readLocalFileAsDataUrl(file, acceptedTypes, description) {
  if (!file) {
    return Promise.resolve(null);
  }

  if (!acceptedTypes.includes(file.type)) {
    throw new Error(`Choose a valid ${description} file.`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`${description} files must be 512 KB or smaller.`);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`Could not read the ${description} file.`));
      }
    };
    reader.onerror = () => reject(new Error(`Could not read the ${description} file.`));
    reader.readAsDataURL(file);
  });
}
