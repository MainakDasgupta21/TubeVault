import * as Icons from 'lucide-react';

// Render a lucide icon by name string (used for user-chosen category/collection icons).
export function Icon({ name, className, fallback = 'Folder', ...props }) {
  const Cmp = Icons[name] || Icons[fallback] || Icons.Folder;
  return <Cmp className={className} {...props} />;
}
