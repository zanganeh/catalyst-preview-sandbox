function sanitize(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

const DOMPurify = {
  sanitize(value: unknown) {
    return sanitize(value)
  }
}

export default DOMPurify
export { sanitize }
