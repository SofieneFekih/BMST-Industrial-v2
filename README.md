# BMST — Solutions Plastiques Industrielles

BMST est une filiale de YassinePlast, spécialisée dans la fabrication de produits plastiques industriels en Tunisie. Avec plus de 14 ans d'expertise, nous proposons des solutions de stockage robustes et durables : Palox, caisses, bacs, et plus encore.

Ce projet est une application web moderne développée avec **React**, **Vite** et **TailwindCSS**.

## Technologies

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: TailwindCSS / Shadcn UI
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Internationalisation**: i18n personnalisé

## Installation

Requires Node.js 20.19 or newer.

1. Cloner le dépôt
2. Installer les dépendances :
   ```bash
   npm install
   ```
3. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```

## Déploiement

Le projet est configuré pour être déployé sur **Vercel**. Toute mise à jour sur la branche principale déclenchera un nouveau build.

## Panneau proprietaire production

Le catalogue peut etre gere depuis `/admin` avec Supabase Auth, Postgres et Storage.

### Configuration

1. Creer un projet Supabase.
2. Executer `supabase/schema.sql` dans le SQL editor Supabase. Pour un projet deja configure, executer a nouveau ce fichier afin de creer la table `quote_requests` et ses politiques RLS.
3. Creer l'utilisateur proprietaire dans Supabase Authentication.
4. Ajouter cet utilisateur a la table `admin_users` :
   ```sql
   insert into public.admin_users (user_id)
   values ('USER_ID_FROM_AUTH_USERS');
   ```
5. Ajouter ces variables dans Vercel :
   ```bash
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_PUBLISHABLE_KEY=...
   ```
6. Redeployer le site.

Le site public lit les produits visibles depuis Supabase. Le panneau `/admin` exige une connexion email/mot de passe Supabase et sauvegarde les produits en base. Les images chargees depuis le panneau sont envoyees dans le bucket public `product-images` (JPEG, PNG ou WebP, 5 Mo maximum); les telechargements restent publics pour afficher les produits, mais la liste des objets n'est pas accessible anonymement. Les demandes du formulaire sont enregistrees dans `quote_requests`; seul un proprietaire autorise peut les consulter dans `/admin`. La base limite les envois repetes a trois demandes par adresse email et par heure.

Le deploiement Vercel ajoute la CSP et les en-tetes de securite dans `vercel.json`. Apres chaque mise a jour du schema, verifier que les politiques RLS et les limites du bucket sont presentes dans Supabase.

Le catalogue Supabase est la source de verite des que ces variables sont configurees. Les donnees locales ne servent qu'au mode de developpement sans configuration Supabase.

Pour initialiser le catalogue dans une base vide, connectez-vous a `/admin` puis utilisez **Restaurer defaults**. Cette action remplace le catalogue en base avec les produits de depart. Les demandes de devis ne seront pas envoyees tant que la migration de schema ci-dessus n'a pas ete executee.

---
Créé par **Spovio**
