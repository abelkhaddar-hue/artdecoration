import { redirect } from 'next/navigation';

// Ancien raccourci admin.html : ouvre les réglages atelier du configurateur
export default function AdminShortcut() {
  redirect('/fr?admin');
}
