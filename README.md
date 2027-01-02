# Douceur

Site statique gratuit de recettes sucrées avec catalogue, recherche, fiches détaillées, allergènes, favoris et liste de courses.

Les recettes de base sont dans `recipes.js`. Les propositions et leur validation utilisent Supabase. Les favoris et la liste de courses sont stockés dans le navigateur de chaque visiteur.

Le site est publié avec GitHub Pages depuis la racine du dépôt.

## Propositions de recettes et dashboard admin

1. Crée un projet Supabase gratuit.
2. Dans Authentication > Users, crée le compte du propriétaire.
3. Ouvre `supabase-schema.sql`, remplace `TON_EMAIL` par l’e-mail du compte du propriétaire, puis exécute le fichier dans le SQL Editor de Supabase. Le script crée les tables, les règles de sécurité et l’accès admin.
4. Renseigne `url` et `anonKey` dans `supabase-config.js` avec l’URL du projet et sa clé publique anon ou publishable. N’ajoute jamais la clé service_role au site.
5. Pousse les modifications et attends la publication GitHub Pages.

Les visiteurs peuvent envoyer une recette avec le statut `pending`. Seuls les comptes admin peuvent lire les propositions et changer leur statut. Les recettes `approved` apparaissent automatiquement sur le site ; les recettes `rejected` restent privées.

Le bouton **Admin** affiche d’abord la page de connexion, puis le dashboard admin après authentification.
