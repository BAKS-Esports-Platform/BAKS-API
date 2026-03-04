export function generateStrongPassword(length = 10) {
  const keys = {
    upperCase: 'ABCDEFGHIJKLMNPQRSTUVWXYZ',
    lowerCase: 'abcdefghijklmnpqrstuvwxyz',
    number: '123456789',
    special: '!@#$%^&*()_+[]{}|;:,.<>?',
  };

  const getKey = [
    () => keys.upperCase[Math.floor(Math.random() * keys.upperCase.length)],
    () => keys.lowerCase[Math.floor(Math.random() * keys.lowerCase.length)],
    () => keys.number[Math.floor(Math.random() * keys.number.length)],
    () => keys.special[Math.floor(Math.random() * keys.special.length)],
  ];

  let password = '';

  // Ensure the password contains at least one of each type
  password += getKey[0](); // Uppercase
  password += getKey[1](); // Lowercase
  password += getKey[2](); // Number
  password += getKey[3](); // Special

  // Generate remaining characters
  while (password.length < length) {
    const keyToAdd = getKey[Math.floor(Math.random() * getKey.length)];
    password += keyToAdd();
  }

  // Shuffle the password to avoid predictable patterns
  password = password
    .split('')
    .sort(() => 0.5 - Math.random())
    .join('');

  return password;
}
