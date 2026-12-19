export function validSubject(value = '') {
  const length = [...value.trim()].length;
  return length >= 1 && length <= 64 && !/[/=&\p{Cc}]/u.test(value);
}
