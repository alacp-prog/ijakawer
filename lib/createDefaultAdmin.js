// Script pour créer un utilisateur admin par défaut dans Supabase
import { supabase } from '../lib/supabase';

export async function createDefaultAdmin() {
  const email = 'admin@example.com';
  const password = 'AdminPassword123!'; // Changez ce mot de passe après la première connexion
  const fullName = 'Admin';

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        role: 'admin',
      },
    },
  });

  if (error) {
    console.error('Erreur création admin:', error.message);
    return null;
  }
  return data;
}

// Pour exécuter ce script, importez et appelez createDefaultAdmin() dans un composant ou un script d'initialisation.
